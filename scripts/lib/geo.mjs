// Tiny 3D wireframe engine. It precomputes the frames of a rotating shape and
// emits SVG <line> elements whose endpoints are animated with SMIL, so the
// rotation plays inside a README image without any JavaScript.

const r1 = (n) => Math.round(n * 10) / 10;

function edgesByShortestDistance(verts) {
  let min = Infinity;
  const d = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  for (let i = 0; i < verts.length; i++)
    for (let j = i + 1; j < verts.length; j++) min = Math.min(min, d(verts[i], verts[j]));
  const edges = [];
  for (let i = 0; i < verts.length; i++)
    for (let j = i + 1; j < verts.length; j++)
      if (Math.abs(d(verts[i], verts[j]) - min) < 1e-6) edges.push([i, j]);
  return edges;
}

const normalize = (verts) => {
  const m = Math.max(...verts.map((v) => Math.hypot(...v)));
  return verts.map((v) => v.map((x) => x / m));
};

export const SHAPES = {
  icosahedron() {
    const t = (1 + Math.sqrt(5)) / 2;
    const v = normalize([
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ]);
    return { dims: 3, verts: v, edges: edgesByShortestDistance(v) };
  },
  octahedron() {
    const v = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    return { dims: 3, verts: v, edges: edgesByShortestDistance(v) };
  },
  cube() {
    const v = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z]);
    const n = normalize(v);
    return { dims: 3, verts: n, edges: edgesByShortestDistance(n) };
  },
  tesseract() {
    const v = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) for (const w of [-1, 1]) v.push([x, y, z, w]);
    return { dims: 4, verts: v, edges: edgesByShortestDistance(v) };
  },
  pyramid() {
    const v = normalize([[0, 1.3, 0], [-1, -0.7, -1], [1, -0.7, -1], [1, -0.7, 1], [-1, -0.7, 1]]);
    const edges = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]];
    return { dims: 3, verts: v, edges };
  },
};

function rotY(p, a) {
  const [x, y, z] = p;
  return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
}
function rotX(p, a) {
  const [x, y, z] = p;
  return [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
}

// 4D -> 3D: rotate in the XW and ZW planes, then perspective-divide by W.
function fold4(p, a) {
  let [x, y, z, w] = p;
  [x, w] = [x * Math.cos(a) - w * Math.sin(a), x * Math.sin(a) + w * Math.cos(a)];
  [z, w] = [z * Math.cos(a) - w * Math.sin(a), z * Math.sin(a) + w * Math.cos(a)];
  const k = 1 / (2.6 - w);
  return [x * k * 1.6, y * k * 1.6, z * k * 1.6];
}

/**
 * Render an animated wireframe as an SVG fragment.
 * opts: { shape, cx, cy, r, frames, dur, tilt, stroke, width, dots, spinTurns }
 */
export function wireframe(opts) {
  const {
    shape = 'icosahedron', cx, cy, r, frames = 48, dur = 14, tilt = 0.45,
    stroke = '#22d3ee', width = 1.6, dots = true, id = 'wf', begin = 0,
  } = opts;
  const s = SHAPES[shape]();
  const camera = 3.4;
  const frameData = [];
  for (let f = 0; f <= frames; f++) {
    const a = (2 * Math.PI * f) / frames;
    frameData.push(
      s.verts.map((v) => {
        let p = s.dims === 4 ? fold4(v, a) : v;
        p = rotY(p, s.dims === 4 ? a / 2 : a);
        p = rotX(p, tilt + 0.18 * Math.sin(a));
        const k = camera / (camera - p[2]);
        return { x: cx + p[0] * r * k, y: cy - p[1] * r * k, z: p[2] };
      })
    );
  }
  const anim = (attr, vals) =>
    `<animate attributeName="${attr}" values="${vals.join(';')}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
  const depthOpacity = (z) => r1(Math.min(1, Math.max(0.18, 0.55 + z * 0.45)));

  const lines = s.edges.map(([i, j]) => {
    const f0 = frameData[0];
    const x1 = frameData.map((fr) => r1(fr[i].x));
    const y1 = frameData.map((fr) => r1(fr[i].y));
    const x2 = frameData.map((fr) => r1(fr[j].x));
    const y2 = frameData.map((fr) => r1(fr[j].y));
    const op = frameData.map((fr) => depthOpacity((fr[i].z + fr[j].z) / 2));
    return `<line x1="${x1[0]}" y1="${y1[0]}" x2="${x2[0]}" y2="${y2[0]}" stroke-opacity="${op[0]}">${anim('x1', x1)}${anim('y1', y1)}${anim('x2', x2)}${anim('y2', y2)}${anim('stroke-opacity', op)}</line>`;
  });

  const verts = dots
    ? s.verts.map((_, i) => {
        const xs = frameData.map((fr) => r1(fr[i].x));
        const ys = frameData.map((fr) => r1(fr[i].y));
        const op = frameData.map((fr) => depthOpacity(fr[i].z));
        return `<circle cx="${xs[0]}" cy="${ys[0]}" r="${r1(width * 1.6)}" opacity="${op[0]}">${anim('cx', xs)}${anim('cy', ys)}${anim('opacity', op)}</circle>`;
      })
    : [];

  return `<g id="${id}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" fill="${stroke}">${lines.join('')}${verts.join('')}</g>`;
}
