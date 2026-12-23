import { createElement } from 'react';

import { App } from './App';

import type { ModuleManifest } from 'app-contract';

export const manifest = {
  id: 'task-manager',
  title: 'Task Manager',
  description:
    'Канбан-доска с переносом задач между колонками и сохранением в браузере.',
  author: 'Автор проекта Task Manager',
  tech: ['React', 'TypeScript', 'Vite'],
  routes: [{ index: true, element: createElement(App) }],
} satisfies ModuleManifest;
