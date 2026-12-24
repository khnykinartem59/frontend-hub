import { Input, Select } from 'ui';

import {
  amountInput,
  fieldText,
  isTransactionDate,
  localDate,
  optionsFor,
  parseTransactionAmount,
  type Transaction,
  type Transfer,
  type Workspace,
} from './finance';
import { EditDialog } from './FinWiseDialogs';
import {
  changeTransaction,
  changeTransfer,
  type WorkspaceChange,
} from './workspace';

interface TransactionDialogProps {
  transaction?: Transaction;
  data: Workspace;
  onClose: () => void;
  update: (change: WorkspaceChange) => string | null;
}

export function TransactionDialog({
  transaction,
  data,
  onClose,
  update,
}: TransactionDialogProps) {
  const today = localDate();
  const latestDate =
    transaction && transaction.date > today ? transaction.date : today;
  const accountOptions = optionsFor(data.accounts, transaction?.accountId);

  function save(fields: FormData) {
    const title = fieldText(fields, 'title');
    const amount = parseTransactionAmount(fieldText(fields, 'amount'));
    const date = fieldText(fields, 'date') || today;
    const accountId = fieldText(fields, 'account');
    const categoryId = fieldText(fields, 'category') || null;
    const kind = fieldText(fields, 'kind') === 'income' ? 'income' : 'expense';

    if (
      amount === null ||
      !isTransactionDate(date) ||
      date > latestDate ||
      !accountId
    ) {
      return 'Проверьте сумму, дату и счёт.';
    }

    const item = {
      id: transaction?.id ?? crypto.randomUUID(),
      title,
      amount,
      date,
      kind,
      accountId,
      categoryId,
    } satisfies Transaction;
    return update((current) =>
      changeTransaction(current, item, Boolean(transaction)),
    );
  }

  return (
    <EditDialog
      onClose={onClose}
      onSave={save}
      title={transaction ? 'Редактировать операцию' : 'Новая операция'}
    >
      <Input
        defaultValue={transaction?.title}
        label="Название"
        maxLength={100}
        name="title"
      />
      <div className="finwise-form__grid">
        <Select
          defaultValue={transaction?.kind ?? 'expense'}
          label="Тип операции"
          name="kind"
          options={[
            { label: 'Расход', value: 'expense' },
            { label: 'Доход', value: 'income' },
          ]}
        />
        <Input
          defaultValue={
            transaction ? amountInput(transaction.amount) : undefined
          }
          label="Сумма, ₽"
          min="0.01"
          name="amount"
          required
          step="0.01"
          type="number"
        />
        <Input
          defaultValue={transaction?.date ?? today}
          label="Дата"
          max={latestDate}
          name="date"
          type="date"
        />
        <Select
          defaultValue={
            transaction?.accountId ?? accountOptions[0]?.value ?? ''
          }
          label="Счёт"
          name="account"
          options={accountOptions}
          placeholder="Выберите счёт"
          required
        />
        <Select
          defaultValue={transaction?.categoryId ?? ''}
          label="Категория"
          name="category"
          options={[
            { value: '', label: 'Без категории' },
            ...optionsFor(data.categories, transaction?.categoryId),
          ]}
        />
      </div>
    </EditDialog>
  );
}

interface TransferDialogProps {
  transfer?: Transfer;
  data: Workspace;
  onClose: () => void;
  update: (change: WorkspaceChange) => string | null;
}

export function TransferDialog({
  transfer,
  data,
  onClose,
  update,
}: TransferDialogProps) {
  function save(fields: FormData) {
    const amount = parseTransactionAmount(fieldText(fields, 'amount'));
    const fromId = fieldText(fields, 'from');
    const toId = fieldText(fields, 'to');
    if (amount === null || !fromId || !toId)
      return 'Укажите два счёта и сумму перевода.';

    const item = {
      id: transfer?.id ?? crypto.randomUUID(),
      amount,
      date: transfer?.date ?? localDate(),
      fromId,
      toId,
    };
    return update((current) =>
      changeTransfer(current, item, Boolean(transfer)),
    );
  }

  return (
    <EditDialog
      onClose={onClose}
      onSave={save}
      submitLabel={transfer ? 'Сохранить' : 'Перевести'}
      title={transfer ? 'Редактировать перевод' : 'Перевод между счетами'}
    >
      <div className="finwise-form__grid">
        <Select
          defaultValue={transfer?.fromId ?? ''}
          label="Со счёта"
          name="from"
          options={optionsFor(data.accounts, transfer?.fromId)}
          placeholder="Выберите счёт"
          required
        />
        <Select
          defaultValue={transfer?.toId ?? ''}
          label="На счёт"
          name="to"
          options={optionsFor(data.accounts, transfer?.toId)}
          placeholder="Выберите счёт"
          required
        />
      </div>
      <Input
        defaultValue={transfer ? amountInput(transfer.amount) : undefined}
        label="Сумма, ₽"
        min="0.01"
        name="amount"
        required
        step="0.01"
        type="number"
      />
    </EditDialog>
  );
}
