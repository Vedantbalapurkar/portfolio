// The drawings inside the lens. Each one shows what its section or project is about.
// All use the same N points, so they can morph into each other, and fit in a unit sphere.
export const N = 240;

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-6)) * Math.cos(6.2832 * rnd());
const TAU = 6.2832, clamp = (x) => Math.min(1, Math.max(0, x)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* A pen that draws with points and lines.
   dot(): a visible point. size 1 = normal, hot = glowing, ph = when a signal reaches it (-1 first, 1 last; default: its x)
   line(): joins corners with straight lines. The corners themselves stay unseen.
   wire(): connects two points. bend 1 leaves sideways, 2 leaves up or down, 0 is straight, -1 is one piece of a smooth curve.
   Signals walk from `starts` through `kids`; `skin` lists the lines that flare with a point. */
function pen() {
  const f = { p: [], g: [], s: [], hot: [], ph: [], e: [], kids: {}, skin: {}, starts: [] };
  const dot = (x, y, z = 0, { size = 1, hot = 0, g = 0, ph = x } = {}) => { f.p.push([x, y, z]); f.g.push(g); f.s.push(size); f.hot.push(hot); f.ph.push(ph); return f.p.length - 1; };
  const wire = (i, j, bend = 0, walk = true) => { f.e.push([i, j, bend]); if (walk) (f.kids[i] ??= []).push([f.e.length - 1, j]); return f.e.length - 1; };
  const line = (pts, { closed, z = 0, ...o } = {}) => { const ids = pts.map(([x, y]) => dot(x, y, z, { size: 0, ...o })), out = [], bend = pts.length > 11 ? -1 : 0; ids.forEach((i, k) => { if (k) out.push(wire(ids[k - 1], i, bend, false)); }); if (closed) out.push(wire(ids.at(-1), ids[0], bend, false)); return out; };
  const flare = (node, lines) => (f.skin[node] ??= []).push(...lines);
  return { f, dot, wire, line, flare };
}
const arc = (cx, cy, r, a = 0, b = TAU, n = 16, ry = r) => Array.from({ length: n }, (_, i) => { const t = a + ((b - a) * i) / (Math.abs(b - a) > 6.2 ? n : n - 1); return [cx + Math.cos(t) * r, cy + Math.sin(t) * ry]; });
const box = (cx, cy, w, h) => [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];

// small line drawings in a box from -1 to 1: [strokes, dots]
const icons = {
  search: [[[arc(-0.18, 0.18, 0.56, 0, TAU, 14), true], [[[0.24, -0.24], [0.8, -0.8]]]], []],
  chat: [[[[[-0.8, 0.62], [0.8, 0.62], [0.8, -0.36], [-0.05, -0.36], [-0.42, -0.8], [-0.42, -0.36], [-0.8, -0.36]], true]], [[-0.4, 0.13], [0, 0.13], [0.4, 0.13]]],
  star: [[[Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.38 : 0.86; return [Math.cos(a) * r, Math.sin(a) * r]; }), true]], []],
  cart: [[[[[-0.9, 0.62], [-0.6, 0.62], [-0.34, -0.26], [0.6, -0.26], [0.82, 0.36], [-0.52, 0.36]]]], [[-0.22, -0.62], [0.5, -0.62]]],
  mic: [[[[...arc(0, 0.5, 0.27, 0, Math.PI, 6), ...arc(0, 0.06, 0.27, Math.PI, TAU, 6)], true], [arc(0, 0.06, 0.56, Math.PI, TAU, 8)], [[[0, -0.5], [0, -0.84]]]], []],
  tree: [[[[[0, 0.55], [-0.65, -0.5]]], [[[0, 0.55], [0, -0.5]]], [[[0, 0.55], [0.65, -0.5]]]], [[0, 0.6], [-0.65, -0.55], [0, -0.55], [0.65, -0.55]]],
  sound: [[0.3, 0.75, 0.45, 0.9, 0.35].map((h, i) => [[[i * 0.36 - 0.72, -h], [i * 0.36 - 0.72, h]]]), []],
  trend: [[[[[-0.8, -0.55], [-0.3, 0], [0.05, -0.28], [0.75, 0.6]]], [[[0.32, 0.6], [0.75, 0.6], [0.75, 0.16]]]], []],
  loop: [[[arc(0, 0, 0.66, 1.2, 1.2 + 5.2, 14)], [[[0.36, 0.3], [0.68, 0.1], [0.94, 0.42]]]], []],
};
// an icon in a ring; returns its middle point, which lights the whole badge
function badge(k, name, x, y, r, o) {
  const [strokes, dots] = icons[name], q = r * 0.56, mid = k.dot(x, y, 0, { size: 0, ...o });
  k.flare(mid, k.line(arc(x, y, r, 0, TAU, 22), { closed: true, ...o }));
  strokes.forEach(([pts, closed]) => k.flare(mid, k.line(pts.map(([u, v]) => [x + u * q, y + v * q]), { closed, ...o })));
  dots.forEach(([u, v]) => k.dot(x + u * q, y + v * q, 0, { size: 0.9, ...o }));
  return mid;
}

