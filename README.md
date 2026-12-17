# É golpe?

> Cole a mensagem, o link ou o boleto que você recebeu e veja os sinais de golpe explicados em português simples. Grátis, sem cadastro, e **nada do que você cola sai do seu aparelho**.

[![test](https://github.com/piormorte/e-golpe/actions/workflows/test.yml/badge.svg)](.github/workflows/test.yml)

**Site:** https://piormorte.github.io/e-golpe/

## O que ele verifica

| O quê | Exemplos |
|---|---|
| **Links** | Endereço que imita banco, loja ou governo (`caixa-beneficio.com` em vez de `caixa.gov.br`), link encurtado, endereço disfarçado com `@` ou letras trocadas, número de IP, finais comuns em golpes (`.top`, `.xyz`) |
| **Pedidos** | Código de verificação, senha, token, dados do cartão, Pix ou "taxa para liberar" prêmio, empréstimo ou entrega |
| **Golpes conhecidos** | Falso parente ("troquei de número"), encomenda taxada, emprego de curtir vídeos, CPF irregular, falsa central do banco, prêmio, "valores a receber" |
| **Boletos** | Se os dígitos de conferência batem, qual banco recebe, valor e vencimento (boletos bancários e de contas de consumo) |

O resultado é **Alto risco**, **Atenção** ou **Não encontrei sinais conhecidos de golpe**, sempre com o que fazer agora.

## Limites

- A página **nunca diz que algo é seguro**. Ela reconhece sinais conhecidos; um golpe novo, num site recém-criado e sem nenhum desses sinais, pode passar.
- Não abre os links nem consulta serviços online de reputação: isso exigiria enviar o que você colou para outro lugar.
- Um boleto com os dígitos certos ainda pode ser golpe. O que importa é quem recebe: confira o nome do beneficiário no app do banco antes de pagar.

## Privacidade

Toda a análise roda no navegador, em JavaScript, sem servidor. Isso não é só uma promessa:

- A página tem uma Content-Security-Policy com `connect-src 'none'`: o navegador bloqueia qualquer conexão feita pelo código depois que a página carrega.
- Nada é carregado de outros sites: sem analytics, sem CDN, sem Google Fonts. As fontes ficam no próprio repositório.
- O texto colado é mostrado só como texto (`textContent`), nunca interpretado como HTML.

Os testes automáticos verificam essas três regras a cada mudança.

## Como rodar

Precisa só do Node.js 22 ou mais novo, sem instalar dependências:

```bash
npm test                            # 51 testes
python -m http.server 8000 -d site  # abre em http://localhost:8000
```

## Fontes das informações

- Domínios oficiais das instituições: conferidos nos sites de cada uma (dezembro de 2026), em [`site/js/brands.js`](site/js/brands.js).
- Códigos dos bancos: lista de participantes do Banco Central, consultada via [BrasilAPI](https://brasilapi.com.br/api/banks/v1).
- Devolução de Pix pelo MED e prazo de 80 dias: [Guia do MED, Banco Central](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Guia_MED.pdf) e [Procon Ceará](https://www.proconceara.ce.gov.br/2026/01/30/saiba-como-pedir-a-devolucao-do-pix-em-caso-de-golpes-pelo-mecanismo-especial-de-devolucao-med/).
- Valores a receber: [site oficial do Banco Central](https://valoresareceber.bcb.gov.br).
- Vencimento dos boletos: regra da FEBRABAN, incluindo o reinício do fator de vencimento em 22/02/2025.

Todas as mensagens de exemplo nos testes são inventadas; nenhuma vem de vítimas reais.

---

## English summary

**É golpe?** ("Is it a scam?") is a free, privacy-first web page for people in Brazil who receive suspicious messages. It checks pasted text, links and boleto payment slips with offline heuristics (look-alike domains of banks and government services, link shorteners and disguised URLs, requests for codes or "release fees", well-known scam scripts, boleto check digits) and explains each warning in plain Portuguese, followed by what to do next. Everything runs in the browser: a Content-Security-Policy with `connect-src 'none'` blocks any network request after load, and pasted text is only ever rendered as text. Plain HTML, CSS and JavaScript with no dependencies; tests use Node's built-in runner and run in GitHub Actions.

Licença: [MIT](LICENSE).
