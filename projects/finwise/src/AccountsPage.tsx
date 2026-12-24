import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Heading,
  Input,
  Select,
  Text,
} from 'ui';

import {
  accountBalances,
  accountTypes,
  amountInput,
  fieldText,
  formatMoney,
  parseTransactionAmount,
  type Account,
} from './finance';
import { ConfirmDialog, EditDialog } from './FinWiseDialogs';
import { changeAccount, removeAccount, toggleAccount } from './workspace';

import type { FinWiseContext } from './App';

type AccountSummary = Account & { balance: number };
type AccountDialog =
  | { action: 'edit'; account?: AccountSummary }
  | { action: 'delete'; account: AccountSummary };

const typeOptions = Object.entries(accountTypes).map(([value, label]) => ({
  value,
  label,
}));

export function AccountsPage() {
  const { data, update, openTransfer } = useOutletContext<FinWiseContext>();
  const [dialog, setDialog] = useState<AccountDialog | null>(null);
  const accounts = accountBalances(data);
  const total = accounts.reduce(
    (sum, account) => sum + (account.active ? account.balance : 0),
    0,
  );
  const canTransfer = accounts.filter(({ active }) => active).length >= 2;
  const selected = dialog?.account;

  function save(fields: FormData) {
    const name = fieldText(fields, 'name');
    const balance = parseTransactionAmount(fieldText(fields, 'balance'), 0);
    const type = fieldText(fields, 'type');
    if (
      !name ||
      balance === null ||
      (type !== 'cash' && type !== 'card' && type !== 'other')
    ) {
      return 'Укажите название, тип счёта и корректный баланс.';
    }

    return update((current) =>
      changeAccount(
        current,
        {
          id: selected?.id ?? crypto.randomUUID(),
          name,
          type,
          active: fields.has('active'),
        },
        balance,
        Boolean(selected),
      ),
    );
  }

  return (
    <>
      <header className="finwise__header">
        <Heading level={1} size="h2">
          Счета
        </Heading>
        <div className="finwise__row-actions">
          <Button
            disabled={!canTransfer}
            onClick={openTransfer}
            variant="secondary"
          >
            Перевод между счетами
          </Button>
          <Button onClick={() => setDialog({ action: 'edit' })}>
            Добавить счёт
          </Button>
        </div>
      </header>
      <Card>
        <Heading level={2} size="h3">
          Баланс активных счетов
        </Heading>
        <p className="finwise__balance-value">{formatMoney(total)}</p>
        {!canTransfer && (
          <Text size="sm" tone="muted">
            Для перевода нужны два активных счёта.
          </Text>
        )}
      </Card>

      {accounts.length === 0 ? (
        <Card>
          <Text tone="muted">
            Счетов пока нет. Добавьте счёт, чтобы записывать операции.
          </Text>
        </Card>
      ) : (
        <ul className="finwise__record-list">
          {accounts.map((account) => (
            <li key={account.id}>
              <Card>
                <div className="finwise__record-heading">
                  <Heading level={2} size="h3">
                    {account.name}
                  </Heading>
                  <Badge>{account.active ? 'Активен' : 'Скрыт'}</Badge>
                </div>
                <Text size="sm" tone="muted">
                  {accountTypes[account.type]}
                </Text>
                <p className="finwise__record-amount">
                  {formatMoney(account.balance)}
                </p>
                <div className="finwise__row-actions">
                  <Button
                    onClick={() => setDialog({ action: 'edit', account })}
                    size="sm"
                    variant="ghost"
                  >
                    Изменить
                  </Button>
                  <Button
                    onClick={() =>
                      update((current) => toggleAccount(current, account.id))
                    }
                    size="sm"
                    variant="ghost"
                  >
                    {account.active ? 'Скрыть' : 'Показать'}
                  </Button>
                  <Button
                    onClick={() => setDialog({ action: 'delete', account })}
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
          title={selected ? 'Редактировать счёт' : 'Новый счёт'}
        >
          <Input
            defaultValue={selected?.name}
            label="Название"
            maxLength={100}
            name="name"
            required
          />
          <div className="finwise-form__grid">
            <Select
              defaultValue={selected?.type ?? 'card'}
              label="Тип счёта"
              name="type"
              options={typeOptions}
            />
            <Input
              defaultValue={amountInput(selected?.balance ?? 0)}
              label="Баланс, ₽"
              min="0"
              name="balance"
              required
              step="0.01"
              type="number"
            />
          </div>
          <Checkbox
            defaultChecked={selected?.active ?? true}
            label="Активный счёт"
            name="active"
          />
        </EditDialog>
      )}

      {dialog?.action === 'delete' && (
        <ConfirmDialog
          confirmLabel="Удалить счёт"
          danger
          description="Счёт и связанные операции исчезнут из истории. Остатки остальных счетов сохранятся."
          onClose={() => setDialog(null)}
          onConfirm={() =>
            update((current) => removeAccount(current, dialog.account.id))
          }
          title={`Удалить счёт «${dialog.account.name}»?`}
        />
      )}
    </>
  );
}
