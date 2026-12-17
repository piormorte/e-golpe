import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkText } from '../site/js/text.js';

const ids = (t) => checkText(t).map((f) => f.id);

const scams = {
  pede_dados: 'Para cancelar a compra, me passa o código que chegou por SMS.',
  taxa_liberar: 'Seu empréstimo foi aprovado. Faça um Pix de R$ 89 de taxa para liberar o valor.',
  troquei_numero: 'Oi mãe, troquei de número. Me faz um Pix de 900? Te devolvo amanhã',
  encomenda_taxada: 'Correios: sua encomenda foi taxada e está aguardando pagamento.',
  emprego_falso: 'Vaga home office: ganhe R$ 300 por dia só curtindo vídeos no YouTube.',
  cpf_irregular: 'Receita Federal: seu CPF está irregular. Regularize agora.',
  urgencia: 'Sua conta será bloqueada hoje se não atualizar o cadastro.',
  falso_alerta_banco: 'Identificamos uma compra suspeita no seu cartão de R$ 2.499,00.',
  premio: 'Parabéns! Você foi sorteado e ganhou uma TV.',
  valores_receber: 'Você tem valores a receber esquecidos no banco.',
};

for (const [id, message] of Object.entries(scams)) {
  test(`detects ${id}`, () => assert.ok(ids(message).includes(id), `${message} -> ${ids(message)}`));
}

const benign = [
  'Seu código de verificação é 482913. Não compartilhe com ninguém.',
  'O banco nunca pede sua senha por mensagem. Nunca informe sua senha.',
  'Mãe, chego às 19h. Compra do mercado feita, mando a foto do pedido.',
  'Reunião amanhã às 10h para revisar o prazo do projeto.',
  'Pagamento confirmado, a entrega do seu pedido será amanhã.',
  'Recebemos seu Pix e você vai receber o recibo por e-mail.',
];
for (const message of benign) {
  test(`genuine message has no findings: ${message.slice(0, 30)}`, () => assert.deepEqual(checkText(message), []));
}

test('detail quotes the original text with its accents and case', () => {
  const f = checkText('Sua encomenda foi TAXADA na alfândega').find((x) => x.id === 'encomenda_taxada');
  assert.match(f.detail, /encomenda foi TAXADA/);
});

test('each rule is reported once', () => {
  assert.equal(ids('bloqueada hoje. bloqueada amanhã.').filter((i) => i === 'urgencia').length, 1);
});
