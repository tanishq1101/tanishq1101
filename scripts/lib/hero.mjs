import { C, SANS, MONO, esc, textWidth, svgDoc, starfield, glowFilter } from './svg.mjs';
import { wireframe } from './geo.mjs';

const W = 1200;
const H = 440;
const HORIZON = 340;

// Perspective floor: radiating lines plus horizontal lines that travel toward
// the viewer. Each horizontal line replays the same z-sweep with a phase offset.
function floor() {
  const vx = 600;
  let v = '';
  for (let k = -14; k <= 14; k++) {
    v += `<line x1="${vx}" y1="${HORIZON}" x2="${vx + k * 95}" y2="${H}"/>`;
  }
  const count = 7;
  const dur = 5;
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
    hz += `<line x1="0" x2="${W}" y1="${ys[0]}" y2="${ys[0]}">` +
      `<animate attributeName="y1" values="${ys.join(';')}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
      `<animate attributeName="y2" values="${ys.join(';')}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
      `<animate attributeName="stroke-opacity" values="${ops.join(';')}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></line>`;
  }
  return `<g mask="url(#floorFade)" stroke="${C.violet}" stroke-width="1.2" stroke-opacity="0.55">${v}</g>` +
    `<g mask="url(#floorFade)" stroke="${C.cyan}" stroke-width="1.4">${hz}</g>` +
    `<line x1="0" y1="${HORIZON}" x2="${W}" y2="${HORIZON}" stroke="${C.cyan}" stroke-opacity="0.7" stroke-width="1.5" filter="url(#glow)"/>`;
}

// Typewriter: each phrase owns a time window in a shared loop; a clip rect
// reveals it left to right and a block cursor rides on the clip edge.
function typing(phrases, x, y, size) {
  const slot = 4.6;
  const T = slot * phrases.length;
  const cw = size * 0.6;
  const prompt = '❯ ';
  const tx = x + textWidth(prompt, size, { mono: true }) + 4;
  let out = `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" fill="${C.pink}" font-weight="700">❯</text>`;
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
      `<rect y="${y - size * 0.82}" width="${cw * 0.55}" height="${size * 1.02}" fill="${C.cyan}" x="${tx}" opacity="0">` +
      `<animate attributeName="x" values="${vals.map((v) => (tx + v + 2).toFixed(1)).join(';')}" keyTimes="${kts}" dur="${T}s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="${visible.join(';')}" keyTimes="${kts}" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/></rect>`;
  });
  return `<g>${out}</g>`;
}

export function hero({ name, role, education, status, phrases, handle }) {
  const nameSize = name.length > 18 ? 54 : 60;
  const nameW = textWidth(name, nameSize, { bold: true });
  const depth = 7;
  let extrude = '';
  for (let d = depth; d >= 1; d--) {
    extrude += `<text x="${70 + d}" y="${170 + d}" fill="#2e1065" fill-opacity="${(0.35 + 0.65 * (1 - d / depth)).toFixed(2)}">${esc(name)}</text>`;
  }
  const pillW = textWidth(status, 17, { bold: true }) + 64;

  const body = `
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${C.bg0}"/><stop offset="0.55" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg2}"/>
  </linearGradient>
  <radialGradient id="nebulaA" cx="0.82" cy="0.42" r="0.45"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0.28"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>
  <radialGradient id="nebulaB" cx="0.12" cy="0.1" r="0.5"><stop offset="0" stop-color="${C.violet}" stop-opacity="0.3"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
  <linearGradient id="nameGrad" gradientUnits="userSpaceOnUse" x1="70" y1="0" x2="${70 + nameW}" y2="0" spreadMethod="reflect">
    <stop offset="0" stop-color="${C.cyan}"/><stop offset="0.5" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.pink}"/>
    <animateTransform attributeName="gradientTransform" type="translate" values="0 0;${nameW.toFixed(0)} 0;0 0" dur="9s" repeatCount="indefinite"/>
  </linearGradient>
  <linearGradient id="fadeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.9"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
  <mask id="floorFade"><rect x="0" y="${HORIZON}" width="${W}" height="${H - HORIZON}" fill="url(#fadeV)"/></mask>
  <clipPath id="frame"><rect width="${W}" height="${H}" rx="26"/></clipPath>
  ${glowFilter('glow', 3)}${glowFilter('glowBig', 7)}
</defs>
<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#nebulaA)"/>
  <rect width="${W}" height="${H}" fill="url(#nebulaB)"/>
  ${starfield(W, H, 120, 11, { maxY: HORIZON })}
  ${floor()}

  <!-- floating 3D object -->
  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0;0 -10;0 0" dur="6s" repeatCount="indefinite"/>
    <ellipse cx="975" cy="198" rx="190" ry="52" fill="none" stroke="${C.violet}" stroke-opacity="0.45" stroke-width="1.5" transform="rotate(-14 975 198)"/>
    <path id="orbit" d="M785,198 a190,52 0 1,0 380,0 a190,52 0 1,0 -380,0" fill="none" transform="rotate(-14 975 198)"/>
    <g filter="url(#glow)">${wireframe({ shape: 'icosahedron', cx: 975, cy: 198, r: 118, frames: 72, dur: 18, stroke: C.cyan, width: 1.8, id: 'ico' })}</g>
    <g transform="rotate(-14 975 198)"><circle r="6" fill="${C.pink}" filter="url(#glowBig)"><animateMotion dur="7s" repeatCount="indefinite" path="M785,198 a190,52 0 1,0 380,0 a190,52 0 1,0 -380,0"/></circle></g>
  </g>
  <ellipse cx="975" cy="372" rx="120" ry="14" fill="${C.cyan}" opacity="0.18" filter="url(#glowBig)">
    <animate attributeName="rx" values="120;100;120" dur="6s" repeatCount="indefinite"/>
  </ellipse>

  <!-- identity -->
  <text x="70" y="92" font-family="${MONO}" font-size="17" fill="${C.cyan}" opacity="0.9">~/${esc(handle)} <tspan fill="${C.dim}">$</tspan> whoami</text>
  <g font-family="${SANS}" font-size="${nameSize}" font-weight="800" letter-spacing="-0.5">
    ${extrude}
    <text x="70" y="170" fill="url(#nameGrad)">${esc(name)}</text>
  </g>
  <text x="72" y="212" font-family="${SANS}" font-size="27" font-weight="600" fill="${C.ink}">${esc(role)}</text>
  <text x="72" y="244" font-family="${SANS}" font-size="18" fill="${C.dim}">${esc(education)}</text>
  ${typing(phrases, 72, 288, 19)}

  <!-- status pill -->
  <g transform="translate(70 300)">
    <rect x="3" y="5" width="${pillW}" height="34" rx="17" fill="#064e3b"/>
    <rect width="${pillW}" height="34" rx="17" fill="#0b1f1a" stroke="${C.green}" stroke-width="1.5"/>
    <circle cx="20" cy="17" r="5" fill="${C.green}"/>
    <circle cx="20" cy="17" r="5" fill="none" stroke="${C.green}" stroke-width="2">
      <animate attributeName="r" values="5;13" dur="1.8s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.9;0" dur="1.8s" repeatCount="indefinite"/>
    </circle>
    <text x="36" y="23" font-family="${SANS}" font-size="17" font-weight="700" fill="${C.green}">${esc(status)}</text>
  </g>
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="25" fill="none" stroke="${C.violet}" stroke-opacity="0.35" stroke-width="2"/>`;
  return svgDoc(W, H, body, `${name} — ${role}. ${status}.`);
}
