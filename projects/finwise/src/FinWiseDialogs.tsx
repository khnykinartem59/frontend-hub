import { useState, type FormEvent, type ReactNode } from 'react';
import { Button, Modal, Stack, Text } from 'ui';

interface EditDialogProps {
  title: string;
  description?: string;
  submitLabel?: string;
  children: ReactNode;
  onClose: () => void;
  onSave: (fields: FormData) => string | null;
}

export function EditDialog({
  title,
  description,
  submitLabel = 'Сохранить',
  children,
  onClose,
  onSave,
}: EditDialogProps) {
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = onSave(new FormData(event.currentTarget));
    if (result === null) onClose();
    else setError(result);
  }

  return (
    <Modal description={description} onClose={onClose} open title={title}>
      <form onSubmit={submit}>
        <Stack>
          {children}
          {error && (
            <Text className="finwise-form__error" role="alert">
              {error}
            </Text>
          )}
          <div className="finwise-form__actions">
            <Button onClick={onClose} variant="ghost">
              Отмена
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </div>
        </Stack>
      </form>
    </Modal>
  );
}

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => string | null;
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  danger = false,
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  const [error, setError] = useState<string | null>(null);
  return (
    <Modal description={description} onClose={onClose} open title={title}>
      <Stack>
        {error && (
          <Text className="finwise-form__error" role="alert">
            {error}
          </Text>
        )}
        <div className="finwise-form__actions">
          <Button onClick={onClose} variant="secondary">
            Отмена
          </Button>
          <Button
            onClick={() => {
              const result = onConfirm();
              if (result === null) onClose();
              else setError(result);
            }}
            variant={danger ? 'danger' : 'primary'}
          >
            {confirmLabel}
          </Button>
        </div>
      </Stack>
    </Modal>
  );
}
