import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
});
after(() => server.close());

const calendar = await server.ssrLoadModule('/src/model/calendar.ts');
const events = await server.ssrLoadModule('/src/model/events.ts');

test('проверка ISO-дат учитывает високосные годы', () => {
  assert.equal(calendar.isValidDateKey('2024-02-29'), true);
  assert.equal(calendar.isValidDateKey('2025-02-29'), false);
  assert.equal(calendar.isValidDateKey('2024-13-01'), false);
  assert.equal(calendar.isValidDateKey('2024-4-01'), false);
  assert.equal(
    calendar.toDateKey(calendar.parseDateKey('2026-12-24')),
    '2026-12-24',
  );
});

test('сетка месяца начинается с понедельника и содержит 42 дня', () => {
  const grid = calendar.getMonthGrid('2024-02-10');
  assert.equal(grid.length, 42);
  assert.equal(grid[0].date, '2024-01-29');
  assert.equal(grid[0].weekday, 0);
  assert.equal(grid[41].date, '2024-03-10');
  assert.equal(grid.filter((day) => day.inMonth).length, 29);
  assert.equal(grid.find((day) => day.date === '2024-02-01').weekday, 3);
});

test('прибавление месяцев ограничивает день последним числом месяца', () => {
  assert.equal(calendar.addMonths('2024-01-31', 1), '2024-02-29');
  assert.equal(calendar.addMonths('2025-01-31', 1), '2025-02-28');
  assert.equal(calendar.addMonths('2024-02-29', 12), '2025-02-28');
  assert.equal(calendar.addDays('2024-02-28', 1), '2024-02-29');
});

test('начало недели — понедельник, включая воскресенье', () => {
  assert.equal(calendar.startOfWeek('2026-12-27'), '2026-12-21');
  assert.equal(calendar.startOfWeek('2026-12-21'), '2026-12-21');
  assert.equal(calendar.getWeekDays('2026-12-24')[0].date, '2026-12-21');
  assert.equal(calendar.getWeekDays('2026-12-24')[6].date, '2026-12-27');
});

test('заголовок периода отображается по-русски для всех режимов', () => {
  assert.equal(calendar.getPeriodTitle('2026-12-24', 'month'), 'Декабрь 2026');
  assert.equal(
    calendar.getPeriodTitle('2026-12-24', 'week'),
    '21–27 декабря 2026',
  );
  assert.match(
    calendar.getPeriodTitle('2026-12-24', 'day'),
    /^24 декабря 2026, четверг$/,
  );
  assert.equal(calendar.getMonthTitle('2026-01-05'), 'Январь 2026');
});

function makeEvent(overrides) {
  return {
    category: 'work',
    date: '2026-12-24',
    description: '',
    endTime: '11:00',
    id: 'a',
    startTime: '10:00',
    title: 'Событие',
    ...overrides,
  };
}

test('события сортируются по дате, времени и названию', () => {
  const result = events.sortEvents([
    makeEvent({ id: 'b', date: '2026-12-25', startTime: '08:00' }),
    makeEvent({ id: 'c', title: 'Второе', startTime: '09:00' }),
    makeEvent({ id: 'd', title: 'Первое', startTime: '09:00' }),
  ]);
  assert.deepEqual(
    result.map((event) => event.id),
    ['c', 'd', 'b'],
  );
});

test('фильтр по поиску и категориям работает без учёта регистра', () => {
  const list = [
    makeEvent({ id: '1', title: 'Планёрка', category: 'meeting' }),
    makeEvent({
      id: '2',
      title: 'Отчёт',
      description: 'Финансы',
      category: 'work',
    }),
    makeEvent({ id: '3', title: 'Прогулка', category: 'personal' }),
  ];
  const allCategories = events.EVENT_CATEGORIES.map((item) => item.id);
  assert.deepEqual(
    events
      .filterEvents(list, { categories: allCategories, query: 'ПЛАН' })
      .map((event) => event.id),
    ['1'],
  );
  assert.deepEqual(
    events.filterEvents(list, { categories: [], query: '' }),
    [],
  );
  assert.deepEqual(
    events
      .filterEvents(list, { categories: ['work'], query: 'финансы' })
      .map((event) => event.id),
    ['2'],
  );
  assert.deepEqual(
    events
      .filterEvents(list, { categories: ['meeting', 'personal'], query: '' })
      .map((event) => event.id),
    ['1', '3'],
  );
});

test('диапазон и ближайшие события учитывают границы дат', () => {
  const list = [
    makeEvent({ id: '1', date: '2026-12-20' }),
    makeEvent({ id: '2', date: '2026-12-24' }),
    makeEvent({ id: '3', date: '2026-12-27' }),
    makeEvent({ id: '4', date: '2026-12-28' }),
  ];
  assert.deepEqual(
    events
      .getEventsForRange(list, '2026-12-21', '2026-12-27')
      .map((event) => event.id),
    ['2', '3'],
  );
  assert.deepEqual(
    events.getUpcomingEvents(list, '2026-12-24', 2).map((event) => event.id),
    ['2', '3'],
  );
  assert.equal(events.getEventsForDate(list, '2026-12-24').length, 1);
});

test('валидация события проверяет название, дату и время', () => {
  assert.equal(events.validateEvent(makeEvent()), null);
  assert.match(events.validateEvent(makeEvent({ title: '  ' })), /название/);
  assert.match(events.validateEvent(makeEvent({ date: '2025-02-29' })), /дату/);
  assert.match(
    events.validateEvent(makeEvent({ startTime: '25:00' })),
    /начала/,
  );
  assert.match(
    events.validateEvent(makeEvent({ endTime: '09:00' })),
    /окончания/,
  );
});

test('разбор сохранённых данных отбрасывает битые записи', () => {
  assert.equal(events.parseStoredEvents('{bad json'), null);
  assert.equal(events.parseStoredEvents('{}'), null);
  const parsed = events.parseStoredEvents(
    JSON.stringify([
      makeEvent({ id: 'valid' }),
      { id: 'broken', date: '2025-02-29', title: 'Плохое' },
      null,
    ]),
  );
  assert.deepEqual(
    parsed.map((event) => event.id),
    ['valid'],
  );
});

test('карта событий по дням группирует и сортирует события', () => {
  const map = events.eventsToDayMap([
    makeEvent({ id: '2', startTime: '12:00' }),
    makeEvent({ id: '1', startTime: '09:00' }),
    makeEvent({ id: '3', date: '2026-12-25' }),
  ]);
  assert.equal(map.size, 2);
  assert.deepEqual(
    (map.get('2026-12-24') ?? []).map((event) => event.id),
    ['1', '2'],
  );
});

test('стартовые события создаются относительно текущей даты', () => {
  const initial = events.createInitialEvents('2026-12-24');
  assert.ok(initial.length >= 4);
  assert.ok(initial.every((event) => calendar.isValidDateKey(event.date)));
  assert.ok(initial.some((event) => event.date === '2026-12-24'));
});
