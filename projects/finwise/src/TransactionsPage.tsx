import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Button, Card, Heading, Input, Select, Text } from 'ui';

import {
  filterTransactions,
  formatMoney,
  transactionTotals,
  type TransactionFilters,
} from './finance';
import { TransactionTable } from './TransactionTable';

import type { FinWiseContext } from './App';

const initialFilters: TransactionFilters = {
  query: '',
  kind: '',
  accountId: '',
  categoryId: '',
};

const typeOptions = [
  { value: '', label: 'Все типы' },
  { value: 'income', label: 'Доход' },
  { value: 'expense', label: 'Расход' },
  { value: 'transfer', label: 'Перевод' },
];

export function TransactionsPage() {
  const { data, history, openOperation, confirmDeletion } =
    useOutletContext<FinWiseContext>();
  const [filters, setFilters] = useState(initialFilters);
  const visibleTransactions = filterTransactions(history, filters);
  const { income, expenses } = transactionTotals(visibleTransactions);
  const hasFilters = Object.values(filters).some(Boolean);
  const canAddOperation = data.accounts.some(({ active }) => active);
  const accountFilterOptions = [
    { value: '', label: 'Все счета' },
    ...data.accounts.map(({ id, name }) => ({ value: id, label: name })),
  ];
  const categoryFilterOptions = [
    { value: '', label: 'Все категории' },
    ...data.categories.map(({ id, name }) => ({ value: id, label: name })),
  ];

  function setFilter(key: keyof TransactionFilters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <>
      <header className="finwise__header">
        <Heading level={1} size="h2">
          История транзакций
        </Heading>
        <Button
          disabled={!canAddOperation}
          onClick={() => openOperation()}
          startIcon={<span aria-hidden="true">+</span>}
        >
          Добавить операцию
        </Button>
      </header>

      <Card>
        <div
          aria-label="Фильтры операций"
          className="finwise__filters"
          role="group"
        >
          <Input
            label="Поиск по названию"
            onChange={(event) => setFilter('query', event.target.value)}
            type="search"
            value={filters.query}
          />
          <Select
            label="Тип"
            onChange={(event) => setFilter('kind', event.target.value)}
            options={typeOptions}
            value={filters.kind}
          />
          <Select
            label="Счёт"
            onChange={(event) => setFilter('accountId', event.target.value)}
            options={accountFilterOptions}
            value={filters.accountId}
          />
          <Select
            label="Категория"
            onChange={(event) => setFilter('categoryId', event.target.value)}
            options={categoryFilterOptions}
            value={filters.categoryId}
          />
        </div>
        {hasFilters && (
          <Button
            className="finwise__reset"
            onClick={() => setFilters(initialFilters)}
            size="sm"
            variant="ghost"
          >
            Сбросить фильтры
          </Button>
        )}
        <dl
          aria-label="Итоги по найденным операциям"
          className="finwise__totals finwise__filter-totals"
        >
          <div>
            <dt>Доходы</dt>
            <dd className="finwise__income">{formatMoney(income)}</dd>
          </div>
          <div>
            <dt>Расходы</dt>
            <dd className="finwise__expense">{formatMoney(expenses)}</dd>
          </div>
          <div>
            <dt>Разница</dt>
            <dd>{formatMoney(income - expenses)}</dd>
          </div>
        </dl>
      </Card>

      <Card padding="none">
        <div className="finwise__section-heading">
          <Heading id="finwise-transaction-list" level={2} size="h3">
            Операции
          </Heading>
          <Text size="sm" tone="muted">
            {visibleTransactions.length.toLocaleString('ru-RU')} из{' '}
            {history.length.toLocaleString('ru-RU')}
          </Text>
        </div>
        <TransactionTable
          emptyMessage={
            hasFilters
              ? 'По заданным фильтрам ничего не найдено.'
              : 'Операций пока нет.'
          }
          headingId="finwise-transaction-list"
          renderActions={(transaction) => (
            <>
              <Button
                aria-label={`Изменить операцию «${transaction.title || 'Без названия'}»`}
                onClick={() => openOperation(transaction)}
                size="sm"
                variant="ghost"
              >
                Изменить
              </Button>
              <Button
                aria-label={`Удалить операцию «${transaction.title || 'Без названия'}»`}
                onClick={() => confirmDeletion(transaction)}
                size="sm"
                variant="ghost"
              >
                Удалить
              </Button>
            </>
          )}
          entries={visibleTransactions}
        />
      </Card>
    </>
  );
}
