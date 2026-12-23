import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  Heading,
  Input,
  Segment,
  SegmentedControl,
  Text,
} from 'ui';

import {
  amountInput,
  fieldText,
  isTransactionDate,
  localDate,
  parseTransactionAmount,
  type Goal,
} from './finance';
import { ConfirmDialog, EditDialog } from './FinWiseDialogs';
import { GoalProgress } from './GoalProgress';
import { changeGoal, completeGoal, removeGoal, topUpGoal } from './workspace';

import type { FinWiseContext } from './App';

type GoalDialog =
  | { action: 'edit'; goal?: Goal }
  | { action: 'topup' | 'done' | 'delete'; goal: Goal };

const goalFilters = [
  { value: 'active', label: 'Активные' },
  { value: 'done', label: 'Завершённые' },
  { value: 'all', label: 'Все' },
] as const;

export function GoalsPage() {
  const { data, update } = useOutletContext<FinWiseContext>();
  const [dialog, setDialog] = useState<GoalDialog | null>(null);
  const [filter, setFilter] =
    useState<(typeof goalFilters)[number]['value']>('active');
  const today = localDate();
  const selected = dialog?.goal;
  const earliestDeadline =
    selected?.deadline && selected.deadline < today ? selected.deadline : today;
  const goals = data.goals.filter(
    (goal) => filter === 'all' || goal.done === (filter === 'done'),
  );

  function save(fields: FormData) {
    const title = fieldText(fields, 'title');
    const target = parseTransactionAmount(fieldText(fields, 'target'));
    const saved = parseTransactionAmount(fieldText(fields, 'saved'), 0);
    const deadline = fieldText(fields, 'deadline');
    if (
      !title ||
      target === null ||
      saved === null ||
      (deadline &&
        (!isTransactionDate(deadline) || deadline < earliestDeadline))
    ) {
      return 'Проверьте название, суммы и срок цели.';
    }

    return update((current) =>
      changeGoal(
        current,
        {
          id: selected?.id ?? crypto.randomUUID(),
          title,
          target,
          saved,
          deadline,
        },
        Boolean(selected),
      ),
    );
  }

  return (
    <>
      <header className="finwise__header">
        <Heading level={1} size="h2">
          Финансовые цели
        </Heading>
        <Button onClick={() => setDialog({ action: 'edit' })}>
          Добавить цель
        </Button>
      </header>
      <SegmentedControl className="finwise__goal-filters" label="Статус целей">
        {goalFilters.map(({ value, label }) => (
          <Segment
            active={filter === value}
            key={value}
            onClick={() => setFilter(value)}
          >
            {label}
          </Segment>
        ))}
      </SegmentedControl>
      {goals.length === 0 ? (
        <Card>
          <Text tone="muted">В этой группе пока нет целей.</Text>
        </Card>
      ) : (
        <ul className="finwise__record-list">
          {goals.map((goal) => (
            <li key={goal.id}>
              <Card>
                <div className="finwise__record-heading">
                  <Heading level={2} size="h3">
                    {goal.title}
                  </Heading>
                  <Badge>{goal.done ? 'Завершена' : 'Активна'}</Badge>
                </div>
                <GoalProgress goal={goal} />
                <div className="finwise__row-actions">
                  {!goal.done && (
                    <>
                      <Button
                        disabled={goal.saved >= goal.target}
                        onClick={() => setDialog({ action: 'topup', goal })}
                        size="sm"
                      >
                        Пополнить
                      </Button>
                      <Button
                        onClick={() => setDialog({ action: 'done', goal })}
                        size="sm"
                        variant="secondary"
                      >
                        Завершить
                      </Button>
                    </>
                  )}
                  <Button
                    onClick={() => setDialog({ action: 'edit', goal })}
                    size="sm"
                    variant="ghost"
                  >
                    Изменить
                  </Button>
                  <Button
                    onClick={() => setDialog({ action: 'delete', goal })}
                    size="sm"
                    variant="ghost"
                  >
                    Удалить
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {dialog?.action === 'edit' && (
        <EditDialog
          onClose={() => setDialog(null)}
          onSave={save}
          title={selected ? 'Редактировать цель' : 'Новая цель'}
        >
          <Input
            defaultValue={selected?.title}
            label="Название"
            maxLength={100}
            name="title"
            required
          />
          <div className="finwise-form__grid">
            <Input
              defaultValue={selected ? amountInput(selected.target) : undefined}
              label="Целевая сумма, ₽"
              min="0.01"
              name="target"
              required
              step="0.01"
              type="number"
            />
            <Input
              defaultValue={amountInput(selected?.saved ?? 0)}
              label="Уже накоплено, ₽"
              min="0"
              name="saved"
              required
              step="0.01"
              type="number"
            />
            <Input
              defaultValue={selected?.deadline}
              label="Срок"
              min={earliestDeadline}
              name="deadline"
              type="date"
            />
          </div>
        </EditDialog>
      )}
      {dialog?.action === 'topup' && (
        <EditDialog
          description="Пополнение изменит сумму накоплений цели. Остатки счетов сохранятся."
          onClose={() => setDialog(null)}
          onSave={(fields) => {
            const amount = parseTransactionAmount(fieldText(fields, 'amount'));
            if (amount === null) return 'Укажите сумму пополнения.';
            return update((current) =>
              topUpGoal(current, dialog.goal.id, amount),
            );
          }}
          submitLabel="Пополнить"
          title={`Пополнить цель «${dialog.goal.title}»`}
        >
          <Input
            label="Сумма, ₽"
            min="0.01"
            name="amount"
            required
            step="0.01"
            type="number"
          />
        </EditDialog>
      )}
      {dialog?.action === 'done' && (
        <ConfirmDialog
          confirmLabel="Завершить цель"
          description="Цель перейдёт в завершённые. Если накоплено меньше плана, сумма цели будет отмечена как достигнутая."
          onClose={() => setDialog(null)}
          onConfirm={() =>
            update((current) => completeGoal(current, dialog.goal.id))
          }
          title={`Завершить цель «${dialog.goal.title}»?`}
        />
      )}
      {dialog?.action === 'delete' && (
        <ConfirmDialog
          confirmLabel="Удалить цель"
          danger
          description="Цель и её прогресс будут удалены."
          onClose={() => setDialog(null)}
          onConfirm={() =>
            update((current) => removeGoal(current, dialog.goal.id))
          }
          title={`Удалить цель «${dialog.goal.title}»?`}
        />
      )}
    </>
  );
}
