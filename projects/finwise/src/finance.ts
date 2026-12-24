export const accountTypes = {
  cash: 'Наличные',
  card: 'Банковская карта',
  other: 'Другой счёт',
};

export interface Account {
  id: string;
  name: string;
  type: keyof typeof accountTypes;
  openingBalance: number;
  active: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  active: boolean;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string;
  accountId: string;
  kind: 'income' | 'expense';
  categoryId: string | null;
}

export interface Transfer {
  id: string;
  amount: number;
  date: string;
  fromId: string;
  toId: string;
}

export interface Goal {
  id: string;
  title: string;
  target: number;
  saved: number;
  deadline: string;
  done: boolean;
}

export interface Profile {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Workspace {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  transfers: Transfer[];
  goals: Goal[];
  profile: Profile;
}

export type HistoryEntry =
  Transaction | (Transfer & { kind: 'transfer'; title: string });

export const maximumAmount = 999_999_999_999;

export function localDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function createDemoWorkspace(): Workspace {
  return {
    accounts: [
      {
        id: 'card',
        name: 'Основная карта',
        type: 'card',
        openingBalance: 1_760_042,
        active: true,
      },
      {
        id: 'savings',
        name: 'Накопительный',
        type: 'other',
        openingBalance: 4_550_000,
        active: true,
      },
      {
        id: 'cash',
        name: 'Наличные',
        type: 'cash',
        openingBalance: 850_000,
        active: true,
      },
    ],
    categories: [
      { id: 'food', name: 'Продукты', color: '#b6ff3b', active: true },
      { id: 'home', name: 'Дом', color: '#7dd3fc', active: true },
      { id: 'transport', name: 'Транспорт', color: '#fda4af', active: true },
      { id: 'subscriptions', name: 'Подписки', color: '#d8d8d8', active: true },
    ],
    transactions: [
      {
        id: 'demo-groceries',
        title: 'Покупки в супермаркете',
        amount: 584_000,
        date: localDate(-1),
        kind: 'expense',
        accountId: 'card',
        categoryId: 'food',
      },
      {
        id: 'demo-transport',
        title: 'Проездной на месяц',
        amount: 230_000,
        date: localDate(-2),
        kind: 'expense',
        accountId: 'cash',
        categoryId: 'transport',
      },
      {
        id: 'demo-home',
        title: 'Товары для дома',
        amount: 469_000,
        date: localDate(-3),
        kind: 'expense',
        accountId: 'card',
        categoryId: 'home',
      },
      {
        id: 'demo-subscription',
        title: 'Подписка на музыку',
        amount: 92_000,
        date: localDate(-4),
        kind: 'expense',
        accountId: 'card',
        categoryId: 'subscriptions',
      },
      {
        id: 'demo-salary',
        title: 'Зарплата',
        amount: 8_500_000,
        date: localDate(-6),
        kind: 'income',
        accountId: 'card',
        categoryId: null,
      },
    ],
    transfers: [],
    goals: [
      {
        id: 'demo-savings',
        title: 'Финансовая подушка',
        saved: 4_550_000,
        target: 9_000_000,
        deadline: '',
        done: false,
      },
      {
        id: 'demo-trip',
        title: 'Поездка',
        saved: 1_800_000,
        target: 4_000_000,
        deadline: '',
        done: false,
      },
    ],
    profile: { username: '', firstName: '', lastName: '', email: '' },
  };
}

const moneyFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function formatMoney(kopecks: number) {
  return moneyFormatter.format(kopecks / 100);
}

export function formatDate(date: string) {
  return dateFormatter.format(new Date(`${date}T12:00:00`));
}

export function isTransactionDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

export function parseTransactionAmount(value: string, minimum = 1) {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const amount =
    Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(amount) &&
    amount >= minimum &&
    amount <= maximumAmount
    ? amount
    : null;
}

export function amountInput(kopecks: number) {
  return (kopecks / 100).toFixed(2);
}

export function fieldText(fields: FormData, name: string) {
  return String(fields.get(name) ?? '').trim();
}

export function optionsFor(
  items: { id: string; name: string; active: boolean }[],
  includedId?: string | null,
) {
  return items
    .filter(({ active, id }) => active || id === includedId)
    .map(({ id, name, active }) => ({
      value: id,
      label: active ? name : `${name} (скрыт)`,
    }));
}

export function accountBalances({
  accounts,
  transactions,
  transfers,
}: Workspace) {
  const balances = new Map(
    accounts.map(({ id, openingBalance }) => [id, openingBalance]),
  );
  function adjust(id: string, delta: number) {
    const balance = balances.get(id);
    if (balance !== undefined) balances.set(id, balance + delta);
  }
  for (const item of transactions) {
    adjust(item.accountId, item.kind === 'income' ? item.amount : -item.amount);
  }
  for (const transfer of transfers) {
    adjust(transfer.fromId, -transfer.amount);
    adjust(transfer.toId, transfer.amount);
  }
  return accounts.map((account) => ({
    ...account,
    balance: balances.get(account.id) ?? account.openingBalance,
  }));
}

export function transactionTotals(entries: HistoryEntry[]) {
  let income = 0;
  let expenses = 0;
  for (const entry of entries) {
    if (entry.kind === 'income') income += entry.amount;
    if (entry.kind === 'expense') expenses += entry.amount;
  }
  return { income, expenses };
}

export function summarizeWorkspace(workspace: Workspace) {
  const accounts = accountBalances(workspace).filter(({ active }) => active);
  const { income, expenses } = transactionTotals(workspace.transactions);
  const categoryTotals = new Map<string | null, number>();
  for (const entry of workspace.transactions) {
    if (entry.kind === 'expense') {
      categoryTotals.set(
        entry.categoryId,
        (categoryTotals.get(entry.categoryId) ?? 0) + entry.amount,
      );
    }
  }
  return {
    accounts,
    balance: accounts.reduce((sum, account) => sum + account.balance, 0),
    income,
    expenses,
    categories: [...categoryTotals]
      .map(([id, amount]) => {
        const category = workspace.categories.find((item) => item.id === id);
        return {
          id,
          amount,
          name: category?.name ?? 'Без категории',
          color: category?.color ?? '#999999',
        };
      })
      .sort((a, b) => b.amount - a.amount),
  };
}

export function buildHistory({
  accounts,
  transactions,
  transfers,
}: Workspace): HistoryEntry[] {
  const names = new Map(accounts.map(({ id, name }) => [id, name]));
  const movements = transfers.map((item) => ({
    ...item,
    kind: 'transfer' as const,
    title: `${names.get(item.fromId) ?? 'Счёт'} → ${names.get(item.toId) ?? 'Счёт'}`,
  }));
  return [...movements, ...transactions].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
}

export interface TransactionFilters {
  query: string;
  kind: string;
  accountId: string;
  categoryId: string;
}

export function filterTransactions(
  entries: HistoryEntry[],
  { query, kind, accountId, categoryId }: TransactionFilters,
) {
  const search = query.trim().toLocaleLowerCase('ru');
  return entries.filter((entry) => {
    if (kind && entry.kind !== kind) return false;
    if (search && !entry.title.toLocaleLowerCase('ru').includes(search))
      return false;
    if (entry.kind === 'transfer') {
      return (
        !categoryId &&
        (!accountId || entry.fromId === accountId || entry.toId === accountId)
      );
    }
    return (
      (!accountId || entry.accountId === accountId) &&
      (!categoryId || entry.categoryId === categoryId)
    );
  });
}
