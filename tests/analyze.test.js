import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../site/js/analyze.js';
import { adviceFor } from '../site/js/advice.js';

test('combined scam is alto, with alto findings first', () => {
  const r = analyze('URGENTE: sua conta será bloqueada hoje. Confirme o código em caixa-seguranca.top');
  assert.equal(r.level, 'alto');
  assert.equal(r.findings[0].severity, 'alto');
  assert.ok(r.findings.findIndex((f) => f.severity === 'medio') > r.findings.findLastIndex((f) => f.severity === 'alto'));
});

test('only medio findings give atencao', () => {
  assert.equal(analyze('Veja: bit.ly/3abc').level, 'atencao');
});

test('genuine message gives nenhum', () => {
  assert.equal(analyze('Seu código de verificação é 482913. Não compartilhe.').level, 'nenhum');
});

test('blank input', () => {
  assert.deepEqual(analyze('   '), { level: 'nenhum', findings: [], boleto: null });
});

test('boleto is parsed and invalid boleto raises alto', () => {
  const ok = analyze('34191091233456789012334567890123517510000015990', new Date('2026-12-17'));
  assert.equal(ok.boleto.bankName, 'Itaú');
  assert.equal(ok.level, 'nenhum');
  const bad = analyze('34191091233456789012334567890123517510000015999');
  assert.equal(bad.level, 'alto');
});

test('boleto advice asks to check the beneficiary', () => {
  assert.ok(adviceFor(analyze('34191091233456789012334567890123517510000015990')).some((s) => /beneficiário/.test(s)));
});

test('link advice says not to click', () => {
  assert.ok(adviceFor(analyze('caixa-beneficio.com/pix')).some((s) => /Não clique/.test(s)));
});

test('risky results explain how to recover a Pix', () => {
  assert.ok(adviceFor(analyze('Oi mãe, troquei de número')).some((s) => /MED/.test(s)));
  assert.ok(!adviceFor(analyze('Bom dia!')).some((s) => /MED/.test(s)));
});

test('every result tells to contact the institution through official channels', () => {
  for (const t of ['Bom dia!', 'bit.ly/x', 'Oi mãe, troquei de número'])
    assert.ok(adviceFor(analyze(t)).some((s) => /app oficial/.test(s)));
});
