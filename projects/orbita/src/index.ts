import { createElement } from 'react';

import { App } from './App';

import type { ModuleManifest } from 'app-contract';

export const manifest = {
  id: 'orbita',
  title: 'Орбита',
  description: 'Симулятор спутниковой связи в Арктике.',
  author: 'Ульяна Усачева',
  tech: ['React', 'TypeScript', 'Canvas 2D', 'Vite'],
  routes: [{ index: true, element: createElement(App) }],
} satisfies ModuleManifest;
