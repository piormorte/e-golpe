// Official domains, each checked on the institution's own site (2026-12-17).
// A host is official for a brand when it is one of these domains or a
// subdomain of it. Any *.gov.br host is official for gov.br.
export const BRANDS = [
  { name: 'Caixa', keywords: ['caixa'], domains: ['caixa.gov.br'] },
  { name: 'Banco do Brasil', keywords: ['bancodobrasil'], domains: ['bb.com.br'] },
  { name: 'Itaú', keywords: ['itau'], domains: ['itau.com.br', 'itau'] },
  { name: 'Bradesco', keywords: ['bradesco'], domains: ['bradesco.com.br'] },
  { name: 'Santander', keywords: ['santander'], domains: ['santander.com.br'] },
  { name: 'Nubank', keywords: ['nubank'], domains: ['nubank.com.br'] },
  { name: 'Banco Inter', keywords: ['bancointer'], domains: ['inter.co', 'bancointer.com.br'] },
  { name: 'C6 Bank', keywords: ['c6bank'], domains: ['c6bank.com.br'] },
  { name: 'PicPay', keywords: ['picpay'], domains: ['picpay.com'] },
  { name: 'Mercado Pago', keywords: ['mercadopago'], domains: ['mercadopago.com.br'] },
  { name: 'gov.br', keywords: ['govbr', 'gov-br', 'receitafederal', 'inss', 'detran'], domains: ['gov.br'] },
  { name: 'Correios', keywords: ['correios'], domains: ['correios.com.br'] },
  { name: 'Mercado Livre', keywords: ['mercadolivre'], domains: ['mercadolivre.com.br', 'mercadolivre.com'] },
  { name: 'Shopee', keywords: ['shopee'], domains: ['shopee.com.br'] },
  { name: 'Amazon', keywords: ['amazon'], domains: ['amazon.com.br', 'amazon.com'] },
  { name: 'Magalu', keywords: ['magalu', 'magazineluiza'], domains: ['magazineluiza.com.br'] },
];

// Real companies whose names contain a brand keyword.
export const KNOWN_LEGIT = ['bancoamazonia.com.br', 'caixaseguradora.com.br'];

export const SHORTENERS = [
  'bit.ly', 'tinyurl.com', 'cutt.ly', 'rb.gy', 'is.gd', 't.ly',
  'encurtador.com.br', 'encr.pw', 'shorturl.at', 's.id',
];

export const RISKY_TLDS = ['top', 'xyz', 'click', 'online', 'site', 'shop', 'live', 'icu', 'buzz', 'monster', 'cfd', 'sbs'];
