import {
  accountTypes,
  createDemoWorkspace,
  isTransactionDate,
  type Account,
  type Category,
  type Goal,
  type Profile,
  type Transaction,
  type Transfer,
  type Workspace,
} from './finance.ts';

export const workspaceStorageKey = 'finwise.workspace.v3';
const oldTransactionsKey = 'finwise.transactions.v2';
const oldExpensesKey = 'finwise.expenses.v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isMoney(value: unknown, minimum = 0): value is number {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && value >= minimum
  );
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && isTransactionDate(value);
}

function isAccount(value: unknown): value is Account {
  return (
    isRecord(value) &&
    isId(value.id) &&
    isId(value.name) &&
    typeof value.type === 'string' &&
    Object.hasOwn(accountTypes, value.type) &&
    isMoney(value.openingBalance, Number.MIN_SAFE_INTEGER) &&
    typeof value.active === 'boolean'
  );
}

function isCategory(value: unknown): value is Category {
  return (
    isRecord(value) &&
    isId(value.id) &&
    isId(value.name) &&
    typeof value.color === 'string' &&
    /^#[\da-f]{6}$/i.test(value.color) &&
    typeof value.active === 'boolean'
  );
}

function isGoal(value: unknown): value is Goal {
  return (
    isRecord(value) &&
    isId(value.id) &&
    isId(value.title) &&
    isMoney(value.saved) &&
    isMoney(value.target, 1) &&
    (value.deadline === '' || isDate(value.deadline)) &&
    typeof value.done === 'boolean'
  );
}

function isProfile(value: unknown): value is Profile {
  return (
    isRecord(value) &&
    typeof value.username === 'string' &&
    typeof value.firstName === 'string' &&
    typeof value.lastName === 'string' &&
    typeof value.email === 'string'
  );
}

function isTransfer(value: unknown): value is Transfer {
  return (
    isRecord(value) &&
    isId(value.id) &&
    isId(value.fromId) &&
    isId(value.toId) &&
    value.fromId !== value.toId &&
    isMoney(value.amount, 1) &&
    isDate(value.date)
  );
}

function readTransaction(value: unknown): Transaction | null {
  if (!isRecord(value)) return null;
  const { id, title, amount, date, kind, accountId, categoryId } = value;
  if (
    !isId(id) ||
    typeof title !== 'string' ||
    !isMoney(amount, 1) ||
    !isDate(date) ||
    !isId(accountId) ||
    (kind !== 'expense' && kind !== 'income')
  ) {
    return null;
  }
  return {
    id,
    title,
    amount,
    date,
    kind,
    accountId,
    categoryId: isId(categoryId) ? categoryId : null,
  };
}

function parse(value: string | null): unknown {
  if (value === null) return null;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

function unique<T extends { id: string }>(items: T[]) {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}

function readTransactions(
  items: unknown[],
  accounts: Account[],
  categories: Category[],
) {
  const accountIds = new Set(accounts.map(({ id }) => id));
  const categoryIds = new Set(categories.map(({ id }) => id));
  const transactions: Transaction[] = [];
  for (const item of items) {
    const transaction = readTransaction(item);
    if (!transaction || !accountIds.has(transaction.accountId)) continue;
    if (
      transaction.categoryId !== null &&
      !categoryIds.has(transaction.categoryId)
    ) {
      transaction.categoryId = null;
    }
    transactions.push(transaction);
  }
  return unique(transactions);
}

export function loadWorkspace(storage?: Pick<Storage, 'getItem'>): Workspace {
  const demo = createDemoWorkspace();
  try {
    const source = storage ?? window.localStorage;
    const data = parse(source.getItem(workspaceStorageKey));
    if (
      isRecord(data) &&
      Array.isArray(data.accounts) &&
      Array.isArray(data.categories) &&
      Array.isArray(data.transactions) &&
      Array.isArray(data.transfers) &&
      Array.isArray(data.goals)
    ) {
      const accounts = unique(data.accounts.filter(isAccount));
      const categories = unique(data.categories.filter(isCategory));
      const accountIds = new Set(accounts.map(({ id }) => id));
      return {
        accounts,
        categories,
        transactions: readTransactions(data.transactions, accounts, categories),
        transfers: unique(
          data.transfers
            .filter(isTransfer)
            .filter(
              (item) =>
                accountIds.has(item.fromId) && accountIds.has(item.toId),
            ),
        ),
        goals: unique(data.goals.filter(isGoal)),
        profile: isProfile(data.profile) ? data.profile : demo.profile,
      };
    }

    const oldTransactions = parse(source.getItem(oldTransactionsKey));
    if (Array.isArray(oldTransactions)) {
      return {
        ...demo,
        transactions: readTransactions(
          oldTransactions,
          demo.accounts,
          demo.categories,
        ),
      };
    }

    const oldExpenses = parse(source.getItem(oldExpensesKey));
    if (Array.isArray(oldExpenses)) {
      const items = readTransactions(
        oldExpenses,
        demo.accounts,
        demo.categories,
      );
      return {
        ...demo,
        transactions: unique([
          ...demo.transactions,
          ...items.filter(({ kind }) => kind === 'expense'),
        ]),
      };
    }
  } catch {
    // The sample workspace is also used for server-side rendering and blocked storage.
  }
  return demo;
}

export function saveWorkspace(
  workspace: Workspace,
  storage?: Pick<Storage, 'setItem'>,
) {
  try {
    const target = storage ?? window.localStorage;
    target.setItem(workspaceStorageKey, JSON.stringify(workspace));
    return true;
  } catch {
    return false;
  }
}
