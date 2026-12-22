import { useState, type FormEvent } from 'react';
import { Button, Input, Modal, Select, Stack, Text } from 'ui';

import {
  accounts,
  categories,
  isAccountId,
  isCategoryId,
  isTransactionDate,
  localDate,
  type Expense,
} from './finance';

const accountOptions = Object.entries(accounts).map(([value, { name }]) => ({
  value,
  label: name,
}));
const categoryOptions = Object.entries(categories).map(([value, { name }]) => ({
  value,
  label: name,
}));

interface ExpenseDialogProps {
  onClose: () => void;
  onSave: (expense: Expense) => void;
}

export function ExpenseDialog({ onClose, onSave }: ExpenseDialogProps) {
  const [date] = useState(localDate);
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const title = String(fields.get('title') ?? '').trim();
    const amount = Math.round(Number(fields.get('amount')) * 100);
    const expenseDate = String(fields.get('date') ?? '');
    const accountId = String(fields.get('account') ?? '');
    const categoryId = String(fields.get('category') ?? '');

    if (
      !title ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      !isTransactionDate(expenseDate) ||
      !isAccountId(accountId) ||
      !isCategoryId(categoryId)
    ) {
      setError('Проверьте название, сумму, дату, счёт и категорию.');
      return;
    }

    onSave({
      id: crypto.randomUUID(),
      title,
      amount,
      date: expenseDate,
      kind: 'expense',
      accountId,
      categoryId,
    });
  }

  return (
    <Modal onClose={onClose} open title="Новый расход">
      <form onSubmit={handleSubmit}>
        <Stack>
          <Input label="Название" maxLength={80} name="title" required />
          <div className="finwise-form__grid">
            <Input
              label="Сумма, ₽"
              min="0.01"
              name="amount"
              required
              step="0.01"
              type="number"
            />
            <Input
              defaultValue={date}
              label="Дата"
              name="date"
              required
              type="date"
            />
            <Select
              defaultValue="food"
              label="Категория"
              name="category"
              options={categoryOptions}
              required
            />
            <Select
              defaultValue="card"
              label="Счёт"
              name="account"
              options={accountOptions}
              required
            />
          </div>
          {error && (
            <Text className="finwise-form__error" role="alert">
              {error}
            </Text>
          )}
          <div className="finwise-form__actions">
            <Button onClick={onClose} variant="ghost">
              Отмена
            </Button>
            <Button type="submit">Сохранить расход</Button>
          </div>
        </Stack>
      </form>
    </Modal>
  );
}
