import { createElement } from 'react';

import { App } from './App';

import type { ModuleManifest } from 'app-contract';

export const manifest = {
  id: 'quiz-platform',
  title: 'Quiz Platform',
  description: 'Учебный проект платформы для прохождения квизов.',
  author: 'Автор проекта Quiz Platform',
  tech: ['React', 'TypeScript', 'Vite'],
  routes: [{ index: true, element: createElement(App) }],
} satisfies ModuleManifest;
