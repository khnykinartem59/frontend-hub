import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { URL } from 'node:url';

const css = readFileSync(
  new URL('../src/styles/tokens.css', import.meta.url),
  'utf8',
);

function rgb(hex) {
  return hex
    .match(/[\da-f]{2}/gi)
    .map((channel) => parseInt(channel, 16) / 255);
}

function luminance(channels) {
  const [r, g, b] = channels.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function check(text, surface, label) {
  const a = luminance(text);
  const b = luminance(surface);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  assert.ok(ratio >= 4.5, label + ' — ' + ratio.toFixed(2) + ' к 1');
}

for (const theme of ['light', 'dark']) {
  const block = css.split("[data-theme='" + theme + "'] {")[1].split('}')[0];
  const colors = Object.fromEntries(
    [...block.matchAll(/--fh-color-([\w-]+):\s*(#[\da-f]{6});/gi)].map(
      ([, key, hex]) => [key, rgb(hex)],
    ),
  );

  test(theme + ' — подписи, выбранные пункты и статусы', () => {
    for (const surface of [
      'bg-canvas',
      'bg-surface',
      'bg-subtle',
      'bg-elevated',
      'bg-surface-hover',
    ]) {
      for (const text of ['text-primary', 'text-secondary', 'text-muted'])
        check(colors[text], colors[surface], text + ' / ' + surface);
    }
    check(colors['on-highlight'], colors.highlight, 'Активный пункт');
    for (const token of ['success', 'warning', 'danger']) {
      // Фон статуса содержит 8 % от цвета его текста.
      const tint = colors['bg-surface'].map(
        (channel, i) => 0.92 * channel + 0.08 * colors[token][i],
      );
      check(colors[token], tint, token);
    }
  });
  test(theme + ' — текст на всём градиенте кнопки', () => {
    const gradient = block.split('--fh-gradient-accent:')[1].split(';')[0];
    const stops = gradient.match(/#[\da-f]{6}/gi).map(rgb);
    assert.ok(stops.length >= 2);
    for (let i = 1; i < stops.length; i++) {
      for (let step = 0; step <= 20; step++) {
        const fill = stops[i - 1].map(
          (c, j) => c + ((stops[i][j] - c) * step) / 20,
        );
        check(colors['text-inverse'], fill, 'Кнопка');
      }
    }
  });
}
