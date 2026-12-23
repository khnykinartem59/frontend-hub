import { useOutletContext } from 'react-router-dom';
import { Text } from 'ui';

import { formatDate, formatMoney, type HistoryEntry } from './finance';

import type { FinWiseContext } from './App';
import type { ReactNode } from 'react';

interface TransactionTableProps {
  headingId: string;
  entries: HistoryEntry[];
  emptyMessage?: string;
  renderActions?: (entry: HistoryEntry) => ReactNode;
}

export function TransactionTable({
  headingId,
  entries,
  emptyMessage = 'Операций пока нет.',
  renderActions,
}: TransactionTableProps) {
  const { data } = useOutletContext<FinWiseContext>();
  const accounts = new Map(data.accounts.map(({ id, name }) => [id, name]));
  const categories = new Map(data.categories.map(({ id, name }) => [id, name]));

  if (!entries.length) {
    return (
      <Text
        className="finwise__table-empty"
        role="status"
        size="sm"
        tone="muted"
      >
        {emptyMessage}
      </Text>
    );
  }

  return (
    <table aria-labelledby={headingId} className="finwise__table">
      <thead>
        <tr>
          <th scope="col">Операция</th>
          <th scope="col">Дата</th>
          <th scope="col">Сумма</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.id}>
            <td>
              <strong>{entry.title || 'Без названия'}</strong>
              <span className="finwise__transaction-meta">
                {entry.kind === 'transfer'
                  ? 'Перевод между счетами'
                  : [
                      entry.kind === 'income' ? 'Доход' : 'Расход',
                      entry.categoryId
                        ? categories.get(entry.categoryId)
                        : 'Без категории',
                      accounts.get(entry.accountId),
                    ].join(' · ')}
              </span>
              {renderActions && (
                <div className="finwise__row-actions">
                  {renderActions(entry)}
                </div>
              )}
            </td>
            <td>
              <time dateTime={entry.date}>{formatDate(entry.date)}</time>
            </td>
            <td
              className={
                entry.kind === 'income' ? 'finwise__income' : undefined
              }
            >
              {entry.kind === 'expense'
                ? '−'
                : entry.kind === 'income'
                  ? '+'
                  : ''}
              {formatMoney(entry.amount)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
