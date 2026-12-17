import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findBoleto, parseBoleto, checkBoleto, dueDateFromFator } from '../site/js/boleto.js';

// Vectors computed with a separate implementation (Python), not with boleto.js.
const BANCARIO = '34191091233456789012334567890123517510000015990';
const ARREC = '836500000010234500010124345678901231456789012345';
const TODAY = new Date('2026-12-17T12:00:00Z');

test('valid Itaú boleto: bank, amount and due date', () => {
  assert.deepEqual(parseBoleto(BANCARIO, TODAY),
    { kind: 'bancario', valid: true, bankCode: '341', bankName: 'Itaú', amount: 159.9, dueDate: '2027-03-15' });
});

test('formatted input with dots and spaces is recognized', () => {
  assert.equal(findBoleto('Pague até sexta: 34191.09123 34567.890123 34567.890123 5 17510000015990'), BANCARIO);
});

test('text without a boleto', () => {
  assert.equal(findBoleto('Meu telefone é 21 99999-1234 e o CEP 28600-000'), null);
});

test('one changed digit makes it invalid', () => {
  const bad = BANCARIO.slice(0, 40) + (BANCARIO[40] === '9' ? '8' : '9') + BANCARIO.slice(41);
  assert.equal(parseBoleto(bad, TODAY).valid, false);
  assert.equal(checkBoleto(parseBoleto(bad, TODAY))[0].id, 'boleto_invalido');
});

test('a changed digit inside a field is caught by that field check digit', () => {
  const bad = '3' + (BANCARIO[1] === '4' ? '5' : '4') + BANCARIO.slice(2);
  assert.equal(parseBoleto(bad, TODAY).valid, false);
});

test('valid boleto has no findings', () => {
  assert.deepEqual(checkBoleto(parseBoleto(BANCARIO, TODAY)), []);
});

test('due date factor reset of February 2025', () => {
  assert.equal(dueDateFromFator(9999, TODAY), '2025-02-21');
  assert.equal(dueDateFromFator(1000, TODAY), '2025-02-22');
  assert.equal(dueDateFromFator(0, TODAY), null);
});

test('utility boleto: segment and amount', () => {
  const b = parseBoleto(ARREC, TODAY);
  assert.equal(b.kind, 'arrecadacao');
  assert.equal(b.valid, true);
  assert.equal(b.segment, 'Energia elétrica e gás');
  assert.equal(b.amount, 123.45);
});

test('utility boleto with a changed digit is invalid', () => {
  const bad = ARREC.slice(0, 20) + (ARREC[20] === '1' ? '2' : '1') + ARREC.slice(21);
  assert.equal(parseBoleto(bad, TODAY).valid, false);
});

test('utility boleto with mod-11 check digits (value id 8)', () => {
  const b = parseBoleto('828500000000459000041233456789012341567890123457', TODAY);
  assert.equal(b.valid, true);
  assert.equal(b.segment, 'Saneamento');
  assert.equal(b.amount, 45.9);
});
