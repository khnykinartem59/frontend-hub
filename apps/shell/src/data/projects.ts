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
  title: string;
}

export const projects: Project[] = [
  {
    id: 'finwise',
    title: 'FinWise',
    tagline: 'Личный финансовый дашборд с бюджетами и целями.',
    description:
      'FinWise помогает вести личный бюджет: учитывает доходы и расходы, показывает динамику накоплений и подсказывает, как достичь финансовой цели быстрее.',
    author: 'Анна Морозова',
    authorId: 'infra',
    category: 'Финансы',
    tech: ['React', 'TypeScript', 'Vite', 'Charts'],
    status: 'in-progress',
    accent: 'peach',
    monogram: 'Fw',
    appRoute: '/projects/finwise/app',
  },
  {
    id: 'portfolio',
    title: 'Portfolio',
    tagline: 'Персональный сайт разработчика с проектами и стеком.',
    description:
      'Портфолио-визитка с историей проектов, навыками, опытом и формой обратной связи. Собирается как самостоятельный модуль платформы.',
    author: 'Илья Соколов',
    authorId: 'shell',
    category: 'Портфолио',
    tech: ['React', 'TypeScript', 'CSS', 'Vite'],
    status: 'ready',
    accent: 'lavender',
    monogram: 'Pf',
    appRoute: '/projects/portfolio/app',
  },
  {
    id: 'orbita',
    title: 'Орбита',
    tagline: 'Проследите путь сигнала через спутники над Арктикой.',
    description:
      'Вращайте Землю, меняйте состав группировки и отключайте спутники. Узнайте, когда три северных терминала теряют связь с Мурманском и как сократить перерывы.',
    author: 'Ульяна Усачева',
    authorId: 'ui',
    category: 'Космос',
    cover: orbitaCover,
    tech: ['React', 'TypeScript', 'Canvas', 'Vite'],
    status: 'in-progress',
    accent: 'violet',
    monogram: 'Ор',
    appRoute: '/projects/orbita/app',
  },
  {
    id: 'task-manager',
    title: 'Task Manager',
    tagline: 'Канбан-доска с задачами, фильтрами и дедлайнами.',
    description:
      'Менеджер задач с доской, приоритетами, дедлайнами и сохранением состояния. Демонстрирует работу с формами и локальным хранилищем.',
    author: 'Дмитрий Орлов',
    authorId: 'integration',
    category: 'Продуктивность',
    tech: ['React', 'TypeScript', 'DnD', 'Vite'],
    status: 'in-progress',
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
