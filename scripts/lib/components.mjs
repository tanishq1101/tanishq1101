import { C, ACCENTS, SANS, MONO, esc, textWidth, wrap, svgDoc, starfield, glowFilter } from './svg.mjs';
import { wireframe } from './geo.mjs';

// ---------- icons (24x24, stroked) ----------
const ICONS = {
  resume: `<path d="M6 2.5h8.5l4.5 4.5v14.5H6z" fill="none"/><path d="M14.5 2.5V7H19M9 12h7M9 15.5h7M9 19h4" fill="none"/>`,
  globe: `<circle cx="12" cy="12" r="9.5" fill="none"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5" fill="none"/><path d="M2.5 12h19M4 7h16M4 17h16" fill="none"/>`,
  linkedin: `<rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="none"/><path d="M7.5 10.5v6.5M7.5 7.2v.3M11.5 17v-6.5M11.5 13.2c0-1.6 1-2.7 2.5-2.7s2.5 1 2.5 2.7V17" fill="none"/>`,
  mail: `<rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="none"/><path d="M3 6.5l9 6.5 9-6.5" fill="none"/>`,
  code: `<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15" fill="none"/>`,
  x: `<path d="M4 4l16 16M20 4L4 20" fill="none"/>`,
  instagram: `<rect x="3" y="3" width="18" height="18" rx="5.5" fill="none"/><circle cx="12" cy="12" r="4.2" fill="none"/><circle cx="17.2" cy="6.8" r="0.6"/>`,
  github: `<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" fill="none"/>`,
};

// ---------- 3D push button ----------
export function button({ label, icon, accent = ACCENTS[0], size = 'lg' }) {
  const fs = size === 'lg' ? 17 : 14;
  const h = size === 'lg' ? 48 : 38;
  const depth = 6;
  const w = Math.round(textWidth(label, fs, { bold: true }) + (size === 'lg' ? 74 : 60));
  const H = h + depth + 4;
  const iconScale = size === 'lg' ? 0.95 : 0.8;
  const iy = (h - 24 * iconScale) / 2;
  const body = `
<defs>
  <linearGradient id="face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#0b1022"/></linearGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <clipPath id="c"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h / 2 - 1}"/></clipPath>
</defs>
<rect x="1" y="${depth + 1}" width="${w - 2}" height="${h - 2}" rx="${h / 2 - 1}" fill="${accent.deep}"/>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${h / 2 - 1}" fill="url(#face)" stroke="${accent.main}" stroke-width="1.6"/>
<g clip-path="url(#c)"><rect y="0" width="60" height="${h}" fill="url(#sheen)" transform="skewX(-20)" x="-80"><animate attributeName="x" values="-80;${w + 40};${w + 40}" keyTimes="0;0.35;1" dur="4.5s" repeatCount="indefinite"/></rect></g>
<g transform="translate(${size === 'lg' ? 20 : 16} ${iy}) scale(${iconScale})" stroke="${accent.main}" fill="${accent.main}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon] || ''}</g>
<text x="${size === 'lg' ? 52 : 42}" y="${h / 2 + fs * 0.36}" font-family="${SANS}" font-size="${fs}" font-weight="700" fill="${C.ink}">${esc(label)}</text>`;
  return svgDoc(w, H, body, label);
}

// ---------- section header ----------
export function sectionHeader(index, title, accent = ACCENTS[0]) {
  const W = 1200;
  const H = 66;
  const tw = textWidth(title, 28, { bold: true });
  const lx = 132 + tw + 24;
  const body = `
<defs>${glowFilter('g', 3)}
  <linearGradient id="ln" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${accent.main}"/><stop offset="1" stop-color="${accent.main}" stop-opacity="0"/></linearGradient>
</defs>
<rect x="0.5" y="4.5" width="${W - 1}" height="${H - 9}" rx="14" fill="${C.bg0}" stroke="${accent.main}" stroke-opacity="0.18"/>
<text x="22" y="43" font-family="${MONO}" font-size="20" font-weight="700" fill="${accent.main}" filter="url(#g)">${String(index).padStart(2, '0')}</text>
<text x="56" y="43" font-family="${MONO}" font-size="20" fill="${C.faint}">//</text>
<text x="92" y="44" font-family="${SANS}" font-size="28" font-weight="800" fill="${C.ink}">${esc(title)}</text>
<rect x="${lx}" y="34" width="${W - lx - 24}" height="2" fill="url(#ln)"/>
<circle cx="${lx}" cy="35" r="3.5" fill="${accent.main}" filter="url(#g)"><animate attributeName="cx" values="${lx};${W - 60};${lx}" dur="6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.2;1" dur="6s" repeatCount="indefinite"/></circle>`;
  return svgDoc(W, H, body, title);
}

