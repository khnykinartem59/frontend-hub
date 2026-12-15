export interface Stat {
  label: string;
  value: string;
}

export interface DocSection {
  description: string;
  title: string;
}

export interface CommandEntry {
  command: string;
  description: string;
  title: string;
}

export interface PackageEntry {
  name: string;
  path: string;
  purpose: string;
}

export const platformStats: Stat[] = [
  { value: '4', label: 'учебных проекта' },
  { value: '4', label: 'участника команды' },
  { value: '1', label: 'общая оболочка' },
  { value: '100%', label: 'TypeScript' },
];

export const platformTech: string[] = [
  'React',
  'TypeScript',
  'Vite',
  'pnpm workspaces',
  'React Router',
  'ESLint',
  'Prettier',
];

export const platformPrinciples: DocSection[] = [
  {
    title: 'Единая точка входа',
    description:
      'Пользователь открывает одну платформу, видит каталог проектов и команду, а затем переходит в нужный модуль без полной перезагрузки.',
  },
  {
    title: 'Общая дизайн-система',
    description:
      'Все модули используют один UI Kit и семантические токены, поэтому интерфейсы выглядят и ведут себя согласованно.',
  },
  {
    title: 'Изолированные модули',
    description:
      'Каждый проект — отдельный workspace-пакет со своим кодом и явными зависимостями. Модули не импортируют внутренности друг друга.',
  },
  {
    title: 'Контракт подключения',
    description:
      'Модуль предоставляет маршруты и метаданные, а Shell подключает их без переписывания оболочки под конкретный проект.',
  },
];

export const packages: PackageEntry[] = [
  {
    path: 'apps/shell',
    name: 'shell',
    purpose: 'Оболочка: layout, навигация, маршруты и страницы платформы.',
  },
  {
    path: 'packages/ui',
    name: 'ui',
    purpose: 'UI Kit: токены, базовые компоненты и тема.',
  },
  {
    path: 'packages/app-contract',
    name: 'app-contract',
    purpose: 'Типы контракта модулей: манифест и маршруты.',
  },
  {
    path: 'projects/*',
    name: 'finwise · portfolio · quiz-platform · task-manager',
    purpose: 'Четыре подключаемых проектных модуля.',
  },
];

export const commands: CommandEntry[] = [
  {
    title: 'Установка',
    command: 'pnpm install',
    description: 'Ставит зависимости всего workspace из корня.',
  },
  {
    title: 'Запуск',
    command: 'pnpm dev',
    description: 'Запускает Shell в режиме разработки.',
  },
  {
    title: 'Типы',
    command: 'pnpm type-check',
    description: 'Проверяет типы во всех workspace-пакетах.',
  },
  {
    title: 'Линтер',
    command: 'pnpm lint',
    description: 'Проверяет код правилами ESLint.',
  },
  {
    title: 'Форматирование',
    command: 'pnpm format:check',
    description: 'Проверяет единое форматирование Prettier.',
  },
  {
    title: 'Сборка',
    command: 'pnpm build',
    description: 'Собирает production-версию приложения.',
  },
];

export const contractRules: string[] = [
  'Модуль всегда разрабатывается в собственной директории и workspace-пакете.',
  'Модуль предоставляет маршруты и метаданные через общий контракт app-contract.',
  'Модуль использует общие компоненты UI Kit и семантические токены.',
  'Модуль не импортирует внутренние файлы других студенческих проектов.',
  'Падение модуля перехватывается границей ошибок Shell и не роняет платформу.',
];

export const gitWorkflow: string[] = [
  'Задачи выполняются в отдельных feature-ветках.',
  'Изменения попадают в основную ветку через Pull Request.',
  'Перед слиянием проходят типы, линтер и production-сборка.',
  'Основная ветка всегда должна оставаться собираемой.',
];
