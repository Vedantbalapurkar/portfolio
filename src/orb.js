// The chat helper's logo: a small lens with light moving inside it. Its points gather into a speech bubble,
// loosen into a turning sphere, and spin faster while an answer is being found.
const N = 84, still = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
const sphere = Array.from({ length: N }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r * 0.66, y * 0.66, Math.sin(a) * r * 0.66]; });
const bubble = (() => { // a rounded box with a tail, then three dots inside it
  const w = 0.56, h = 0.4, r = 0.2, up = 0.07, path = [], arc = (cx, cy, from) => { for (let k = 0; k <= 8; k++) { const a = from + (k / 8) * (Math.PI / 2); path.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  arc(w - r, up + h - r, 0); arc(r - w, up + h - r, Math.PI / 2); arc(r - w, up - h + r, Math.PI); path.push([-0.3, up - h], [-0.3, up - h - 0.24], [-0.04, up - h]); arc(w - r, up - h + r, Math.PI * 1.5); path.push(path[0]);
  const long = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), all = long.reduce((a, b) => a + b), dots = 18, edge = N - dots, out = [];
  for (let i = 0; i < edge; i++) { let d = (i / edge) * all, k = 0; while (d > long[k]) d -= long[k++]; const f = d / long[k]; out.push([path[k][0] + (path[k + 1][0] - path[k][0]) * f, path[k][1] + (path[k + 1][1] - path[k][1]) * f, 0]); }
  for (let i = 0; i < dots; i++) { const a = (i % 6) * (TAU / 5), q = i % 6 === 5 ? 0 : 0.045; out.push([(Math.floor(i / 6) - 1) * 0.25 + Math.cos(a) * q, up + Math.sin(a) * q, 0, Math.floor(i / 6) + 1]); }
  return out;
})();
const ease = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

// stay: always a sphere, for the smallest size. The host is an <i class="orb">.
export function createOrb(host, { stay = false } = {}) {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d'); host.innerHTML = '<b></b>'; host.append(canvas);
  let S = 0, last = 0, clock = 0, turn = 0, form = stay ? 1 : 0, busy = 0, want = 0, kick = 0, raf = 0;
  const paint = (dt) => {
    const dpr = Math.min(2, devicePixelRatio || 1), size = Math.round(host.clientWidth * dpr); if (!size) return; if (size !== S) S = canvas.width = canvas.height = size;
    clock += dt; busy += (want - busy) * Math.min(1, dt * 6); kick *= Math.exp(-dt * 3.2); turn += dt * (0.7 + busy * 5 + kick * 6);
    const beat = clock % 9, goal = stay || busy > 0.3 || (beat > 5.4 && beat < 8.4) ? 1 : 0; form += Math.sign(goal - form) * Math.min(Math.abs(goal - form), dt * (busy > 0.3 ? 2.4 : 1));
    g.clearRect(0, 0, S, S); g.fillStyle = '#fff'; const R = S / 2, sway = Math.sin(clock * 0.9) * 0.34;
    for (let i = 0; i < N; i++) {
      const a = sphere[i], b = bubble[i], f = ease(form * 1.5 - (i / N) * 0.5), out = Math.sin(f * Math.PI) * 0.16 + kick * 0.2 * (1 + Math.sin(i * 2.4)), wave = 1 + busy * 0.16 * Math.sin(clock * 11 + a[1] * 7), hop = b[3] ? Math.max(0, Math.sin(clock * 3.6 - b[3] * 0.75)) * 0.1 : 0;
      const c = Math.cos(turn), s = Math.sin(turn), cs = Math.cos(sway), ss = Math.sin(sway), ax = (a[0] * c + a[2] * s) * wave, az = (a[2] * c - a[0] * s) * wave, bx = b[0] * cs, bz = b[0] * ss, by = b[1] + hop;
      const x = (bx + (ax - bx) * f) * (1 + out), y = (by + (a[1] * wave - by) * f) * (1 + out), z = bz + (az - bz) * f, near = 1 / (1 - z * 0.28);
      g.globalAlpha = 1 - f * (0.62 - (z / 0.66 + 1) * 0.34); g.beginPath(); g.arc(R + x * near * R, R - y * near * R, S * (b[3] ? 0.03 : 0.024) * (1 - f * 0.22) * near, 0, TAU); g.fill();
    }
  };
  const loop = (now) => { if (!canvas.isConnected) { seen.disconnect(); raf = 0; return; } paint(Math.min(0.05, (now - last) / 1000)); last = now; raf = requestAnimationFrame(loop); };
  // it only runs while it can be seen
  const seen = new IntersectionObserver((e) => { const on = e.at(-1).isIntersecting; if (still) { if (on) paint(0); } else if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on) { cancelAnimationFrame(raf); raf = 0; } }); seen.observe(host);
  return { think(on) { want = on ? 1 : 0; host.classList.toggle('busy', on); }, nudge() { if (!still) kick = 1; } };
}
