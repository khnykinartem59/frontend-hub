import { useState } from 'react';
import { Button, Input, Modal, Select, Stack } from 'ui';

import { EVENT_CATEGORIES, validateEvent } from '../model/events';

import type { CalendarEvent, EventCategory } from '../model/events';
import type { FormEvent } from 'react';

interface EventDialogProps {
  event: CalendarEvent;
  onClose: () => void;
  onDelete: (id: string) => void;
  onSave: (event: CalendarEvent) => void;
}

const CATEGORY_OPTIONS = EVENT_CATEGORIES.map((category) => ({
  label: category.label,
  value: category.id,
}));

export function EventDialog({
  event,
  onClose,
  onDelete,
  onSave,
}: EventDialogProps) {
  const [draft, setDraft] = useState(event);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(draft.id);

  function update<K extends keyof CalendarEvent>(
    field: K,
    value: CalendarEvent[K],
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError(null);
  }

  const handleSubmit = (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault();
    const validationError = validateEvent(draft);
    if (validationError) {
      setError(validationError);
      return;
    }
    onSave(draft);
  };

  return (
    <Modal
      description={
        isEditing
          ? 'Измените детали события или удалите его.'
          : 'Заполните детали нового события.'
      }
      footer={
        <div className="calendar-dialog__footer">
          {isEditing && (
            <Button onClick={() => onDelete(draft.id)} variant="danger">
              Удалить
            </Button>
          )}
          <Button onClick={onClose} variant="ghost">
            Отмена
          </Button>
          <Button form="calendar-event-form" type="submit">
            Сохранить
          </Button>
        </div>
      }
      onClose={onClose}
      open
      title={isEditing ? 'Редактировать событие' : 'Новое событие'}
    >
      <form
        className="calendar-dialog__form"
        id="calendar-event-form"
        onSubmit={handleSubmit}
      >
        <Stack gap="md">
          <Input
            label="Название"
            onChange={(changeEvent) =>
              update('title', changeEvent.target.value)
            }
            placeholder="Например, встреча с командой"
            required
            value={draft.title}
          />
          <div className="calendar-dialog__row">
            <Input
              label="Дата"
              onChange={(changeEvent) =>
                update('date', changeEvent.target.value)
              }
              required
              type="date"
              value={draft.date}
            />
            <Select
              label="Категория"
              onChange={(changeEvent) =>
                update('category', changeEvent.target.value as EventCategory)
              }
              options={CATEGORY_OPTIONS}
              value={draft.category}
            />
          </div>
          <div className="calendar-dialog__row">
            <Input
              label="Начало"
              onChange={(changeEvent) =>
                update('startTime', changeEvent.target.value)
              }
              type="time"
              value={draft.startTime}
            />
            <Input
              label="Окончание"
              onChange={(changeEvent) =>
                update('endTime', changeEvent.target.value)
              }
              type="time"
              value={draft.endTime}
            />
          </div>
          <Input
            label="Описание"
            onChange={(changeEvent) =>
              update('description', changeEvent.target.value)
            }
            placeholder="Необязательно"
            value={draft.description}
          />
          {error && (
            <p className="calendar-dialog__error" role="alert">
              {error}
            </p>
          )}
        </Stack>
      </form>
    </Modal>
  );
}
