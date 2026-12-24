export const columns = [
  { value: 'todo', label: 'К выполнению', empty: 'Новых задач пока нет' },
  { value: 'doing', label: 'В работе', empty: 'Нет задач в работе' },
  { value: 'done', label: 'Готово', empty: 'Завершённых задач пока нет' },
] as const;

export type Status = (typeof columns)[number]['value'];

export interface Task {
  id: string;
  title: string;
  status: Status;
}

export function createTask(title: string): Task | null {
  const name = title.trim();
  return name ? { id: crypto.randomUUID(), title: name, status: 'todo' } : null;
}

export function moveTask(tasks: Task[], id: string, status: Status): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, status } : task));
}

export function renameTask(tasks: Task[], id: string, title: string): Task[] {
  const name = title.trim();
  if (!name) return tasks;
  return tasks.map((task) =>
    task.id === id ? { ...task, title: name } : task,
  );
}

export function deleteTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}
