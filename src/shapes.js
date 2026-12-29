// 3D sculptures made of points, for the glass ball on the Learn page.
// Each shape is a list of parts: [share of the points, function that returns x, y, z, glow, group].
// Everything fits in a unit sphere. Glow 0 is a normal point, 1 is a bright one.
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const TAU = Math.PI * 2, pick = (a) => a[Math.floor(rnd() * a.length)], mix = (a, b, t) => a + (b - a) * t;
const onLine = (a, b, w = 0.008) => { const t = rnd(); return a.map((x, i) => mix(x, b[i], t) + (rnd() - 0.5) * w); };
const onBall = (c, r) => { const z = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - z * z) * r; return [c[0] + Math.cos(a) * s, c[1] + Math.sin(a) * s, c[2] + z * r]; };
const turn = ([x, y, z], rx, rz = 0) => { const c = Math.cos(rx), s = Math.sin(rx), y1 = y * c - z * s, z1 = y * s + z * c, C = Math.cos(rz), S = Math.sin(rz); return [x * C - y1 * S, x * S + y1 * C, z1]; };
// mostly the edges of a box, with a light fill, so it reads as a solid
const onBox = (c, w, h, d, edges = 0.72) => {
  const v = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], side = () => (rnd() < 0.5 ? -0.5 : 0.5), free = Math.floor(rnd() * 3);
  if (rnd() < edges) { for (let i = 0; i < 3; i++) if (i !== free) v[i] = side(); } else v[free] = side();
  return [c[0] + v[0] * w, c[1] + v[1] * h, c[2] + v[2] * d];
};
const by = (rows, size) => { const total = rows.reduce((s, r) => s + size(r), 0); return () => { let t = rnd() * total; for (const r of rows) if ((t -= size(r)) <= 0) return r; return rows.at(-1); }; };
const len = ([a, b]) => Math.hypot(...a.map((x, i) => x - b[i]));

