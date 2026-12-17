import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLinks, extractLinks } from '../site/js/links.js';

const ids = (t) => checkLinks(t).map((f) => f.id);

test('look-alike without scheme', () => {
  const f = checkLinks('Resgate seu FGTS: caixa-beneficio.com/pix');
  assert.deepEqual(f.map((x) => x.id), ['link_imita']);
  assert.match(f[0].detail, /caixa\.gov\.br/);
});

test('official domains and subdomains are not flagged', () => {
  for (const t of ['Acesse https://www.caixa.gov.br', 'meu.inss.gov.br', 'https://www.itau.com.br/cartoes'])
    assert.deepEqual(checkLinks(t), [], t);
});

test('userinfo trick is judged by the real host', () => {
  assert.ok(ids('https://www.itau.com.br@golpe.example/login').includes('link_disfarcado'));
  assert.equal(extractLinks('https://www.itau.com.br@golpe.example/x')[0].host, 'golpe.example');
});

test('shortener, ip, punycode and risky tld', () => {
  assert.deepEqual(ids('bit.ly/3abc'), ['link_encurtado']);
  assert.deepEqual(ids('http://45.12.9.8/pix'), ['link_ip']);
  assert.ok(ids('https://xn--ita-ula.com').includes('link_disfarcado'));
  assert.deepEqual(ids('promo-premio.top'), ['link_tld']);
});

test('ordinary sentences are not links', () => {
  assert.deepEqual(extractLinks('Oi.Tudo bem? Chego às 3.30, obrigado.Att'), []);
});

test('trailing punctuation is not part of the host', () => {
  assert.equal(extractLinks('Veja (https://www.caixa.gov.br).')[0].host, 'www.caixa.gov.br');
});

test('the same host is reported once', () => {
  assert.equal(checkLinks('caixa-beneficio.com/a e caixa-beneficio.com/b').length, 1);
});
