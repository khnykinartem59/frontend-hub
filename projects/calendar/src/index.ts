import { createElement } from 'react';

import { App } from './App';

import type { ModuleManifest } from 'app-contract';

export const manifest = {
  id: 'calendar',
  title: 'Календарь',
  description: 'Личный календарь с событиями по дням, неделям и месяцам.',
  author: 'Артем Хныкин',
  tech: ['React', 'TypeScript', 'UI Kit', 'Vite'],
  routes: [{ index: true, element: createElement(App) }],
} satisfies ModuleManifest;
