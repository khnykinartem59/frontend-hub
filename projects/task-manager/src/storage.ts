import { columns, type Task } from './tasks';

const key = 'frontend-hub:task-manager';

function isTask(value: unknown): value is Task {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    'title' in value &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    'status' in value &&
    columns.some((column) => column.value === value.status)
  );
}

export function loadBoard(): { tasks: Task[]; temporary: boolean } {
  if (typeof window === 'undefined') return { tasks: [], temporary: false };
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]');
    if (
      Array.isArray(data) &&
      data.every(isTask) &&
      new Set(data.map((task) => task.id)).size === data.length
    ) {
      return { tasks: data, temporary: false };
    }
  } catch {
    // Браузер может запретить доступ, а сохранённый JSON может быть повреждён.
  }
  return { tasks: [], temporary: true };
}

export function saveTasks(tasks: Task[]): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}
