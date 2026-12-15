import { C, SERIF, esc, textWidth, svgDoc, dotPattern, windowFrame } from './svg.mjs';

const W = 1200;
const H = 480;

// The hero is the portfolio's "TANISHQ OS" desktop: a menu bar, a NOW.TXT
// window behind, and the README.TXT window as the card on top.
export function hero({ name, role, education, status, handle, now = [] }) {
  const menuH = 40;
  const taskH = 40;

  // NOW.TXT, behind and to the right.
  const nx = 736;
  const ny = 118;
  const nw = 410;
  const rows = now.slice(0, 4);
  const nh = 64 + rows.length * 58;
  const nowRows = rows
    .map((r, i) => {
      const y = ny + 70 + i * 58;
      return `<text x="${nx + 58}" y="${y}" font-family="${SERIF}" font-size="13" fill="${C.muted}" letter-spacing="1.4">${esc(r.label.toUpperCase())}</text>
<text x="${nx + 58}" y="${y + 24}" font-family="${SERIF}" font-size="19" fill="${C.ink}">${esc(r.value)}</text>`;
    })
    .join('');

  // README.TXT, the card on top.
  const rx = 56;
  const ry = 76;
  const rw = 712;
  const rh = 336;
  const nameSize = textWidth(name, 52, { caps: true, bold: true }) > rw - 64 ? 44 : 52;

  const body = `
<defs>${dotPattern()}</defs>
<rect width="${W}" height="${H}" fill="url(#dots)"/>

<!-- menu bar -->
<rect width="${W}" height="${menuH}" fill="${C.ground}"/>
<line x1="0" x2="${W}" y1="${menuH}" y2="${menuH}" stroke="${C.ink}" stroke-width="2"/>
<text y="26" font-family="${SERIF}" font-size="18" fill="${C.ink}"><tspan x="22">◆</tspan><tspan x="48" letter-spacing="0.5">TANISHQ OS</tspan><tspan x="172" fill="${C.muted}">File</tspan><tspan x="222" fill="${C.muted}">Edit</tspan><tspan x="272" fill="${C.muted}">View</tspan><tspan x="330" fill="${C.muted}">Special</tspan></text>
<text x="${W - 22}" y="26" text-anchor="end" font-family="${SERIF}" font-size="17" fill="${C.ink}">github.com/${esc(handle)}</text>

<!-- NOW.TXT (behind) -->
${windowFrame(nx, ny, nw, nh, 'now.txt', { shadow: 4 })}
${nowRows}

<!-- README.TXT (on top) -->
${windowFrame(rx, ry, rw, rh, 'readme.txt', { shadow: 6 })}
<text x="${rx + 32}" y="${ry + 76}" font-family="${SERIF}" font-size="18" fill="${C.muted}">&gt; booting ${esc(handle)}.exe ... ok</text>
<text x="${rx + 30}" y="${ry + 140}" font-family="${SERIF}" font-size="${nameSize}" font-weight="700" fill="${C.ink}" letter-spacing="0.5">${esc(name.toUpperCase())}</text>
<text x="${rx + 32}" y="${ry + 186}" font-family="${SERIF}" font-size="27" fill="${C.ink}">${esc(role)}</text>
<text x="${rx + 32}" y="${ry + 220}" font-family="${SERIF}" font-size="18" fill="${C.muted}">${esc(education)}</text>
<rect x="${rx + 32}" y="${ry + 262}" width="11" height="11" fill="${C.ink}"/>
<text x="${rx + 54}" y="${ry + 273}" font-family="${SERIF}" font-size="20" fill="${C.ink}">${esc(status)}</text>

<!-- taskbar -->
<rect y="${H - taskH}" width="${W}" height="${taskH}" fill="${C.ground}"/>
<line x1="0" x2="${W}" y1="${H - taskH}" y2="${H - taskH}" stroke="${C.ink}" stroke-width="2"/>
<rect x="12" y="${H - taskH + 7}" width="96" height="26" fill="${C.soft}" stroke="${C.ink}" stroke-width="1.5"/>
<text x="60" y="${H - taskH + 25}" text-anchor="middle" font-family="${SERIF}" font-size="16" fill="${C.dark}">♥ START</text>
<rect x="118" y="${H - taskH + 7}" width="124" height="26" fill="${C.ink}"/>
<text x="180" y="${H - taskH + 25}" text-anchor="middle" font-family="${SERIF}" font-size="15" fill="${C.dark}">README.TXT</text>
<rect x="250" y="${H - taskH + 7}" width="104" height="26" fill="none" stroke="${C.ink}" stroke-width="1.5"/>
<text x="302" y="${H - taskH + 25}" text-anchor="middle" font-family="${SERIF}" font-size="15" fill="${C.ink}">NOW.TXT</text>

<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="none" stroke="${C.ink}" stroke-width="2"/>`;
  return svgDoc(W, H, body, `${name} — ${role}. ${education}. ${status}.`);
}
