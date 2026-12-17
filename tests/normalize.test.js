import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from '../site/js/normalize.js';

test('lowercases and removes accents', () => {
  assert.equal(normalize('Conta BLOQUEADA, não ignore'), 'conta bloqueada, nao ignore');
  assert.equal(normalize('Ação'), 'acao');
});

test('keeps the same length so match positions map back to the original', () => {
  for (const s of ['Ação já', 'İstanbul', 'ﬁm', '😀 olá']) assert.equal(normalize(s).length, s.length);
});
