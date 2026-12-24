import {
  ChevronLeft,
  ChevronRight,
  Moon,
  Plus,
  Search,
  Sun,
} from 'lucide-react';
import { Button, Heading, Input, Segment, SegmentedControl, Text } from 'ui';

import { getPeriodTitle } from '../model/calendar';

import type { CalendarView } from '../model/calendar';

interface CalendarToolbarProps {
  date: string;
  onCreate: () => void;
  onNavigate: (direction: -1 | 1) => void;
  onQueryChange: (query: string) => void;
  onToday: () => void;
  onToggleTheme: () => void;
  onViewChange: (view: CalendarView) => void;
  query: string;
  resolvedTheme: 'dark' | 'light';
  view: CalendarView;
}

const VIEWS: { id: CalendarView; label: string }[] = [
  { id: 'month', label: 'Месяц' },
  { id: 'week', label: 'Неделя' },
  { id: 'day', label: 'День' },
];

const STEP_LABEL: Record<CalendarView, string> = {
  month: 'месяц',
  week: 'неделю',
  day: 'день',
};

export function CalendarToolbar({
  date,
  onCreate,
  onNavigate,
  onQueryChange,
  onToday,
  onToggleTheme,
  onViewChange,
  query,
  resolvedTheme,
  view,
}: CalendarToolbarProps) {
  return (
    <header className="calendar__header">
      <div className="calendar__title-row">
        <div>
          <Heading level={1} size="h1">
            Календарь
          </Heading>
          <Text size="sm" tone="secondary">
            Планируйте дела и события в удобном масштабе
          </Text>
        </div>
        <div className="calendar__header-actions">
          <Button
            aria-label={
              resolvedTheme === 'dark'
                ? 'Включить светлую тему'
                : 'Включить тёмную тему'
            }
            onClick={onToggleTheme}
            size="sm"
            startIcon={
              resolvedTheme === 'dark' ? (
                <Sun size={16} aria-hidden="true" />
              ) : (
                <Moon size={16} aria-hidden="true" />
              )
            }
            variant="ghost"
          >
            {resolvedTheme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          </Button>
          <Button
            onClick={onCreate}
            size="sm"
            startIcon={<Plus size={16} aria-hidden="true" />}
            variant="primary"
          >
            Создать событие
          </Button>
        </div>
      </div>

      <div className="calendar__toolbar">
        <div className="calendar__navigation">
          <Button
            aria-label={`Предыдущий ${STEP_LABEL[view]}`}
            onClick={() => onNavigate(-1)}
            size="sm"
            startIcon={<ChevronLeft size={16} aria-hidden="true" />}
            variant="secondary"
          />
          <Button
            aria-label={`Следующий ${STEP_LABEL[view]}`}
            onClick={() => onNavigate(1)}
            size="sm"
            startIcon={<ChevronRight size={16} aria-hidden="true" />}
            variant="secondary"
          />
          <Button onClick={onToday} size="sm" variant="ghost">
            Сегодня
          </Button>
          <Heading className="calendar__period" level={2} size="h2">
            {getPeriodTitle(date, view)}
          </Heading>
        </div>

        <div className="calendar__controls">
          <Input
            aria-label="Поиск событий"
            className="calendar__search"
            leadingIcon={<Search size={16} aria-hidden="true" />}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Поиск событий"
            type="search"
            value={query}
          />
          <SegmentedControl label="Масштаб календаря">
            {VIEWS.map((item) => (
              <Segment
                active={view === item.id}
                key={item.id}
                onClick={() => onViewChange(item.id)}
              >
                {item.label}
              </Segment>
            ))}
          </SegmentedControl>
        </div>
      </div>
    </header>
  );
}
