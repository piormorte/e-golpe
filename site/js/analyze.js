import { checkLinks } from './links.js';
import { checkText } from './text.js';
import { findBoleto, parseBoleto, checkBoleto } from './boleto.js';

const RANK = { alto: 0, medio: 1 };

export function analyze(text, today = new Date()) {
  if (!text.trim()) return { level: 'nenhum', findings: [], boleto: null };
  const digits = findBoleto(text);
  const boleto = digits ? parseBoleto(digits, today) : null;
  const findings = [...checkLinks(text), ...checkText(text), ...(boleto ? checkBoleto(boleto) : [])]
    .sort((a, b) => RANK[a.severity] - RANK[b.severity]); // stable: keeps order within a severity
  const level = findings.some((f) => f.severity === 'alto') ? 'alto'
    : findings.length ? 'atencao' : 'nenhum';
  return { level, findings, boleto };
}