// ---------- extruded 3D project card ----------
const CARD_SHAPES = ['tesseract', 'octahedron', 'icosahedron', 'cube'];
export function projectCard(p, i) {
  const a = ACCENTS[i % ACCENTS.length];
  const W = 560;
  const H = 336;
  const fx = 14;
  const fy = 14;
  const fw = 516;
  const fh = 282;
  const depth = 10;
  let slab = '';
  for (let d = depth; d >= 1; d--) {
    slab += `<rect x="${fx + d}" y="${fy + d}" width="${fw}" height="${fh}" rx="20" fill="${a.deep}" fill-opacity="${(0.25 + 0.5 * (1 - d / depth)).toFixed(2)}"/>`;
  }
  const lines = wrap(p.tagline, 16.5, 300, 3);
  const live = Boolean(p.demoUrl);
  const statusText = live ? 'LIVE' : (p.status || 'Source').toUpperCase();
  const statusColor = live ? C.green : C.amber;
  const statusW = textWidth(statusText, 12, { mono: true }) + 30;
  const cat = (p.category || 'Project').toUpperCase();
  const catW = textWidth(cat, 12, { mono: true }) + 22;

  let chips = '';
  let cx = 36;
  for (const t of p.tech || []) {
    const cw = textWidth(t, 13) + 22;
    if (cx + cw > fx + fw - 24) break;
    chips += `<rect x="${cx}" y="214" width="${cw}" height="26" rx="13" fill="${a.main}" fill-opacity="0.1" stroke="${a.main}" stroke-opacity="0.45"/><text x="${cx + 11}" y="231.5" font-family="${SANS}" font-size="13" fill="${C.ink}">${esc(t)}</text>`;
    cx += cw + 8;
  }
  const cta = live ? '▶  Open live demo' : '</>  View source';
  const shift = (i * 1.3).toFixed(1);

  const body = `
<defs>
  <linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111a3a"/><stop offset="1" stop-color="#090d1f"/></linearGradient>
  <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a.main}"/><stop offset="0.6" stop-color="${C.violet}" stop-opacity="0.5"/><stop offset="1" stop-color="${a.main}" stop-opacity="0.2"/></linearGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${a.main}" stop-opacity="0.25"/><stop offset="1" stop-color="${a.main}" stop-opacity="0"/></radialGradient>
  <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="${a.main}" stroke-opacity="0.06"/></pattern>
  <clipPath id="fc"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="20"/></clipPath>
  ${glowFilter('g', 2.5)}${glowFilter('gb', 6)}
</defs>
<ellipse cx="${fx + fw / 2 + 6}" cy="${H - 14}" rx="220" ry="7" fill="${a.main}" opacity="0.22" filter="url(#gb)">
  <animate attributeName="rx" values="220;196;220" dur="5s" begin="-${shift}s" repeatCount="indefinite"/>
</ellipse>
<g>
  <animateTransform attributeName="transform" type="translate" values="0 0;0 -7;0 0" dur="5s" begin="-${shift}s" repeatCount="indefinite"/>
  ${slab}
  <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="20" fill="url(#face)"/>
  <g clip-path="url(#fc)">
    <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#grid)"/>
    <circle cx="440" cy="118" r="110" fill="url(#halo)"/>
    <g filter="url(#g)">${wireframe({ shape: CARD_SHAPES[i % CARD_SHAPES.length], cx: 440, cy: 120, r: CARD_SHAPES[i % 4] === 'tesseract' ? 40 : 62, frames: 48, dur: 14 + i * 2, stroke: a.main, width: 1.5, id: `w${i}`, dots: CARD_SHAPES[i % 4] !== 'tesseract' })}</g>
    <rect y="${fy}" width="90" height="${fh}" fill="url(#sheen)" transform="skewX(-18)" x="-200"><animate attributeName="x" values="-200;700;700" keyTimes="0;0.3;1" dur="7s" begin="${(i * 1.7).toFixed(1)}s" repeatCount="indefinite"/></rect>
  </g>
  <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="20" fill="none" stroke="url(#edge)" stroke-width="1.8"/>

  <rect x="36" y="34" width="${catW}" height="24" rx="6" fill="${a.main}" fill-opacity="0.14"/>
  <text x="47" y="50.5" font-family="${MONO}" font-size="12" font-weight="700" fill="${a.main}" letter-spacing="0.6">${esc(cat)}</text>
  <rect x="${36 + catW + 8}" y="34" width="${statusW}" height="24" rx="12" fill="none" stroke="${statusColor}" stroke-opacity="0.6"/>
  <circle cx="${36 + catW + 21}" cy="46" r="3.6" fill="${statusColor}"><animate attributeName="opacity" values="1;0.25;1" dur="1.6s" repeatCount="indefinite"/></circle>
  <text x="${36 + catW + 30}" y="50.5" font-family="${MONO}" font-size="12" font-weight="700" fill="${statusColor}">${esc(statusText)}</text>

  <text x="36" y="104" font-family="${SANS}" font-size="31" font-weight="800" fill="#fff">${esc(p.name)}</text>
  ${lines.map((l, k) => `<text x="36" y="${138 + k * 23}" font-family="${SANS}" font-size="16.5" fill="${C.dim}">${esc(l)}</text>`).join('')}
  ${chips}
  <text x="36" y="274" font-family="${MONO}" font-size="14.5" font-weight="700" fill="${a.main}">${esc(cta)}<animate attributeName="fill-opacity" values="1;0.55;1" dur="2.4s" repeatCount="indefinite"/></text>
</g>`;
  return svgDoc(W, H, body, `${p.name}: ${p.tagline}`);
}

