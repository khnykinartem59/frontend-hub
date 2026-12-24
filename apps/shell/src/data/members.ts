export interface MemberLink {
  href: string;
  label: string;
}

export interface Member {
  bio: string;
  focus: string;
  id: string;
  links: MemberLink[];
  name: string;
  projectId: string;
  role: string;
  skills: string[];
  stack: string[];
}

export const members: Member[] = [
  {
    id: 'shell',
    name: 'Артем Хныкин',
    role: 'Shell · Календарь',
    focus: 'Оболочка платформы и проект «Календарь»',
    bio: 'Разработал Shell — общую оболочку Frontend Hub с навигацией, адаптивной компоновкой и маршрутизацией. Автор личного календаря с событиями и планированием.',
    skills: ['Layout', 'Routing', 'Responsive', 'Accessibility'],
    stack: ['React', 'TypeScript', 'React Router', 'CSS'],
    links: [{ label: 'GitHub', href: 'https://github.com/khnykinartem59' }],
    projectId: 'calendar',
  },
  {
    id: 'ui',
    name: 'Ульяна Усачева',
    role: 'UI Kit · Дизайн',
    focus: 'Дизайн-система, интерфейс платформы и проект «Орбита»',
    bio: 'Создала UI Kit и визуальный язык Frontend Hub: темы, дизайн-токены и общие компоненты. Автор интерактивного симулятора спутниковой связи «Орбита».',
    skills: ['Design System', 'UI/UX', 'Components', 'Accessibility'],
    stack: ['React', 'TypeScript', 'Canvas 2D', 'CSS', 'Vite'],
    links: [{ label: 'GitHub', href: 'https://github.com/UsachovaUlyana' }],
    projectId: 'orbita',
  },
  {
    id: 'infra',
    name: 'Мария Рязанова',
    role: 'Инфраструктура · Task Manager',
    focus: 'Инфраструктура workspace и проект Task Manager',
    bio: 'Настроила инфраструктуру Frontend Hub: pnpm workspace, общие конфигурации, проверки кода и стабильную сборку. Автор канбан-доски Task Manager.',
    skills: ['Monorepo', 'Tooling', 'CI', 'Code Review'],
    stack: ['pnpm', 'TypeScript', 'ESLint', 'Prettier', 'Vite'],
    links: [],
    projectId: 'task-manager',
  },
  {
    id: 'integration',
    name: 'Ксения Тюнякина',
    role: 'Интеграция · FinWise',
    focus: 'Интеграция модулей и проект FinWise',
    bio: 'Связала проектные модули с Shell через общий контракт, маршруты и ленивую загрузку. Автор FinWise — приложения для учёта личных финансов, целей и транзакций.',
    skills: ['Architecture', 'Integration', 'Contracts', 'Routing'],
    stack: ['React', 'TypeScript', 'React Router', 'pnpm'],
    links: [],
    projectId: 'finwise',
  },
];

export function getMemberById(id: string | undefined): Member | undefined {
  if (!id) return undefined;
  return members.find((member) => member.id === id);
}
