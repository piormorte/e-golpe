import { BANK_CODES } from './banks.js';

const SEGMENTS = {
  1: 'Prefeitura', 2: 'Saneamento', 3: 'Energia elétrica e gás', 4: 'Telecomunicações',
  5: 'Órgãos governamentais', 6: 'Carnês', 7: 'Multas de trânsito', 9: 'Uso exclusivo do banco',
};

const DAY = 86400000;
const OLD_BASE = Date.UTC(1997, 9, 7);   // factor 0 counts from 1997-10-07
const NEW_BASE = Date.UTC(2025, 1, 22);  // after 9999 (2025-02-21) the factor restarted at 1000

function mod10(digits) {
  let sum = 0;
  [...digits].reverse().forEach((c, i) => {
    const p = Number(c) * (i % 2 === 0 ? 2 : 1);
    sum += Math.floor(p / 10) + (p % 10);
  });
  return (10 - (sum % 10)) % 10;
}

function weightedMod11(digits) {
  return [...digits].reverse().reduce((sum, c, i) => sum + Number(c) * (2 + (i % 8)), 0) % 11;
}

// Bank boletos: 0, 10 and 11 become 1. Utility boletos: 10 and 11 become 0.
const mod11Bank = (d) => { const r = 11 - weightedMod11(d); return r >= 10 || r === 0 ? 1 : r; };
const mod11Arrec = (d) => { const r = 11 - weightedMod11(d); return r >= 10 ? 0 : r; };

const iso = (ms) => new Date(ms).toISOString().slice(0, 10);

export function dueDateFromFator(fator, today = new Date()) {
  if (fator === 0) return null;
  const old = OLD_BASE + fator * DAY;
  if (fator < 1000) return iso(old);
  const renewed = NEW_BASE + (fator - 1000) * DAY;
  return iso(Math.abs(renewed - today.getTime()) < Math.abs(old - today.getTime()) ? renewed : old);
}

// Digits separated by spaces (also tabs and non-breaking spaces from PDFs),
// dots, hyphens or line breaks.
const RUN = /\d[\d.\s-]{42,}\d/g;

const plausible = (d) => d.length === 47 || (d.length === 48 && d[0] === '8');

export function findBoleto(text) {
  for (const m of text.matchAll(RUN)) {
    const digits = m[0].replace(/\D/g, '');
    // An exact-length run is taken as a boleto even if mistyped (so the user
    // is warned), unless it spans lines: then it may be unrelated numbers.
    if (plausible(digits) && (!/\n/.test(m[0]) || parseBoleto(digits).valid)) return digits;
    // Longer runs: a boleto with other numbers stuck to it ("Parcela 2 ...").
    for (const len of [47, 48]) {
      for (const cut of [digits.slice(0, len), digits.slice(-len)]) {
        if (cut.length === len && plausible(cut) && parseBoleto(cut).valid) return cut;
      }
    }
  }
  return null;
}

function parseBancario(d, today) {
  const fields = [[0, 9], [10, 20], [21, 31]];
  const fieldsOk = fields.every(([a, b]) => mod10(d.slice(a, b)) === Number(d[b]));
  const barcode = d.slice(0, 4) + d[32] + d.slice(33, 47) + d.slice(4, 9) + d.slice(10, 20) + d.slice(21, 31);
  const generalOk = mod11Bank(barcode.slice(0, 4) + barcode.slice(5)) === Number(d[32]);
  const bankCode = d.slice(0, 3);
  return {
    kind: 'bancario',
    valid: fieldsOk && generalOk,
    bankCode,
    bankName: BANK_CODES[bankCode] ?? null,
    amount: Number(d.slice(37, 47)) / 100,
    dueDate: dueDateFromFator(Number(d.slice(33, 37)), today),
  };
}

function parseArrecadacao(d) {
  const valueId = d[2];
  const check = valueId === '6' || valueId === '7' ? mod10 : mod11Arrec;
  const blocks = [0, 1, 2, 3].map((i) => d.slice(i * 12, i * 12 + 11));
  const blocksOk = blocks.every((b, i) => check(b) === Number(d[i * 12 + 11]));
  const barcode = blocks.join('');
  const generalOk = check(barcode.slice(0, 3) + barcode.slice(4)) === Number(barcode[3]);
  return {
    kind: 'arrecadacao',
    valid: blocksOk && generalOk,
    segment: SEGMENTS[barcode[1]] ?? 'Outro',
    amount: valueId === '6' || valueId === '8' ? Number(barcode.slice(4, 15)) / 100 : null,
    dueDate: null,
  };
}

export function parseBoleto(digits, today = new Date()) {
  return digits.length === 48 ? parseArrecadacao(digits) : parseBancario(digits, today);
}

export function checkBoleto(info) {
  if (info.valid) return [];
  return [{
    id: 'boleto_invalido', severity: 'alto', title: 'Número do boleto com erro',
    detail: 'Os dígitos de conferência não batem: o número foi digitado errado ou alterado. Não pague antes de conferir com quem cobrou.',
  }];
}
