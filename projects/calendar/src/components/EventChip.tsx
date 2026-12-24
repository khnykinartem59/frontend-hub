import { getCategoryMeta, formatEventTime } from '../model/events';

import type { CalendarEvent } from '../model/events';

interface EventChipProps {
  className?: string;
  event: CalendarEvent;
  onSelect: (event: CalendarEvent) => void;
  showTime?: boolean;
}

export function EventChip({
  className,
  event,
  onSelect,
  showTime = true,
}: EventChipProps) {
  const category = getCategoryMeta(event.category);

  return (
    <button
      aria-label={`${event.title}, ${formatEventTime(event)}, ${category.label}`}
      className={className ? `calendar-event ${className}` : 'calendar-event'}
      data-category={event.category}
      onClick={(clickEvent) => {
        clickEvent.stopPropagation();
        onSelect(event);
      }}
      type="button"
    >
      <span aria-hidden="true" className="calendar-event__dot" />
      <span className="calendar-event__text">
        {showTime && event.startTime && (
          <span className="calendar-event__time">{event.startTime}</span>
        )}
        <span className="calendar-event__title">{event.title}</span>
      </span>
    </button>
  );
}
