import { useState } from 'react';
import { Badge, Button, Card, Heading, Input, Select, Text } from 'ui';

import { columns, createTask, moveTask, type Status, type Task } from './tasks';
import './board.css';

const options = columns.map(({ value, label }) => ({ value, label }));
const dragType = 'application/x-task-manager-id';

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');

  function move(id: string, status: Status) {
    setTasks((current) => moveTask(current, id, status));
  }

  return (
    <div className="task-manager">
      <Heading level={1} size="h1">
        Task Manager
      </Heading>
      <form
        className="task-form"
        onSubmit={(event) => {
          event.preventDefault();
          const task = createTask(title);
          if (!task) return;
          setTasks((current) => [...current, task]);
          setTitle('');
        }}
      >
        <Input
          aria-label="Название задачи"
          placeholder="Название задачи"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <Button type="submit" disabled={!title.trim()}>
          Добавить задачу
        </Button>
      </form>
      <div className="task-board">
        {columns.map(({ value, label, empty }) => {
          const items = tasks.filter((task) => task.status === value);
          return (
            <section
              className="task-column"
              key={value}
              aria-label={label}
              data-status={value}
              onDragOver={(event) => {
                if (event.dataTransfer.types.includes(dragType))
                  event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                const id = event.dataTransfer.getData(dragType);
                if (id) move(id, value);
              }}
            >
              <header>
                <Heading level={2} size="h3">
                  {label}
                </Heading>
                <Badge>{items.length}</Badge>
              </header>
              {items.length === 0 && (
                <Text className="task-empty" size="sm" tone="secondary">
                  {empty}
                </Text>
              )}
              {items.map((task) => (
                <Card
                  key={task.id}
                  padding="sm"
                  className="task-card"
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData(dragType, task.id);
                    event.dataTransfer.effectAllowed = 'move';
                  }}
                >
                  <Text weight="semibold">{task.title}</Text>
                  <Select
                    aria-label={`Статус задачи «${task.title}»`}
                    value={task.status}
                    options={options}
                    onChange={(event) => {
                      const status = options[event.target.selectedIndex].value;
                      move(task.id, status);
                    }}
                  />
                </Card>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
