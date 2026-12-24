import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge, Button, Checkbox, Divider, Heading, Text } from 'ui';

import {
  addMonths,
  formatFullDate,
  formatShortDate,
  getMonthGrid,
  WEEKDAYS_SHORT,
} from '../model/calendar';
import {
  EVENT_CATEGORIES,
  formatEventTime,
  getCategoryMeta,
  getUpcomingEvents,
} from '../model/events';

import type { CalendarEvent, EventCategory } from '../model/events';

interface SidebarProps {
  activeCategories: EventCategory[];
  date: string;
  events: CalendarEvent[];
  eventCount: number;
  onSelectDate: (date: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
  onToggleCategory: (category: EventCategory) => void;
  selectedDate: string;
  today: string;
}

export function Sidebar({
  activeCategories,
  date,
  events,
  eventCount,
  onSelectDate,
  onSelectEvent,
  onToggleCategory,
  selectedDate,
  today,
}: SidebarProps) {
  const miniDays = getMonthGrid(date);
  const upcoming = getUpcomingEvents(events, today, 5);

  return (
    <aside aria-label="Навигация и фильтры" className="calendar__sidebar">
      <section className="calendar-sidebar__section">
        <div className="calendar-sidebar__heading">
          <Heading level={2} size="h3">
            Мини-календарь
          </Heading>
          <div className="calendar-sidebar__arrows">
            <Button
              aria-label="Предыдущий месяц в мини-календаре"
              onClick={() => onSelectDate(addMonths(date, -1))}
              size="sm"
              startIcon={<ChevronLeft size={14} aria-hidden="true" />}
              variant="ghost"
            />
            <Button
              aria-label="Следующий месяц в мини-календаре"
              onClick={() => onSelectDate(addMonths(date, 1))}
              size="sm"
              startIcon={<ChevronRight size={14} aria-hidden="true" />}
              variant="ghost"
            />
          </div>
        </div>
        <div className="calendar-mini">
          <div className="calendar-mini__weekdays">
            {WEEKDAYS_SHORT.map((weekday) => (
              <span aria-hidden="true" key={weekday}>
                {weekday}
              </span>
            ))}
          </div>
          <div className="calendar-mini__grid">
            {miniDays.map((day) => (
              <button
                aria-current={day.date === today ? 'date' : undefined}
                aria-label={formatFullDate(day.date)}
                className="calendar-mini__day"
                data-outside={!day.inMonth || undefined}
                data-selected={day.date === selectedDate || undefined}
                data-today={day.date === today || undefined}
                key={day.date}
                onClick={() => onSelectDate(day.date)}
                type="button"
              >
                {day.day}
              </button>
            ))}
          </div>
        </div>
      </section>

      <Divider />

      <section className="calendar-sidebar__section">
        <div className="calendar-sidebar__heading">
          <Heading level={2} size="h3">
            Категории
          </Heading>
          <Badge tone="accent">{eventCount}</Badge>
        </div>
        <div className="calendar-sidebar__categories">
          {EVENT_CATEGORIES.map((category) => {
            const count = events.filter(
              (event) => event.category === category.id,
            ).length;
            return (
              <div className="calendar-category" key={category.id}>
                <Checkbox
                  checked={activeCategories.includes(category.id)}
                  data-category={category.id}
                  label={category.label}
                  onChange={() => onToggleCategory(category.id)}
                />
                <span className="calendar-category__count">{count}</span>
              </div>
            );
          })}
        </div>
      </section>

      <Divider />

      <section className="calendar-sidebar__section">
        <Heading level={2} size="h3">
          Ближайшие события
        </Heading>
        {upcoming.length === 0 ? (
          <Text size="sm" tone="secondary">
            Пока нет запланированных событий.
          </Text>
        ) : (
          <ul className="calendar-upcoming">
            {upcoming.map((event) => {
              const category = getCategoryMeta(event.category);
              return (
                <li key={event.id}>
                  <button
                    className="calendar-upcoming__item"
                    data-category={event.category}
                    onClick={() => onSelectEvent(event)}
                    type="button"
                  >
                    <span className="calendar-upcoming__meta">
                      {formatShortDate(event.date)} · {formatEventTime(event)}
                    </span>
                    <span className="calendar-upcoming__title">
                      {event.title}
                    </span>
                    <Badge tone={category.tone}>{category.label}</Badge>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </aside>
  );
}
