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
    id: 'infra',
    name: 'Анна Морозова',
    role: 'Инфраструктура',
    focus: 'Monorepo, инструменты и качество сборки',
    bio: 'Отвечает за pnpm workspaces, скрипты, TypeScript, ESLint, Prettier и стабильность сборки всего workspace.',
    skills: ['Monorepo', 'Tooling', 'CI', 'Code Review'],
    stack: ['pnpm', 'TypeScript', 'ESLint', 'Prettier', 'Vite'],
    links: [
      { label: 'GitHub', href: 'https://github.com/' },
      { label: 'Telegram', href: 'https://t.me/' },
    ],
    projectId: 'finwise',
  },
  {
    id: 'shell',
    name: 'Илья Соколов',
    role: 'Shell',
    focus: 'Layout, навигация и адаптивность оболочки',
    bio: 'Собирает общую оболочку платформы: Header, Sidebar, Footer, маршрутизацию и состояния загрузки и ошибок.',
    skills: ['Layout', 'Routing', 'Responsive', 'Accessibility'],
    stack: ['React', 'TypeScript', 'React Router', 'CSS'],
    links: [
      { label: 'GitHub', href: 'https://github.com/' },
      { label: 'Telegram', href: 'https://t.me/' },
    ],
    projectId: 'portfolio',
  },
  {
    id: 'ui',
    name: 'Мария Лебедева',
    role: 'UI Kit',
    focus: 'Дизайн-токены и общая библиотека компонентов',
    bio: 'Разрабатывает дизайн-систему платформы: токены, базовые компоненты, состояния и документацию публичного API.',
    skills: ['Design System', 'Components', 'Tokens', 'Documentation'],
    stack: ['React', 'TypeScript', 'CSS', 'Vite'],
    links: [
      { label: 'GitHub', href: 'https://github.com/' },
      { label: 'Telegram', href: 'https://t.me/' },
    ],
    projectId: 'quiz-platform',
  },
  {
    id: 'integration',
    name: 'Дмитрий Орлов',
    role: 'Интеграция',
    focus: 'Контракт модулей и подключение проектов',
    bio: 'Определяет контракт подключения модулей, настраивает маршруты и обеспечивает бесшовную интеграцию проектов в оболочку.',
    skills: ['Architecture', 'Integration', 'Contracts', 'Routing'],
    stack: ['React', 'TypeScript', 'React Router', 'pnpm'],
    links: [
      { label: 'GitHub', href: 'https://github.com/' },
      { label: 'Telegram', href: 'https://t.me/' },
    ],
    projectId: 'task-manager',
  },
];

export function getMemberById(id: string | undefined): Member | undefined {
  if (!id) return undefined;
  return members.find((member) => member.id === id);
}
