// Pix recovery (MED) and the 80-day limit: Banco Central, Guia do MED
// (bcb.gov.br/content/estabilidadefinanceira/pix/Guia_MED.pdf), checked 2026-12-17.
export function adviceFor(result) {
  const steps = [];
  if (result.findings.some((f) => f.id.startsWith('link_'))) {
    steps.push('Não clique em links nem responda a mensagem.');
  }
  steps.push('Fale com a instituição pelo app oficial ou pelo número que está no verso do seu cartão, nunca por um contato que veio na mensagem.');
  if (result.boleto) {
    steps.push('Antes de pagar, confira no app do banco o nome de quem vai receber (o beneficiário). Se não for quem cobrou, não pague.');
  }
  if (result.level !== 'nenhum') {
    steps.push('Se você já fez um Pix, avise seu banco agora e peça a devolução pelo MED (Mecanismo Especial de Devolução). O pedido pode ser feito em até 80 dias, mas quanto antes, maior a chance de recuperar o dinheiro.');
    steps.push('Se você passou dados, senha ou código, troque a senha e avise o banco. Registre um boletim de ocorrência na Polícia Civil do seu estado (muitos estados aceitam pela internet).');
  }
  return steps;
}
