export type ProjectAccent = 'peach' | 'lavender' | 'pink' | 'violet';
export type ProjectStatus = 'ready' | 'in-progress';

export interface Project {
  accent: ProjectAccent;
  appRoute: string;
  author: string;
  authorId: string;
  category: string;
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
    id: 'quiz-platform',
    title: 'Quiz Platform',
    tagline: 'Конструктор квизов с прогрессом и результатами.',
    description:
      'Платформа для прохождения квизов: выбор темы, таймер, подсчёт баллов и разбор ответов. Подключается к оболочке как отдельный модуль.',
    author: 'Мария Лебедева',
    authorId: 'ui',
    category: 'Обучение',
    tech: ['React', 'TypeScript', 'State', 'Vite'],
    status: 'in-progress',
    accent: 'violet',
    monogram: 'Qz',
    appRoute: '/projects/quiz-platform/app',
  },
  {
    id: 'task-manager',
    title: 'Task Manager',
    tagline: 'Канбан-доска для личных задач.',
    description:
      'Создавайте, переименовывайте и удаляйте задачи. Перетаскивайте карточки между колонками или выбирайте статус из списка. Задачи сохраняются в браузере.',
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
