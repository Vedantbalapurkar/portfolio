// Point layouts for the network inside the lens. Every layout uses the same
// N points, so they can morph into each other. All fit in a unit sphere.
export const N = 150;

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-6)) * Math.cos(6.2832 * rnd());
const ball = (r) => { const v = [gauss(), gauss(), gauss()], l = Math.hypot(...v), k = (r * Math.cbrt(rnd())) / l; return v.map((x) => x * k); };
const each = (fn) => Array.from({ length: N }, (_, i) => fn(i));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// join every point to its k nearest neighbours in the same group
function near(p, g, k) {
  const seen = new Set(), out = [];
  p.forEach((a, i) => p.map((b, j) => [dist(a, b), j]).filter(([, j]) => j !== i && g[j] === g[i] && g[i] >= 0).sort((x, y) => x[0] - y[0]).slice(0, k)
    .forEach(([, j]) => { const key = i < j ? i * N + j : j * N + i; if (!seen.has(key)) { seen.add(key); out.push([i, j]); } }));
  return out;
}
const zero = () => new Array(N).fill(0);

const make = {
  sphere() {
    const p = each((i) => { const y = 1 - (2 * (i + 0.5)) / N, a = i * 2.39996, s = Math.sqrt(1 - y * y), k = 0.5 + (0.34 * ((i * 7) % 5)) / 4; return [Math.cos(a) * s * k, y * k, Math.sin(a) * s * k]; });
    const g = zero(); return { p, g, e: near(p, g, 3), hot: each((i) => (i % 19 === 0 ? 1 : 0)) };
  },
  // loose noise on one side condensing into an ordered lattice on the other
  cloud() {
    const g = zero();
    const p = each((i) => {
      if (i < 86) { g[i] = -1; const v = ball(0.8); return [-Math.abs(v[0]) - 0.02, v[1], v[2]]; }
      const k = i - 86; return [0.16 + (k % 4) * 0.17, ((k >> 2) % 4) * 0.2 - 0.3, (k >> 4) * 0.2 - 0.3];
    });
    return { p, g, e: near(p, g, 4), hot: each((i) => (i >= 86 && i % 7 === 0 ? 1 : 0)) };
  },
  six() {
    const g = each((i) => i % 6);
    const c = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * 6.2832 + 0.4; return [Math.cos(a) * 0.6, Math.sin(a) * 0.6, i % 2 ? 0.26 : -0.26]; });
    const p = each((i) => { const v = ball(0.23), o = c[g[i]]; return i < 6 ? o : v.map((x, k) => x + o[k]); });
    const e = near(p, g, 3); for (let i = 0; i < 6; i++) e.push([i, (i + 1) % 6], [i, (i + 2) % 6]);
    return { p, g, e, hot: each((i) => (i < 6 ? 1 : 0)) };
  },
  segments() {
    const g = each((i) => Math.floor(i / 30));
    const p = each((i) => { const k = i % 30; return [(g[i] - 2) * 0.34 + ((k % 2) - 0.5) * 0.12, ((Math.floor(k / 2) % 5) - 2) * 0.17, (Math.floor(k / 10) - 1) * 0.15]; });
    return { p, g, e: near(p, g, 3), hot: each((i) => (i % 30 === 4 ? 1 : 0)) };
  },
  wave() {
    const g = each((i) => Math.floor(i / 50)), e = [];
    const p = each((i) => { const k = (i % 50) / 49, x = k * 1.6 - 0.8, m = Math.min(1, Math.max(0, (k - 0.3) / 0.35)), env = Math.sqrt(1 - x * x * 0.95); if (i % 50) e.push([i - 1, i]);
      return [x, env * ((1 - m) * (rnd() - 0.5) * 1.25 + m * 0.42 * Math.sin(k * 21 + g[i] * 0.5)), (g[i] - 1) * 0.2 + (1 - m) * (rnd() - 0.5) * 0.35]; });
    return { p, g, e, hot: each((i) => (i % 50 > 30 && i % 5 === 0 ? 1 : 0)) };
  },
  agents() {
    const g = each((i) => i % 5), c = [[0, 0, 0], [-0.52, 0.42, 0.1], [0.54, 0.4, -0.12], [0.5, -0.46, 0.16], [-0.54, -0.42, -0.1]];
    const p = each((i) => (i < 5 ? c[i] : ball(g[i] ? 0.2 : 0.24).map((x, k) => x + c[g[i]][k])));
    const e = near(p, g, 3); for (let i = 5; i < 45; i++) if (g[i]) e.push([i, (i * 5) % N]);
    return { p, g, e, hot: each((i) => (i < 5 ? 1 : 0)) };
  },
  boxes() {
    const B = [[-0.4, 0.42, 0.5, 0.3, 0.06], [0.5, 0.18, 0.28, 0.66, -0.06], [-0.48, -0.2, 0.36, 0.56, -0.05], [0.24, -0.58, 0.56, 0.24, 0.06], [0.08, -0.08, 0.26, 0.4, 0.08]], e = [];
    const g = each((i) => Math.floor(i / 30));
    const p = each((i) => { const [cx, cy, w, h, z] = B[g[i]], k = i % 30, b = i - k;
      if (k < 20) { const t = k / 5, s = Math.floor(t), f = t - s, q = [[f, 0], [1, f], [1 - f, 1], [0, 1 - f]][s]; e.push([i, b + ((k + 1) % 20)]); return [cx + (q[0] - 0.5) * w, cy + (q[1] - 0.5) * h, z]; }
      const f = (k - 20) / 9 - 0.5; if (k > 20) e.push([i - 1, i]); return [cx + f * w * 0.78, cy + f * h * 0.78 * (g[i] % 2 ? -1 : 1) + 0.03 * Math.sin(k * 2), z]; });
    return { p, g, e, hot: each((i) => (i % 30 < 20 && i % 5 === 0 ? 1 : 0)) };
  },
  outliers() {
    const out = [[0.62, 0.5, 0.1], [-0.15, 0.74, -0.2], [0.72, -0.05, 0.3], [-0.68, -0.44, 0.2], [0.05, -0.76, 0], [-0.76, 0.3, -0.1], [0.32, 0.72, 0.3]];
    const g = each((i) => (i < out.length ? -1 : i % 3 === 0 ? 1 : 0));
    const p = each((i) => (i < out.length ? out[i] : ball(g[i] ? 0.24 : 0.32).map((x, k) => x + (g[i] ? [0.38, -0.36, 0.05] : [-0.26, 0.14, 0])[k])));
    return { p, g, e: near(p, g, 3), hot: each((i) => (i < out.length ? 1 : 0)) };
  },
  path() {
    const g = zero();
    const p = each((i) => { const k = i / (N - 1), a = k * 25; return [k * 1.6 - 0.8, Math.cos(a) * 0.36, Math.sin(a) * 0.36]; });
    const e = each((i) => [i, Math.min(N - 1, i + 1)]).concat(each((i) => [i, Math.min(N - 1, i + 18)]));
    return { p, g, e, hot: each((i) => (i % 30 === 15 ? 1 : 0)) };
  },
  v() {
    const g = zero();
    const p = each((i) => { const k = Math.floor(i / 6) / 24, side = i % 2 ? 1 : -1, d = Math.floor((i % 6) / 2) - 1; return [side * (0.06 + (1 - k) * 0.52) + d * 0.09 * side, 0.6 - k * 1.22, d * 0.12]; });
    return { p, g, e: near(p, g, 4), hot: each((i) => (i % 17 === 0 ? 1 : 0)) };
  },
};

