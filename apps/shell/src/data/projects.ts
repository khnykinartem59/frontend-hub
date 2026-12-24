import finwiseCover from 'finwise/cover.png';
import orbitaCover from 'orbita/cover.png';

export type ProjectAccent = 'peach' | 'lavender' | 'pink' | 'violet';
export type ProjectStatus = 'ready' | 'in-progress';

export interface Project {
  accent: ProjectAccent;
  appRoute: string;
  author: string;
  authorId: string;
  category: string;
  cover?: string;
  description: string;
  id: string;
  monogram: string;
  status: ProjectStatus;
  tagline: string;
  tech: string[];
  technologyDescription?: string;
  title: string;
}

export const projects: Project[] = [
  {
    id: 'finwise',
    title: 'FinWise',
    tagline: 'Личный финансовый дашборд с бюджетами и целями.',
    description:
      'FinWise помогает вести личный бюджет: учитывает доходы и расходы, показывает динамику накоплений и подсказывает, как достичь финансовой цели быстрее.',
    author: 'Ксения Тюнякина',
    authorId: 'integration',
    category: 'Финансы',
    cover: finwiseCover,
    tech: ['React', 'TypeScript', 'Vite', 'Charts'],
    status: 'ready',
    accent: 'peach',
    monogram: 'Fw',
    appRoute: '/projects/finwise/app',
  },
  {
    id: 'calendar',
    title: 'Календарь',
    tagline: 'Личный календарь с событиями по дням, неделям и месяцам.',
    description:
      'Календарь для планирования личных и рабочих дел: представления месяца, недели и дня, события с категориями и поиском. События сохраняются в браузере.',
    author: 'Артем Хныкин',
    authorId: 'shell',
    category: 'Планирование',
    tech: ['React', 'TypeScript', 'UI Kit', 'Vite'],
    status: 'ready',
    accent: 'lavender',
    monogram: 'Ка',
    appRoute: '/projects/calendar/app',
  },
  {
    id: 'orbita',
    title: 'Орбита',
    tagline: 'Проследите путь сигнала через спутники над Арктикой.',
    description:
      '«Орбита» — интерактивный симулятор спутниковой связи в Арктике. Он показывает маршрут сигнала до Мурманска и позволяет менять состав группировки, дальность и сценарии отказов, чтобы увидеть периоды потери связи.',
    technologyDescription:
      'Проект создан на React и TypeScript и собран с Vite. Интерактивная 3D-планета отрисовывается без готового 3D-движка на Canvas 2D: текстуры Земли проецируются на сферу, а спутники, орбиты и маршруты рассчитываются и анимируются в реальном времени.',
    author: 'Ульяна Усачева',
    authorId: 'ui',
    category: 'Космос',
    cover: orbitaCover,
    tech: ['React', 'TypeScript', 'Canvas 2D', 'Vite'],
    status: 'ready',
    accent: 'violet',
    monogram: 'Ор',
    appRoute: '/projects/orbita/app',
  },
  {
    id: 'task-manager',
    title: 'Task Manager',
    tagline: 'Канбан-доска для личных задач.',
    description:
      'Создавайте, переименовывайте и удаляйте задачи. Перетаскивайте карточки между колонками или выбирайте статус из списка. Задачи сохраняются в браузере.',
    author: 'Мария Рязанова',
    authorId: 'infra',
    category: 'Продуктивность',
    tech: ['React', 'TypeScript', 'DnD', 'Vite'],
    status: 'ready',
    accent: 'pink',
    monogram: 'Tm',
    appRoute: '/projects/task-manager/app',
  },
];

export const projectStatusLabel: Record<ProjectStatus, string> = {
  ready: 'Готов',
  'in-progress': 'В работе',
};

export function getProjectById(id: string | undefined): Project | undefined {
  if (!id) return undefined;
  return projects.find((project) => project.id === id);
}

export const projectTech = Array.from(
  new Set(projects.flatMap((project) => project.tech)),
).sort((a, b) => a.localeCompare(b));
