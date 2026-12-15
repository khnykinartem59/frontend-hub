# Frontend Hub UI Kit

Общая дизайн-система платформы. Визуальный язык основан на тёмных фиолетовых поверхностях, лавандово-персиковом акценте, мягких тенях и крупных скруглениях из утверждённого референса.

## Запуск стенда

```bash
pnpm --filter ui dev
```

Проверки пакета:

```bash
pnpm --filter ui type-check
pnpm --filter ui lint
pnpm --filter ui build
```

## Подключение

Пакет подключается как workspace-зависимость:

```json
{
  "dependencies": {
    "ui": "workspace:*"
  }
}
```

```tsx
import { Button, Card, ThemeProvider } from 'ui';

export function App() {
  return (
    <ThemeProvider>
      <Card>
        <Button>Открыть проект</Button>
      </Card>
    </ThemeProvider>
  );
}
```

Стили компонентов подключаются автоматически через основной entrypoint. Для использования только переменных доступны `ui/tokens.css` и `ui/styles.css`.

## Компоненты

| Компонент                       | Назначение                       | Основные параметры                                                |
| ------------------------------- | -------------------------------- | ----------------------------------------------------------------- |
| `Button`                        | Основные действия                | `variant`, `size`, `loading`, `fullWidth`, `startIcon`, `endIcon` |
| `Input`                         | Текстовое поле                   | `label`, `hint`, `error`, `leadingIcon`, `trailingAction`         |
| `Select`                        | Выбор значения                   | `label`, `options`, `placeholder`, `hint`, `error`                |
| `Checkbox`                      | Логический выбор                 | `label`, `description`, стандартные input props                   |
| `Card`                          | Контентная поверхность           | `variant`, `padding`, `interactive`, `selected`                   |
| `Badge`                         | Статус или технология            | `tone`, `dot`                                                     |
| `Modal`                         | Модальный сценарий               | `open`, `onClose`, `title`, `description`, `footer`               |
| `Spinner`                       | Состояние загрузки               | `size`, `label`                                                   |
| `Heading`, `Text`               | Типографика                      | семантический уровень, размер, тон, насыщенность                  |
| `NavItem`                       | Элемент навигации                | `active`, `icon`                                                  |
| `SegmentedControl`, `Segment`   | Фильтры и вкладки                | `label`, `active`                                                 |
| `Container`, `Stack`, `Divider` | Компоновка                       | размер контейнера, направление, интервал, выравнивание            |
| `ThemeProvider`, `useTheme`     | Тёмная, светлая и системная тема | `defaultTheme`, `storageKey`                                      |

Все интерактивные компоненты поддерживают клавиатуру и видимый `focus-visible`. Поля связывают подписи, подсказки и ошибки через ARIA-атрибуты. Модальное окно использует нативный `dialog`, закрывается по `Escape` и клику по фону.

## Дизайн-токены

Токены находятся в `src/styles/tokens.css` и сгруппированы по назначению:

- `--fh-color-*` — фон, текст, границы, статусы и акцентная шкала;
- `--fh-gradient-*` — фирменные переходы;
- `--fh-shadow-*` — уровни глубины;
- `--fh-font-*` и `--fh-line-height-*` — типографика;
- `--fh-space-*` — сетка 4 px;
- `--fh-radius-*` — скругления;
- `--fh-control-height-*` — высоты контролов;
- `--fh-duration-*` и `--fh-ease-*` — motion-токены.

Компоненты используют только семантические переменные. Для темы достаточно установить `data-theme="dark"` или `data-theme="light"` на корневом элементе; `ThemeProvider` делает это автоматически и сохраняет выбор в `localStorage`.

## Правила развития

1. Новый базовый компонент добавляется только в этот пакет и экспортируется из `src/index.ts`.
2. Цвета, интервалы и размеры не хардкодятся внутри модулей — используется ближайший семантический токен.
3. Новый интерактивный компонент обязан иметь hover, active, focus, disabled и, если применимо, loading/error состояния.
4. Публичные props типизируются без `any`; нативные HTML-атрибуты сохраняются через расширение соответствующего React-типа.
5. Изменения проверяются на desktop, tablet и mobile в showcase-стенде.
