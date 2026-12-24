import assert from 'node:assert/strict';
import { text } from 'node:stream/consumers';
import { after, before, test } from 'node:test';
import { fileURLToPath, URL } from 'node:url';

import { createElement } from 'react';
import { renderToReadableStream } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

const otherProjects = ['calendar', 'finwise', 'task-manager'];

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

  for (const id of [...otherProjects, 'orbita']) {
    assert.ok(html.includes(`href="/projects/${id}/app"`));
  }
});

test('индексный маршрут каждого модуля открывается в Shell', async (t) => {
  await t.test('orbita', async () => {
    const html = await renderShell('/projects/orbita/app');

    assert.match(html, /id="main-content"/);
    assert.match(html, /<h1[^>]*>Орбита<\/h1>/);
    assert.match(html, /Состояние сети/);
    assert.match(html, /Мурманск/);
    assert.match(html, /96,67 %/);
    assert.ok(html.includes('href="/projects/orbita"'));
  });

  const headings = {
    calendar: 'Календарь',
    finwise: 'FinWise',
    'task-manager': 'Task Manager',
  };

  for (const id of otherProjects) {
    await t.test(id, async () => {
      const html = await renderShell(`/projects/${id}/app`);

      assert.match(html, /id="main-content"/);
      assert.match(html, new RegExp(`<h1(?:\\s[^>]*)?>${headings[id]}</h1>`));
      if (id === 'task-manager') {
        for (const column of ['К выполнению', 'В работе', 'Готово']) {
          assert.ok(html.includes(`aria-label="${column}"`));
        }
      }
      if (id === 'calendar') {
        assert.ok(html.includes('Сегодня'));
        assert.ok(html.includes('Создать событие'));
      }
      assert.ok(html.includes(`href="/projects/${id}"`));
    });
  }
});

test('история FinWise открывается по вложенному адресу и ссылается на панель', async () => {
  const dashboard = await renderShell('/projects/finwise/app');
  const history = await renderShell('/projects/finwise/app/transactions');

  assert.ok(dashboard.includes('href="/projects/finwise/app/transactions"'));
  assert.match(history, /id="main-content"/);
  assert.match(history, /<h1(?:\s[^>]*)?>История транзакций<\/h1>/);
  assert.ok(history.includes('href="/projects/finwise/app"'));
  assert.doesNotMatch(history, /Ошибка 404/);
});

test('счета, категории, цели и профиль FinWise открываются внутри Shell', async (t) => {
  for (const [segment, heading] of [
    ['accounts', 'Счета'],
    ['categories', 'Категории'],
    ['goals', 'Финансовые цели'],
    ['settings', 'Профиль'],
  ]) {
    await t.test(segment, async () => {
      const html = await renderShell(`/projects/finwise/app/${segment}`);

      assert.match(html, /id="main-content"/);
      assert.match(html, new RegExp(`<h1(?:\\s[^>]*)?>${heading}</h1>`));
      assert.ok(html.includes('href="/projects/finwise/app"'));
      assert.ok(html.includes('href="/projects/finwise/app/transactions"'));
    });
  }
});

test('неизвестный модуль и неизвестная страница модуля показывают 404', async (t) => {
  for (const path of [
    '/projects/unknown/app',
    '/projects/finwise/app/unknown',
    '/projects/orbita/app/unknown',
  ]) {
    await t.test(path, async () => {
      const html = await renderShell(path);

      assert.match(html, /id="main-content"/);
      assert.match(html, /Ошибка 404/);
      assert.doesNotMatch(html, /<h1(?:\s[^>]*)?>FinWise<\/h1>/);
    });
  }
});