// letters become solid: draw them once, then stack the outline and a light fill in depth
function solid(text, width, depth = 0.13) {
  const S = 220, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }); cv.width = cv.height = S;
  g.font = `600 ${S * 0.8}px "Albert Sans", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const m = g.measureText(text), k = Math.min(1, (S * 0.94) / m.width), up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent;
  g.translate(S / 2, S / 2); g.scale(k, k); g.fillText(text, 0, (up - down) / 2);
  const px = g.getImageData(0, 0, S, S).data, on = (x, y) => px[(y * S + x) * 4 + 3] > 128, rim = [], fill = [];
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (on(x, y)) (on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1) ? fill : rim).push([x, y]);
  const at = ([x, y], z) => [((x + rnd()) / S - 0.5) * width, (0.5 - (y + rnd()) / S) * width, z];
  return [
    [5, () => [...at(pick(rim), pick([-depth, depth])), 0.35]],
    [2.6, () => [...at(pick(rim), mix(-depth, depth, rnd())), 0]],
    [2.4, () => [...at(pick(fill), pick([-depth, depth])), 0]],
  ];
}

const draw = {
  // a sphere of raw points around a bright core: the start and the end of the page
  core: () => [
    [6, () => { const p = onBall([0, 0, 0], 0.84); return [...p, rnd() < 0.03 ? 1 : 0]; }],
    [3, () => { const a = rnd() * TAU, r = 0.16 + 0.5 * Math.sqrt(rnd()), t = a + r * 7; return [...turn([Math.cos(t) * r, (rnd() - 0.5) * 0.05, Math.sin(t) * r], 0.45, 0.25), 0.1]; }],
    [1.4, () => { const p = onBall([0, 0, 0], 0.13 * Math.cbrt(rnd())); return [...p, 0.8]; }],
  ],
  question: () => solid('?', 1.5),
  letters: () => solid('AI', 1.45, 0.16),
  // 20 x 20 light sensors, wired to one decision
  perceptron() {
    const cell = (i, j) => [-0.58, (j - 9.5) * 0.062, (i - 9.5) * 0.062], out = [0.68, 0, 0], wires = Array.from({ length: 64 }, () => [cell(Math.floor(rnd() * 20), Math.floor(rnd() * 20)), out]);
    return [
      [5, () => { const i = Math.floor(rnd() * 20), j = Math.floor(rnd() * 20), c = cell(i, j), mark = i > 2 && i < 8 && j > 6 && j < 13; return [c[0], c[1] + (rnd() - 0.5) * 0.026, c[2] + (rnd() - 0.5) * 0.026, mark ? 0.9 : 0]; }],
      [4.4, () => { const [a, b] = pick(wires); return [...onLine(a, b, 0.004), 0]; }],
      [1, () => [...onBall(out, 0.13), 0.85]],
    ];
  },
  winter() {
    const lines = [];
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + TAU / 12, at = (r, o = 0, e = 0) => [Math.cos(a) * r + Math.cos(a + o) * e, Math.sin(a) * r + Math.sin(a + o) * e, 0]; lines.push([[0, 0, 0], at(0.8)]); for (const [r, e] of [[0.24, 0.15], [0.42, 0.24], [0.6, 0.17]]) lines.push([at(r), at(r, 0.95, e)], [at(r), at(r, -0.95, e)]); }
    const next = by(lines, len);
    return [
      [8, () => { const [a, b] = next(), p = onLine(a, b, 0.022); p[2] = (rnd() - 0.5) * 0.07; return [...p, 0.15]; }],
      [1.6, () => { const p = onBall([0, 0, 0], 0.86 * Math.cbrt(rnd())); return [...p, 0]; }],
    ];
  },
  layers() {
    // columns, left to right, so the layers can be counted
    const plan = [[-0.7, 0.24, 4], [-0.24, 0.23, 6], [0.24, 0.23, 6], [0.7, 0.28, 2]].map(([x, gap, n]) => Array.from({ length: n }, (_, i) => [x, (i - (n - 1) / 2) * gap, 0]));
    const wires = plan.slice(1).flatMap((row, l) => plan[l].flatMap((a) => row.map((b) => [a, b]))), back = [[plan[3][0], plan[2][1]], [plan[2][1], plan[1][3]], [plan[1][3], plan[0][2]]], nodes = plan.flat();
    return [
      [5, () => { const [a, b] = pick(wires); return [...onLine(a, b, 0.003), 0]; }],
      [1.1, () => { const [a, b] = pick(back); return [...onLine(a, b, 0.012), 1]; }], // the error on its way back
      [4.4, () => { const c = pick(nodes); return [...onBall(c, 0.07), c === plan[3][0] ? 1 : 0.4]; }],
    ];
  },
  // a chess king, turned on a lathe, on four squares of the board
  king() {
    const prof = [[0.34, -0.72], [0.36, -0.64], [0.3, -0.58], [0.26, -0.5], [0.17, -0.4], [0.125, -0.2], [0.115, 0.02], [0.14, 0.12], [0.24, 0.16], [0.24, 0.2], [0.15, 0.23], [0.17, 0.32], [0.25, 0.5], [0.2, 0.54], [0.06, 0.58]].map(([r, y]) => [r * 1.05, y]);
    const next = by(prof.slice(1).map((b, i) => [prof[i], b]), ([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) * (a[0] + b[0] + 0.12));
    return [
      [7.4, () => { const [a, b] = next(), t = rnd(), r = mix(a[0], b[0], t), q = rnd() * TAU; return [Math.cos(q) * r, mix(a[1], b[1], t), Math.sin(q) * r, 0]; }],
      [1.7, () => { const [r, y] = pick([prof[1], prof[8], prof[9], prof[12]]), q = rnd() * TAU; return [Math.cos(q) * r, y, Math.sin(q) * r, 0.5]; }],
      [0.9, () => [...(rnd() < 0.55 ? onBox([0, 0.7, 0], 0.055, 0.24, 0.05) : onBox([0, 0.72, 0], 0.18, 0.055, 0.05)), 0.9]],
      [2, () => { const i = Math.floor(rnd() * 4) - 2, j = Math.floor(rnd() * 4) - 2; return (i + j) & 1 ? [(i + rnd()) * 0.23, -0.73, (j + rnd()) * 0.23, 0] : [(i + pick([0, 1])) * 0.23, -0.73, (j + rnd()) * 0.23, 0]; }],
    ];
  },
  // an image becomes smaller and deeper stacks of features, then one answer
  convolution() {
    const stacks = [[-0.66, 1.02, 1, 0], [-0.32, 0.74, 3, 0.075], [0.08, 0.5, 5, 0.062], [0.44, 0.27, 6, 0.045]], sheets = stacks.flatMap(([x, s, n, gap]) => Array.from({ length: n }, (_, i) => [x + i * gap, s]));
    const next = by(sheets, (q) => q[1]);
    return [
      [7, () => { const [x, s] = next(); if (x === -0.66) { const y = rnd() - 0.5, z = rnd() - 0.5; return rnd() < 0.4 ? [x, y * s, pick([-0.5, 0.5]) * s, 0.2] : rnd() < 0.6 ? [x, pick([-0.5, 0.5]) * s, z * s, 0.2] : [x, (Math.sin(z * 7) * 0.12 - 0.12) * s - rnd() * 0.14, z * s, 0.1]; } return rnd() < 0.7 ? (rnd() < 0.5 ? [x, pick([-0.5, 0.5]) * s, (rnd() - 0.5) * s, 0.2] : [x, (rnd() - 0.5) * s, pick([-0.5, 0.5]) * s, 0.2]) : [x, (rnd() - 0.5) * s, (rnd() - 0.5) * s, 0]; }],
      [0.6, () => [...onBall([-0.66, 0.26, 0.22], 0.09).map((v, i) => (i ? v : -0.66)), 0.8]],
      [1.6, () => { const a = pick(sheets), y = pick([-0.5, 0.5]), z = pick([-0.5, 0.5]), b = sheets[Math.min(sheets.length - 1, sheets.indexOf(a) + 1)]; return [...onLine([a[0], y * a[1], z * a[1]], [b[0], y * b[1], z * b[1]], 0.003), 0]; }],
      [0.7, () => [...onBall([0.84, 0, 0], 0.07), 1]],
    ];
  },
  go() {
    const at = (i, j, h = 0) => turn([(i - 9) * 0.068, h, (j - 9) * 0.068], 0.62), taken = new Set(), stones = [];
    while (stones.length < 46) { const i = 2 + Math.floor(rnd() * 15), j = 2 + Math.floor(rnd() * 15), k = i * 19 + j; if (!taken.has(k)) { taken.add(k); stones.push([i, j, stones.length % 2]); } }
    return [
      [4.4, () => { const k = Math.floor(rnd() * 19), t = rnd() * 18; return [...(rnd() < 0.5 ? at(k, t) : at(t, k)), 0]; }],
      [5, () => { const [i, j, white] = pick(stones), a = rnd() * TAU, r = white ? Math.sqrt(rnd()) : 1; return [...turn([(i - 9) * 0.068 + Math.cos(a) * r * 0.031, 0.02 + (white ? 0.018 * (1 - r * r) : 0), (j - 9) * 0.068 + Math.sin(a) * r * 0.031], 0.62), white ? 0.75 : 0.15]; }],
      [0.9, () => { const s = 0.7, t = (rnd() * 2 - 1) * s; return [...turn(rnd() < 0.5 ? [t, -0.02 - rnd() * 0.07, pick([-s, s])] : [pick([-s, s]), -0.02 - rnd() * 0.07, t], 0.62), 0.1]; }],
    ];
  },
  // every word looks at every other word; one of them is asking
  attention() {
    const n = 9, x = (i) => (i - 4) * 0.185, pairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
    const arc = (i, j, up) => { const t = rnd() * Math.PI, c = (x(i) + x(j)) / 2, r = (x(j) - x(i)) / 2; return [c - Math.cos(t) * r, up * (0.07 + Math.sin(t) * r * 0.92), Math.sin(t) * r * 0.42 * up]; };
    return [
      [4.6, () => [...arc(...pick(pairs), pick([-1, 1])), 0]],
      [2.4, () => { const j = pick([0, 1, 2, 4, 5, 6, 7, 8]); return [...arc(Math.min(3, j), Math.max(3, j), 1), 0.7]; }],
      [3, () => { const i = Math.floor(rnd() * n); return [...onBox([x(i), 0, 0], 0.135, 0.1, 0.1), i === 3 ? 1 : 0.35]; }],
    ];
  },
  chat() {
    const W = 0.66, H = 0.42, r = 0.2, y0 = 0.12, path = [];
    for (const [cx, cy, a] of [[W - r, H - r, 0], [-W + r, H - r, 1], [-W + r, -H + r, 2], [W - r, -H + r, 3]]) for (let i = 0; i <= 10; i++) { const q = ((a + i / 10) * Math.PI) / 2; path.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r + y0]); if (a === 2 && i === 10) path.push([-0.36, -H + y0], [-0.46, -H - 0.28 + y0], [-0.12, -H + y0]); }
    const next = by(path.map((p, i) => [p, path[(i + 1) % path.length]]), len);
    return [
      [6.4, () => { const [a, b] = next(), p = onLine(a, b, 0.004), side = rnd(); return [...p, side < 0.75 ? pick([-0.15, 0.15]) : (rnd() - 0.5) * 0.3, side < 0.75 ? 0.3 : 0]; }],
      [1.4, () => [(rnd() * 2 - 1) * W * 0.94, (rnd() * 2 - 1) * H * 0.9 + y0, pick([-0.15, 0.15]), 0]],
      [2, () => [...onBall([pick([-0.28, 0, 0.28]), y0, 0], 0.082), 0.9]],
    ];
  },
  // a planner in the middle, tools in orbit
  agents() {
    const rings = [[0.55, 0.35, 0.1], [0.72, -0.5, 0.5], [0.86, 0.15, -0.7]], on = ([r, rx, rz], a) => turn([Math.cos(a) * r, 0, Math.sin(a) * r], rx, rz);
    const tools = rings.flatMap((q, i) => Array.from({ length: i + 2 }, (_, j) => on(q, (j / (i + 2)) * TAU + i * 1.1 + 0.5)));
    return [
      [3.4, () => [...on(pick(rings), rnd() * TAU), 0]],
      [2, () => { const p = onBall([0, 0, 0], 0.2); return [...p, 0.8]; }],
      [3.2, () => [...onBox(pick(tools), 0.12, 0.12, 0.12, 0.85), 0.5]],
      [1.4, () => { const t = pick(tools); return [...onLine(t.map((v) => v * 0.3), t, 0.003), 0.1]; }],
    ];
  },
  cap() {
    const tilt = (p) => turn(p, 0.42, -0.06), D = 0.78, y = 0.16, board = (u, v, h) => tilt([(u - v) * D * 0.72, y + h, (u + v) * D * 0.72]);
    return [
      [4, () => { const t = rnd() * 2 - 1, s = pick([-1, 1]), h = pick([0, 0.05]); return [...(rnd() < 0.5 ? board(t, s, h) : board(s, t, h)).map((v) => v * 0.86), 0.45]; }],
      [2.2, () => [...board(rnd() * 2 - 1, rnd() * 2 - 1, 0.05).map((v) => v * 0.86), 0]],
      [3, () => { const a = rnd() * TAU, e = rnd() < 0.45; return [...tilt([Math.cos(a) * 0.4, e ? -0.3 : mix(-0.3, y, rnd()), Math.sin(a) * 0.4]), e ? 0.4 : 0]; }],
      [0.9, () => { const t = rnd(), end = [0.5, y + 0.05, 0.36]; return [...tilt(t < 0.5 ? [end[0] * t * 2, end[1] + 0.02, end[2] * t * 2] : [end[0], end[1] - (t - 0.5) * 0.9, end[2]]), 0.8]; }],
      [0.7, () => [...tilt([0.5 + (rnd() - 0.5) * 0.07, -0.26 - rnd() * 0.16, 0.36 + (rnd() - 0.5) * 0.07]), 1]],
    ];
  },
  // measurements, then a forecast that keeps going
  forecast() {
    const f = (x) => 0.2 * Math.sin(x * 5.2) + 0.1 * Math.sin(x * 11 + 1) + x * 0.32, split = 0.22;
    return [
      [3.2, () => { const i = Math.floor(rnd() * 15), x = -0.72 + i * 0.066; return [...onBox([x, (f(x) - 0.55) / 2, 0], 0.04, Math.max(0.05, f(x) + 0.55), 0.18, 0.8), 0]; }],
      [2, () => { const x = mix(-0.74, split, rnd()); return [x, f(x) + 0.04 + (rnd() - 0.5) * 0.012, 0.1, 0.6]; }],
      [2, () => { const k = Math.floor(rnd() * 9), x = mix(split, 0.78, (k + rnd() * 0.6) / 9); return [x, f(x) + 0.04, 0.1, 1]; }],
      [2, () => { const x = mix(split, 0.78, rnd()), w = (x - split) * 0.42, s = rnd() < 0.6 ? pick([-1, 1]) : rnd() * 2 - 1; return [x, f(x) + 0.04 + s * w, 0.1, 0]; }],
      [1, () => [mix(-0.78, 0.78, rnd()), -0.55, pick([-0.1, 0.1, 0.2]), 0.1]],
    ];
  },
  blocks() {
    const cubes = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) cubes.push([x * 0.36, y * 0.36, z * 0.36]);
    const lift = cubes.findIndex((c) => c[0] > 0 && c[1] > 0 && c[2] > 0); cubes[lift] = [0.44, 0.46, 0.44];
    return [[9, () => { const i = Math.floor(rnd() * 27); return [...onBox(cubes[i], 0.27, 0.27, 0.27, 0.9), i === lift ? 1 : [4, 13, 22, 10].includes(i) ? 0.45 : 0]; }]];
  },
  // an old terminal: a line of text, an answer, a blinking cursor
  teletype() {
    const rows = [[0.62, 0.36], [0.34, 0.24], [0.7, 0.12], [0.5, 0]];
    return [
      [2.6, () => [...onBox([0, 0.2, 0], 1.16, 0.84, 0.5, 0.85), 0.05]],
      [1.6, () => [...onBox([0, 0.2, 0.25], 0.98, 0.66, 0.01, 1), 0.3]],
      [2.4, () => { const [w, y] = pick(rows), k = Math.floor(rnd() * 11); return [-0.4 + ((k + rnd() * 0.62) / 11) * w * 1.15, y + 0.06 + (rnd() - 0.5) * 0.045, 0.26, y > 0.3 || y === 0.12 ? 0.35 : 0.9]; }],
      [0.3, () => [0.24 + rnd() * 0.05, 0.06 + (rnd() - 0.5) * 0.08, 0.26, 1]],
      [1, () => [...onBox([0, -0.46, 0.3], 1, 0.07, 0.4, 0.9), 0.1]],
      [2, () => { const i = Math.floor(rnd() * 12), j = Math.floor(rnd() * 4); return [(i - 5.5) * 0.077 + (rnd() - 0.5) * 0.05, -0.42, 0.3 + (j - 1.5) * 0.085 + (rnd() - 0.5) * 0.05, 0.35]; }],
    ];
  },
  // rules as a tree of yes and no, with one path taken
  tree() {
    const at = (l, i) => [(i - (2 ** l - 1) / 2) * (1.5 / 2 ** l), 0.62 - l * 0.42, l % 2 ? 0.08 : -0.04], path = [0, 1, 2, 5], nodes = [], wires = [];
    for (let l = 0; l < 4; l++) for (let i = 0; i < 2 ** l; i++) { nodes.push([at(l, i), path[l] === i]); if (l) wires.push([at(l - 1, i >> 1), at(l, i), path[l] === i]); }
    return [
      [3, () => { const [a, b] = pick(wires); return [...onLine(a, b, 0.006), 0]; }],
      [1.4, () => { const [a, b] = pick(wires.filter((w) => w[2])); return [...onLine(a, b, 0.014), 1]; }],
      [5, () => { const [c, on] = pick(nodes); return [...onBox(c, 0.13, 0.11, 0.11, 0.85), on ? 0.9 : 0.15]; }],
    ];
  },
  // king - man + woman = queen: two equal steps in a space of words
  words() {
    const man = [-0.42, -0.36, 0.1], king = [-0.24, 0.42, -0.08], step = [0.62, -0.06, 0.06], add = (a, b) => a.map((x, i) => x + b[i]), woman = add(man, step), queen = add(king, step);
    const near = [man, king, woman, queen].flatMap((c) => Array.from({ length: 7 }, () => c.map((x) => x + (rnd() - 0.5) * 0.42))), stray = Array.from({ length: 46 }, () => onBall([0, 0, 0], 0.5 + rnd() * 0.36));
    const tip = (a, b) => { const t = rnd() * 0.13, d = b.map((x, i) => x - a[i]), l = Math.hypot(...d), s = pick([-1, 1]) * t * 0.5; return [b[0] - (d[0] / l) * (t + 0.09) - (d[1] / l) * s, b[1] - (d[1] / l) * (t + 0.09) + (d[0] / l) * s, b[2]]; };
    return [
      [2.6, () => { const c = pick([man, king, woman, queen]); return [...onBall(c, 0.075), c === queen ? 1 : 0.5]; }],
      [1.8, () => { const [a, b] = pick([[man, king], [woman, queen]]); return [...(rnd() < 0.75 ? onLine(a, b, 0.008) : tip(a, b)), 0.9]; }],
      [1, () => { const [a, b] = pick([[man, woman], [king, queen]]), t = (Math.floor(rnd() * 12) + rnd() * 0.5) / 12; return [...a.map((x, i) => mix(x, b[i], t)), 0.3]; }],
      [2, () => [...onBall(pick(near), 0.02), 0.2]],
      [2, () => [...onBall(pick(stray), 0.016), 0]],
    ];
  },
  book() {
    const page = (side, u, v, h = 0) => turn([side * u * 0.78, 0.24 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.86) - 0.12 + h, v * 0.98], 0.72);
    return [
      [3, () => { const s = pick([-1, 1]), t = rnd(), e = rnd(); return [...(e < 0.4 ? page(s, t, pick([-0.5, 0.5])) : e < 0.8 ? page(s, 1, t - 0.5) : page(s, 0, t - 0.5)), 0.45]; }],
      [1.2, () => { const s = pick([-1, 1]), k = 1 + Math.floor(rnd() * 3); return [...page(s, rnd() < 0.5 ? 1 : rnd(), 0.5, -k * 0.022), 0.1]; }],
      [4, () => { const s = pick([-1, 1]), r = Math.floor(rnd() * 9), end = r === 8 ? 0.5 : 0.88, w = Math.floor(rnd() * 8); return [...page(s, 0.13 + ((w + rnd() * 0.72) / 8) * (end - 0.13), (r - 4) * 0.096), s > 0 && r === 4 && w > 3 ? 1 : 0.12]; }],
      [1, () => { const y = rnd(), a = rnd() * TAU; return [Math.cos(a) * 0.3 * (0.4 + y), 0.1 + y * 0.66, Math.sin(a) * 0.2 * (0.4 + y), rnd() < 0.3 ? 0.9 : 0.1]; }],
    ];
  },
  // a folded chain: one spiral and three flat strands
  protein() {
    const coil = (t, w) => { const a = t * TAU * 4.5; return turn([Math.cos(a) * 0.23, (t - 0.5) * 1.25 + w * 0.12, Math.sin(a) * 0.23], 0.1, 0.35).map((v, i) => v + [-0.34, 0.04, 0][i]); };
    const strand = (k, t, w) => { const wide = t > 0.8 ? (1 - t) * 0.85 : 0.075, up = k % 2 ? -1 : 1; return turn([0.18 + k * 0.23 + w * wide, up * (t - 0.5) * 1.05, Math.sin(t * 9) * 0.05 + k * 0.05], 0, -0.12); };
    const ends = [[coil(1, 0), strand(0, 0, 0)], [strand(0, 1, 0), strand(1, 0, 0)], [strand(1, 1, 0), strand(2, 0, 0)]];
    const loop = ([a, b]) => { const t = rnd(), s = Math.sin(t * Math.PI) * 0.17 * Math.sign(a[1]); return [...a.map((x, i) => mix(x, b[i], t) + (i === 1 ? s : 0) + (rnd() - 0.5) * 0.012), 0.5]; };
    return [
      [4.4, () => { const e = rnd() < 0.55; return [...coil(rnd(), e ? pick([-1, 1]) : rnd() * 2 - 1), e ? 0.6 : 0]; }],
      [3.8, () => { const e = rnd() < 0.6; return [...strand(Math.floor(rnd() * 3), rnd(), e ? pick([-1, 1]) : rnd() * 2 - 1), e ? 0.45 : 0]; }],
      [1.2, () => loop(pick(ends))],
    ];
  },
  // step by step to the answer at the top
  stairs() {
    const n = 7, w = 0.19, h = 0.145, x = (i) => (i - (n - 1) / 2) * w - 0.04, top = (i) => -0.6 + (i + 1) * h;
    return [
      [4.6, () => { const i = Math.floor(rnd() * n), z = pick([-0.27, 0.27]), t = rnd(), k = rnd(); return [...(k < 0.4 ? [x(i) + (t - 0.5) * w, top(i), z] : k < 0.62 ? [x(i) + pick([-0.5, 0.5]) * w, top(i), (t - 0.5) * 0.54] : k < 0.82 ? [x(i) - w / 2, top(i) - t * h, z] : [x(i) - w / 2, top(i) - h, (t - 0.5) * 0.54]), 0.2 + (i / n) * 0.4]; }],
      [2.6, () => { const i = Math.floor(rnd() * n), s = rnd() < 0.5; return s ? [x(i) + (rnd() - 0.5) * w, top(i), (rnd() - 0.5) * 0.54, 0] : [x(i) + (rnd() - 0.5) * w, mix(-0.6, top(i), rnd()), pick([-0.27, 0.27]), 0]; }],
      [0.9, () => { const t = rnd(), k = rnd(); return k < 0.6 ? [(t - 0.5) * n * w - 0.04, -0.6, pick([-0.27, 0.27]), 0.2] : [x(n - 1) + w / 2, mix(-0.6, top(n - 1), t), pick([-0.27, 0.27]), 0.3]; }],
      // a thought climbing up, one step at a time
      [1.5, () => { const t = rnd(), i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i; return [x(i) + (u - 0.5) * w, top(i) + 0.05 + Math.sin(u * Math.PI) * 0.13, 0, 0.8]; }],
      [1.3, () => [...onBall([x(n - 1) + 0.01, top(n - 1) + 0.17, 0], 0.1), 1]],
    ];
  },
  // a sentence cut into pieces, each with its number underneath
  tokens() {
    const rows = [[0.46, [3, 1.4, 5]], [0, [2.4, 4.4, 4]], [-0.46, [2.2, 3.8, 1.2]]].flatMap(([y, w]) => { const gap = 0.07, k = (1.42 - gap * 2) / 12.4, full = w.reduce((a, b) => a + b) * k + gap * 2; let x = -full / 2; return w.map((q) => { const c = [x + (q * k) / 2, y, 0]; x += q * k + gap; return [c, q * k]; }); });
    const next = by(rows, (r) => r[1] + 0.2), bits = rows.map(() => Array.from({ length: 24 }, () => rnd() < 0.5));
    return [
      [6, () => { const [c, w] = next(), hot = rows[4][0] === c; return [...onBox(c, w, 0.24, 0.2, 0.88), hot ? 0.9 : 0.2]; }],
      [4, () => { const r = next(), i = rows.indexOf(r), cols = Math.max(2, Math.round(r[1] / 0.07)), k = Math.floor(rnd() * cols), j = Math.floor(rnd() * 2); return [...onBall([r[0][0] + (k - (cols - 1) / 2) * 0.062, r[0][1] + (j - 0.5) * 0.09, 0.1], bits[i][(k * 2 + j) % 24] ? 0.017 : 0.007), bits[i][(k * 2 + j) % 24] ? 0.7 : 0.1]; }],
    ];
  },
  // texts as stars: groups by meaning, and the question landing next to its own kind
  galaxy() {
    const hubs = [[0.42, 0.34, 0.2], [-0.5, 0.36, -0.15], [-0.42, -0.42, 0.3], [0.4, -0.44, -0.25], [0, 0.02, -0.55]], stars = hubs.flatMap((h, k) => Array.from({ length: 26 }, () => [onBall(h, 0.24 * Math.cbrt(rnd())), k])), q = [0.4, 0.3, 0.26];
    const close = stars.filter((s) => s[1] === 0).sort((a, b) => len([a[0], q]) - len([b[0], q])).filter((s) => len([s[0], q]) > 0.17).slice(0, 7);
    return [
      [4.6, () => { const [c, k] = pick(stars); return [...onBall(c, 0.015), k ? 0.1 : 0.45]; }],
      [2, () => { const [c] = pick(close); return [...onLine(q, c, 0.004), 0.9]; }],
      [0.8, () => [...onBall(q, 0.042), 1]],
      [1.6, () => { const h = pick(hubs), a = rnd() * TAU; return [...turn([Math.cos(a) * 0.27, 0, Math.sin(a) * 0.27], 0.5).map((v, i) => v + h[i]), 0]; }],
      [1, () => { const p = onBall([0, 0, 0], 0.88); return [...p, 0]; }],
    ];
  },
  // a drawer of pages, and the one that answers the question
  pages() {
    const n = 9, hit = 5, sheet = (i) => [(i - 4) * 0.155, i === hit ? 0.16 : -0.14, 0];
    return [
      [4.6, () => { const i = Math.floor(rnd() * n), [x, y] = sheet(i), s = rnd() < 0.5, t = rnd() - 0.5; return [x, y + (s ? t : pick([-0.5, 0.5])) * 0.92, (s ? pick([-0.5, 0.5]) : t) * 0.72, i === hit ? 0.9 : 0.15]; }],
      [2.6, () => { const i = Math.floor(rnd() * n), [x, y] = sheet(i), r = Math.floor(rnd() * 6); return [x, y + 0.3 - r * 0.12, -0.26 + rnd() * (r === 5 ? 0.26 : 0.52), 0]; }],
      [1.9, () => { const [x, y] = sheet(hit), r = Math.floor(rnd() * 6); return [x, y + 0.3 - r * 0.12 + (rnd() - 0.5) * 0.012, -0.26 + rnd() * (r === 5 ? 0.26 : 0.52), r === 1 || r === 2 ? 1 : 0.4]; }],
      [0.9, () => { const s = pick([-1, 1]), t = rnd() * 2 - 1; return [...(rnd() < 0.6 ? [t * 0.74, -0.64, s * 0.42] : [s * 0.74, -0.64, t * 0.42]), 0.1]; }],
    ];
  },
  // the next word: many options, one likely
  odds() {
    const from = [-0.42, 0, 0], bars = [0.62, 0.3, 0.19, 0.12, 0.06].map((w, i) => [[0.1, (2 - i) * 0.25, 0], w, i === 0]), y = (b) => b[0][1];
    return [
      [1.9, () => { const k = Math.floor(rnd() * 3); return [...onBox([-0.76 + k * 0.17, 0, 0], 0.13, 0.13, 0.13, 0.9), k === 2 ? 0.7 : 0.2]; }],
      [2.6, () => { const b = pick(bars), t = rnd(), e = t * t * (3 - 2 * t); return [mix(from[0] + 0.07, 0.08, t), mix(0, y(b), e), Math.sin(t * Math.PI) * 0.1 * (y(b) || 0.4), b[2] ? 0.8 : 0]; }],
      [5, () => { const b = rnd() < 0.42 ? bars[0] : pick(bars); return [...onBox([0.1 + b[1] / 2, y(b), 0], b[1], 0.13, 0.13, 0.7), b[2] ? 0.9 : 0.15]; }],
    ];
  },
  // think, act, look: a loop with a tool at every stop
  loop() {
    const R = 0.62, arc = 0.72, at = (a, r = R) => [Math.cos(a) * r, Math.sin(a) * r, 0], stop = (k) => TAU / 4 + (k / 3) * TAU, k3 = () => Math.floor(rnd() * 3);
    const span = TAU / 3 - arc;
    return [
      [3.6, () => { const a = stop(k3()) + arc / 2 + rnd() * span, q = rnd() * TAU; const p = at(a, R + Math.cos(q) * 0.028); return [p[0], p[1], Math.sin(q) * 0.028, 0.4]; }],
      [1.3, () => { const a = stop(k3()) + arc / 2, t = rnd() * 0.17, s = pick([-1, 1]) * t * 0.62; return [...at(a + t, R + s), 1]; }],
      [1.5, () => [...onBox(at(stop(0)), 0.24, 0.24, 0.24, 0.9), 0.5]],
      [1.4, () => [...onBall(at(stop(1)), 0.145), 0.5]],
      [1.4, () => { const c = at(stop(2)), u = rnd() * TAU, h = rnd(); return [c[0] + Math.cos(u) * 0.13, c[1] + (h < 0.7 ? pick([-0.13, 0, 0.13]) : (rnd() - 0.5) * 0.26), Math.sin(u) * 0.13, 0.5]; }],
      [1.5, () => [...onBall([0, 0, 0], 0.17), 0.85]],
    ];
  },
  shield() {
    const half = [[0, 0.72], [0.2, 0.6], [0.4, 0.53], [0.58, 0.5], [0.58, 0.1], [0.52, -0.2], [0.36, -0.46], [0, -0.74]], rim = half.slice(1).flatMap((b, i) => [[half[i], b], [half[i].map((v, k) => (k ? v : -v)), b.map((v, k) => (k ? v : -v))]]), next = by(rim, len);
    const tick = [[[-0.26, -0.02], [-0.07, -0.22]], [[-0.07, -0.22], [0.3, 0.24]]], stroke = by(tick, len);
    return [
      [4.6, () => { const [a, b] = next(), s = pick([1, 1, 0.84]), p = onLine(a, b, 0.006); return [p[0] * s, p[1] * s, pick([-0.12, 0.12]), s === 1 ? 0.35 : 0]; }],
      [1.5, () => { const [a, b] = next(), p = onLine(a, b, 0.004); return [p[0], p[1], (rnd() - 0.5) * 0.24, 0]; }],
      [3.2, () => { const [a, b] = stroke(), p = onLine(a, b, 0.06); return [p[0], p[1], (rnd() - 0.5) * 0.12, 1]; }],
    ];
  },
  braces: () => solid('{ }', 1.5),
  cloud() {
    const puffs = [[-0.44, -0.08, 0.27], [-0.06, 0.12, 0.38], [0.42, -0.04, 0.31]], base = -0.35;
    const inside = (x, y, me) => y < base || (y < -0.06 && x > -0.44 && x < 0.42) || puffs.some(([a, b, r], i) => i !== me && Math.hypot(x - a, y - b) < r);
    const edge = () => { for (;;) { if (rnd() < 0.24) return [mix(-0.44, 0.42, rnd()), base]; const i = Math.floor(rnd() * 3), [a, b, r] = puffs[i], q = rnd() * TAU, x = a + Math.cos(q) * r, y = b + Math.sin(q) * r; if (!inside(x, y, i)) return [x, y]; } };
    const up = [[[0, -0.28], [0, 0.22]], [[0, 0.24], [-0.15, 0.08]], [[0, 0.24], [0.15, 0.08]]], stroke = by(up, len);
    return [
      [5.6, () => [...edge(), pick([-0.15, 0.15]), 0.4]],
      [1.6, () => [...edge(), (rnd() - 0.5) * 0.3, 0]],
      [2, () => { const [a, b] = stroke(), p = onLine(a, b, 0.045); return [p[0], p[1], (rnd() - 0.5) * 0.1, 1]; }],
    ];
  },
  /* ---------- the Lab page ---------- */
  // a flask with something bubbling in it
  flask() {
    const wall = [[0.2, 0.8], [0.15, 0.74], [0.15, 0.24], [0.6, -0.56], [0.58, -0.66], [0.48, -0.7]], next = by(wall.slice(1).map((b, i) => [wall[i], b]), ([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) * (a[0] + b[0] + 0.1)), wide = (y) => (y > 0.24 ? 0.15 : 0.15 + ((0.24 - y) / 0.8) * 0.45) * 0.93;
    const ring = (r, y, h) => { const q = rnd() * TAU; return [Math.cos(q) * r, y, Math.sin(q) * r, h]; }, bubbles = Array.from({ length: 17 }, (_, i) => { const y = -0.56 + (i / 16) * 1.3, r = wide(y) * 0.6 * Math.sqrt(rnd()), q = rnd() * TAU; return [[Math.cos(q) * r, y, Math.sin(q) * r], 0.022 + rnd() * 0.034]; });
    return [
      [3.6, () => { const [a, b] = next(), t = rnd(); return ring(mix(a[0], b[0], t), mix(a[1], b[1], t), 0.1); }],
      [1.5, () => { const [r, y] = pick([wall[0], wall[1], wall[3], wall[5]]); return ring(r, y, 0.6); }],
      [3, () => { const y = mix(-0.66, -0.16, rnd() ** 1.3), r = Math.min(0.55, wide(y)) * Math.sqrt(rnd()), q = rnd() * TAU; return [Math.cos(q) * r, y, Math.sin(q) * r, 0.05]; }],
      [0.9, () => ring(wide(-0.16) * Math.sqrt(0.55 + rnd() * 0.45), -0.16, 0.7)],
      [1.8, () => { const [p, r] = pick(bubbles); return [...onBall(p, r), 0.85]; }],
    ];
  },
  // a studio microphone
  voice() {
    const body = () => { const r = 0.25, h = 0.27, t = rnd() * (2 * h + 2 * r), q = rnd() * TAU, y = t - h - r, k = Math.abs(y) > h ? Math.sqrt(Math.max(0, r * r - (Math.abs(y) - h) ** 2)) : r; return [Math.cos(q) * k, y + 0.27, Math.sin(q) * k]; };
    return [
      [4.4, () => { const p = body(), g = Math.round(p[1] / 0.055) * 0.055; return p[1] > 0.12 ? [p[0], g, p[2], 0.3] : [...p, 0.05]; }],
      [0.9, () => { const q = rnd() * TAU; return [Math.cos(q) * 0.258, pick([0.1, 0.125]), Math.sin(q) * 0.258, 0.9]; }],
      [1.6, () => { const a = Math.PI + rnd() * Math.PI, u = rnd() * TAU, r = 0.4 + Math.cos(u) * 0.018; return [Math.cos(a) * r, Math.sin(a) * r + 0.1, Math.sin(u) * 0.018, 0.5]; }],
      [0.7, () => { const q = rnd() * TAU; return [Math.cos(q) * 0.025, mix(-0.66, -0.3, rnd()), Math.sin(q) * 0.025, 0.4]; }],
      [1.1, () => { const q = rnd() * TAU, r = rnd() < 0.5 ? 0.27 : 0.27 * Math.sqrt(rnd()); return [Math.cos(q) * r, -0.67, Math.sin(q) * r, 0.35]; }],
      [2, () => { const k = pick([0.56, 0.7, 0.84]), a = (rnd() - 0.5) * 0.95, s = pick([-1, 1]); return [s * Math.cos(a) * k, Math.sin(a) * k + 0.24, 0, k < 0.6 ? 0.9 : 0.35]; }],
    ];
  },
  // a viewfinder closing in on an object
  frame() {
    const corner = () => { const sx = pick([-1, 1]), sy = pick([-1, 1]), t = rnd() * 0.22, w = (rnd() - 0.5) * 0.022; return rnd() < 0.5 ? [sx * (0.66 - t), sy * 0.52 + w, 0.3] : [sx * 0.66 + w, sy * (0.52 - t), 0.3]; };
    return [
      [2.6, () => [...corner(), 0.95]],
      [2.2, () => { const q = rnd() * TAU, t = rnd(); return [Math.cos(q) * mix(0.2, 0.25, t) - 0.04, mix(-0.32, 0.26, t), Math.sin(q) * mix(0.2, 0.25, t), 0.1]; }],
      [1.3, () => { const q = rnd() * TAU, e = pick([[0.25, 0.26], [0.2, -0.32], [0.225, 0]]); return [Math.cos(q) * e[0] - 0.04, e[1], Math.sin(q) * e[0], 0.6]; }],
      [1.3, () => { const a = -Math.PI / 2 + rnd() * Math.PI, u = rnd() * TAU, r = 0.15 + Math.cos(u) * 0.022; return [0.19 + Math.cos(a) * r, Math.sin(a) * r - 0.02, Math.sin(u) * 0.022, 0.5]; }],
      [0.8, () => { const k = pick([-0.09, 0, 0.09]), t = rnd(); return [k - 0.04 + Math.sin(t * 9) * 0.025, 0.34 + t * 0.2, 0, 0.3 * (1 - t)]; }],
      [0.9, () => [(rnd() - 0.5) * 1.22, 0.1 + (rnd() - 0.5) * 0.012, 0.3, 0.7]],
    ];
  },
  // two normal groups, and the readings that belong to neither
  odd() {
    const far = [[0.55, 0.52, 0.1], [-0.62, -0.42, 0.15], [0.05, -0.7, -0.1]], blob = (c, s) => { const p = onBall([0, 0, 0], 0.3 * Math.cbrt(rnd())); return c.map((v, i) => v + p[i] * s[i]); };
    const a = Array.from({ length: 60 }, () => blob([-0.34, 0.26, 0], [1, 0.85, 1])), b = Array.from({ length: 60 }, () => blob([0.32, -0.16, 0], [1.15, 0.9, 1]));
    return [
      [5.4, () => [...onBall(pick(rnd() < 0.5 ? a : b), 0.02), 0.12]],
      [1.7, () => [...onBall(pick(far), 0.05), 1]],
      [1.7, () => { const c = pick(far), q = rnd() * TAU; return [c[0] + Math.cos(q) * 0.13, c[1] + Math.sin(q) * 0.13, c[2], 0.8]; }],
      [1.2, () => { const [c, r] = pick([[[-0.34, 0.26, 0], 0.36], [[0.32, -0.16, 0], 0.4]]), q = Math.floor(rnd() * 26) / 26 * TAU + rnd() * 0.12; return [c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r * 0.86, 0, 0.1]; }],
    ];
  },
  // a ribbon with no end
  endless: () => [[9, () => { const a = rnd() * TAU, w = pick([-1, 1, rnd() * 2 - 1]) * 0.15, k = 1 / (1 + Math.sin(a) ** 2), x = 0.84 * Math.cos(a) * k, y = 0.92 * Math.sin(a) * Math.cos(a) * k, q = a * 1.5; return [x, y + Math.cos(q) * w, Math.sin(a) * 0.3 + Math.sin(q) * w, Math.abs(w) > 0.149 ? 0.4 : 0]; }]],
};

// where each technology sits on the globe: topics around the equator, their items in a small zigzag
export const place = (topic, topics, item, items) => {
  const lon = (topic / topics) * TAU + (item % 2 ? 0.26 : -0.26) * (items > 1 ? 1 : 0), lat = ((items - 1) / 2 - item) * 0.31;
  return [Math.sin(lon) * Math.cos(lat) * 0.86, Math.sin(lat) * 0.86, Math.cos(lon) * Math.cos(lat) * 0.86];
};
const globe = (sizes) => () => {
  const nodes = sizes.flatMap((n, t) => Array.from({ length: n }, (_, i) => [place(t, sizes.length, i, n), t]));
  const links = nodes.flatMap(([a, t], i) => nodes.slice(i + 1).filter(([, u]) => u === t).map(([b]) => [a, b, t]));
  return [
    [3.6, () => { const k = Math.floor(rnd() * 12), a = rnd() * TAU; if (rnd() < 0.5) return [...turn([Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0], 0).map((v, i, p) => (i === 0 ? p[0] * Math.cos((k / 12) * Math.PI) : i === 2 ? p[0] * Math.sin((k / 12) * Math.PI) : v)), 0, -1]; const y = ((k % 9) - 4) * 0.19, r = Math.sqrt(Math.max(0, 0.74 - y * y)); return [Math.cos(a) * r, y, Math.sin(a) * r, 0, -1]; }],
    [3, () => { const [a, b, t] = pick(links), q = rnd(), p = a.map((v, i) => mix(v, b[i], q)), l = 0.87 / Math.hypot(...p); return [...p.map((v) => v * l), 0.2, t]; }],
    [3, () => { const [c, t] = pick(nodes); return [...onBall(c, 0.036), 0.8, t]; }],
  ];
};

export function shapes(count, sizes) {
  const make = { ...draw, globe: globe(sizes) }, cache = {};
  return (name) => cache[name] ??= (() => {
    seed = 11; const parts = make[name](), total = parts.reduce((s, p) => s + p[0], 0), at = new Float32Array(count * 3), hot = new Float32Array(count), group = new Float32Array(count).fill(-1);
    let i = 0, sum = 0;
    for (const [share, point] of parts) for (sum += share; i < Math.round((sum / total) * count); i++) { const [x, y, z, h = 0, g = -1] = point(); at.set([x, y, z], i * 3); hot[i] = h; group[i] = g; }
    let far = 0; for (i = 0; i < at.length; i += 3) far = Math.max(far, Math.hypot(at[i], at[i + 1], at[i + 2]));
    if (far > 0.93) for (i = 0; i < at.length; i++) at[i] *= 0.93 / far; // nothing touches the glass
    return { at, hot, group };
  })();
}
