// The two methods from the machine anomaly project, small enough to run on every change.
const c = (n) => (n > 2 ? 2 * (Math.log(n - 1) + 0.5772) - (2 * (n - 1)) / n : n === 2 ? 1 : 0);

// Isolation Forest: cut the data at random. Odd points end up alone after few cuts.
export function isolationForest(points, { trees = 100, sample = 128, random = Math.random } = {}) {
  const size = Math.min(sample, points.length), deep = Math.ceil(Math.log2(Math.max(2, size)));
  const grow = (rows, depth) => {
    if (depth >= deep || rows.length <= 1) return { n: rows.length };
    const k = random() < 0.5 ? 0 : 1; let lo = Infinity, hi = -Infinity;
    for (const r of rows) { lo = Math.min(lo, r[k]); hi = Math.max(hi, r[k]); }
    if (lo === hi) return { n: rows.length };
    const at = lo + random() * (hi - lo), a = [], b = [];
    for (const r of rows) (r[k] < at ? a : b).push(r);
    return { k, at, a: grow(a, depth + 1), b: grow(b, depth + 1) };
  };
  const forest = Array.from({ length: trees }, () => { const pool = points.slice(); for (let i = 0; i < size; i++) { const j = i + Math.floor(random() * (pool.length - i)); [pool[i], pool[j]] = [pool[j], pool[i]]; } return grow(pool.slice(0, size), 0); });
  // 0.5 is ordinary, close to 1 is very unusual
  return (p) => { let sum = 0; for (let t of forest) { let d = 0; while (t.a) { t = p[t.k] < t.at ? t.a : t.b; d++; } sum += d + c(t.n); } return 2 ** (-sum / trees / c(size)); };
}

// DBSCAN: join points that have enough close neighbours. Whoever is left out is noise (-1).
export function dbscan(points, eps, min) {
  const near = points.map((p) => points.flatMap((q, j) => (Math.hypot(p[0] - q[0], p[1] - q[1]) <= eps ? [j] : []))), label = points.map(() => undefined); let k = -1;
  points.forEach((_, i) => {
    if (label[i] !== undefined) return;
    if (near[i].length < min) { label[i] = -1; return; }
    label[i] = ++k; const queue = [...near[i]];
    while (queue.length) { const j = queue.pop(); if (label[j] === -1) label[j] = k; if (label[j] !== undefined) continue; label[j] = k; if (near[j].length >= min) queue.push(...near[j]); }
  });
  return label;
}
