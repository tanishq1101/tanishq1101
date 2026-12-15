import { C, SANS, MONO, esc, textWidth, svgDoc } from './svg.mjs';

const W = 1200;
const H = 440;
const HORIZON = 345;

// Wireframe mountains on the horizon, as on the portfolio's background.
// Static: an outline plus lines fanning down from each peak, clipped to the range.
function mountains() {
  const ridge = [[600, HORIZON], [690, 290], [760, 318], [880, 205], [985, 300], [1060, 248], [1140, 296], [1200, 270], [1200, HORIZON]];
  const pts = ridge.map((p) => p.join(',')).join(' ');
  const peaks = [[690, 290], [880, 205], [1060, 248], [1200, 270]];
  let fan = '';
  for (const [px, py] of peaks) {
    for (let k = -6; k <= 6; k++) fan += `<line x1="${px}" y1="${py}" x2="${px + k * 34}" y2="${HORIZON}"/>`;
  }
  for (const y of [HORIZON - 22, HORIZON - 52, HORIZON - 88]) fan += `<line x1="560" x2="1200" y1="${y}" y2="${y}"/>`;
  return `<clipPath id="range"><polygon points="${pts}"/></clipPath>
<polygon points="${pts}" fill="${C.bg1}"/>
<g clip-path="url(#range)" stroke="${C.line}" stroke-width="1">${fan}</g>
<polyline points="${ridge.slice(0, -1).map((p) => p.join(',')).join(' ')}" fill="none" stroke="${C.faint}" stroke-width="1.4"/>`;
}

