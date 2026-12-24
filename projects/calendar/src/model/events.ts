import { addDays, isValidDateKey, toDateKey } from './calendar';

import type { BadgeTone } from 'ui';

export type EventCategory = 'work' | 'personal' | 'meeting' | 'important';

export interface EventCategoryMeta {
  id: EventCategory;
  label: string;
  tone: BadgeTone;
}

export interface CalendarEvent {
  category: EventCategory;
  date: string;
  description: string;
  endTime: string;
  id: string;
  startTime: string;
  title: string;
}

export interface EventFilters {
  categories: EventCategory[];
  query: string;
}

export const EVENT_CATEGORIES: EventCategoryMeta[] = [
  { id: 'work', label: 'Работа', tone: 'accent' },
  { id: 'personal', label: 'Личное', tone: 'success' },
  { id: 'meeting', label: 'Встречи', tone: 'warning' },
  { id: 'important', label: 'Важное', tone: 'danger' },
];

export const STORAGE_KEY = 'frontend-hub-calendar-events';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isEventCategory(value: unknown): value is EventCategory {
  return EVENT_CATEGORIES.some((category) => category.id === value);
}

export function getCategoryMeta(category: EventCategory): EventCategoryMeta {
  return (
    EVENT_CATEGORIES.find((item) => item.id === category) ?? EVENT_CATEGORIES[0]
  );
}

export function createEventDraft(date: string): CalendarEvent {
  return {
    category: 'work',
    date,
    description: '',
    endTime: '10:00',
    id: '',
    startTime: '09:00',
    title: '',
  };
}

export function validateEvent(event: CalendarEvent): string | null {
  if (!event.title.trim()) return 'Введите название события.';
  if (!isValidDateKey(event.date)) return 'Выберите корректную дату.';
  if (event.startTime && !TIME_PATTERN.test(event.startTime)) {
    return 'Введите время начала в формате ЧЧ:ММ.';
  }
  if (event.endTime && !TIME_PATTERN.test(event.endTime)) {
    return 'Введите время окончания в формате ЧЧ:ММ.';
  }
  if (event.startTime && event.endTime && event.endTime <= event.startTime) {
    return 'Время окончания должно быть позже времени начала.';
  }
  if (!isEventCategory(event.category)) return 'Выберите категорию.';
  return null;
}

export function sortEvents(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    const startA = a.startTime || '00:00';
    const startB = b.startTime || '00:00';
    if (startA !== startB) return startA.localeCompare(startB);
    return a.title.localeCompare(b.title, 'ru');
  });
}

export function filterEvents(
  events: CalendarEvent[],
  filters: EventFilters,
): CalendarEvent[] {
  const query = filters.query.trim().toLocaleLowerCase('ru');
  return sortEvents(
    events.filter((event) => {
      if (!filters.categories.includes(event.category)) return false;
      if (!query) return true;
      return (
        event.title.toLocaleLowerCase('ru').includes(query) ||
        event.description.toLocaleLowerCase('ru').includes(query)
      );
    }),
  );
}

export function getEventsForDate(
  events: CalendarEvent[],
  date: string,
): CalendarEvent[] {
  return sortEvents(events.filter((event) => event.date === date));
}

export function getEventsForRange(
  events: CalendarEvent[],
  start: string,
  end: string,
): CalendarEvent[] {
  return sortEvents(
    events.filter((event) => event.date >= start && event.date <= end),
  );
}

export function getUpcomingEvents(
  events: CalendarEvent[],
  fromDate: string,
  limit: number,
): CalendarEvent[] {
  return sortEvents(events.filter((event) => event.date >= fromDate)).slice(
    0,
    limit,
  );
}

export function formatEventTime(event: CalendarEvent): string {
  if (!event.startTime) return 'Весь день';
  return event.endTime
    ? `${event.startTime}–${event.endTime}`
    : `с ${event.startTime}`;
}

function sanitizeEvent(value: unknown): CalendarEvent | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== 'string' ||
    typeof record.title !== 'string' ||
    typeof record.date !== 'string' ||
    !isValidDateKey(record.date) ||
    typeof record.description !== 'string' ||
    typeof record.startTime !== 'string' ||
    typeof record.endTime !== 'string' ||
    !isEventCategory(record.category)
  ) {
    return null;
  }
  return {
    category: record.category,
    date: record.date,
    description: record.description,
    endTime: record.endTime,
    id: record.id,
    startTime: record.startTime,
    title: record.title,
  };
}

export function parseStoredEvents(raw: string | null): CalendarEvent[] | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const events = parsed
      .map(sanitizeEvent)
      .filter((event): event is CalendarEvent => event !== null);
    return sortEvents(events);
  } catch {
    return null;
  }
}

export function createInitialEvents(today: string): CalendarEvent[] {
  return sortEvents([
    {
      category: 'meeting',
      date: today,
      description: 'Обсудить план на неделю и распределить задачи.',
      endTime: '10:30',
      id: 'demo-1',
      startTime: '10:00',
      title: 'Планёрка команды',
    },
    {
      category: 'work',
      date: today,
      description: 'Доработать интерфейс календаря и проверить адаптивность.',
      endTime: '13:00',
      id: 'demo-2',
      startTime: '11:30',
      title: 'Работа над проектом',
    },
    {
      category: 'personal',
      date: addDays(today, 1),
      description: 'Тренировка в парке.',
      endTime: '19:00',
      id: 'demo-3',
      startTime: '18:00',
      title: 'Пробежка',
    },
    {
      category: 'important',
      date: addDays(today, 3),
      description: 'Подготовить материалы к защите проекта.',
      endTime: '17:00',
      id: 'demo-4',
      startTime: '15:00',
      title: 'Дедлайн проекта',
    },
    {
      category: 'meeting',
      date: addDays(today, 6),
      description: 'Встреча с наставником.',
      endTime: '16:00',
      id: 'demo-5',
      startTime: '15:00',
      title: 'Созвон с ментором',
    },
  ]);
}

export function loadEvents(today: string): CalendarEvent[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const stored = parseStoredEvents(raw);
    if (stored) return stored;
    const initial = createInitialEvents(today);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  } catch {
    return createInitialEvents(today);
  }
}

export function saveEvents(events: CalendarEvent[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(sortEvents(events)),
    );
  } catch {
    return;
  }
}

export function createEventId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `event-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function eventsToDayMap(
  events: CalendarEvent[],
): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const event of sortEvents(events)) {
    const list = map.get(event.date) ?? [];
    list.push(event);
    map.set(event.date, list);
  }
  return map;
}

export function currentDateKey(): string {
  return toDateKey(new Date());
}
