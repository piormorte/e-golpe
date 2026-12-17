// Cases from the final review: genuine messages that were flagged and scams
// or boletos that were missed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../site/js/analyze.js';
import { findBoleto } from '../site/js/boleto.js';

const TODAY = new Date('2026-12-17T12:00:00Z');
const level = (t) => analyze(t, TODAY).level;
const ids = (t) => analyze(t, TODAY).findings.map((f) => f.id);

test('any *.gov.br host is official, whatever names it contains', () => {
  for (const t of ['https://www.itauna.mg.gov.br/iptu', 'www.amazonas.am.gov.br'])
    assert.equal(level(t), 'nenhum', t);
});

test('real institutions whose names contain a brand are not alto', () => {
  for (const t of ['https://www.bancoamazonia.com.br', 'www.caixaseguradora.com.br'])
    assert.notEqual(level(t), 'alto', t);
});

test('brand name joined with a hyphen is still alto', () => {
  assert.equal(level('caixa-beneficio.com/pix'), 'alto');
  assert.equal(level('https://itau-desbloqueio.com'), 'alto');
});

test('brand glued to other words is at least atencao', () => {
  assert.equal(level('caixabeneficio.com/pix'), 'atencao');
});

test('official domains the review found missing', () => {
  for (const t of ['https://iti.itau/x', 'https://www.mercadolivre.com/ofertas'])
    assert.equal(level(t), 'nenhum', t);
});

test('genuine messages that mention codes or passwords are not flagged', () => {
  for (const t of [
    'Informe o código 4821 ao entregador para receber seu pedido.',
    'Pedido enviado, código de rastreio AB123456789BR',
    'Confirme seu cadastro com o código 552211',
    'Mãe, me manda a senha do wifi',
    'O banco nunca liga pedindo para você informar sua senha.',
    'Jamais, em hipótese alguma, informe sua senha ou token.',
  ]) assert.ok(!ids(t).includes('pede_dados'), t);
});

test('scam asking for a received code is still alto', () => {
  assert.ok(ids('Para cancelar a compra, me passa o código que chegou por SMS.').includes('pede_dados'));
  assert.ok(ids('Confirme o código em caixa-seguranca.top').includes('pede_dados'));
});

const LINE = '34191.09123 34567.890123 34567.890123 5 17510000015990';
const DIGITS = '34191091233456789012334567890123517510000015990';
test('boleto next to other numbers or with other separators is found', () => {
  for (const t of [
    `Parcela 2 ${LINE}`,
    `${LINE} 2`,
    LINE.replaceAll(' ', ' '),
    LINE.replaceAll(' ', '\t'),
    LINE.replace(' 5 ', '\n5 '),
    LINE.replaceAll(' ', '-'),
  ]) assert.equal(findBoleto(t), DIGITS, JSON.stringify(t));
});

test('a list of phone numbers on separate lines is not a boleto', () => {
  assert.equal(findBoleto('21 99999-1234\n21 98888-4321\n21 97777-5678\n21 96666-8765\n123'), null);
});

test('Correios notice with only the official link is not alto', () => {
  assert.equal(level('Seu pacote foi taxado pague em https://correios.com.br'), 'atencao');
  assert.equal(level('Sua encomenda foi taxada. Pague via Pix para liberar a entrega'), 'alto');
});

test('ordinary words do not look like a fake job', () => {
  assert.ok(!ids('Segunda-feira chegam os produtos novos, a partir de R$ 10').includes('emprego_falso'));
  assert.ok(ids('Ganhe R$ 300 por dia só curtindo vídeos').includes('emprego_falso'));
});

test('scam phrasings the review found missing', () => {
  assert.ok(ids('Seu empréstimo foi aprovado, só falta pagar a taxa de R$ 89').includes('taxa_liberar'));
  assert.ok(ids('Pague a taxa de liberação via Pix agora').includes('taxa_liberar'));
  assert.ok(ids('Oi filho, mudei de número, salva esse').includes('troquei_numero'));
  assert.ok(ids('Faça o Pix de R$ 50 que eu te devolvo amanhã, meu app travou').includes('pix_emprestado'));
  assert.ok(ids('Sua conta será encerrada hoje. Atualize seus dados no link').includes('urgencia'));
});
