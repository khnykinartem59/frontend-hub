import { createElement } from 'react';

import { App } from './App';

import type { ModuleManifest } from 'app-contract';

export const manifest = {
  id: 'finwise',
  title: 'FinWise',
  description: 'Учебный проект для учёта личных финансов.',
  author: 'Автор проекта FinWise',
  tech: ['React', 'TypeScript', 'Vite'],
  routes: [{ index: true, element: createElement(App) }],
} satisfies ModuleManifest;
