export const accounts = {
  card: {
    name: 'Основная карта',
    description: 'Банковская карта',
    openingBalance: 1_760_042,
  },
  savings: {
    name: 'Накопительный',
    description: 'Сберегательный счёт',
    openingBalance: 4_550_000,
  },
  cash: { name: 'Наличные', description: 'Кошелёк', openingBalance: 850_000 },
};

export const categories = {
  food: { name: 'Продукты', color: '#b6ff3b' },
  home: { name: 'Дом', color: '#7dd3fc' },
  transport: { name: 'Транспорт', color: '#fda4af' },
  subscriptions: { name: 'Подписки', color: '#d8d8d8' },
};

type AccountId = keyof typeof accounts;
type CategoryId = keyof typeof categories;

interface TransactionDetails {
  id: string;
  title: string;
  amount: number;
  date: string;
  accountId: AccountId;
}

export interface Expense extends TransactionDetails {
  kind: 'expense';
  categoryId: CategoryId;
}

interface Income extends TransactionDetails {
  kind: 'income';
}

export type Transaction = Expense | Income;

export function localDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export const demoTransactions: Transaction[] = [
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
  },
];

export const demoGoals = [
  { title: 'Финансовая подушка', saved: 4_550_000, target: 9_000_000 },
  { title: 'Поездка', saved: 1_800_000, target: 4_000_000 },
];

const moneyFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
});

export function formatMoney(kopecks: number) {
  return moneyFormatter.format(kopecks / 100);
}

export function formatDate(date: string) {
  return dateFormatter.format(new Date(`${date}T12:00:00`));
}

export function isAccountId(value: string): value is AccountId {
  return Object.hasOwn(accounts, value);
}

export function isCategoryId(value: string): value is CategoryId {
  return Object.hasOwn(categories, value);
}

export function isTransactionDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date));
}

const expenseStorageKey = 'finwise.expenses.v1';

function isExpense(value: unknown): value is Expense {
  if (!value || typeof value !== 'object') return false;

  const expense = value as Partial<Expense>;
  return (
    expense.kind === 'expense' &&
    typeof expense.id === 'string' &&
    typeof expense.title === 'string' &&
    Boolean(expense.title.trim()) &&
    typeof expense.amount === 'number' &&
    Number.isSafeInteger(expense.amount) &&
    expense.amount > 0 &&
    typeof expense.date === 'string' &&
    isTransactionDate(expense.date) &&
    typeof expense.accountId === 'string' &&
    isAccountId(expense.accountId) &&
    typeof expense.categoryId === 'string' &&
    isCategoryId(expense.categoryId)
  );
}

export function loadExpenses(): Expense[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored: unknown = JSON.parse(
      window.localStorage.getItem(expenseStorageKey) ?? '[]',
    );
    return Array.isArray(stored) ? stored.filter(isExpense) : [];
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]) {
  try {
    window.localStorage.setItem(expenseStorageKey, JSON.stringify(expenses));
    return true;
  } catch {
    return false;
  }
}

export function summarizeTransactions(transactions: Transaction[]) {
  const accountBalances = Object.fromEntries(
    Object.entries(accounts).map(([id, account]) => [
      id,
      account.openingBalance,
    ]),
  );
  const categoryTotals = Object.fromEntries(
    Object.keys(categories).map((id) => [id, 0]),
  );
  let income = 0;
  let expenses = 0;

  for (const transaction of transactions) {
    if (transaction.kind === 'income') {
      income += transaction.amount;
      accountBalances[transaction.accountId] += transaction.amount;
    } else {
      expenses += transaction.amount;
      accountBalances[transaction.accountId] -= transaction.amount;
      categoryTotals[transaction.categoryId] += transaction.amount;
    }
  }

  return {
    balance: Object.values(accountBalances).reduce(
      (sum, amount) => sum + amount,
      0,
    ),
    income,
    expenses,
    accounts: Object.entries(accounts).map(([id, account]) => ({
      id,
      ...account,
      balance: accountBalances[id],
    })),
    categories: Object.entries(categories)
      .map(([id, category]) => ({
        id,
        ...category,
        amount: categoryTotals[id],
      }))
      .filter(({ amount }) => amount > 0)
      .sort((a, b) => b.amount - a.amount),
  };
}
