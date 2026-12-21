import { createElement } from 'react';

import { App } from './App';

import type { ModuleManifest } from 'app-contract';

export const manifest = {
  id: 'task-manager',
  title: 'Task Manager',
  description: 'Учебный проект для организации задач.',
  author: 'Автор проекта Task Manager',
  tech: ['React', 'TypeScript', 'Vite'],
  routes: [{ index: true, element: createElement(App) }],
} satisfies ModuleManifest;
