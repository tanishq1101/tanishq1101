// Static, black-grey components. Depth comes from stacked offset layers
// (a "slab" under each card and button), not from motion.
import { C, SANS, MONO, esc, textWidth, wrap, svgDoc, slab } from './svg.mjs';

// ---------- icons (24x24, stroked) ----------
const ICONS = {
  resume: `<path d="M6 2.5h8.5l4.5 4.5v14.5H6z" fill="none"/><path d="M14.5 2.5V7H19M9 12h7M9 15.5h7M9 19h4" fill="none"/>`,
  globe: `<circle cx="12" cy="12" r="9.5" fill="none"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5" fill="none"/><path d="M2.5 12h19M4 7h16M4 17h16" fill="none"/>`,
  linkedin: `<rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="none"/><path d="M7.5 10.5v6.5M7.5 7.2v.3M11.5 17v-6.5M11.5 13.2c0-1.6 1-2.7 2.5-2.7s2.5 1 2.5 2.7V17" fill="none"/>`,
  mail: `<rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="none"/><path d="M3 6.5l9 6.5 9-6.5" fill="none"/>`,
  code: `<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15" fill="none"/>`,
  x: `<path d="M4 4l16 16M20 4L4 20" fill="none"/>`,
  instagram: `<rect x="3" y="3" width="18" height="18" rx="5.5" fill="none"/><circle cx="12" cy="12" r="4.2" fill="none"/><circle cx="17.2" cy="6.8" r="0.6"/>`,
};

// ---------- calm 3D button ----------
export function button({ label, icon, size = 'lg' }) {
  const fs = size === 'lg' ? 17 : 14;
  const h = size === 'lg' ? 48 : 38;
  const depth = 5;
  const w = Math.round(textWidth(label, fs, { bold: true }) + (size === 'lg' ? 74 : 60));
  const H = h + depth + 2;
  const iconScale = size === 'lg' ? 0.9 : 0.78;
  const iy = (h - 24 * iconScale) / 2;
  const r = h / 2 - 1;
  const body = `
<rect x="1" y="${depth + 1}" width="${w - 2}" height="${h - 2}" rx="${r}" fill="${C.slab}"/>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="${C.bg2}" stroke="${C.line}" stroke-width="1.4"/>
<g transform="translate(${size === 'lg' ? 20 : 16} ${iy}) scale(${iconScale})" stroke="${C.dim}" fill="${C.dim}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon] || ''}</g>
<text x="${size === 'lg' ? 52 : 42}" y="${h / 2 + fs * 0.36}" font-family="${SANS}" font-size="${fs}" font-weight="600" fill="${C.ink}">${esc(label)}</text>`;
  return svgDoc(w, H, body, label);
}

// ---------- section header ----------
export function sectionHeader(index, title) {
  const W = 1200;
  const H = 66;
  const tw = textWidth(title, 28, { bold: true });
  const lx = 132 + tw + 24;
  const body = `
<defs><linearGradient id="ln" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.faint}"/><stop offset="1" stop-color="${C.faint}" stop-opacity="0"/></linearGradient></defs>
<rect x="0.5" y="4.5" width="${W - 1}" height="${H - 9}" rx="14" fill="${C.bg1}" stroke="${C.edge}"/>
<text x="22" y="43" font-family="${MONO}" font-size="20" font-weight="700" fill="${C.dim}">${String(index).padStart(2, '0')}</text>
<text x="56" y="43" font-family="${MONO}" font-size="20" fill="${C.faint}">//</text>
<text x="92" y="44" font-family="${SANS}" font-size="28" font-weight="800" fill="${C.ink}">${esc(title)}</text>
<rect x="${lx}" y="34" width="${W - lx - 24}" height="1.5" fill="url(#ln)"/>`;
  return svgDoc(W, H, body, title);
}

