import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTheme } from 'ui';

import { CalendarToolbar } from './components/CalendarToolbar';
import { DayView } from './components/DayView';
import { EventDialog } from './components/EventDialog';
import { MonthView } from './components/MonthView';
import { Sidebar } from './components/Sidebar';
import { WeekView } from './components/WeekView';
import {
  addDays,
  addMonths,
  normalizeDateKey,
  todayKey,
} from './model/calendar';
import {
  createEventDraft,
  createEventId,
  EVENT_CATEGORIES,
  eventsToDayMap,
  filterEvents,
  loadEvents,
  saveEvents,
} from './model/events';
import './calendar.css';

import type { CalendarView } from './model/calendar';
import type { CalendarEvent, EventCategory } from './model/events';

const VIEWS: CalendarView[] = ['month', 'week', 'day'];

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
    target.isContentEditable
  );
}

export function App() {
  const today = todayKey();
  const [searchParams, setSearchParams] = useSearchParams();
  const { resolvedTheme, setTheme } = useTheme();

  const rawView = searchParams.get('view');
  const view: CalendarView = VIEWS.includes(rawView as CalendarView)
    ? (rawView as CalendarView)
    : 'month';
  const date = normalizeDateKey(searchParams.get('date')) ?? today;

  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    loadEvents(today),
  );
  const [activeCategories, setActiveCategories] = useState<EventCategory[]>(
    EVENT_CATEGORIES.map((category) => category.id),
  );
  const [query, setQuery] = useState('');
  const [dialogEvent, setDialogEvent] = useState<CalendarEvent | null>(null);

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  const updateUrl = useCallback(
    (nextView: CalendarView, nextDate: string) => {
      setSearchParams({ view: nextView, date: nextDate }, { replace: true });
    },
    [setSearchParams],
  );

  const handleViewChange = useCallback(
    (nextView: CalendarView) => updateUrl(nextView, date),
    [date, updateUrl],
  );

  const handleSelectDate = useCallback(
    (nextDate: string) => updateUrl(view, nextDate),
    [updateUrl, view],
  );

  const handleNavigate = useCallback(
    (direction: -1 | 1) => {
      const nextDate =
        view === 'month'
          ? addMonths(date, direction)
          : addDays(date, direction * (view === 'week' ? 7 : 1));
      updateUrl(view, nextDate);
    },
    [date, updateUrl, view],
  );

  const handleToday = useCallback(
    () => updateUrl(view, today),
    [today, updateUrl, view],
  );

  const handleCreate = useCallback(
    (eventDate: string = date) => setDialogEvent(createEventDraft(eventDate)),
    [date],
  );

  const handleSave = useCallback((event: CalendarEvent) => {
    setEvents((current) =>
      event.id
        ? current.map((item) => (item.id === event.id ? event : item))
        : [...current, { ...event, id: createEventId() }],
    );
    setDialogEvent(null);
  }, []);

  const handleDelete = useCallback((id: string) => {
    setEvents((current) => current.filter((item) => item.id !== id));
    setDialogEvent(null);
  }, []);

  const toggleCategory = useCallback((category: EventCategory) => {
    setActiveCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        dialogEvent ||
        isEditableTarget(event.target) ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleNavigate(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNavigate(1);
      } else if (event.key.toLowerCase() === 't') {
        handleToday();
      } else if (event.key.toLowerCase() === 'n') {
        handleCreate();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialogEvent, handleCreate, handleNavigate, handleToday]);

  const filteredEvents = useMemo(
    () => filterEvents(events, { categories: activeCategories, query }),
    [activeCategories, events, query],
  );
  const eventsByDay = useMemo(
    () => eventsToDayMap(filteredEvents),
    [filteredEvents],
  );

  return (
    <section aria-label="Календарь" className="calendar">
      <CalendarToolbar
        date={date}
        onCreate={() => handleCreate()}
        onNavigate={handleNavigate}
        onQueryChange={setQuery}
        onToday={handleToday}
        onToggleTheme={toggleTheme}
        onViewChange={handleViewChange}
        query={query}
        resolvedTheme={resolvedTheme}
        view={view}
      />

      <div className="calendar__layout">
        <div className="calendar__main">
          {view === 'month' && (
            <MonthView
              date={date}
              eventsByDay={eventsByDay}
              onSelectDate={handleSelectDate}
              onSelectEvent={setDialogEvent}
              selectedDate={date}
              today={today}
            />
          )}
          {view === 'week' && (
            <WeekView
              date={date}
              eventsByDay={eventsByDay}
              onCreate={handleCreate}
              onSelectEvent={setDialogEvent}
              today={today}
            />
          )}
          {view === 'day' && (
            <DayView
              date={date}
              events={eventsByDay.get(date) ?? []}
              onCreate={handleCreate}
              onSelectEvent={setDialogEvent}
              today={today}
            />
          )}
        </div>

        <Sidebar
          activeCategories={activeCategories}
          date={date}
          events={filteredEvents}
          eventCount={filteredEvents.length}
          onSelectDate={handleSelectDate}
          onSelectEvent={setDialogEvent}
          onToggleCategory={toggleCategory}
          selectedDate={date}
          today={today}
        />
      </div>

      {dialogEvent && (
        <EventDialog
          event={dialogEvent}
          onClose={() => setDialogEvent(null)}
          onDelete={handleDelete}
          onSave={handleSave}
        />
      )}
    </section>
  );
}
