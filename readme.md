# Frontend Hub

Монорепозиторий для платформы с общей оболочкой, дизайн-системой и
самостоятельными учебными проектами.

## Структура

```text
apps/
  shell/             основная оболочка платформы: маршруты, страницы и навигация
packages/
  app-contract/      контракт подключения проектных модулей
  config/            служебный пакет конфигурации
  shared/            заготовка общих типов/утилит
  ui/                дизайн-система: токены, компоненты, темы
projects/
  finwise/           проект «FinWise»
  portfolio/         проект «Portfolio»
  quiz-platform/     проект «Quiz Platform»
  task-manager/      проект «Task Manager»
```

Каждый пакет — отдельный Vite-проект со своими скриптами и TypeScript-конфигом,
который наследует общие настройки из `tsconfig.base.json` и
`tsconfig.node.json`.

## Технологии

- pnpm Workspaces — управление монорепозиторием
- TypeScript — общая конфигурация в корне репозитория
- React 19 + React Router — UI и маршрутизация
- Vite — локальная разработка и сборка
- ESLint 10 — единый линтер для всего workspace
- Prettier — форматирование TypeScript, JavaScript, CSS, Markdown и JSON

## Команды

Выполняйте команды из корня репозитория.

| Команда             | Назначение                              |
| ------------------- | --------------------------------------- |
| `pnpm dev`          | запустить оболочку `shell` в dev-режиме |
| `pnpm build`        | собрать все пакеты                      |
| `pnpm typecheck`    | проверить типы во всех пакетах          |
| `pnpm lint`         | запустить ESLint для всего репозитория  |
| `pnpm lint:fix`     | исправить доступные ошибки ESLint       |
| `pnpm format`       | отформатировать файлы Prettier          |
| `pnpm format:check` | проверить форматирование без изменений  |

Для работы с конкретным пакетом используйте фильтр pnpm, например:

```bash
pnpm --filter shell dev
pnpm --filter ui build
```

`pnpm type-check` сохраняется как алиас для `pnpm typecheck`.