// ---------- extruded 3D project card ----------
export function projectCard(p, i) {
  const W = 560;
  const H = 330;
  const fx = 10;
  const fy = 10;
  const fw = 520;
  const fh = 284;
  const lines = wrap(p.tagline, 17, 430, 3);
  const live = Boolean(p.demoUrl);
  const statusText = live ? 'LIVE' : (p.status || 'Source').toUpperCase();
  const statusW = textWidth(statusText, 12, { mono: true }) + 30;
  const cat = (p.category || 'Project').toUpperCase();
  const catW = textWidth(cat, 12, { mono: true }) + 22;

  let chips = '';
  let cx = 34;
  for (const t of p.tech || []) {
    const cw = textWidth(t, 13) + 22;
    if (cx + cw > fx + fw - 24) break;
    chips += `<rect x="${cx}" y="212" width="${cw}" height="26" rx="13" fill="${C.tile}" stroke="${C.line}"/><text x="${cx + 11}" y="229.5" font-family="${SANS}" font-size="13" fill="${C.ink}">${esc(t)}</text>`;
    cx += cw + 8;
  }
  const cta = live ? 'Open live demo  →' : 'View source  →';

  const body = `
<defs>
  <linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#282326"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
  <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="${C.ink}" stroke-opacity="0.035"/></pattern>
  <clipPath id="fc"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="18"/></clipPath>
</defs>
<ellipse cx="${fx + fw / 2 + 6}" cy="${H - 12}" rx="230" ry="7" fill="#000" opacity="0.35"/>
${slab(fx, fy, fw, fh, 18, 10)}
<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="18" fill="url(#face)"/>
<g clip-path="url(#fc)">
  <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#grid)"/>
  <text x="${fx + fw - 24}" y="${fy + 96}" text-anchor="end" font-family="${MONO}" font-size="92" font-weight="800" fill="${C.edge}">${String(i + 1).padStart(2, '0')}</text>
</g>
<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="18" fill="none" stroke="${C.line}" stroke-width="1.5"/>

<rect x="34" y="32" width="${catW}" height="24" rx="6" fill="${C.tile}"/>
<text x="45" y="48.5" font-family="${MONO}" font-size="12" font-weight="700" fill="${C.dim}" letter-spacing="0.6">${esc(cat)}</text>
<rect x="${34 + catW + 8}" y="32" width="${statusW}" height="24" rx="12" fill="none" stroke="${C.faint}"/>
<circle cx="${34 + catW + 21}" cy="44" r="3.5" fill="${C.ink}"/>
<text x="${34 + catW + 30}" y="48.5" font-family="${MONO}" font-size="12" font-weight="700" fill="${C.ink}">${esc(statusText)}</text>

<text x="34" y="104" font-family="${SANS}" font-size="31" font-weight="800" fill="${C.ink}">${esc(p.name)}</text>
${lines.map((l, k) => `<text x="34" y="${137 + k * 23}" font-family="${SANS}" font-size="17" fill="${C.dim}">${esc(l)}</text>`).join('')}
${chips}
<text x="34" y="272" font-family="${MONO}" font-size="14.5" font-weight="700" fill="${C.ink}">${esc(cta)}</text>`;
  return svgDoc(W, H, body, `${p.name}: ${p.tagline}`);
}

// ---------- stats ----------
export function stats(items) {
  const W = 1200;
  const H = 166;
  const n = items.length;
  const gap = 16;
  const tw = (W - 30 - gap * (n - 1)) / n;
  let out = '';
  items.forEach((it, i) => {
    const x = 10 + i * (tw + gap);
    const y = 12;
    const th = 128;
    out += slab(x, y, tw, th, 16, 7) +
      `<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="16" fill="${C.bg1}" stroke="${C.line}" stroke-width="1.4"/>` +
      `<text x="${x + tw / 2}" y="${y + 72}" text-anchor="middle" font-family="${MONO}" font-size="46" font-weight="800" fill="${C.ink}">${esc(it.value)}</text>` +
      `<text x="${x + tw / 2}" y="${y + 104}" text-anchor="middle" font-family="${SANS}" font-size="15" font-weight="600" fill="${C.dim}">${esc(it.label)}</text>`;
  });
  return svgDoc(W, H, out, items.map((i) => `${i.value} ${i.label}`).join(', '));
}

// ---------- tech stack panels ----------
const GLYPHS = {
  chain: (c) => `<g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"><rect x="3" y="12" width="17" height="11" rx="5.5" transform="rotate(-35 11.5 17.5)"/><rect x="16" y="13" width="17" height="11" rx="5.5" transform="rotate(-35 24.5 18.5)"/></g>`,
  rag: (c) => `<g fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><path d="M5 3h15l6 6v22H5z"/><path d="M10 13h10M10 18h6"/><circle cx="23" cy="24" r="6" fill="${C.bg2}"/><path d="M27.5 28.5L33 34"/></g>`,
  spark: (c) => `<g fill="${c}"><path d="M18 1c1.4 8.6 4.4 11.6 13 13-8.6 1.4-11.6 4.4-13 13-1.4-8.6-4.4-11.6-13-13 8.6-1.4 11.6-4.4 13-13z"/><circle cx="31" cy="29" r="2.6"/><circle cx="6" cy="31" r="1.8"/></g>`,
  net: (c) => `<g stroke="${c}" stroke-width="1.6" fill="${c}"><path d="M5 9L18 6M5 9L18 18M5 9L18 30M5 27L18 6M5 27L18 18M5 27L18 30M18 6L31 18M18 18L31 18M18 30L31 18" stroke-opacity="0.6"/><circle cx="5" cy="9" r="3.4"/><circle cx="5" cy="27" r="3.4"/><circle cx="18" cy="6" r="3.4"/><circle cx="18" cy="18" r="3.4"/><circle cx="18" cy="30" r="3.4"/><circle cx="31" cy="18" r="3.4"/></g>`,
};

