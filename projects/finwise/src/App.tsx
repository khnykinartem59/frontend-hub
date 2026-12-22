import { useState } from 'react';
import { Button, Card, Heading, Text } from 'ui';

import { ExpenseDialog } from './ExpenseDialog';
import {
  accounts,
  categories,
  demoGoals,
  demoTransactions,
  formatDate,
  formatMoney,
  loadExpenses,
  saveExpenses,
  summarizeTransactions,
  type Expense,
} from './finance';
import './finwise.css';

export function App() {
  const [expenses, setExpenses] = useState(loadExpenses);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);

  const transactions = [...expenses, ...demoTransactions].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const summary = summarizeTransactions(transactions);
  const chartSlices: string[] = [];
  let chartOffset = 0;
  for (const category of summary.categories) {
    const end = chartOffset + (category.amount / summary.expenses) * 100;
    chartSlices.push(`${category.color} ${chartOffset}% ${end}%`);
    chartOffset = end;
  }

  function addExpense(expense: Expense) {
    const nextExpenses = [expense, ...expenses];
    setExpenses(nextExpenses);
    setStorageFailed(!saveExpenses(nextExpenses));
    setExpenseDialogOpen(false);
  }

  return (
    <section aria-labelledby="finwise-title" className="finwise">
      <header className="finwise__header">
        <div>
          <Heading id="finwise-title" level={1} size="h2">
            FinWise
          </Heading>
          <Text size="sm" tone="muted">
            Панель управления
          </Text>
        </div>
        <Button
          onClick={() => setExpenseDialogOpen(true)}
          startIcon={<span aria-hidden="true">+</span>}
        >
          Добавить расход
        </Button>
      </header>

      {storageFailed && (
        <Text className="finwise__notice" role="status" size="sm">
          Хранилище браузера недоступно. Расход останется в списке до
          перезагрузки страницы.
        </Text>
      )}

      <div className="finwise__overview">
        <Card className="finwise__balance" padding="lg">
          <div className="finwise__balance-content">
            <Heading level={2} size="h3">
              Общий баланс
            </Heading>
            <p className="finwise__balance-value">
              {formatMoney(summary.balance)}
            </p>
            <Text size="sm" tone="muted">
              По всем счетам
            </Text>
          </div>

          <dl className="finwise__totals">
            <div>
              <dt>Доходы</dt>
              <dd className="finwise__income">
                +{formatMoney(summary.income)}
              </dd>
            </div>
            <div>
              <dt>Расходы</dt>
              <dd className="finwise__expense">
                −{formatMoney(summary.expenses)}
              </dd>
            </div>
            <div>
              <dt>Разница</dt>
              <dd>{formatMoney(summary.income - summary.expenses)}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <Heading level={2} size="h3">
            Расходы по категориям
          </Heading>
          <div className="finwise__breakdown">
            <div
              aria-hidden="true"
              className="finwise__chart"
              style={{
                backgroundImage: `conic-gradient(${chartSlices.join(', ')})`,
              }}
            >
              <div className="finwise__chart-center">
                <span>Итого</span>
                <strong>{formatMoney(summary.expenses)}</strong>
              </div>
            </div>
            <ul
              aria-label="Суммы расходов по категориям"
              className="finwise__legend"
            >
              {summary.categories.map((category) => (
                <li key={category.id}>
                  <span className="finwise__category-name">
                    <span
                      aria-hidden="true"
                      className="finwise__dot"
                      style={{ backgroundColor: category.color }}
                    />
                    {category.name}
                  </span>
                  <strong>{formatMoney(category.amount)}</strong>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <Card className="finwise__transactions" padding="none">
        <div className="finwise__section-heading">
          <Heading id="finwise-transactions" level={2} size="h3">
            История транзакций
          </Heading>
          <Text size="sm" tone="muted">
            Операции по всем счетам
          </Text>
        </div>
        <table
          aria-labelledby="finwise-transactions"
          className="finwise__table"
        >
          <thead>
            <tr>
              <th scope="col">Операция</th>
              <th scope="col">Дата</th>
              <th scope="col">Сумма</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>
                  <strong>{transaction.title}</strong>
                  <span className="finwise__transaction-meta">
                    {transaction.kind === 'expense'
                      ? categories[transaction.categoryId].name
                      : 'Доход'}
                    {' · '}
                    {accounts[transaction.accountId].name}
                  </span>
                </td>
                <td>
                  <time dateTime={transaction.date}>
                    {formatDate(transaction.date)}
                  </time>
                </td>
                <td
                  className={
                    transaction.kind === 'income'
                      ? 'finwise__income'
                      : undefined
                  }
                >
                  {transaction.kind === 'expense' ? '−' : '+'}
                  {formatMoney(transaction.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="finwise__details">
        <Card>
          <Heading level={2} size="h3">
            Счета
          </Heading>
          <ul className="finwise__accounts">
            {summary.accounts.map((account) => (
              <li key={account.id}>
                <div>
                  <strong>{account.name}</strong>
                  <Text size="xs" tone="muted">
                    {account.description}
                  </Text>
                </div>
                <strong>{formatMoney(account.balance)}</strong>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <Heading level={2} size="h3">
            Финансовые цели
          </Heading>
          <ul className="finwise__goals">
            {demoGoals.map((goal) => (
              <li key={goal.title}>
                <strong>{goal.title}</strong>
                <progress
                  aria-label={goal.title}
                  max={goal.target}
                  value={goal.saved}
                />
                <Text size="xs" tone="muted">
                  {formatMoney(goal.saved)} из {formatMoney(goal.target)}
                </Text>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {expenseDialogOpen && (
        <ExpenseDialog
          onClose={() => setExpenseDialogOpen(false)}
          onSave={addExpense}
        />
      )}
    </section>
  );
}