// ---------- odometer stats ----------
export function stats(items) {
  const W = 1200;
  const H = 176;
  const n = items.length;
  const gap = 16;
  const tw = (W - 40 - gap * (n - 1)) / n;
  const size = 46;
  const lh = Math.round(size * 1.6);
  const cw = size * 0.6;
  let out = '';
  items.forEach((it, i) => {
    const a = ACCENTS[i % ACCENTS.length];
    const x = 20 + i * (tw + gap);
    const y = 20;
    const th = 128;
    let slab = '';
    for (let d = 8; d >= 1; d--) slab += `<rect x="${x + d}" y="${y + d}" width="${tw}" height="${th}" rx="16" fill="${a.deep}" fill-opacity="${(0.2 + 0.5 * (1 - d / 8)).toFixed(2)}"/>`;
    const chars = String(it.value).split('');
    const numW = chars.length * cw + (it.suffix ? textWidth(it.suffix, 26, { mono: true }) : 0);
    let nx = x + (tw - numW) / 2;
    const base = y + 70;
    let digits = '';
    chars.forEach((ch, k) => {
      if (/\d/.test(ch)) {
        const target = 10 + Number(ch);
        const col = Array.from({ length: 20 }, (_, r) => `<text x="${nx.toFixed(1)}" y="${base + r * lh}">${r % 10}</text>`).join('');
        const begin = 0.25 + i * 0.18 + k * 0.09;
        digits += `<clipPath id="d${i}_${k}"><rect x="${(nx - 2).toFixed(1)}" y="${base - size * 0.82}" width="${cw + 4}" height="${size * 1.02}"/></clipPath>` +
          `<g clip-path="url(#d${i}_${k})"><g transform="translate(0 ${-target * lh})">${col}<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 ${-target * lh}" keyTimes="0;${(begin / (begin + 2.2)).toFixed(3)};1" calcMode="spline" keySplines="0 0 1 1;0.15 0.85 0.25 1" dur="${(begin + 2.2).toFixed(2)}s" begin="0s" fill="freeze"/></g></g>`;
      } else {
        digits += `<text x="${nx.toFixed(1)}" y="${base}">${esc(ch)}</text>`;
      }
      nx += cw;
    });
    const suffix = it.suffix ? `<text x="${nx.toFixed(1)}" y="${base}" font-size="26" fill="${a.main}">${esc(it.suffix)}</text>` : '';
    out += `${slab}<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="16" fill="#0b1124" stroke="${a.main}" stroke-opacity="0.55" stroke-width="1.5"/>` +
      `<rect x="${x + 18}" y="${y}" width="${tw - 36}" height="2.5" rx="1" fill="${a.main}" filter="url(#g)"><animate attributeName="opacity" values="1;0.35;1" dur="${3 + i * 0.4}s" repeatCount="indefinite"/></rect>` +
      `<g font-family="${MONO}" font-size="${size}" font-weight="800" fill="${a.main}" filter="url(#g)">${digits}${suffix}</g>` +
      `<text x="${x + tw / 2}" y="${y + 106}" text-anchor="middle" font-family="${SANS}" font-size="15" font-weight="600" fill="${C.dim}">${esc(it.label)}</text>`;
  });
  return svgDoc(W, H, `<defs>${glowFilter('g', 2.2)}</defs>${out}`, items.map((i) => `${i.value}${i.suffix || ''} ${i.label}`).join(', '));
}

