export type CalendarView = 'month' | 'week' | 'day';

export interface CalendarDay {
  date: string;
  day: number;
  inMonth: boolean;
  month: number;
  weekday: number;
  year: number;
}

const MONTHS_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export const WEEKDAYS_LONG = [
  'понедельник',
  'вторник',
  'среда',
  'четверг',
  'пятница',
  'суббота',
  'воскресенье',
];

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDateKey(value: string): boolean {
  const match = ISO_DATE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function toDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(value: string): Date {
  const match = ISO_DATE.exec(value);
  if (!match || !isValidDateKey(value)) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function todayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

export function normalizeDateKey(value: string | null): string | null {
  return value && isValidDateKey(value) ? value : null;
}

export function addDays(value: string, days: number): string {
  const date = parseDateKey(value);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function addMonths(value: string, months: number): string {
  const date = parseDateKey(value);
  const year = date.getFullYear();
  const target = new Date(year, date.getMonth() + months, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return toDateKey(target);
}

export function startOfWeek(value: string): string {
  const date = parseDateKey(value);
  const offset = (date.getDay() + 6) % 7;
  return addDays(value, -offset);
}

export function getWeekDays(value: string): CalendarDay[] {
  const first = startOfWeek(value);
  return Array.from({ length: 7 }, (_, index) =>
    createCalendarDay(addDays(first, index), true),
  );
}

export function getMonthGrid(value: string): CalendarDay[] {
  const date = parseDateKey(value);
  const firstOfMonth = toDateKey(
    new Date(date.getFullYear(), date.getMonth(), 1),
  );
  const gridStart = startOfWeek(firstOfMonth);
  return Array.from({ length: 42 }, (_, index) =>
    createCalendarDay(addDays(gridStart, index), true),
  ).map((day) => ({
    ...day,
    inMonth:
      day.year === date.getFullYear() && day.month === date.getMonth() + 1,
  }));
}

function createCalendarDay(value: string, inMonth: boolean): CalendarDay {
  const date = parseDateKey(value);
  return {
    date: value,
    day: date.getDate(),
    inMonth,
    month: date.getMonth() + 1,
    weekday: (date.getDay() + 6) % 7,
    year: date.getFullYear(),
  };
}

export function getMonthTitle(value: string): string {
  const date = parseDateKey(value);
  return `${MONTHS_NOMINATIVE[date.getMonth()]} ${date.getFullYear()}`;
}

export function getPeriodTitle(value: string, view: CalendarView): string {
  const date = parseDateKey(value);
  if (view === 'month') return getMonthTitle(value);

  if (view === 'week') {
    const first = parseDateKey(startOfWeek(value));
    const last = parseDateKey(addDays(startOfWeek(value), 6));
    if (first.getMonth() === last.getMonth()) {
      return `${first.getDate()}–${last.getDate()} ${MONTHS_GENITIVE[last.getMonth()]} ${last.getFullYear()}`;
    }
    if (first.getFullYear() === last.getFullYear()) {
      return `${first.getDate()} ${MONTHS_GENITIVE[first.getMonth()]} – ${last.getDate()} ${MONTHS_GENITIVE[last.getMonth()]} ${last.getFullYear()}`;
    }
    return `${first.getDate()} ${MONTHS_GENITIVE[first.getMonth()]} ${first.getFullYear()} – ${last.getDate()} ${MONTHS_GENITIVE[last.getMonth()]} ${last.getFullYear()}`;
  }

  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}, ${WEEKDAYS_LONG[(date.getDay() + 6) % 7]}`;
}

export function formatShortDate(value: string): string {
  const date = parseDateKey(value);
  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()].slice(0, 3)}`;
}

export function formatFullDate(value: string): string {
  const date = parseDateKey(value);
  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

export function isWeekend(value: string): boolean {
  return parseDateKey(value).getDay() % 6 === 0;
}