export function stack(categories, logos) {
  const W = 1200;
  const panelW = 584;
  const tileW = 104;
  const tileH = 108;
  const panelH = 180;
  const rows = Math.ceil(categories.length / 2);
  const H = rows * (panelH + 18);
  let out = '';
  categories.forEach((cat, ci) => {
    const px = (ci % 2) * (panelW + 32);
    const py = Math.floor(ci / 2) * (panelH + 18);
    out += `<rect x="${px + 1}" y="${py + 1}" width="${panelW - 2}" height="${panelH - 2}" rx="18" fill="${C.bg1}" stroke="${C.edge}" stroke-width="1.5"/>` +
      `<text x="${px + 22}" y="${py + 34}" font-family="${MONO}" font-size="14" font-weight="700" fill="${C.dim}" letter-spacing="1">${esc(cat.title.toUpperCase())}</text>`;
    const items = cat.items.slice(0, 5);
    const total = items.length * tileW + (items.length - 1) * 8;
    let tx = px + (panelW - total) / 2;
    items.forEach((it) => {
      const ty = py + 52;
      const iw = 34;
      const igap = 6;
      let iconSvg = '';
      if (it.icons.length) {
        const totalIcons = it.icons.length * iw + (it.icons.length - 1) * igap;
        let ix = tx + (tileW - totalIcons) / 2;
        for (const key of it.icons) {
          const logo = logos[key];
          iconSvg += logo
            ? `<image x="${ix.toFixed(1)}" y="${ty + 14}" width="${iw}" height="${iw}" href="${logo.data}" xlink:href="${logo.data}" filter="url(#mono)"/>`
            : `<text x="${(ix + iw / 2).toFixed(1)}" y="${ty + 38}" text-anchor="middle" font-family="${MONO}" font-size="16" font-weight="800" fill="${C.ink}">${esc(key.slice(0, 2).toUpperCase())}</text>`;
          ix += iw + igap;
        }
      } else {
        iconSvg = `<g transform="translate(${(tx + (tileW - 36) / 2).toFixed(1)} ${ty + 13})">${GLYPHS[it.glyph || 'spark'](C.ink)}</g>`;
      }
      const label = wrap(it.name, 12.5, tileW - 12, 2);
      out += slab(tx, ty, tileW, tileH, 14, 5) +
        `<rect x="${tx}" y="${ty}" width="${tileW}" height="${tileH}" rx="14" fill="${C.bg2}" stroke="${C.line}"/>` +
        iconSvg +
        label.map((l, k) => `<text x="${(tx + tileW / 2).toFixed(1)}" y="${ty + 72 + k * 15}" text-anchor="middle" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${C.ink}">${esc(l)}</text>`).join('');
      tx += tileW + 8;
    });
  });
  // Logos in greyscale, lifted so dark marks stay visible on the dark tiles.
  const defs = `<defs><filter id="mono" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="0.55" intercept="0.42"/><feFuncG type="linear" slope="0.55" intercept="0.4"/><feFuncB type="linear" slope="0.55" intercept="0.41"/></feComponentTransfer></filter></defs>`;
  return svgDoc(W, H, defs + out, 'Tech stack: ' + categories.map((c) => c.items.map((i) => i.name).join(', ')).join('; '));
}

// ---------- footer ----------
export function footer({ line, sub }) {
  const W = 1200;
  const H = 150;
  const hz = 104;
  let grid = '';
  for (let k = -14; k <= 14; k++) grid += `<line x1="600" y1="${hz}" x2="${600 + k * 95}" y2="${H}"/>`;
  for (const z of [1.2, 1.8, 3, 6]) grid += `<line x1="0" x2="${W}" y1="${(hz + (H - hz) / z).toFixed(1)}" y2="${(hz + (H - hz) / z).toFixed(1)}"/>`;
  const body = `
<defs><clipPath id="f"><rect width="${W}" height="${H}" rx="22"/></clipPath></defs>
<g clip-path="url(#f)">
  <rect width="${W}" height="${H}" fill="${C.bg1}"/>
  <g stroke="${C.line}" stroke-width="1">${grid}</g>
  <line x1="0" x2="${W}" y1="${hz}" y2="${hz}" stroke="${C.faint}"/>
  <text x="600" y="52" text-anchor="middle" font-family="${SANS}" font-size="24" font-weight="800" fill="${C.ink}">${esc(line)}</text>
  <text x="600" y="80" text-anchor="middle" font-family="${MONO}" font-size="13" fill="${C.dim}">${esc(sub)}</text>
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="21" fill="none" stroke="${C.edge}" stroke-width="2"/>`;
  return svgDoc(W, H, body, `${line} ${sub}`);
}
