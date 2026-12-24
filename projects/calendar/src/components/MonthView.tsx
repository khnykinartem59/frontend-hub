import {
  formatFullDate,
  getMonthGrid,
  WEEKDAYS_SHORT,
} from '../model/calendar';

import { EventChip } from './EventChip';

import type { CalendarEvent } from '../model/events';

interface MonthViewProps {
  date: string;
  eventsByDay: Map<string, CalendarEvent[]>;
  onSelectDate: (date: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
  selectedDate: string;
  today: string;
}

const MAX_CHIPS = 3;

export function MonthView({
  date,
  eventsByDay,
  onSelectDate,
  onSelectEvent,
  selectedDate,
  today,
}: MonthViewProps) {
  const days = getMonthGrid(date);

  return (
    <div className="calendar-month">
      <div className="calendar-month__weekdays">
        {WEEKDAYS_SHORT.map((weekday) => (
          <span aria-hidden="true" key={weekday}>
            {weekday}
          </span>
        ))}
      </div>
      <div className="calendar-month__grid">
        {days.map((day) => {
          const dayEvents = eventsByDay.get(day.date) ?? [];
          return (
            <div
              className="calendar-day"
              data-outside={!day.inMonth || undefined}
              data-selected={day.date === selectedDate || undefined}
              data-today={day.date === today || undefined}
              data-weekend={day.weekday >= 5 || undefined}
              key={day.date}
            >
              <button
                aria-current={day.date === today ? 'date' : undefined}
                aria-label={formatFullDate(day.date)}
                className="calendar-day__number"
                onClick={() => onSelectDate(day.date)}
                type="button"
              >
                {day.day}
              </button>
              <div className="calendar-day__events">
                {dayEvents.slice(0, MAX_CHIPS).map((event) => (
                  <EventChip
                    event={event}
                    key={event.id}
                    onSelect={onSelectEvent}
                  />
                ))}
                {dayEvents.length > MAX_CHIPS && (
                  <button
                    className="calendar-day__more"
                    onClick={() => onSelectDate(day.date)}
                    type="button"
                  >
                    +{dayEvents.length - MAX_CHIPS} ещё
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
