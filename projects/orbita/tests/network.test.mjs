import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { createServer } from 'vite';

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
});
after(() => server.close());
const { simulate, scenarios, base } = await server.ssrLoadModule(
  '/src/model/network.ts',
);
const { GATEWAY, TICKS, EARTH, RADIUS, positionsAt, nodeName } =
  await server.ssrLoadModule('/src/model/orbits.ts');

// Контрольные значения: доля времени со связью, видимость, перерыв в секундах, среднее число переходов.
const expected = [
  [
    [0.9667, 0.9778, 480, 2.29],
    [0.9875, 0.9986, 120, 2.66],
    [0.9889, 1, 120, 3.15],
  ],
  [
    [0.2722, 0.3819, 34320, 2.07],
    [0.1583, 0.4875, 39480, 2.14],
    [0.1264, 0.5847, 47760, 3.12],
  ],
  [
    [0.7931, 0.8458, 1440, 2.35],
    [0.8083, 0.9028, 1440, 2.77],
    [0.825, 0.9306, 1200, 3.28],
  ],
  [
    [0.775, 0.9778, 5640, 2.07],
    [0.6222, 0.9986, 10680, 2.38],
    [0.6514, 1, 240, 3.36],
  ],
];
for (const [i, scenario] of scenarios.entries()) {
  test(scenario.name + ' — сверка трёх терминалов за сутки', () => {
    const { reports, counts } = simulate(scenario.settings);
    assert.equal(TICKS, 720);
    assert.equal(reports.length, 3);
    reports.forEach((r, client) => {
      const [availability, visibility, maxGap, hops] = expected[i][client];
      assert.ok(Math.abs(r.availability - availability) < 0.0001);
      assert.ok(Math.abs(r.visibility - visibility) < 0.0001);
      assert.equal(r.maxGap, maxGap);
      assert.ok(Math.abs(r.meanHops - hops) < 0.01);
      assert.equal(r.routes.length, 720);
      assert.equal(
        r.windows.reduce((sum, w) => sum + w.end - w.start, 0),
        r.routes.filter((r) => !r.path.length).length,
      );
      for (const { path } of r.routes) {
        if (!path.length) continue;
        assert.equal(path[0], GATEWAY + 1 + client);
        assert.equal(path.at(-1), GATEWAY);
        assert.ok(path.slice(1, -1).every((n) => n < GATEWAY));
      }
    });
    if (i === 2) assert.deepEqual(counts.slice(179, 181), [48, 38]);
    if (i === 1) assert.ok(counts.every((n) => n === 16));
    if (!i)
      assert.deepEqual(reports[0].routes[180].path.map(nodeName), [
        'C65',
        'S39',
        'Мурманск',
      ]);
  });
}
test('Маршрут C65 перестраивается при отказе S39 в демонстрации', () => {
  const normal = simulate(base).reports[0];
  const changed = simulate({ ...base, disabled: [38] }).reports[0];
  assert.deepEqual(normal.windows[0], { start: 495, end: 496 });
  assert.equal(normal.routes[495].reason, 'Нет видимого спутника');
  assert.equal(Math.round(normal.routes[180].km), 2442);
  assert.deepEqual(changed.routes[180].path.map(nodeName), [
    'C65',
    'S10',
    'S09',
    'Мурманск',
  ]);
  assert.equal(Math.round(changed.routes[180].km), 5447);
  assert.equal(changed.maxGap, 600);
});

test('Точки находятся на своих сферах', () => {
  positionsAt(21600, 7.5).forEach((p, i) =>
    assert.ok(
      Math.abs(Math.hypot(...p) - (i < GATEWAY ? RADIUS : EARTH)) < 1e-8,
    ),
  );
});
test('Отключённый аппарат исключается, при полном отказе связи нет', () => {
  const { reports } = simulate({ ...base, disabled: [38] });
  assert.ok(reports.every((r) => r.routes.every((v) => !v.path.includes(38))));
  const down = simulate({
    ...base,
    stage: 1,
    disabled: Array.from({ length: 16 }, (_, i) => i),
  });
  assert.ok(
    down.reports.every(
      (r) => !r.availability && r.maxGap === 86400 && !r.meanHops,
    ),
  );
});
test('Политика выбирает путь, сохраняя достижимость', () => {
  const bfs = simulate(base);
  const stable = simulate({ ...base, policy: 'stable' });
  const shortest = simulate({ ...base, policy: 'distance' });
  bfs.reports.forEach((r, i) => {
    const hold = stable.reports[i],
      distance = shortest.reports[i];
    assert.ok(hold.changes <= r.changes);
    r.routes.forEach(({ path, km }, tick) => {
      assert.equal(
        Boolean(hold.routes[tick].path.length),
        Boolean(path.length),
      );
      assert.ok(distance.routes[tick].path.length >= path.length);
      assert.ok(distance.routes[tick].km <= km + 1e-6);
    });
  });
});
