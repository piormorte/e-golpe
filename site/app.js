import { analyze } from './js/analyze.js';
import { adviceFor } from './js/advice.js';

// Everything the user pastes is rendered with textContent only.
const form = document.getElementById('form');
const input = document.getElementById('entrada');
const out = document.getElementById('resultado');

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  for (const c of children) node.append(c);
  return node;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const VERDICT = {
  alto: (n) => ['Alto risco', `${plural(n, 'sinal', 'sinais')} de golpe.`],
  atencao: (n) => ['Atenção', `${plural(n, 'sinal suspeito', 'sinais suspeitos')}.`],
  nenhum: () => ['Não encontrei sinais conhecidos de golpe',
    'Isso não garante que é seguro: golpes novos podem passar. Na dúvida, confirme pelo canal oficial.'],
};

function boletoBlock(b) {
  const rows = [];
  const row = (k, v) => rows.push(el('dt', {}, k), el('dd', {}, v));
  if (b.kind === 'bancario') row('Banco que recebe', b.bankName ? `${b.bankName} (${b.bankCode})` : `Código ${b.bankCode}`);
  else row('Tipo de conta', b.segment);
  if (b.amount !== null) row('Valor', money.format(b.amount));
  if (b.dueDate) row('Vencimento', b.dueDate.split('-').reverse().join('/'));
  row('Número', b.valid ? 'Os dígitos de conferência batem.' : 'Os dígitos de conferência NÃO batem.');
  return el('div', { class: 'boleto' }, el('h3', {}, 'Boleto'), el('dl', {}, ...rows),
    el('p', {}, 'Um boleto com número certo ainda pode ser golpe: o que importa é quem recebe.'));
}

function render(result) {
  const [title, summary] = VERDICT[result.level](result.findings.length);
  const parts = [el('div', { class: `veredito nivel-${result.level}` }, el('h2', {}, title), el('p', {}, summary))];

  if (result.findings.length) {
    const list = el('ol', { class: 'sinais' });
    result.findings.forEach((f, i) => {
      const item = el('li', { class: `sev-${f.severity}` },
        el('span', { class: 'tag' }, f.severity === 'alto' ? 'Grave' : 'Suspeito'),
        el('strong', {}, f.title), el('p', {}, f.detail));
      item.style.setProperty('--i', String(i));
      list.append(item);
    });
    parts.push(list);
  }
  if (result.boleto) parts.push(boletoBlock(result.boleto));

  parts.push(el('div', { class: 'conselhos' }, el('h3', {}, 'O que fazer agora'),
    el('ol', {}, ...adviceFor(result).map((s) => el('li', {}, s)))));
  out.replaceChildren(...parts);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value;
  out.hidden = false;
  if (!text.trim()) {
    out.replaceChildren(el('p', { class: 'vazio' }, 'Cole uma mensagem, um link ou um boleto primeiro.'));
  } else {
    render(analyze(text));
  }
  out.focus();
});

document.getElementById('limpar').addEventListener('click', () => {
  input.value = '';
  out.hidden = true;
  out.replaceChildren();
  input.focus();
});
