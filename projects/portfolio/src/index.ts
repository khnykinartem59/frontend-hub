import { createElement } from 'react';

import { App } from './App';

import type { ModuleManifest } from 'app-contract';

export const manifest = {
  id: 'portfolio',
  title: 'Portfolio',
  description: 'Учебный проект персонального портфолио разработчика.',
  author: 'Артем Хныкин',
  tech: ['React', 'TypeScript', 'Vite'],
  routes: [{ index: true, element: createElement(App) }],
} satisfies ModuleManifest;
