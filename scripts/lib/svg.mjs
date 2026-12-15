// Shared helpers for the profile SVGs. GitHub shows README images in a sandbox:
// no scripts and no web fonts, so everything uses system font stacks.

export const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Ubuntu, Arial, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

export const C = {
  bg0: '#060918',
  bg1: '#0b1230',
  bg2: '#171036',
  ink: '#e2e8f0',
  dim: '#94a3b8',
  faint: '#475569',
  cyan: '#22d3ee',
  violet: '#a78bfa',
  pink: '#f472b6',
  amber: '#fbbf24',
  green: '#34d399',
};

export const ACCENTS = [
  { main: C.cyan, deep: '#0e7490', glow: '#22d3ee' },
  { main: C.violet, deep: '#5b21b6', glow: '#a78bfa' },
  { main: C.pink, deep: '#9d174d', glow: '#f472b6' },
  { main: C.amber, deep: '#92400e', glow: '#fbbf24' },
];

export const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Rough text width for layout. Monospace is exact; sans is an average.
export const textWidth = (s, size, { mono = false, bold = false } = {}) =>
  String(s).length * size * (mono ? 0.6 : bold ? 0.58 : 0.53);

export function wrap(text, size, maxWidth, maxLines = 3, opts = {}) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (textWidth(next, size, opts) > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/[\s,.;:—-]*\S*$/, '') + '…';
    return kept;
  }
  return lines;
}

export function rng(seed = 7) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const svgDoc = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${body}</svg>\n`;

export const starfield = (w, h, count, seed, { maxY = h } = {}) => {
  const rand = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = (rand() * w).toFixed(1);
    const y = (rand() * maxY).toFixed(1);
    const r = (0.4 + rand() * 1.3).toFixed(2);
    const o = (0.25 + rand() * 0.6).toFixed(2);
    const dur = (2 + rand() * 4).toFixed(1);
    const begin = (rand() * 4).toFixed(1);
    const twinkle = rand() > 0.45
      ? `<animate attributeName="opacity" values="${o};0.05;${o}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`
      : '';
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}">${twinkle}</circle>`;
  }
  return out;
};

// A soft glow filter usable inside any SVG.
export const glowFilter = (id, std = 3) =>
  `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${std}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