const make = {
  // hero: a neural network in layers, many inputs narrowing to one answer
  layers() {
    const k = pen(), rows = [], at = [];
    [[-0.8, [[0.5, 12], [0.2, 4]]], [-0.4, [[0.78, 18], [0.4, 8]]], [0.04, [[0.72, 16], [0.36, 7]]], [0.46, [[0.44, 10]]], [0.92, [[0, 1]]]].forEach(([x, rings], l) => {
      const row = [], big = rings[0][0] || 1;
      rings.forEach(([r, n], j) => { for (let q = 0; q < n; q++) { const a = (q / n) * TAU + l * 0.21 + j * 0.3, i = k.dot(x, Math.sin(a) * r, Math.cos(a) * r, n === 1 ? { size: 2.3, hot: 1 } : { size: j ? 1.25 : 1.6 }); at[i] = [Math.sin(a) * (r / big), Math.cos(a) * (r / big)]; row.push(i); } });
      rows.push(row);
    });
    const gap = (i, j) => Math.hypot(at[i][0] - at[j][0], at[i][1] - at[j][1]), join = (i, j) => { if (!k.f.kids[i]?.some(([, t]) => t === j)) k.wire(i, j, 1); };
    rows.slice(1).forEach((row, l) => {
      rows[l].forEach((i) => [...row].sort((a, b) => gap(i, a) - gap(i, b)).slice(0, l ? 3 : 2).forEach((j) => join(i, j)));
      row.forEach((j) => join([...rows[l]].sort((a, b) => gap(a, j) - gap(b, j))[0], j)); // nobody is left without an input
    });
    return { ...k.f, starts: rows[0], first: 5, fan: 2, la: 0.42, tint: 1, turn: -0.66 };
  },

  // about: messy data drifts in, passes through a lens and comes out in order
  cloud() {
    const k = pen(), ring = [], grid = [];
    const mess = Array.from({ length: 64 }, () => { const a = rnd() * TAU, r = Math.sqrt(rnd()); return k.dot(-0.62 + Math.cos(a) * r * 0.32 + gauss() * 0.03, Math.sin(a) * r * 0.66, (rnd() - 0.5) * 0.8, { size: 0.5 + rnd() * 1.1 }); });
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; ring.push(k.dot(-0.08, Math.sin(a) * 0.4, Math.cos(a) * 0.4, { size: 0.55 })); }
    ring.forEach((i, q) => k.wire(i, ring[(q + 1) % 18], 0, false));
    for (let y = 0; y < 5; y++) for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) grid.push(k.dot(0.34 + x * 0.2, (y - 2) * 0.2, (z - 1) * 0.24, { size: 1.15 }));
    grid.forEach((i, q) => { const x = q % 3, z = Math.floor(q / 3) % 3, y = Math.floor(q / 9); if (x < 2) k.wire(i, i + 1); if (z < 2) k.wire(i, i + 3, 0, false); if (y < 4) k.wire(i, i + 9, 0, false); });
    mess.forEach((i, q) => { if (q % 2) return; const [, y, z] = k.f.p[i], a = Math.atan2(y, z); k.wire(i, ring[Math.round((((a + TAU) % TAU) / TAU) * 18) % 18], 1); });
    ring.forEach((i) => { const [, y, z] = k.f.p[i]; k.wire(i, grid[(Math.round(clamp(y / 0.8 + 0.5) * 4)) * 9 + Math.round(clamp(z / 0.8 + 0.5) * 2) * 3], 1); });
    return { ...k.f, starts: mess.filter((_, q) => q % 2 === 0), first: 7, fan: 2, la: 0.55, tint: 1, turn: -0.42 };
  },

  // MedLearn: one long recording on top, cut into clips that climb step by step
  segments() {
    const k = pen(), films = [];
    k.line(box(0, 0.44, 1.44, 0.24), { closed: true, ph: -0.8 });
    for (let i = 1; i < 8; i++) k.line([[-0.72 + i * 0.18, 0.34], [-0.72 + i * 0.18, 0.54]], { ph: -0.8 });
    for (let i = 0; i < 16; i++) k.dot(-0.675 + i * 0.09, 0.62, 0, { size: 0.55, ph: -0.8 });
    for (let i = 0; i < 4; i++) {
      const x = -0.555 + i * 0.37, y = -0.44 + i * 0.13, from = k.dot(x, 0.32, 0, { size: 0.9, ph: -0.75 }), to = k.dot(x, y + 0.115, 0, { size: 0.9, ph: 0 });
      k.flare(from, k.line(box(x, 0.44, 0.34, 0.2), { closed: true, ph: -0.75 })); k.wire(from, to, 2);
      k.flare(to, k.line(box(x, y, 0.3, 0.23), { closed: true, ph: 0.05 })); k.flare(to, k.line([[x - 0.035, y + 0.055], [x - 0.035, y - 0.055], [x + 0.055, y]], { closed: true, ph: 0.1 }));
      films.push(from);
    }
    return { ...k.f, starts: films, first: 1, inOrder: true, la: 0.95, lw: 1.5, flat: true, calm: true };
  },

  // live transcriber: sound on the left, lines of words on the right
  wave() {
    const k = pen(), bars = [], beat = [];
    for (let i = 0; i < 15; i++) { const x = -0.82 + i * 0.056, h = (0.12 + 0.36 * rnd()) * (0.55 + 0.6 * Math.sin(((i + 1) / 16) * Math.PI)); const n = k.f.p.length; bars.push(...k.line([[x, -h], [x, h]])); beat[n] = beat[n + 1] = i + 1; }
    const hub = k.dot(0.04, 0, 0, { size: 1.7, hot: 0.6 });
    [0.36, 0.18, 0, -0.18, -0.36].forEach((y, r) => {
      const start = k.dot(0.2, y, 0, { size: 0.8 }); k.wire(hub, start, 1); let x = 0.26; const end = [0.8, 0.84, 0.86, 0.82, 0.6][r];
      while (x < end - 0.05) { const w = Math.min(end - x, 0.07 + rnd() * 0.15); k.line([[x, y], [x + w, y]]); x += w + 0.05; }
    });
    return { ...k.f, beat, all: true, la: 1, lw: 2.1, flat: true, calm: true };
  },

  // shopping agents: one chat on top, four specialists behind it
  agents() {
    const k = pen(), x0 = 0, y0 = 0.36, q = 0.27, o = { ph: -0.75 };
    const talk = k.dot(0, y0 - 0.1, 0, { size: 0, ...o });
    icons.chat[0].forEach(([pts, closed]) => k.flare(talk, k.line(pts.map(([u, v]) => [x0 + u * q * 1.25, y0 + v * q]), { closed, ...o })));
    icons.chat[1].forEach(([u, v]) => k.dot(x0 + u * q * 1.1, y0 + v * q, 0, { size: 1.5, hot: 0.35, ...o }));
    k.f.kids[talk] = [];
    ['mic', 'search', 'star', 'cart'].forEach((name, i) => {
      const x = -0.645 + i * 0.43, y = i % 3 ? -0.4 : -0.26, r = 0.17, top = k.dot(x, y + r, 0, { size: 0.8, ph: 0 }), mid = badge(k, name, x, y, r, { ph: 0.1 });
      const from = k.dot(0.09 + (i - 1.5) * 0.09, y0 - 0.1, 0, { size: 0, ph: -0.6 }); k.f.kids[talk].push([k.wire(from, top, 2, false), top]); k.f.kids[top] = [[k.wire(top, top, 0, false), mid]];
    });
    return { ...k.f, starts: [talk], first: 1, fan: 2, la: 0.95, lw: 1.5, flat: true, calm: true };
  },

  // instrument detection: scissors, scalpel and forceps, each found and framed
  boxes() {
    const k = pen(), put = (cx, cy, s, a) => ([u, v]) => [cx + (u * Math.cos(a) - v * Math.sin(a)) * s, cy + (u * Math.sin(a) + v * Math.cos(a)) * s];
    const frame = (cx, cy, w, h) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([sx, sy]) => { const x = cx + (sx * w) / 2, y = cy + (sy * h) / 2; k.line([[x - sx * 0.09, y], [x, y], [x, y - sy * 0.09]]); });
    let at = put(-0.5, 0, 0.42, 0.12);
    k.line(arc(-0.34, -0.66, 0.24, 0, TAU, 14).map(at), { closed: true }); k.line(arc(0.34, -0.66, 0.24, 0, TAU, 14).map(at), { closed: true });
    k.line([[-0.22, -0.45], [0.06, 0.3], [0.26, 0.95], [-0.04, 0.32]].map(at)); k.line([[0.22, -0.45], [-0.06, 0.3], [-0.26, 0.95], [0.04, 0.32]].map(at)); k.dot(...at([0, 0.14]), 0, { size: 1.2 });
    frame(-0.5, 0.02, 0.44, 0.98);
    at = put(0.02, 0, 0.44, -0.1);
    k.line([[-0.1, -0.92], [0.1, -0.92], [0.1, 0.2], [-0.1, 0.2]].map(at), { closed: true }); k.line([[-0.08, 0.2], [-0.13, 0.5], [0.12, 0.95], [0.12, 0.42], [0.08, 0.2]].map(at)); [-0.62, -0.46, -0.3].forEach((v) => k.line([[-0.1, v], [0.1, v]].map(at)));
    frame(0.02, 0.01, 0.28, 0.98);
    at = put(0.5, 0, 0.42, 0.08);
    [1, -1].forEach((m) => k.line([[0, -0.95], [0.2 * m, -0.72], [0.3 * m, -0.3], [0.25 * m, 0.2], [0.12 * m, 0.62], [0.05 * m, 0.95]].map(at)));
    k.line([[-0.27, -0.12], [-0.2, -0.12]].map(at)); k.line([[0.27, -0.12], [0.2, -0.12]].map(at)); k.dot(...at([0, -0.95]), 0, { size: 1.1 });
    frame(0.5, 0, 0.36, 0.98);
    return { ...k.f, all: true, la: 1, lw: 1.5, flat: true, calm: true };
  },

  // machine anomalies: two normal groups with a fence around each, and readings outside that get flagged
  outliers() {
    const k = pen();
    [[-0.26, 0.14, 0.34, 0.27, 46, 0.35], [0.4, -0.34, 0.25, 0.2, 32, -0.3]].forEach(([cx, cy, a, b, n, tilt], g) => {
      const at = (u, v) => [cx + u * Math.cos(tilt) - v * Math.sin(tilt), cy + u * Math.sin(tilt) + v * Math.cos(tilt)];
      for (let i = 0; i < n; i++) { const r = Math.sqrt((i + 0.5) / n) * 0.8, t = i * 2.39996; k.dot(...at(Math.cos(t) * a * r, Math.sin(t) * b * r), (rnd() - 0.5) * 0.2, { size: 0.75 + 0.5 * rnd(), ph: 1.8, g }); }
      const rim = arc(0, 0, a, 0, TAU, 28, b).map(([u, v]) => k.dot(...at(u, v), 0, { size: 0, g }));
      rim.forEach((i, q) => { if (q % 2 === 0) k.wire(i, rim[(q + 1) % 28], 0, false); }); // a dashed fence
    });
    const odd = [[0.5, 0.42], [-0.62, -0.42], [0.04, -0.68], [-0.5, 0.66]].map(([x, y]) => { const i = k.dot(x, y, 0, { size: 1.6, hot: 0.75, ph: -0.1 }); k.flare(i, k.line(arc(x, y, 0.085, 0, TAU, 14), { closed: true, ph: 0 })); [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([u, v]) => k.flare(i, k.line([[x + u * 0.085, y + v * 0.085], [x + u * 0.13, y + v * 0.13]], { ph: 0.05 }))); return i; });
    return { ...k.f, starts: odd, first: 1, inOrder: true, la: 0.9, lw: 1.4, flat: true, calm: true };
  },

  // expertise: six skills around one engineer, the one being read lights up
  six() {
    const k = pen(), core = k.dot(0, 0, 0, { size: 2.4, hot: 0.8, g: -1, ph: -0.8 });
    ['search', 'chat', 'tree', 'sound', 'trend', 'loop'].forEach((name, i) => { const a = Math.PI / 2 - (i / 6) * TAU, x = Math.cos(a), y = Math.sin(a), mid = badge(k, name, x * 0.63, y * 0.63, 0.2, { g: i, ph: 0.2 }), rim = k.dot(x * 0.43, y * 0.43, 0, { size: 0.8, g: i, ph: 0.1 }); k.f.kids[core] = [...(k.f.kids[core] ?? []), [k.wire(core, rim, 0, false), rim]]; k.f.kids[rim] = [[k.wire(rim, rim, 0, false), mid]]; });
    return { ...k.f, starts: [core], first: 1, fan: 2, la: 0.9, lw: 1.4, flat: true, calm: true };
  },

  // journey: a road that climbs through four stops
  path() {
    const k = pen(), stops = [[-0.78, -0.42], [-0.28, -0.14], [0.22, 0.14], [0.74, 0.5]], ends = [];
    [-0.09, 0, 0.09].forEach((z, l) => { let last = k.dot(-0.95, -0.52, z, { size: 0 }); if (l === 1) ends.push(last); stops.forEach(([x, y]) => { const i = k.dot(x, y, z, { size: l === 1 ? 1.8 : 0, hot: l === 1 ? 0.6 : 0 }); k.wire(last, i, 1); last = i; if (l === 1) k.flare(i, k.line(arc(x, y, 0.1, 0, TAU, 18), { closed: true, ph: x })); }); });
    return { ...k.f, starts: ends, first: 1, fan: 1, la: 0.8, lw: 1.3, flat: true, calm: true };
  },

  // contact: a messy problem that comes out as one straight line
  untangle() {
    const k = pen();
    for (let n = 0; n < 2; n++) {
      let last; const a = n * 2.1;
      for (let i = 0; i < 118; i++) {
        const v = i / 117, u = v < 0.86 ? (v * 0.78) / 0.86 : 0.78 + ((v - 0.86) * 0.22) / 0.14, m = 0.5 * (1 - ease(0.52, 0.8, u)) * (0.45 + 0.55 * ease(0, 0.12, u)), x = -0.3 + ease(0.5, 1, u) * 1.12;
        const j = k.dot(x + m * 0.95 * Math.cos(TAU * 3.7 * u + a), m * 1.15 * Math.sin(TAU * 4.9 * u + a * 1.7), m * 1.1 * Math.sin(TAU * 2.6 * u + a), { size: 0, ph: -1 + u * 1.95 });
        if (i) k.wire(last, j, -1, false); last = j;
      }
    }
    k.dot(0.82, 0, 0, { size: 2.6, hot: 1, ph: 0.95 });
    return { ...k.f, all: true, la: 0.8, lw: 1.6, tint: 1, calm: true };
  },
};

