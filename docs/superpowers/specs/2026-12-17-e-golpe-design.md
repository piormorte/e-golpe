# "É golpe?": design

## Intent

A free website, in Portuguese, for anyone in Brazil who received a suspicious message and is unsure whether it is a scam. They paste the message (WhatsApp, SMS, e-mail), a link or a boleto's linha digitável, and get the warning signs explained in plain language plus what to do next.

Why: scams by message are a mass problem in Brazil, and the people they hit most cannot use the author's other tools (command-line programs and SIEM rules). This is the author's first project useful to the general public, and it also shows phishing analysis applied to a real problem in the portfolio.

## Goals

- Someone with no technical knowledge, on a phone, gets an answer in seconds.
- Every warning says what was found, in the user's own message, and why it matters.
- Ends with concrete next steps (do not click, contact the institution through its official app or the number on the card, where to report).
- Code is open, tested and documented like the author's other repositories.

## Non-goals (for now)

- Checking links against online reputation services (VirusTotal and similar).
- Opening links or following redirects.
- Reading screenshots (OCR).
- English and Spanish versions (later).
- Collecting reports or statistics from users.

## Anti-goals (failure even if it works)

- Telling someone a message is safe. The best possible result is "Não encontrei sinais conhecidos de golpe", always followed by a caveat that new scams may not be recognized. That result is never shown in green.
- Sending or storing what the user pastes anywhere.
- False alarms on genuine messages from banks and the government, which would teach people to ignore the warnings.
- An interface that looks like a generic AI-made site.

## Constraints

- Static site, published with GitHub Pages: no server, no cost, no sign-up.
- No network requests after the page loads: no analytics, no CDN, no Google Fonts. Enforced by a Content-Security-Policy with `connect-src 'none'`; fonts are self-hosted.
- No dependencies at runtime; tests use only Node's built-in test runner.
- Works on a cheap Android phone and is accessible (keyboard, screen reader, contrast).
- Commits authored only by the user (piormorte), no AI co-author line.

## Approaches

1. **Static page, all analysis in the browser** (chosen). Free to host, private by construction, nothing to keep running. Limit: only offline heuristics, so a scam link on a brand-new domain with no tell-tale signs passes.
2. **Site with a server that checks links online.** Catches more links, but costs money, needs API keys, and sends the user's message to a server, which breaks the privacy promise. Rejected.
3. **WhatsApp bot.** Meets people where scams arrive, but needs a server, a Meta business account and messages passing through it. Rejected for the same reasons as 2.

## What it checks

Each check produces findings with a severity (alto / médio), a short title and a one-sentence explanation that quotes the part of the message it found.

**Links** (also found without `http`, for example `caixa-beneficio.com/pix`):
- A domain that uses the name of a known institution but is not its official domain or a subdomain of it (`caixa-beneficio.com` vs `caixa.gov.br`). Needs a list of official domains for major banks, government services (gov.br, Receita, INSS), Correios and big retailers; each entry must be checked against the institution's own site.
- Link shorteners hiding the destination.
- Punycode (`xn--`) and look-alike characters.
- A bare IP address instead of a name.
- Top-level domains common in scams (.top, .xyz, .click and similar), as médio only.

**Text** (patterns in Portuguese, case- and accent-insensitive):
- Urgency and threats (conta bloqueada, último dia, CPF irregular).
- Requests for a verification code, password, token or card data.
- Payment requests for a fee to release a prize, loan, package or "valores a receber".
- Known scripts: "mãe/pai, troquei de número", fake bank employee, package held at customs, job liking videos, prize draws.

**Boleto** (linha digitável, 47 digits for bank boletos, 48 for utility/tax boletos):
- Validates the check digits; a wrong digit means the number was mistyped or altered.
- Shows the bank that receives the payment (from the bank code), the amount and the due date.
- Says plainly that a valid boleto can still be a scam, and to confirm the beneficiary's name in the bank app before paying. The due-date calculation must follow FEBRABAN's rule, including the factor reset of February 2025.

**Result:** three levels: "Alto risco" (red), "Atenção" (yellow), "Não encontrei sinais conhecidos" (neutral, with the caveat above). Followed by the list of findings and the "O que fazer agora" block. Advice on reporting (police online reports, contesting a Pix through the bank's MED process) must be checked against official sources before publishing.

## Interface

Follows Anthropic's frontend-aesthetics cookbook (`coding/prompting_for_frontend_aesthetics.ipynb`): distinctive typography, a committed palette with sharp accents, one well-made page-load animation, no generic AI look. Two rules from the author override it: **no rounded corners and no gradients**, anywhere.

Direction (designer's call, open to the author's correction): a public warning notice. Paper-coloured background, black text, thick straight borders, warning yellow as the accent, red only for high risk.
- Display font: Archivo (heavy, expanded width) for the title and the verdict.
- Monospace: IBM Plex Mono for links and domains, so the user sees the exact characters.
- Both are open-licensed and self-hosted. The look is defined with CSS variables.
- One staggered reveal of the findings when the result appears, disabled under `prefers-reduced-motion`.

```
┌──────────────────────────────────────────┐
│ É GOLPE?                                 │
│ Cole a mensagem, o link ou o boleto.     │
│ Nada sai do seu celular.                 │
├──────────────────────────────────────────┤
│ [ texto colado aqui...                 ] │
│ [ VERIFICAR ]                            │
├══════════════════════════════════════════┤
│ ALTO RISCO · 3 sinais de golpe           │
│ ■ Link imita a Caixa                     │
│   caixa-beneficio.com não é da Caixa.    │
│   O site oficial é caixa.gov.br.         │
│ ■ Pede código de verificação ...         │
├──────────────────────────────────────────┤
│ O QUE FAZER AGORA                        │
│ 1. Não clique no link ...                │
└──────────────────────────────────────────┘
```

## Testing

- Unit tests for every check, with invented example messages: scams that must be flagged and genuine-looking messages (an official bank SMS with the real domain, a normal boleto) that must not be.
- No real victims' messages or personal data in the repository.
- GitHub Actions runs the tests on every push; the Pages deploy is published only with the author's approval.

## Calls made without the author (correct if wrong)

- Address: `piormorte.github.io/e-golpe`.
- Institutions covered first: the largest banks and digital banks, gov.br, Receita Federal, INSS, Correios, and the biggest online stores (Mercado Livre, Shopee, Amazon, Magalu).
- A short footer: who made it, link to the source code, and the privacy promise.
- The warning-notice visual direction above.

## Left to the builder

File layout, the exact wording of each finding (plain Portuguese, short sentences), the exact list of shorteners and suspicious TLDs, and the final colour values within the direction above.
