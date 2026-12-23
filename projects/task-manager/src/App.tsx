import { useState } from 'react';
import { Badge, Button, Card, Heading, Input, Modal, Select, Text } from 'ui';

import { loadBoard, saveTasks } from './storage';
import {
  columns,
  createTask,
  deleteTask,
  moveTask,
  renameTask,
  type Status,
  type Task,
} from './tasks';
import './board.css';

const options = columns.map(({ value, label }) => ({ value, label }));
const dragType = 'application/x-task-manager-id';

export function App() {
  const [{ tasks, temporary }, setBoard] = useState(loadBoard);
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);

  function updateTasks(next: Task[]) {
    setBoard({ tasks: next, temporary: temporary || !saveTasks(next) });
  }

  function move(id: string, status: Status) {
    updateTasks(moveTask(tasks, id, status));
  }

  return (
    <div className="task-manager">
      <Heading level={1} size="h1">
        Task Manager
      </Heading>
      {temporary && (
        <Text role="alert">
          Хранилище недоступно или данные повреждены. Изменения не сохранятся
          после ухода со страницы.
        </Text>
      )}
      <form
        className="task-form"
        onSubmit={(event) => {
          event.preventDefault();
          const task = createTask(title);
          if (!task) return;
          updateTasks([...tasks, task]);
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
                  <div className="task-actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditing(task)}
                    >
                      Изменить
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleting(task)}
                    >
                      Удалить
                    </Button>
                  </div>
                </Card>
              ))}
            </section>
          );
        })}
      </div>
      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="Изменить задачу"
      >
        {editing && (
          <form
            className="task-editor"
            onSubmit={(event) => {
              event.preventDefault();
              updateTasks(renameTask(tasks, editing.id, editing.title));
              setEditing(null);
            }}
          >
            <Input
              label="Название задачи"
              value={editing.title}
              onChange={(event) =>
                setEditing({ ...editing, title: event.target.value })
              }
            />
            <div className="task-actions">
              <Button variant="secondary" onClick={() => setEditing(null)}>
                Отмена
              </Button>
              <Button type="submit" disabled={!editing.title.trim()}>
                Сохранить
              </Button>
            </div>
          </form>
        )}
      </Modal>
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Удалить задачу?"
      >
        {deleting && (
          <div className="task-editor">
            <Text>{deleting.title}</Text>
            <div className="task-actions">
              <Button variant="secondary" onClick={() => setDeleting(null)}>
                Отмена
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  updateTasks(deleteTask(tasks, deleting.id));
                  setDeleting(null);
                }}
              >
                Удалить
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
