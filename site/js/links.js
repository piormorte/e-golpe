import { BRANDS, SHORTENERS, RISKY_TLDS } from './brands.js';

// Links written without http(s):// are only accepted with one of these
// endings, so "obrigado.Att" or "3.30" are not taken for links.
const BARE_TLDS = new Set(['com', 'br', 'net', 'org', 'info', 'io', 'co', 'me', 'ly', 'at', 'id', 'pw', 'gd', ...RISKY_TLDS]);

const SCHEME_URL = /https?:\/\/[^\s<>"']+/giu;
const BARE_URL = /(?<![\p{L}\p{N}@.\/-])(?:[\p{L}\p{N}-]+\.)+([a-z]{2,})(?![\p{L}\p{N}-])(?:\/[^\s<>"']*)?/giu;
const TRAILING = /[.,;:!?)\]]+$/u;

function hostOf(url) {
  const authority = url.replace(/^https?:\/\//i, '').split(/[/?#]/)[0];
  const at = authority.lastIndexOf('@');
  const host = (at >= 0 ? authority.slice(at + 1) : authority).replace(/:\d+$/, '').toLowerCase();
  return { host, hasUserinfo: at >= 0 };
}

export function extractLinks(text) {
  const links = [];
  const rest = text.replace(SCHEME_URL, (match) => {
    const raw = match.replace(TRAILING, '');
    links.push({ raw, ...hostOf(raw) });
    return ' '.repeat(match.length);
  });
  for (const match of rest.matchAll(BARE_URL)) {
    const raw = match[0].replace(TRAILING, '');
    const { host, hasUserinfo } = hostOf(raw);
    if (BARE_TLDS.has(host.split('.').pop())) links.push({ raw, host, hasUserinfo });
  }
  return links;
}

const isOfficial = (host, brand) =>
  brand.domains.some((d) => host === d || host.endsWith('.' + d));

function findingsFor({ host, hasUserinfo }) {
  const found = [];
  const compact = host.replace(/[.-]/g, '');
  for (const brand of BRANDS) {
    if (brand.keywords.some((k) => compact.includes(k)) && !isOfficial(host, brand)) {
      found.push({
        id: 'link_imita', severity: 'alto', title: `Link imita ${brand.name}`,
        detail: `${host} não é um endereço oficial. O site de ${brand.name} é ${brand.domains[0]}.`,
      });
      break;
    }
  }
  if (hasUserinfo || /(^|\.)xn--/.test(host) || /[^\x00-\x7f]/.test(host)) {
    found.push({
      id: 'link_disfarcado', severity: 'alto', title: 'Endereço disfarçado',
      detail: `O link parece levar a um lugar, mas leva para ${host}.`,
    });
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    found.push({
      id: 'link_ip', severity: 'alto', title: 'Link sem nome de site',
      detail: `${host} é um número de servidor, não o site de uma empresa.`,
    });
  }
  if (SHORTENERS.includes(host)) {
    found.push({
      id: 'link_encurtado', severity: 'medio', title: 'Link encurtado',
      detail: `${host} esconde para onde o link leva.`,
    });
  }
  if (RISKY_TLDS.includes(host.split('.').pop())) {
    found.push({
      id: 'link_tld', severity: 'medio', title: 'Final de endereço comum em golpes',
      detail: `Endereços terminados em .${host.split('.').pop()} são muito usados em golpes.`,
    });
  }
  return found.map((f) => ({ ...f, host }));
}

export function checkLinks(text) {
  const seen = new Set();
  const out = [];
  for (const link of extractLinks(text)) {
    for (const { host, ...f } of findingsFor(link)) {
      const key = f.id + ' ' + host;
      if (!seen.has(key)) { seen.add(key); out.push(f); }
    }
  }
  return out;
}