// ---------- tech stack panels ----------
const GLYPHS = {
  chain: (c) => `<g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"><rect x="3" y="12" width="17" height="11" rx="5.5" transform="rotate(-35 11.5 17.5)"/><rect x="16" y="13" width="17" height="11" rx="5.5" transform="rotate(-35 24.5 18.5)"/></g>`,
  rag: (c) => `<g fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><path d="M5 3h15l6 6v22H5z"/><path d="M10 13h10M10 18h6"/><circle cx="23" cy="24" r="6" fill="#0b1124"/><path d="M27.5 28.5L33 34"/></g>`,
  spark: (c) => `<g fill="${c}"><path d="M18 1c1.4 8.6 4.4 11.6 13 13-8.6 1.4-11.6 4.4-13 13-1.4-8.6-4.4-11.6-13-13 8.6-1.4 11.6-4.4 13-13z"/><circle cx="31" cy="29" r="2.6"/><circle cx="6" cy="31" r="1.8"/></g>`,
  net: (c) => `<g stroke="${c}" stroke-width="1.6" fill="${c}"><path d="M5 9L18 6M5 9L18 18M5 9L18 30M5 27L18 6M5 27L18 18M5 27L18 30M18 6L31 18M18 18L31 18M18 30L31 18" stroke-opacity="0.6"/><circle cx="5" cy="9" r="3.4"/><circle cx="5" cy="27" r="3.4"/><circle cx="18" cy="6" r="3.4"/><circle cx="18" cy="18" r="3.4"/><circle cx="18" cy="30" r="3.4"/><circle cx="31" cy="18" r="3.4"/></g>`,
};