// A solution design: "flow:col,row,kind;...|from-to,...". The outline shows what a step is:
// i start or result = pill, a AI step = box with a glowing core, t rule or tool = diamond, h person = head and shoulders.
function workflow(spec) {
  const [a, b] = spec.split('|'), k = pen(), bw = 0.1, bh = 0.088, mids = [];
  const at = a.split(';').map((s) => { const [x, y, kind] = s.split(','); return [x * 0.3 - 0.75, (1 - y) * 0.42, kind]; });
  at.forEach(([x, y, kind], g) => {
    const o = { g }, mid = k.dot(x, y + (kind === 'h' ? 0.042 : 0), 0, { size: kind === 'a' ? 1.5 : kind === 'h' ? 0.9 : 0.8, hot: kind === 'a' ? 0.9 : 0, ...o });
    const shape = kind === 'h' ? arc(x, y + 0.042, 0.038, 0, TAU, 12) : kind === 't' ? [[x - bw, y], [x, y + bw], [x + bw, y], [x, y - bw]] : kind === 'i' ? [...arc(x + bw - 0.062, y, 0.062, -Math.PI / 2, Math.PI / 2, 6), ...arc(x - bw + 0.062, y, 0.062, Math.PI / 2, Math.PI * 1.5, 6)] : [[-1, -0.7], [-0.75, -1], [0.75, -1], [1, -0.7], [1, 0.7], [0.75, 1], [-0.75, 1], [-1, 0.7]].map(([u, v]) => [x + u * bw, y + v * bh]);
    k.flare(mid, k.line(shape, { closed: true, ...o }));
    if (kind === 'h') k.flare(mid, k.line([...arc(x, y - 0.088, 0.08, 0, Math.PI, 12, 0.076)], { closed: true, ...o }));
    if (kind === 'i') k.flare(mid, k.line([[x - 0.045, y], [x + 0.045, y]], o));
    mids.push(mid);
  });
  const into = new Set();
  b.split(',').forEach((s) => {
    const [f, t] = s.split('-').map(Number), [x1, y1] = at[f], [x2, y2] = at[t], up = Math.sign(y2 - y1), stacked = x1 === x2; into.add(t);
    const p = stacked ? k.dot(x1, y1 + up * bh, 0, { size: 0, g: -1 }) : k.dot(x1 + bw, y1, 0, { size: 0.6, g: -1 }), q = stacked ? k.dot(x2, y2 - up * bh, 0, { size: 0, g: -1 }) : k.dot(x2 - bw, y2, 0, { size: 0.6, g: -1 });
    (k.f.kids[mids[f]] ??= []).push([k.wire(p, q, stacked ? 0 : 1, false), mids[t]]);
  });
  const starts = mids.filter((_, i) => !into.has(i));
  return { ...k.f, starts: starts.length ? starts : [mids[0]], first: 2, fan: 2, la: 1, lw: 1.55, flat: true, calm: true };
}

const cache = {};
// spare points wait unseen on top of others, ready for the next shape
function fill(f) {
  const n = f.p.length; if (n > N) throw new Error(`A lens drawing uses ${n} points; the limit is ${N}`);
  for (let i = n; i < N; i++) { const j = (i * 7) % n; f.p.push([...f.p[j]]); f.g.push(-1); f.s.push(0); f.hot.push(0); f.ph.push(f.ph[j]); }
  // the real extents, so the lens can fit any drawing inside the glass
  return { ...f, tall: Math.max(...f.p.map((q) => Math.abs(q[1]))), wide: Math.max(...f.p.map((q) => Math.hypot(...q))) };
}
export const formation = (name) => (cache[name] ??= fill(name.startsWith('flow:') ? workflow(name.slice(5)) : make[name]()));
