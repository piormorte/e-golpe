import { normalize } from './normalize.js';

// Patterns run on normalize(text): lowercase, no accents, same length as
// the original, so each finding can quote the user's own words.
const S = '[^.!?\\n]'; // stays inside one sentence
// Requests only (imperative or infinitive): "enviado" or "passou" are not.
const VERB = '\\b(envie|enviar|envia|mande|manda|mandar|informe|informar|passe|passa|passar|repasse|repassa|repassar|digite|digitar|confirme|confirmar)\\b';
const PAY = '\\b(taxa|pix|pague|pagamento|deposito)\\b';
// "para/pra" ties the payment to the release: "taxa para liberar", not
// "pagamento confirmado, a entrega será amanhã".
const RELEASE = '\\b(para|pra) (a |o )?(liber\\w*|desbloque\\w*|resgat\\w*|receber|retirar|entrega)\\b';
const ACT = '\\b(curt\\w*|segui\\w*|siga|seguir|avali\\w*)\\b';
const THING = '\\b(videos?|posts?|produtos?)\\b';
const MONEY = '(ganh\\w*|renda extra|lucr\\w*|r\\$ ?\\d+ por (dia|hora|tarefa))';

const RULES = [
  {
    id: 'pede_dados', severity: 'alto', title: 'Pede código, senha ou dados do cartão',
    explain: 'Banco, governo e lojas nunca pedem isso por mensagem. Com esse código ou senha, o golpista entra na sua conta.',
    re: new RegExp(`${VERB}${S}{0,40}?\\b(codigo|senha|token|cvv|dados do (seu )?cartao)\\b`, 'g'),
    // Not a request when the sentence warns against it ("nunca informe"),
    // gives the code itself ("o código 4821"), or is about a tracking code
    // or the wifi password.
    skip: (sentence, before) =>
      /\b(nunca|nao|jamais)\b/.test(before) ||
      /\b(codigo|senha|token)\D{0,20}\d{4,8}\b/.test(sentence) ||
      /codigo de (rastreio|rastreamento|barras|postagem|desconto)|cupom|senha d[oa] (wi-?fi|rede)/.test(sentence),
  },
  {
    id: 'taxa_liberar', severity: 'alto', title: 'Cobra para liberar algo',
    explain: 'Pedir uma taxa ou Pix para liberar prêmio, empréstimo, dinheiro ou entrega é um dos golpes mais comuns.',
    re: new RegExp(`${PAY}${S}{0,60}${RELEASE}|${RELEASE}${S}{0,60}${PAY}|falta pagar (a |uma )?taxa|${PAY}${S}{0,40}\\b(liberacao|desbloqueio|resgate)\\b`, 'g'),
  },
  {
    id: 'troquei_numero', severity: 'alto', title: 'Diz que trocou de número',
    explain: 'Golpe do falso parente: ligue para o número antigo da pessoa antes de mandar qualquer dinheiro.',
    re: /(troquei|mudei) (de )?(numero|celular|chip|zap)|meu (numero|zap|whats\w*) novo|(esse|este) e (o )?meu (numero|zap) novo/g,
  },
  {
    id: 'encomenda_taxada', severity: 'alto', title: 'Encomenda presa ou taxada',
    explain: 'Impostos de importação são pagos no site ou app oficial dos Correios, nunca por link ou Pix enviado em mensagem.',
    re: new RegExp(`\\b(encomenda|pacote|objeto|pedido)\\b${S}{0,60}(taxad\\w*|retid\\w*|tributad\\w*|alfandega|imposto)`, 'g'),
  },
  {
    id: 'emprego_falso', severity: 'alto', title: 'Promete dinheiro fácil por tarefas',
    explain: 'Ganhar para curtir vídeos ou avaliar produtos é golpe: no começo pagam pouco, depois pedem que você deposite.',
    re: new RegExp(`${MONEY}${S}{0,80}${ACT}${S}{0,40}${THING}|${ACT}${S}{0,40}${THING}${S}{0,80}${MONEY}|ganhe (ate )?r\\$ ?\\d+${S}{0,40}(por dia|diari\\w*)`, 'g'),
  },
  {
    id: 'cpf_irregular', severity: 'alto', title: 'Ameaça com problema no CPF',
    explain: 'A Receita Federal não avisa sobre CPF irregular por mensagem com link. Consulte a situação do CPF só no site gov.br.',
    re: /cpf (esta |foi |sera )?(irregular|bloqueado|cancelado|suspenso|pendente)|pendencias? (no|em seu|com seu|do seu) cpf/g,
  },
  {
    id: 'urgencia', severity: 'medio', title: 'Pressa ou ameaça',
    explain: 'Golpes criam pressa para você agir sem pensar. Uma empresa séria dá tempo para você confirmar.',
    re: /\b(bloquead[ao]|encerrad[ao]|suspens[ao]|ultimo dia|ultimas horas|imediatamente|prazo final|evite o bloqueio|em ate 24 ?h)\b/g,
  },
  {
    id: 'pix_emprestado', severity: 'medio', title: 'Pede Pix prometendo devolver',
    explain: 'Golpistas se passam por parentes e amigos pedindo um Pix rápido. Confirme por ligação ou pessoalmente antes.',
    re: new RegExp(`\\b(faz|faca|manda|mande|envia|envie)( um| o| uns)? pix${S}{0,80}\\b(te devolvo|devolvo (amanha|depois|ja|hoje))`, 'g'),
  },
  {
    id: 'falso_alerta_banco', severity: 'medio', title: 'Alerta de compra suspeita',
    explain: 'Golpistas fingem ser a central do banco. Não ligue para números da mensagem: use o app ou o número do seu cartão.',
    re: /compra suspeita|transacao suspeita|movimentacao suspeita|central de (seguranca|fraude|prevencao)/g,
  },
  {
    id: 'premio', severity: 'medio', title: 'Prêmio que você não pediu',
    explain: 'Prêmio de sorteio em que você não se inscreveu costuma terminar em pedido de taxa ou de dados.',
    re: new RegExp(`voce (foi )?(ganhou|sorteado|contemplad\\w*)|parabens${S}{0,40}(ganhou|premio|sorteio)`, 'g'),
  },
  {
    id: 'valores_receber', severity: 'medio', title: 'Fala de dinheiro esquecido para receber',
    explain: 'Consulte valores a receber só no site oficial do Banco Central: valoresareceber.bcb.gov.br.',
    re: /valores? a receber|dinheiro esquecido|restituicao (liberada|disponivel)/g,
  },
];

function quote(text, start, length) {
  const q = text.slice(start, start + length).trim();
  return q.length > 80 ? q.slice(0, 79) + '…' : q;
}

export function checkText(text) {
  const norm = normalize(text);
  const out = [];
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    for (const m of norm.matchAll(rule.re)) {
      if (rule.skip) {
        const start = Math.max(...['.', '!', '?', '\n'].map((c) => norm.lastIndexOf(c, m.index - 1))) + 1;
        const after = norm.slice(m.index).search(/[.!?\n]/);
        const end = after < 0 ? norm.length : m.index + after;
        if (rule.skip(norm.slice(start, end), norm.slice(start, m.index))) continue;
      }
      out.push({
        id: rule.id, severity: rule.severity, title: rule.title,
        detail: `"${quote(text, m.index, m[0].length)}": ${rule.explain}`,
      });
      break;
    }
  }
  return out;
}
