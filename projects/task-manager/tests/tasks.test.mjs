import assert from 'node:assert/strict';
import { after, test } from 'node:test';

import { createServer } from 'vite';

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
});
after(() => server.close());
const { createTask, moveTask } = await server.ssrLoadModule('/src/tasks.ts');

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
