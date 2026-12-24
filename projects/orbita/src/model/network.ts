import {
  DEG,
  EARTH,
  GATEWAY,
  PER_PLANE,
  RADIUS,
  STEP,
  TICKS,
  clients,
  distance2,
  positionsAt,
  sites,
} from './orbits';

import type { Vector } from './orbits';

export interface Settings {
  stage: number;
  range: number;
  phase: number;
  outage: boolean;
  disabled: number[];
  policy: 'hops' | 'distance' | 'stable';
}

export function toggleSatellite(settings: Settings, id: number) {
  const { disabled } = settings;
  return {
    ...settings,
    disabled: disabled.includes(id)
      ? disabled.filter((i) => i !== id)
      : [...disabled, id],
  };
}

export const base: Settings = {
  stage: 3,
  range: 3000,
  phase: 7.5,
  outage: false,
  disabled: [],
  policy: 'hops',
};
export const scenarios = [
  { name: 'Полная группировка', settings: base },
  { name: 'Первая очередь', settings: { ...base, stage: 1 } },
  { name: 'Отказ 10 спутников', settings: { ...base, outage: true } },
  { name: 'Дальность 2 000 км', settings: { ...base, range: 2000 } },
];
const failures = new Set(
  [31, 14, 48, 16, 26, 15, 8, 5, 32, 34].map((id) => id - 1),
);
export function failed(index: number, tick: number, settings: Settings) {
  return (
    settings.disabled.includes(index) ||
    (settings.outage && tick * STEP >= 21600 && failures.has(index))
  );
}

export type Reason =
  | 'Связь есть'
  | 'Нет видимого спутника'
  | 'Шлюз вне зоны связи'
  | 'Разрыв между спутниками';
export interface Route {
  path: number[];
  km: number;
  reason: Reason;
}

const minElevation = Math.sin(10 * DEG);
// При одинаковой высоте двух спутников середина хорды ближе всего к Земле.
const horizon2 = 4 * (RADIUS ** 2 - EARTH ** 2);
const nodes = GATEWAY + sites.length;
type Graph = number[][];

function contacts(points: Vector[], tick: number, settings: Settings) {
  const active: number[] = [];
  const graph: Graph = Array.from({ length: nodes }, () => []);
  const limit = Math.min(horizon2, settings.range ** 2);
  for (let i = 0; i < PER_PLANE * settings.stage; i++) {
    if (failed(i, tick, settings)) continue;
    const sat = points[i];
    for (const peer of active) {
      if (distance2(sat, points[peer]) <= limit) {
        graph[i].push(peer);
        graph[peer].push(i);
      }
    }
    active.push(i);
    for (let g = GATEWAY; g < nodes; g++) {
      const site = points[g];
      const dot =
        sat[0] * site[0] + sat[1] * site[1] + sat[2] * site[2] - EARTH ** 2;
      if (dot >= minElevation * EARTH * Math.sqrt(distance2(sat, site))) {
        graph[g].push(i);
        graph[i].push(g);
      }
    }
  }
  return { graph, count: active.length };
}

// От одного шлюза строим дерево сразу для всех клиентов. Клиенты не ретранслируют сигнал.
function parents(graph: Graph, points: Vector[], byDistance: boolean) {
  const parent = new Int16Array(nodes).fill(-1);
  const cost = new Float64Array(nodes).fill(Infinity);
  cost[GATEWAY] = 0;
  const queue = [GATEWAY];
  while (queue.length) {
    if (byDistance) queue.sort((a, b) => cost[a] - cost[b]);
    const from = queue.shift()!;
    for (const to of graph[from]) {
      const next =
        cost[from] +
        (byDistance ? Math.sqrt(distance2(points[from], points[to])) : 1);
      if (next >= cost[to]) continue;
      if (to < GATEWAY && parent[to] === -1) queue.push(to);
      parent[to] = from;
      cost[to] = next;
    }
  }
  return parent;
}

function route(
  start: number,
  graph: Graph,
  points: Vector[],
  parent: Int16Array,
  previous?: Route,
): Route {
  if (parent[start] === -1) {
    const reason = !graph[start].length
      ? 'Нет видимого спутника'
      : !graph[GATEWAY].length
        ? 'Шлюз вне зоны связи'
        : 'Разрыв между спутниками';
    return { path: [], km: 0, reason };
  }
  let path = [start];
  if (
    previous?.path.length &&
    previous.path.every((id, i, all) => !i || graph[id].includes(all[i - 1]))
  ) {
    path = previous.path;
  } else {
    for (let id = start; id !== GATEWAY; id = parent[id]) path.push(parent[id]);
  }
  let km = 0;
  for (let i = 1; i < path.length; i++)
    km += Math.sqrt(distance2(points[path[i - 1]], points[path[i]]));
  return { path, km, reason: 'Связь есть' };
}

function summarize(routes: Route[]) {
  let connected = 0,
    visible = 0,
    maxGap = 0,
    gap = 0,
    hops = 0,
    changes = 0;
  const windows: { start: number; end: number }[] = [];
  let last = '';
  for (const [tick, r] of routes.entries()) {
    if (r.reason !== 'Нет видимого спутника') visible++;
    const key = r.path.join('/');
    if (key) {
      if (last && key !== last) changes++;
      connected++;
      gap = 0;
      hops += r.path.length - 1;
    } else {
      if (!gap) windows.push({ start: tick, end: tick });
      windows[windows.length - 1].end = tick + 1;
      maxGap = Math.max(maxGap, ++gap);
    }
    last = key;
  }
  return {
    routes,
    windows,
    maxGap: maxGap * STEP,
    changes,
    availability: connected / TICKS,
    visibility: visible / TICKS,
    meanHops: connected ? hops / connected : 0,
  };
}

export function simulate(settings: Settings) {
  const routes = clients.map((): Route[] => []);
  const counts: number[] = [];
  for (let tick = 0; tick < TICKS; tick++) {
    const points = positionsAt(tick * STEP, settings.phase);
    const { graph, count } = contacts(points, tick, settings);
    counts.push(count);
    const parent = parents(graph, points, settings.policy === 'distance');
    routes.forEach((list, i) => {
      const previous = settings.policy === 'stable' ? list.at(-1) : undefined;
      list.push(route(GATEWAY + 1 + i, graph, points, parent, previous));
    });
  }
  return { counts, reports: routes.map(summarize) };
}
export type Result = ReturnType<typeof simulate>;
