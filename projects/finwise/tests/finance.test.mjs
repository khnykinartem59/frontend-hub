import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath, URL } from 'node:url';

import { createServer } from 'vite';

const expense = {
  id: 'legacy-expense',
  title: 'Билет на поезд',
  amount: 42_550,
  date: '2025-03-05',
  accountId: 'cash',
  kind: 'expense',
  categoryId: 'transport',
};

const income = {
  id: 'new-income',
  title: 'Возврат за билет',
  amount: 75_005,
  date: '2025-03-06',
  accountId: 'card',
  kind: 'income',
  categoryId: null,
};

const transfer = {
  id: 'move',
  amount: 10_000,
  date: '2025-03-07',
  fromId: 'card',
  toId: 'cash',
};

let server;
let finance;
let operations;
let data;

before(async () => {
  server = await createServer({
    root: fileURLToPath(new URL('../', import.meta.url)),
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  [finance, operations, data] = await Promise.all([
    server.ssrLoadModule('/src/finance.ts'),
    server.ssrLoadModule('/src/workspace.ts'),
    server.ssrLoadModule('/src/storage.ts'),
  ]);
});

after(async () => {
  await server?.close();
});

test('итоги и остатки пересчитываются, внутренние переводы не считаются доходом и расходом', () => {
  const workspace = {
    ...finance.createDemoWorkspace(),
    transactions: [expense, income],
  };
  const initial = finance.summarizeWorkspace(workspace);
  const updated = operations.changeTransfer(workspace, transfer, false);
  const summary = finance.summarizeWorkspace(updated);

  assert.equal(summary.income, 75_005);
  assert.equal(summary.expenses, 42_550);
  assert.equal(summary.balance, 7_192_497);
  assert.equal(summary.balance, initial.balance);
  assert.equal(
    summary.accounts.find(({ id }) => id === 'cash').balance,
    817_450,
  );
  assert.deepEqual(
    summary.categories.map(({ id, amount }) => [id, amount]),
    [['transport', 42_550]],
  );
});

test('редактирование и отмена перевода меняют два остатка за одну операцию', () => {
  const start = finance.createDemoWorkspace();
  assert.match(
    operations.changeTransfer(start, { ...transfer, toId: 'card' }, false),
    /разных/,
  );
  assert.match(
    operations.changeTransfer(
      start,
      { ...transfer, amount: 99_000_000 },
      false,
    ),
    /недостаточно/,
  );

  const first = operations.changeTransfer(start, transfer, false);
  const edited = operations.changeTransfer(
    first,
    { ...transfer, amount: 25_000, fromId: 'savings' },
    true,
  );
  assert.equal(edited.transfers.length, 1);
  assert.equal(edited.transfers[0].fromId, 'savings');
  assert.equal(
    finance.summarizeWorkspace(edited).balance,
    finance.summarizeWorkspace(start).balance,
  );
  assert.deepEqual(operations.removeTransfer(edited, transfer.id), start);
});

test('изменение остатка счёта сохраняет историю, скрытие меняет только активный баланс', () => {
  const start = finance.createDemoWorkspace();
  const account = start.accounts.find(({ id }) => id === 'cash');
  const edited = operations.changeAccount(start, account, 123_400, true);
  assert.equal(
    finance.accountBalances(edited).find(({ id }) => id === 'cash').balance,
    123_400,
  );
  assert.deepEqual(edited.transactions, start.transactions);
  const hidden = operations.toggleAccount(edited, 'cash');
  assert.equal(
    finance.summarizeWorkspace(edited).balance -
      finance.summarizeWorkspace(hidden).balance,
    123_400,
  );
  assert.equal(
    finance.optionsFor(hidden.accounts).some(({ value }) => value === 'cash'),
    false,
  );
  assert.equal(
    finance
      .optionsFor(hidden.accounts, 'cash')
      .some(({ value }) => value === 'cash'),
    true,
  );
});

test('при удалении счёта сохраняется остаток другого счёта из перевода', () => {
  const start = finance.createDemoWorkspace();
  const updated = operations.changeTransfer(start, transfer, false);
  const removed = operations.removeAccount(updated, 'card');

  assert.equal(removed.transfers.length, 0);
  assert.ok(
    removed.transactions.every(({ accountId }) => accountId !== 'card'),
  );
  assert.equal(
    finance.accountBalances(removed).find(({ id }) => id === 'cash').balance,
    finance.accountBalances(updated).find(({ id }) => id === 'cash').balance,
  );
});

test('удаление категории оставляет операцию и переводит её в некатегоризированные', () => {
  const start = { ...finance.createDemoWorkspace(), transactions: [expense] };
  const result = operations.removeCategory(start, 'transport');

  assert.equal(result.transactions[0].categoryId, null);
  assert.equal(
    finance.summarizeWorkspace(result).categories[0].amount,
    expense.amount,
  );
  assert.equal(
    finance.summarizeWorkspace(result).categories[0].name,
    'Без категории',
  );
});

test('операция не может сделать остаток отрицательным', () => {
  const start = { ...finance.createDemoWorkspace(), transactions: [] };
  assert.match(
    operations.changeTransaction(start, { ...expense, amount: 900_000 }, false),
    /недостаточно/,
  );

  const addedIncome = operations.changeTransaction(
    start,
    { ...income, amount: 100_000, accountId: 'cash' },
    false,
  );
  const spent = operations.changeTransaction(
    addedIncome,
    { ...expense, amount: 900_000 },
    false,
  );
  assert.match(operations.removeTransaction(spent, income.id), /недостаточно/);
  assert.deepEqual(
    operations.removeTransaction(spent, expense.id),
    addedIncome,
  );
});

test('пополнение цели не списывает деньги со счёта, завершение меняет её статус', () => {
  const start = finance.createDemoWorkspace();
  const goal = {
    id: 'trip',
    title: 'Отпуск',
    target: 200_000,
    saved: 0,
    deadline: '',
  };
  const created = operations.changeGoal(start, goal, false);
  const funded = operations.topUpGoal(created, goal.id, 50_000);
  const complete = operations.completeGoal(funded, goal.id);

  assert.equal(funded.goals.find(({ id }) => id === goal.id).saved, 50_000);
  assert.equal(complete.goals.find(({ id }) => id === goal.id).saved, 200_000);
  assert.equal(complete.goals.find(({ id }) => id === goal.id).done, true);
  assert.deepEqual(
    finance.accountBalances(complete),
    finance.accountBalances(start),
  );
  assert.match(operations.topUpGoal(complete, goal.id, 100), /нельзя/);
  assert.equal(
    operations
      .removeGoal(complete, goal.id)
      .goals.some(({ id }) => id === goal.id),
    false,
  );
});

test('поиск нечувствителен к регистру, фильтры применяются вместе, перевод связан с обоими счетами', () => {
  const filters = {
    query: '  БИЛЕТ ',
    kind: '',
    accountId: '',
    categoryId: '',
  };
  const transactions = [expense, income];
  assert.deepEqual(
    finance.filterTransactions(transactions, filters),
    transactions,
  );
  assert.deepEqual(
    finance.filterTransactions(transactions, {
      ...filters,
      kind: 'income',
      accountId: 'card',
    }),
    [income],
  );
  assert.deepEqual(
    finance.filterTransactions(transactions, {
      ...filters,
      categoryId: 'transport',
    }),
    [expense],
  );
  assert.deepEqual(
    finance.filterTransactions(transactions, {
      ...filters,
      kind: 'income',
      categoryId: 'transport',
    }),
    [],
  );
  const history = finance.buildHistory({
    ...finance.createDemoWorkspace(),
    transfers: [transfer],
    transactions,
  });
  const result = finance.filterTransactions(history, {
    ...filters,
    query: '',
    kind: 'transfer',
    accountId: 'cash',
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, transfer.id);
});

test('старое хранилище переносится, пустой сохранённый список и профиль переживают загрузку', () => {
  const values = new Map([['finwise.expenses.v1', JSON.stringify([expense])]]);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  const initial = data.loadWorkspace(storage);
  assert.ok(initial.transactions.some(({ id }) => id === 'demo-salary'));
  assert.deepEqual(
    initial.transactions.find(({ id }) => id === expense.id),
    expense,
  );

  values.set(
    'finwise.transactions.v2',
    JSON.stringify([{ ...income, categoryId: undefined }]),
  );
  const migrated = data.loadWorkspace(storage);
  assert.deepEqual(migrated.transactions, [income]);

  const saved = {
    ...migrated,
    profile: { ...migrated.profile, username: 'FinWise' },
    accounts: [],
    transactions: [],
  };
  assert.ok(data.saveWorkspace(saved, storage));
  assert.deepEqual(data.loadWorkspace(storage), saved);
});

test('валидация суммы сохраняет копейки, а дата должна существовать в календаре', () => {
  assert.equal(finance.parseTransactionAmount(' 425,50 '), 42_550);
  assert.equal(finance.parseTransactionAmount('0.01'), 1);
  assert.equal(finance.parseTransactionAmount('5.1'), 510);
  assert.equal(finance.parseTransactionAmount('0'), null);
  assert.equal(finance.parseTransactionAmount('0', 0), 0);
  assert.equal(finance.parseTransactionAmount('0.001'), null);
  assert.equal(finance.parseTransactionAmount('10000000000'), null);
  assert.equal(finance.isTransactionDate('2024-02-29'), true);
  assert.equal(finance.isTransactionDate('2025-02-29'), false);
  assert.equal(finance.isTransactionDate('2025-04-31'), false);
});
