import { createElement } from 'react';

import { AccountsPage } from './AccountsPage';
import { App } from './App';
import { CategoriesPage } from './CategoriesPage';
import { Dashboard } from './Dashboard';
import { GoalsPage } from './GoalsPage';
import { ProfilePage } from './ProfilePage';
import { TransactionsPage } from './TransactionsPage';

import type { ModuleManifest } from 'app-contract';

export const manifest = {
  id: 'finwise',
  title: 'FinWise',
  description: 'Учебный проект для учёта личных финансов.',
  author: 'Автор проекта FinWise',
  tech: ['React', 'TypeScript', 'Vite'],
  routes: [
    {
      path: '/',
      element: createElement(App),
      children: [
        { index: true, element: createElement(Dashboard) },
        { path: 'transactions', element: createElement(TransactionsPage) },
        { path: 'accounts', element: createElement(AccountsPage) },
        { path: 'categories', element: createElement(CategoriesPage) },
        { path: 'goals', element: createElement(GoalsPage) },
        { path: 'settings', element: createElement(ProfilePage) },
      ],
    },
  ],
} satisfies ModuleManifest;
