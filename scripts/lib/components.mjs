import { C, SERIF, esc, textWidth, wrap, svgDoc, titleBar, windowFrame } from './svg.mjs';

// ---------- flat button with a hard offset shadow (as on the portfolio) ----------
export function button({ label, primary = false, size = 'lg' }) {
  const fs = size === 'lg' ? 19 : 16;
  const h = size === 'lg' ? 46 : 38;
  const padX = size === 'lg' ? 24 : 18;
  const w = Math.round(textWidth(label, fs, { caps: true }) + padX * 2);
  const s = 3;
  const body = `<rect x="${1 + s}" y="${1 + s}" width="${w}" height="${h}" fill="${C.ink}"/>
<rect x="1" y="1" width="${w}" height="${h}" fill="${primary ? C.ink : C.soft}" stroke="${C.ink}" stroke-width="2"/>
<text x="${1 + w / 2}" y="${1 + h / 2 + fs * 0.34}" text-anchor="middle" font-family="${SERIF}" font-size="${fs}" fill="${C.dark}" letter-spacing="0.4">${esc(label.toUpperCase())}</text>`;
  return svgDoc(w + s + 2, h + s + 2, body, label);
}

// ---------- section header: a window title bar ----------
export function sectionHeader(index, title) {
  const W = 1200;
  const H = 40;
  const body = `${titleBar(1, 1, W - 2, `${String(index).padStart(2, '0')} · ${title}`, { h: H - 2, size: 18 })}
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="none" stroke="${C.ink}" stroke-width="2"/>`;
  return svgDoc(W, H, body, title);
}

// ---------- project card: a window ----------
export function projectCard(p) {
  const W = 560;
  const H = 318;
  const x = 1;
  const y = 1;
  const w = W - 9;
  const h = H - 9;
  const live = Boolean(p.demoUrl);
  const file = `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.${live ? 'app' : 'src'}`;
  const meta = [p.category, p.status].filter(Boolean).join(' · ').toUpperCase();
  const lines = wrap(p.tagline, 18, w - 64, 3);
  const tech = [];
  for (const t of p.tech || []) {
    const next = [...tech, t].join('  ·  ');
    if (textWidth(next, 15) > w - 64) break;
    tech.push(t);
  }
  const cta = live ? 'OPEN DEMO →' : 'VIEW SOURCE →';
  const ctaW = textWidth(cta, 15, { caps: true }) + 30;
  const by = y + h - 56;

  const body = `${windowFrame(x, y, w, h, file, { shadow: 6, bar: 32, barSize: 15 })}
<text x="${x + 30}" y="${y + 68}" font-family="${SERIF}" font-size="13" fill="${C.muted}" letter-spacing="1.6">${esc(meta)}</text>
<text x="${x + 28}" y="${y + 110}" font-family="${SERIF}" font-size="34" font-weight="700" fill="${C.ink}">${esc(p.name)}</text>
${lines.map((l, k) => `<text x="${x + 30}" y="${y + 144 + k * 24}" font-family="${SERIF}" font-size="18" fill="${C.muted}">${esc(l)}</text>`).join('')}
<line x1="${x + 30}" x2="${x + w - 30}" y1="${by - 30}" y2="${by - 30}" stroke="${C.dim}" stroke-width="1"/>
<text x="${x + 30}" y="${by - 8}" font-family="${SERIF}" font-size="15" fill="${C.ink}">${esc(tech.join('  ·  '))}</text>
<rect x="${x + 33}" y="${by + 13}" width="${ctaW}" height="30" fill="${C.ink}"/>
<rect x="${x + 30}" y="${by + 10}" width="${ctaW}" height="30" fill="${live ? C.ink : C.soft}" stroke="${C.ink}" stroke-width="2"/>
<text x="${x + 30 + ctaW / 2}" y="${by + 30}" text-anchor="middle" font-family="${SERIF}" font-size="15" fill="${C.dark}" letter-spacing="0.4">${cta}</text>`;
  return svgDoc(W, H, body, `${p.name}: ${p.tagline}`);
}

// ---------- numbers: one window, cells split by rules ----------
export function stats(items) {
  const W = 1200;
  const H = 158;
  const x = 1;
  const y = 1;
  const w = W - 8;
  const h = H - 8;
  const bar = 32;
  const cw = w / items.length;
  let cells = '';
  items.forEach((it, i) => {
    const cx = x + cw * i + cw / 2;
    if (i) cells += `<line x1="${x + cw * i}" x2="${x + cw * i}" y1="${y + bar + 16}" y2="${y + h - 16}" stroke="${C.dim}" stroke-width="1"/>`;
    cells += `<text x="${cx}" y="${y + bar + 62}" text-anchor="middle" font-family="${SERIF}" font-size="46" font-weight="700" fill="${C.ink}">${esc(it.value)}</text>
<text x="${cx}" y="${y + bar + 94}" text-anchor="middle" font-family="${SERIF}" font-size="14" fill="${C.muted}" letter-spacing="1.4">${esc(it.label.toUpperCase())}</text>`;
  });
  return svgDoc(W, H, `${windowFrame(x, y, w, h, 'stats.txt', { shadow: 5, bar, barSize: 15 })}${cells}`,
    items.map((i) => `${i.value} ${i.label}`).join(', '));
}

// ---------- tech stack: one window, a row per category ----------
export function stack(categories) {
  const W = 1200;
  const x = 1;
  const y = 1;
  const w = W - 8;
  const bar = 32;
  const rowH = 54;
  const h = bar + 14 + categories.length * rowH + 8;
  const H = h + 8;
  let rows = '';
  categories.forEach((c, i) => {
    const ry = y + bar + 14 + i * rowH;
    if (i) rows += `<line x1="${x + 28}" x2="${x + w - 28}" y1="${ry}" y2="${ry}" stroke="${C.dim}" stroke-width="1"/>`;
    rows += `<text x="${x + 30}" y="${ry + 33}" font-family="${SERIF}" font-size="14" fill="${C.muted}" letter-spacing="1.4">${esc(c.title.toUpperCase())}</text>
<text x="${x + 330}" y="${ry + 34}" font-family="${SERIF}" font-size="20" fill="${C.ink}">${esc(c.items.join('  ·  '))}</text>`;
  });
  return svgDoc(W, H, `${windowFrame(x, y, w, h, 'stack.txt', { shadow: 5, bar, barSize: 15 })}${rows}`,
    'Tech stack: ' + categories.map((c) => `${c.title}: ${c.items.join(', ')}`).join('; '));
}

// ---------- footer: the taskbar ----------
export function footer({ line, sub }) {
  const W = 1200;
  const H = 52;
  const body = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="${C.ground}" stroke="${C.ink}" stroke-width="2"/>
<rect x="12" y="12" width="96" height="28" fill="${C.soft}" stroke="${C.ink}" stroke-width="1.5"/>
<text x="60" y="31" text-anchor="middle" font-family="${SERIF}" font-size="16" fill="${C.dark}">♥ START</text>
<text x="128" y="32" font-family="${SERIF}" font-size="18" fill="${C.ink}">${esc(line)}</text>
<text x="${W - 18}" y="32" text-anchor="end" font-family="${SERIF}" font-size="15" fill="${C.muted}">${esc(sub)}</text>`;
  return svgDoc(W, H, body, `${line} ${sub}`);
}
