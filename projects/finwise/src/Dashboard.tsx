import { Link, useOutletContext } from 'react-router-dom';
import { Button, Card, Heading, Text } from 'ui';

import { accountTypes, formatMoney, summarizeWorkspace } from './finance';
import { GoalProgress } from './GoalProgress';
import { TransactionTable } from './TransactionTable';

import type { FinWiseContext } from './App';

export function Dashboard() {
  const { data, history, openOperation } = useOutletContext<FinWiseContext>();
  const summary = summarizeWorkspace(data);
  const activeGoals = data.goals.filter((goal) => !goal.done);
  const canAddOperation = data.accounts.some(({ active }) => active);
  const chartSlices: string[] = [];
  let chartOffset = 0;
  for (const category of summary.categories) {
    const end = chartOffset + (category.amount / summary.expenses) * 100;
    chartSlices.push(`${category.color} ${chartOffset}% ${end}%`);
    chartOffset = end;
  }

  return (
    <>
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
          disabled={!canAddOperation}
          onClick={() => openOperation()}
          startIcon={<span aria-hidden="true">+</span>}
        >
          Добавить расход
        </Button>
      </header>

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
              По активным счетам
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
          {summary.expenses === 0 ? (
            <Text className="finwise__empty" size="sm" tone="muted">
              Пока нет расходов для диаграммы.
            </Text>
          ) : (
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
          )}
        </Card>
      </div>

      <Card className="finwise__transactions" padding="none">
        <div className="finwise__section-heading finwise__section-heading--with-action">
          <div>
            <Heading id="finwise-transactions" level={2} size="h3">
              Последние операции
            </Heading>
            <Text size="sm" tone="muted">
              Операции по всем счетам
            </Text>
          </div>
          <Link
            className="fh-button fh-button--secondary fh-button--sm"
            to="transactions"
          >
            Вся история
          </Link>
        </div>
        <TransactionTable
          headingId="finwise-transactions"
          entries={history.slice(0, 5)}
        />
      </Card>

      <div className="finwise__details">
        <Card>
          <div className="finwise__record-heading">
            <Heading level={2} size="h3">
              Счета
            </Heading>
            <Link
              className="fh-button fh-button--ghost fh-button--sm"
              to="accounts"
            >
              К счетам
            </Link>
          </div>
          {summary.accounts.length === 0 && (
            <Text className="finwise__empty" size="sm" tone="muted">
              Активных счетов пока нет.
            </Text>
          )}
          <ul className="finwise__accounts">
            {summary.accounts.map((account) => (
              <li key={account.id}>
                <div>
                  <strong>{account.name}</strong>
                  <Text size="xs" tone="muted">
                    {accountTypes[account.type]}
                  </Text>
                </div>
                <strong>{formatMoney(account.balance)}</strong>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <div className="finwise__record-heading">
            <Heading level={2} size="h3">
              Финансовые цели
            </Heading>
            <Link
              className="fh-button fh-button--ghost fh-button--sm"
              to="goals"
            >
              К целям
            </Link>
          </div>
          {activeGoals.length === 0 && (
            <Text className="finwise__empty" size="sm" tone="muted">
              Активных целей пока нет.
            </Text>
          )}
          <ul className="finwise__goals">
            {activeGoals.map((goal) => (
              <li key={goal.id}>
                <strong>{goal.title}</strong>
                <GoalProgress goal={goal} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
