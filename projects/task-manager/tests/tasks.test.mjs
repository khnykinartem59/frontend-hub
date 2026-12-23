import assert from 'node:assert/strict';
import { after, test } from 'node:test';

import { createServer } from 'vite';

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
});
after(() => server.close());
const { createTask, deleteTask, moveTask, renameTask } =
  await server.ssrLoadModule('/src/tasks.ts');

test('новая задача получает название без пробелов по краям и начальный статус', () => {
  assert.equal(createTask('   '), null);
  const task = createTask('  Собрать проект  ');
  assert.equal(task.title, 'Собрать проект');
  assert.equal(task.status, 'todo');
});

test('перенос меняет только статус выбранной задачи, даже если названия совпадают', () => {
  const first = createTask('Тест');
  const second = createTask('Тест');
  const moved = moveTask([first, second], second.id, 'doing');
  assert.deepEqual(moved, [first, { ...second, status: 'doing' }]);
  assert.deepEqual(moveTask(moved, first.id, 'done'), [
    { ...first, status: 'done' },
    moved[1],
  ]);
  assert.deepEqual(moveTask(moved, 'missing', 'todo'), moved);
});

test('переименование сохраняет статус и не затрагивает одноимённую карточку', () => {
  const first = createTask('Тест');
  const second = { ...createTask('Тест'), status: 'doing' };
  const tasks = [first, second];
  assert.deepEqual(renameTask(tasks, second.id, '   '), tasks);
  assert.deepEqual(renameTask(tasks, second.id, '  Отчёт '), [
    first,
    { ...second, title: 'Отчёт' },
  ]);
});

test('удаление по идентификатору оставляет одноимённую карточку', () => {
  const first = createTask('Тест');
  const second = createTask('Тест');
  const remaining = deleteTask([first, second], first.id);
  assert.deepEqual(remaining, [second]);
  assert.deepEqual(deleteTask(remaining, second.id), []);
});