// Perspective floor: radiating lines, plus horizontal lines that slowly travel
// toward the viewer. This and the typing line are the only motion on the profile.
function floor() {
  const vx = 600;
  let v = '';
  for (let k = -14; k <= 14; k++) v += `<line x1="${vx}" y1="${HORIZON}" x2="${vx + k * 95}" y2="${H}"/>`;
  const count = 7;
  const dur = 9;
  const samples = 24;
  let hz = '';
  for (let i = 0; i < count; i++) {
    const ys = [];
    const ops = [];
    for (let s = 0; s <= samples; s++) {
      const z = 12 - (11 * s) / samples;
      ys.push((HORIZON + (H - HORIZON) / z).toFixed(1));
      ops.push(Math.min(1, (13 - z) / 7).toFixed(2));
    }
    const begin = (-(dur * i) / count).toFixed(2);
    const a = (attr, vals) => `<animate attributeName="${attr}" values="${vals.join(';')}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
    hz += `<line x1="0" x2="${W}" y1="${ys[12]}" y2="${ys[12]}">${a('y1', ys)}${a('y2', ys)}${a('stroke-opacity', ops)}</line>`;
  }
  return `<g mask="url(#floorFade)" stroke="${C.line}" stroke-width="1">${v}</g>
<g mask="url(#floorFade)" stroke="${C.faint}" stroke-width="1.2">${hz}</g>
<line x1="0" y1="${HORIZON}" x2="${W}" y2="${HORIZON}" stroke="${C.faint}" stroke-width="1.2"/>`;
}

// Typewriter: each phrase owns a window in a shared loop; a clip rect reveals
// it and a block cursor rides on the clip edge. If animation is off, the first
// phrase shows in full.
function typing(phrases, x, y, size) {
  const slot = 4.6;
  const T = slot * phrases.length;
  const cw = size * 0.6;
  const tx = x + cw * 2;
  let out = `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" fill="${C.faint}">❯</text>`;
  phrases.forEach((p, i) => {
    const w = p.length * cw;
    const s = (i * slot) / T;
    const e = ((i + 1) * slot) / T;
    const type = Math.min(2.2, p.length * 0.05) / T;
    const erase = 0.45 / T;
    const pts = [[0, 0], [s, 0], [s + type, w], [e - erase, w], [e, 0], [1, 0]];
    const kt = [];
    const vals = [];
    for (const [t, v] of pts) {
      const tt = +t.toFixed(4);
      if (kt.length && tt <= kt[kt.length - 1]) { vals[vals.length - 1] = v; continue; }
      kt.push(tt); vals.push(+v.toFixed(1));
    }
    const kts = kt.join(';');
    const visible = kt.map((t) => (t >= s - 1e-6 && t < e - 1e-6 ? 1 : 0));
    out += `<clipPath id="tc${i}"><rect x="${tx}" y="${y - size}" height="${size * 1.4}" width="${i === 0 ? w.toFixed(1) : 0}">` +
      `<animate attributeName="width" values="${vals.join(';')}" keyTimes="${kts}" dur="${T}s" repeatCount="indefinite"/></rect></clipPath>` +
      `<text clip-path="url(#tc${i})" x="${tx}" y="${y}" font-family="${MONO}" font-size="${size}" fill="${C.ink}">${esc(p)}</text>` +
      `<rect y="${y - size * 0.82}" width="${cw * 0.55}" height="${size * 1.02}" fill="${C.dim}" x="${tx}" opacity="0">` +
      `<animate attributeName="x" values="${vals.map((v) => (tx + v + 2).toFixed(1)).join(';')}" keyTimes="${kts}" dur="${T}s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="${visible.join(';')}" keyTimes="${kts}" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/></rect>`;
  });
  return `<g>${out}</g>`;
}

export function hero({ name, role, education, status, phrases, handle }) {
  const nameSize = name.length > 18 ? 54 : 60;
  const depth = 6;
  let extrude = '';
  for (let d = depth; d >= 1; d--) {
    extrude += `<text x="${70 + d}" y="${165 + d}" fill="${d === 1 ? C.edge : C.slab}">${esc(name)}</text>`;
  }
  const pillW = textWidth(status, 16, { bold: true }) + 52;

  const body = `
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${C.bg0}"/><stop offset="0.6" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg2}"/>
  </linearGradient>
  <radialGradient id="haze" cx="0.62" cy="0.78" r="0.55"><stop offset="0" stop-color="${C.ink}" stop-opacity="0.07"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></radialGradient>
  <linearGradient id="fadeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.4" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
  <mask id="floorFade"><rect x="0" y="${HORIZON}" width="${W}" height="${H - HORIZON}" fill="url(#fadeV)"/></mask>
  <clipPath id="frame"><rect width="${W}" height="${H}" rx="22"/></clipPath>
</defs>
<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#haze)"/>
  ${mountains()}
  ${floor()}

  <text x="70" y="88" font-family="${MONO}" font-size="16" fill="${C.faint}">~/${esc(handle)} $ whoami</text>
  <g font-family="${SANS}" font-size="${nameSize}" font-weight="800" letter-spacing="-0.5">
    ${extrude}
    <text x="70" y="165" fill="${C.ink}">${esc(name)}</text>
  </g>
  <text x="72" y="208" font-family="${SANS}" font-size="27" font-weight="600" fill="${C.ink}">${esc(role)}</text>
  <text x="72" y="240" font-family="${SANS}" font-size="18" fill="${C.dim}">${esc(education)}</text>
  ${typing(phrases, 72, 282, 18)}

  <g transform="translate(70 298)">
    <rect x="3" y="4" width="${pillW}" height="32" rx="16" fill="${C.slab}"/>
    <rect width="${pillW}" height="32" rx="16" fill="${C.bg2}" stroke="${C.faint}" stroke-width="1.2"/>
    <circle cx="19" cy="16" r="4.5" fill="${C.ink}"/>
    <text x="33" y="21.5" font-family="${SANS}" font-size="16" font-weight="700" fill="${C.ink}">${esc(status)}</text>
  </g>
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="21" fill="none" stroke="${C.edge}" stroke-width="2"/>`;
  return svgDoc(W, H, body, `${name} — ${role}. ${status}.`);
}