// a workflow: "flow:col,row;...|from-to,..." -> an outlined box per node, a clean wire per link
function workflow(spec) {
  const [a, b] = spec.split('|');
  const at = a.split(';').map((s) => { const [x, y] = s.split(',').map(Number); return [x * 0.3 - 0.75, (1 - y) * 0.4]; });
  const wires = b.split(',').map((s) => s.split('-').map(Number));
  const p = [], g = [], e = [], hot = [], s = [], run = [], add = (x, y, group, h = 0) => { p.push([x, y, 0]); g.push(group); hot.push(h); s.push(h); return p.length - 1; };
  const bw = 0.098, bh = 0.085;
  at.forEach(([x, y], n) => {
    const q = p.length; [[-1, -0.6], [-0.7, -1], [0.7, -1], [1, -0.6], [1, 0.6], [0.7, 1], [-0.7, 1], [-1, 0.6]].forEach(([u, v]) => add(x + u * bw, y + v * bh, n));
    for (let k = 0; k < 8; k++) e.push([q + k, q + ((k + 1) % 8)]);
    add(x, y, n, 1);
  });
  const left = N - p.length;
  wires.forEach(([f, t], w) => {
    const [x1, y1] = at[f], [x2, y2] = at[t], n = Math.floor(left / wires.length) + (w < left % wires.length ? 1 : 0), stacked = x1 === x2, up = Math.sign(y2 - y1), path = [];
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1), q = u * u * (3 - 2 * u);
      path.push(stacked ? add(x1, y1 + up * bh + (y2 - y1 - 2 * up * bh) * u, -1) : add(x1 + bw + (x2 - x1 - 2 * bw) * u, y1 + (y2 - y1) * q, -1));
      if (k) e.push([path[k - 1], path[k]]);
    }
    run.push(path);
  });
  return { p, g, e, hot, s, run, la: 1, lw: 1.55, calm: true };
}

// la = line strength: dense networks need lighter lines to stay readable
const strength = { sphere: 0.5, cloud: 0.5, six: 0.6, segments: 0.8, wave: 0.85, agents: 0.6, boxes: 1, outliers: 0.6, path: 0.6, v: 0.7 };
const cache = {};
const build = (name) => (name.startsWith('flow:') ? workflow(name.slice(5)) : { s: new Array(N).fill(1), la: strength[name], ...make[name]() });
// tall and wide are the real extents, so the lens can fit any layout inside the glass
const measured = (f) => ({ ...f, tall: Math.max(...f.p.map((q) => Math.abs(q[1]))), wide: Math.max(...f.p.map((q) => Math.hypot(...q))) });
export const formation = (name) => (cache[name] ??= measured(build(name)));
