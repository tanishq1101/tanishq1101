// Shared helpers for the profile SVGs. Colours follow tanishqsinha.in: a
// black-grey ground with off-white text, no bright accents. GitHub shows README
// images in a sandbox: no scripts and no web fonts, so system fonts are used.

export const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Ubuntu, Arial, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

export const C = {
  bg0: '#141113', // deepest ground
  bg1: '#1d191b', // portfolio ground
  bg2: '#241f22', // raised surface
  tile: '#2b2629',
  ink: '#ebe5e6', // portfolio text
  dim: '#a8a0a3',
  faint: '#6f666a',
  line: '#4a4246',
  edge: '#3a3337',
  slab: '#0c0a0b', // 3D depth under cards and buttons
};

// Kept as a list so callers can index it; every entry is the same grey scheme.
export const ACCENTS = Array.from({ length: 4 }, () => ({ main: C.ink, deep: C.edge }));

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

export const svgDoc = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${body}</svg>\n`;

// Stacked offset layers under a rounded rect: the static 3D slab look.
export function slab(x, y, w, h, rx, depth = 8, from = C.edge, to = C.slab) {
  let out = '';
  for (let d = depth; d >= 1; d--) {
    out += `<rect x="${x + d}" y="${y + d}" width="${w}" height="${h}" rx="${rx}" fill="${d === 1 ? from : to}"/>`;
  }
  return out;
}
