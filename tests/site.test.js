import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const jsFiles = (dir) => readdirSync(new URL(`../${dir}`, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => `${dir}/${f}`);

test('site code never inserts text as HTML', () => {
  for (const f of ['site/app.js', ...jsFiles('site/js')])
    assert.doesNotMatch(read(f), /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, f);
});

test('no gradients and no rounded corners', () => {
  const css = read('site/style.css');
  assert.doesNotMatch(css, /gradient/i);
  for (const m of css.matchAll(/border-radius\s*:\s*([^;]+)/g)) assert.match(m[1].trim(), /^0(px)?$/);
});

test('Content-Security-Policy forbids network connections', () => {
  const html = read('site/index.html');
  assert.match(html, /http-equiv="Content-Security-Policy"/);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /default-src 'self'/);
});

test('nothing is loaded from other sites', () => {
  // Plain <a href> links are navigation, not loaded resources.
  const all = read('site/index.html') + read('site/style.css');
  assert.doesNotMatch(all, /src=["']https?:|<link[^>]+href=["']https?:|url\(["']?https?:|@import/);
});

test('page is in Portuguese and the result is announced to screen readers', () => {
  const html = read('site/index.html');
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<label for="entrada">/);
  assert.match(html, /id="resultado"[^>]*aria-live="polite"/);
});
