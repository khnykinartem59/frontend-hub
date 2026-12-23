import { Badge, Heading, Text } from 'ui';

import './board.css';

const columns = [
  { value: 'todo', label: 'К выполнению', empty: 'Новых задач пока нет' },
  { value: 'doing', label: 'В работе', empty: 'Нет задач в работе' },
  { value: 'done', label: 'Готово', empty: 'Завершённых задач пока нет' },
];

export function App() {
  return (
    <div className="task-manager">
      <Heading level={1} size="h1">
        Task Manager
      </Heading>
      <div className="task-board">
        {columns.map(({ value, label, empty }) => (
          <section
            className="task-column"
            key={value}
            aria-label={label}
            data-status={value}
          >
            <header>
              <Heading level={2} size="h3">
                {label}
              </Heading>
              <Badge>0</Badge>
            </header>
            <Text className="task-empty" size="sm" tone="secondary">
              {empty}
            </Text>
          </section>
        ))}
      </div>
    </div>
  );
}
