import { Plus } from 'lucide-react';

import { formatFullDate, getWeekDays, WEEKDAYS_SHORT } from '../model/calendar';

import { EventChip } from './EventChip';

import type { CalendarEvent } from '../model/events';

interface WeekViewProps {
  date: string;
  eventsByDay: Map<string, CalendarEvent[]>;
  onCreate: (date: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
  today: string;
}

export function WeekView({
  date,
  eventsByDay,
  onCreate,
  onSelectEvent,
  today,
}: WeekViewProps) {
  const days = getWeekDays(date);

  return (
    <div className="calendar-week">
      {days.map((day, index) => {
        const dayEvents = eventsByDay.get(day.date) ?? [];
        return (
          <section
            aria-label={formatFullDate(day.date)}
            className="calendar-week__column"
            data-today={day.date === today || undefined}
            data-weekend={day.weekday >= 5 || undefined}
            key={day.date}
          >
            <header className="calendar-week__header">
              <span className="calendar-week__weekday">
                {WEEKDAYS_SHORT[index]}
              </span>
              <span className="calendar-week__number">{day.day}</span>
              <button
                aria-label={`Создать событие на ${formatFullDate(day.date)}`}
                className="calendar-week__add"
                onClick={() => onCreate(day.date)}
                type="button"
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </header>
            <div className="calendar-week__events">
              {dayEvents.length === 0 ? (
                <span className="calendar-empty-note">Нет событий</span>
              ) : (
                dayEvents.map((event) => (
                  <EventChip
                    className="calendar-event--block"
                    event={event}
                    key={event.id}
                    onSelect={onSelectEvent}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
