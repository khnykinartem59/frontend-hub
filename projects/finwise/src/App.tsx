import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Text } from 'ui';

import {
  buildHistory,
  type HistoryEntry,
  type Transfer,
  type Workspace,
} from './finance';
import { ConfirmDialog } from './FinWiseDialogs';
import { loadWorkspace, saveWorkspace, workspaceStorageKey } from './storage';
import { TransactionDialog, TransferDialog } from './TransactionDialog';
import {
  removeTransaction,
  removeTransfer,
  type WorkspaceChange,
} from './workspace';
import './finwise.css';

export interface FinWiseContext {
  data: Workspace;
  history: HistoryEntry[];
  update: (change: WorkspaceChange) => string | null;
  openOperation: (entry?: HistoryEntry) => void;
  openTransfer: () => void;
  confirmDeletion: (entry: HistoryEntry) => void;
}

type Dialog =
  | { action: 'edit'; entry?: HistoryEntry }
  | { action: 'transfer'; transfer?: Transfer }
  | { action: 'delete'; entry: HistoryEntry };

const navigation = [
  { to: '.', label: 'Панель управления', end: true },
  { to: 'transactions', label: 'История операций' },
  { to: 'accounts', label: 'Счета' },
  { to: 'categories', label: 'Категории' },
  { to: 'goals', label: 'Цели' },
  { to: 'settings', label: 'Профиль' },
];

export function App() {
  const [data, setData] = useState(loadWorkspace);
  const [storageFailed, setStorageFailed] = useState(false);
  const [dialog, setDialog] = useState<Dialog | null>(null);

  useEffect(() => {
    function syncWorkspace(event: StorageEvent) {
      if (
        !storageFailed &&
        (event.key === workspaceStorageKey || event.key === null)
      ) {
        setData(loadWorkspace());
      }
    }

    window.addEventListener('storage', syncWorkspace);
    return () => window.removeEventListener('storage', syncWorkspace);
  }, [storageFailed]);

  function update(change: WorkspaceChange) {
    const current = storageFailed ? data : loadWorkspace();
    const next = change(current);
    if (typeof next === 'string') return next;
    setData(next);
    setStorageFailed(!saveWorkspace(next));
    return null;
  }

  function closeDialog() {
    setDialog(null);
  }

  const context: FinWiseContext = {
    data,
    history: buildHistory(data),
    update,
    openOperation: (entry) =>
      setDialog(
        entry?.kind === 'transfer'
          ? { action: 'transfer', transfer: entry }
          : { action: 'edit', entry },
      ),
    openTransfer: () => setDialog({ action: 'transfer' }),
    confirmDeletion: (entry) => setDialog({ action: 'delete', entry }),
  };

  return (
    <section aria-label="FinWise" className="finwise">
      <nav aria-label="Разделы FinWise" className="finwise__nav">
        {navigation.map(({ to, label, end }) => (
          <NavLink className="fh-nav-item" end={end} key={to} to={to}>
            {label}
          </NavLink>
        ))}
      </nav>

      {storageFailed && (
        <Text className="finwise__notice" role="status" size="sm">
          Хранилище браузера недоступно. Изменения действуют до перезагрузки
          страницы.
        </Text>
      )}

      <Outlet context={context} />

      {dialog?.action === 'edit' && dialog.entry?.kind !== 'transfer' && (
        <TransactionDialog
          data={data}
          onClose={closeDialog}
          transaction={dialog.entry}
          update={update}
        />
      )}

      {dialog?.action === 'transfer' && (
        <TransferDialog
          data={data}
          onClose={closeDialog}
          transfer={dialog.transfer}
          update={update}
        />
      )}

      {dialog?.action === 'delete' && (
        <ConfirmDialog
          confirmLabel="Удалить"
          danger
          description={
            dialog.entry.kind === 'transfer'
              ? 'Перевод исчезнет из истории, остатки обоих счетов пересчитаются.'
              : 'Операция исчезнет из истории, остаток счёта и итоги пересчитаются.'
          }
          onClose={closeDialog}
          onConfirm={() =>
            update((current) =>
              dialog.entry.kind === 'transfer'
                ? removeTransfer(current, dialog.entry.id)
                : removeTransaction(current, dialog.entry.id),
            )
          }
          title={
            dialog.entry.kind === 'transfer'
              ? 'Удалить перевод?'
              : 'Удалить операцию?'
          }
        />
      )}
    </section>
  );
}
