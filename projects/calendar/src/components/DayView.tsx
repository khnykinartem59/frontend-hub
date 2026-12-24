import { Plus } from 'lucide-react';
import { Button, Text } from 'ui';

import { formatFullDate, parseDateKey, WEEKDAYS_LONG } from '../model/calendar';
import { formatEventTime, getCategoryMeta } from '../model/events';

import { EventChip } from './EventChip';

import type { CalendarEvent } from '../model/events';

interface DayViewProps {
  date: string;
  events: CalendarEvent[];
  onCreate: (date: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
  today: string;
}

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

function parseMinutes(time: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function eventPosition(event: CalendarEvent) {
  const start = parseMinutes(event.startTime) ?? 9 * 60;
  const end = parseMinutes(event.endTime) ?? Math.min(start + 60, 24 * 60);
  const top = (start / (24 * 60)) * 100;
  const height = Math.max(((end - start) / (24 * 60)) * 100, 3.5);
  return { top: `${top}%`, height: `${Math.min(height, 100 - top)}%` };
}

export function DayView({
  date,
  events,
  onCreate,
  onSelectEvent,
  today,
}: DayViewProps) {
  const weekday = WEEKDAYS_LONG[(parseDateKey(date).getDay() + 6) % 7];
  const allDayEvents = events.filter((event) => !event.startTime);
  const timedEvents = events.filter((event) => Boolean(event.startTime));

  return (
    <div className="calendar-day-view" data-today={date === today || undefined}>
      <header className="calendar-day-view__header">
        <div>
          <Text size="sm" tone="accent" weight="semibold">
            {weekday}
          </Text>
          <Text size="lg" weight="semibold">
            {formatFullDate(date)}
          </Text>
        </div>
        <Button
          onClick={() => onCreate(date)}
          size="sm"
          startIcon={<Plus size={16} aria-hidden="true" />}
          variant="secondary"
        >
          Добавить на день
        </Button>
      </header>

      {allDayEvents.length > 0 && (
        <div className="calendar-day-view__all-day">
          <span className="calendar-day-view__all-day-label">Весь день</span>
          <div className="calendar-day-view__all-day-list">
            {allDayEvents.map((event) => (
              <EventChip
                className="calendar-event--block"
                event={event}
                key={event.id}
                onSelect={onSelectEvent}
              />
            ))}
          </div>
        </div>
      )}

      <div className="calendar-day-view__timeline">
        <div aria-hidden="true" className="calendar-day-view__hours">
          {HOURS.map((hour) => (
            <span key={hour}>{String(hour).padStart(2, '0')}:00</span>
          ))}
        </div>
        <div className="calendar-day-view__lane">
          {HOURS.map((hour) => (
            <div className="calendar-day-view__hour-line" key={hour} />
          ))}
          {timedEvents.map((event) => (
            <div
              className="calendar-day-view__event"
              data-category={event.category}
              key={`${event.id}-details`}
              style={eventPosition(event)}
            >
              <button
                aria-label={`${event.title}, ${formatEventTime(event)}, ${getCategoryMeta(event.category).label}`}
                className="calendar-day-view__event-button"
                onClick={() => onSelectEvent(event)}
                type="button"
              >
                <span className="calendar-day-view__event-time">
                  {formatEventTime(event)}
                </span>
                <span className="calendar-day-view__event-title">
                  {event.title}
                </span>
                {event.description && (
                  <span className="calendar-day-view__event-description">
                    {event.description}
                  </span>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
