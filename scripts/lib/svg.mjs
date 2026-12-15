// Shared helpers for the profile SVGs. The look follows tanishqsinha.in:
// a black-grey "OS" desktop, off-white serif type, square windows, 2px light
// borders and hard offset shadows. Everything is static: no animation.
// GitHub shows README images in a sandbox with no web fonts, so the type uses
// the same system serif stack as the portfolio.

export const SERIF = "'Times New Roman', Times, Tinos, 'Liberation Serif', serif";

export const C = {
  ground: '#1d191b', // page / title bars
  panel: '#241f22', // window bodies
  desk: '#2b2629', // desktop
  dot: '#3a3337', // desktop texture
  ink: '#ebe5e6', // text, borders, primary button
  soft: '#cfc5c8', // secondary button
  muted: '#a8a0a3',
  dim: '#7d7478',
  dark: '#1d171a', // text on light buttons
};

export const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Rough serif text width for layout (Times is narrow; caps are wider).
export const textWidth = (s, size, { caps = false, bold = false } = {}) =>
  String(s).length * size * (caps ? (bold ? 0.7 : 0.66) : bold ? 0.52 : 0.47);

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
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${body}</svg>\n`;

// Desktop dot texture, as on the portfolio.
export const dotPattern = (id = 'dots') =>
  `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${C.desk}"/><rect x="2" y="2" width="1.2" height="1.2" fill="${C.dot}"/></pattern>`;

// A window title bar: close box, double rules, centred title, maximise box.
export function titleBar(x, y, w, title, { h = 34, size = 17 } = {}) {
  const tw = textWidth(title, size, { caps: true }) + 28;
  const cx = x + w / 2;
  const box = 14;
  const by = y + (h - box) / 2;
  const rule = (x1, x2) =>
    x2 - x1 > 8
      ? `<line x1="${x1}" x2="${x2}" y1="${y + h / 2 - 3}" y2="${y + h / 2 - 3}"/><line x1="${x1}" x2="${x2}" y1="${y + h / 2}" y2="${y + h / 2}"/><line x1="${x1}" x2="${x2}" y1="${y + h / 2 + 3}" y2="${y + h / 2 + 3}"/>`
      : '';
  return `<g>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.ground}"/>
<line x1="${x}" x2="${x + w}" y1="${y + h}" y2="${y + h}" stroke="${C.ink}" stroke-width="2"/>
<g stroke="${C.ink}" stroke-width="1.2">${rule(x + 14 + box + 10, cx - tw / 2)}${rule(cx + tw / 2, x + w - 14 - box - 10)}</g>
<rect x="${x + 14}" y="${by}" width="${box}" height="${box}" fill="none" stroke="${C.ink}" stroke-width="1.5"/>
<path d="M${x + 18} ${by + 4}l6 6M${x + 24} ${by + 4}l-6 6" stroke="${C.ink}" stroke-width="1.2"/>
<rect x="${x + w - 14 - box}" y="${by}" width="${box}" height="${box}" fill="none" stroke="${C.ink}" stroke-width="1.5"/>
<text x="${cx}" y="${y + h / 2 + size * 0.34}" text-anchor="middle" font-family="${SERIF}" font-size="${size}" fill="${C.ink}" letter-spacing="0.6">${esc(title.toUpperCase())}</text>
</g>`;
}

// A window: hard offset shadow, 2px light border, title bar, panel body.
export function windowFrame(x, y, w, h, title, { shadow = 5, bar = 34, barSize = 17 } = {}) {
  return `<rect x="${x + shadow}" y="${y + shadow}" width="${w}" height="${h}" fill="${C.ink}"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.panel}"/>
${titleBar(x, y, w, title, { h: bar, size: barSize })}
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${C.ink}" stroke-width="2"/>`;
}
