import assert from 'node:assert/strict';
import { text } from 'node:stream/consumers';
import { after, before, test } from 'node:test';
import { fileURLToPath, URL } from 'node:url';

import { createElement } from 'react';
import { renderToReadableStream } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

const projectIds = ['finwise', 'portfolio', 'quiz-platform', 'task-manager'];

let server;
let App;
let ThemeProvider;

before(async () => {
  server = await createServer({
    root: fileURLToPath(new URL('../', import.meta.url)),
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
  });

  ({ App } = await server.ssrLoadModule('/src/App.tsx'));
  ({ ThemeProvider } = await server.ssrLoadModule('ui'));
});

after(async () => {
  await server?.close();
});

async function renderShell(path) {
  const stream = await renderToReadableStream(
    createElement(
      ThemeProvider,
      null,
      createElement(
        MemoryRouter,
        { initialEntries: [path] },
        createElement(App),
      ),
    ),
  );

  await stream.allReady;
  return text(stream);
}

test('каталог содержит ссылки на все четыре модуля', async () => {
  const html = await renderShell('/projects');

  for (const id of projectIds) {
    assert.ok(html.includes(`href="/projects/${id}/app"`));
  }
});

test('индексный маршрут каждого модуля открывается в Shell', async (t) => {
  for (const id of projectIds) {
    await t.test(id, async () => {
      const html = await renderShell(`/projects/${id}/app`);

      assert.match(html, /id="main-content"/);
      if (id === 'task-manager') {
        assert.match(html, /<h1[^>]*>Task Manager<\/h1>/);
        for (const column of ['К выполнению', 'В работе', 'Готово']) {
          assert.ok(html.includes(`aria-label="${column}"`));
        }
      } else {
        assert.ok(html.includes(`<h1>${id}</h1>`));
      }
      assert.ok(html.includes(`href="/projects/${id}"`));
    });
  }
});

test('неизвестный модуль и неизвестная страница модуля показывают 404', async (t) => {
  for (const path of [
    '/projects/unknown/app',
    '/projects/finwise/app/unknown',
  ]) {
    await t.test(path, async () => {
      const html = await renderShell(path);

      assert.match(html, /id="main-content"/);
      assert.match(html, /Ошибка 404/);
      assert.doesNotMatch(html, /<h1>finwise<\/h1>/);
    });
  }
});
