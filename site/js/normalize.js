// Lowercase and strip accents without changing the string's length, so a
// match found in the normalized text points at the same characters in the
// original (findings quote the user's own words).
export function normalize(text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdfff) { out += text[i]; continue; } // surrogate halves stay as they are
    const mapped = text[i].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    out += mapped ? mapped[0] : text[i];
  }
  return out;
}