export function stack(categories, logos) {
  const W = 1200;
  const panelW = 584;
  const tileW = 104;
  const tileH = 108;
  const panelH = 176;
  const rows = Math.ceil(categories.length / 2);
  const H = rows * (panelH + 18);
  let out = '';
  let n = 0;
  categories.forEach((cat, ci) => {
    const a = ACCENTS[ci % ACCENTS.length];
    const px = (ci % 2) * (panelW + 32);
    const py = Math.floor(ci / 2) * (panelH + 18);
    out += `<rect x="${px + 1}" y="${py + 1}" width="${panelW - 2}" height="${panelH - 2}" rx="18" fill="#0a1022" stroke="${a.main}" stroke-opacity="0.35" stroke-width="1.5"/>` +
      `<text x="${px + 22}" y="${py + 34}" font-family="${MONO}" font-size="14" font-weight="700" fill="${a.main}" letter-spacing="1">${esc(cat.title.toUpperCase())}</text>`;
    const items = cat.items.slice(0, 5);
    const total = items.length * tileW + (items.length - 1) * 8;
    let tx = px + (panelW - total) / 2;
    items.forEach((it) => {
      const ty = py + 52;
      const begin = (-(n * 0.37) % 3).toFixed(2);
      n++;
      const icons = it.icons.length ? it.icons : [];
      const iw = 34;
      const igap = 6;
      const totalIcons = icons.length ? icons.length * iw + (icons.length - 1) * igap : 36;
      let ix = tx + (tileW - totalIcons) / 2;
      let iconSvg = '';
      if (icons.length) {
        for (const key of icons) {
          const logo = logos[key];
          if (logo) {
            iconSvg += `<image x="${ix.toFixed(1)}" y="${ty + 14}" width="${iw}" height="${iw}" href="${logo.data}" xlink:href="${logo.data}"${logo.invert ? ' filter="url(#inv)"' : ''}/>`;
          } else {
            iconSvg += `<text x="${(ix + iw / 2).toFixed(1)}" y="${ty + 38}" text-anchor="middle" font-family="${MONO}" font-size="16" font-weight="800" fill="${a.main}">${esc(key.slice(0, 2).toUpperCase())}</text>`;
          }
          ix += iw + igap;
        }
      } else {
        iconSvg = `<g transform="translate(${(tx + (tileW - 36) / 2).toFixed(1)} ${ty + 13})">${GLYPHS[it.glyph || 'spark'](a.main)}</g>`;
      }
      const label = wrap(it.name, 12.5, tileW - 12, 2);
      out += `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="3s" begin="${begin}s" repeatCount="indefinite"/>` +
        `<rect x="${tx + 4}" y="${ty + 5}" width="${tileW}" height="${tileH}" rx="14" fill="${a.deep}" fill-opacity="0.55"/>` +
        `<rect x="${tx}" y="${ty}" width="${tileW}" height="${tileH}" rx="14" fill="#111933" stroke="${a.main}" stroke-opacity="0.5"><animate attributeName="stroke-opacity" values="0.5;0.15;0.5" dur="3s" begin="${begin}s" repeatCount="indefinite"/></rect>` +
        iconSvg +
        label.map((l, k) => `<text x="${(tx + tileW / 2).toFixed(1)}" y="${ty + 72 + k * 15}" text-anchor="middle" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${C.ink}">${esc(l)}</text>`).join('') +
        `</g>`;
      tx += tileW + 8;
    });
  });
  const defs = `<defs><filter id="inv"><feColorMatrix type="matrix" values="-1 0 0 0 1 0 -1 0 0 1 0 0 -1 0 1 0 0 0 1 0"/></filter></defs>`;
  return svgDoc(W, H, defs + out, 'Tech stack: ' + categories.map((c) => c.items.map((i) => i.name).join(', ')).join('; '));
}

// ---------- footer ----------
export function footer({ line, sub }) {
  const W = 1200;
  const H = 190;
  const body = `
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg0}" stop-opacity="0"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>
  <radialGradient id="planet" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#312e81"/><stop offset="0.6" stop-color="#0f172a"/><stop offset="1" stop-color="${C.bg0}"/></radialGradient>
  <clipPath id="f"><rect width="${W}" height="${H}" rx="26"/></clipPath>
  ${glowFilter('g', 4)}
</defs>
<g clip-path="url(#f)">
  <rect width="${W}" height="${H}" fill="${C.bg0}"/>
  ${starfield(W, H, 60, 29, { maxY: 120 })}
  <ellipse cx="600" cy="${H + 520}" rx="900" ry="600" fill="url(#planet)" stroke="${C.cyan}" stroke-width="2" stroke-opacity="0.8" filter="url(#g)"/>
  <text x="600" y="78" text-anchor="middle" font-family="${SANS}" font-size="26" font-weight="800" fill="${C.ink}">${esc(line)}</text>
  <text x="600" y="110" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${C.dim}">${esc(sub)}</text>
  <circle r="4" fill="${C.pink}" filter="url(#g)"><animateMotion dur="9s" repeatCount="indefinite" path="M-20,150 Q600,96 1220,150"/></circle>
</g>`;
  return svgDoc(W, H, body, `${line} ${sub}`);
}
