import {
  accountBalances,
  maximumAmount,
  type Account,
  type Category,
  type Goal,
  type Transaction,
  type Transfer,
  type Workspace,
} from './finance.ts';

export type WorkspaceChange = (current: Workspace) => Workspace | string;

function replace<T extends { id: string }>(
  items: T[],
  item: T,
  editing: boolean,
) {
  return editing
    ? items.map((old) => (old.id === item.id ? item : old))
    : [item, ...items];
}

function checkBalances(
  current: Workspace,
  next: Workspace,
): Workspace | string {
  const previous = new Map(
    accountBalances(current).map(({ id, balance }) => [id, balance]),
  );
  for (const { id, name, balance } of accountBalances(next)) {
    const old = previous.get(id) ?? 0;
    if (
      !Number.isSafeInteger(balance) ||
      (balance > maximumAmount && balance > old)
    ) {
      return `Баланс счёта «${name}» превысит допустимый предел.`;
    }
    if (balance < 0 && balance < old) {
      return `На счёте «${name}» недостаточно средств.`;
    }
  }
  return next;
}

export function changeTransaction(
  current: Workspace,
  item: Transaction,
  editing: boolean,
) {
  const old = current.transactions.find(({ id }) => id === item.id);
  if (editing && !old) return 'Эта операция уже удалена.';
  const account = current.accounts.find(({ id }) => id === item.accountId);
  if (!account || (!account.active && account.id !== old?.accountId)) {
    return 'Выберите активный счёт.';
  }
  if (item.categoryId !== null) {
    const category = current.categories.find(
      ({ id }) => id === item.categoryId,
    );
    if (!category || (!category.active && category.id !== old?.categoryId)) {
      return 'Выберите активную категорию.';
    }
  }
  return checkBalances(current, {
    ...current,
    transactions: replace(current.transactions, item, editing),
  });
}

export function removeTransaction(current: Workspace, id: string) {
  return checkBalances(current, {
    ...current,
    transactions: current.transactions.filter((item) => item.id !== id),
  });
}

export function changeTransfer(
  current: Workspace,
  item: Transfer,
  editing: boolean,
) {
  const old = current.transfers.find(({ id }) => id === item.id);
  if (editing && !old) return 'Этот перевод уже удалён.';
  if (item.fromId === item.toId) return 'Выберите два разных счёта.';

  const from = current.accounts.find(({ id }) => id === item.fromId);
  const to = current.accounts.find(({ id }) => id === item.toId);
  if (
    !from ||
    !to ||
    (!from.active && from.id !== old?.fromId) ||
    (!to.active && to.id !== old?.toId)
  ) {
    return 'Выберите активные счета для перевода.';
  }
  return checkBalances(current, {
    ...current,
    transfers: replace(current.transfers, item, editing),
  });
}

export function removeTransfer(current: Workspace, id: string) {
  return checkBalances(current, {
    ...current,
    transfers: current.transfers.filter((item) => item.id !== id),
  });
}

export function changeAccount(
  current: Workspace,
  account: Omit<Account, 'openingBalance'>,
  balance: number,
  editing: boolean,
) {
  const old = accountBalances(current).find(({ id }) => id === account.id);
  if (editing && !old) return 'Этот счёт уже удалён.';
  // Keep the journal intact when the user corrects the displayed balance.
  const openingBalance = old
    ? old.openingBalance + balance - old.balance
    : balance;
  if (!Number.isSafeInteger(openingBalance)) return 'Проверьте сумму баланса.';
  return {
    ...current,
    accounts: replace(
      current.accounts,
      { ...account, openingBalance },
      editing,
    ),
  };
}

export function toggleAccount(current: Workspace, id: string) {
  return {
    ...current,
    accounts: current.accounts.map((account) =>
      account.id === id ? { ...account, active: !account.active } : account,
    ),
  };
}

export function removeAccount(current: Workspace, id: string) {
  // When the paired transfer leaves the journal, retain its effect on the remaining account.
  const balances = new Map<string, number>();
  const transfers = current.transfers.filter((transfer) => {
    if (transfer.fromId === id) {
      balances.set(
        transfer.toId,
        (balances.get(transfer.toId) ?? 0) + transfer.amount,
      );
      return false;
    }
    if (transfer.toId === id) {
      balances.set(
        transfer.fromId,
        (balances.get(transfer.fromId) ?? 0) - transfer.amount,
      );
      return false;
    }
    return true;
  });

  return {
    ...current,
    accounts: current.accounts
      .filter((account) => account.id !== id)
      .map((account) => ({
        ...account,
        openingBalance:
          account.openingBalance + (balances.get(account.id) ?? 0),
      })),
    transactions: current.transactions.filter(
      (transaction) => transaction.accountId !== id,
    ),
    transfers,
  };
}

export function changeCategory(
  current: Workspace,
  category: Category,
  editing: boolean,
) {
  if (editing && !current.categories.some(({ id }) => id === category.id)) {
    return 'Эта категория уже удалена.';
  }
  return {
    ...current,
    categories: replace(current.categories, category, editing),
  };
}

export function removeCategory(current: Workspace, id: string) {
  return {
    ...current,
    categories: current.categories.filter((category) => category.id !== id),
    transactions: current.transactions.map((transaction) =>
      transaction.categoryId === id
        ? { ...transaction, categoryId: null }
        : transaction,
    ),
  };
}

export function changeGoal(
  current: Workspace,
  goal: Omit<Goal, 'done'>,
  editing: boolean,
) {
  const old = current.goals.find(({ id }) => id === goal.id);
  if (editing && !old) return 'Эта цель уже удалена.';
  const done = old?.done ?? false;
  const saved = done ? Math.max(goal.target, goal.saved) : goal.saved;
  return {
    ...current,
    goals: replace(current.goals, { ...goal, saved, done }, editing),
  };
}

export function topUpGoal(current: Workspace, id: string, amount: number) {
  const goal = current.goals.find((item) => item.id === id);
  if (!goal || goal.done || goal.saved >= goal.target) {
    return 'Эту цель уже нельзя пополнить.';
  }
  const saved = Math.min(maximumAmount, goal.saved + amount);
  return {
    ...current,
    goals: replace(current.goals, { ...goal, saved }, true),
  };
}

export function completeGoal(current: Workspace, id: string) {
  const goal = current.goals.find((item) => item.id === id);
  if (!goal) return 'Эта цель уже удалена.';
  const completed = {
    ...goal,
    done: true,
    saved: Math.max(goal.saved, goal.target),
  };
  return { ...current, goals: replace(current.goals, completed, true) };
}

export function removeGoal(current: Workspace, id: string) {
  return { ...current, goals: current.goals.filter((goal) => goal.id !== id) };
}
