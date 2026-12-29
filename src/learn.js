import gsap from 'gsap';
import { $, $$, clamp, isLight, lenis, mix, onTheme, root, still, touch } from './shell.js';

const steps = $$('.step').map((el, i) => ({ el, i, in: $('.in', el), shape: el.dataset.shape, year: $(`.rail a[href="#${el.id}"]`) }));
const ball = $('.ball'), titles = $$('[data-glass]'), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const tech = steps.findIndex((s) => s.shape === 'globe');
// how each sculpture is best seen: [turn, tilt, how far it sways]
const view = { core: [0.3, 0.2, 0.5], question: [-0.45, 0.06, 0.4], letters: [-0.4, 0.1, 0.35], perceptron: [-0.62, 0.22, 0.25], winter: [-0.3, 0.05, 0.45], layers: [-0.5, 0.18, 0.3], king: [0.5, 0.2, 0.6], convolution: [-0.75, 0.24, 0.22], go: [0.4, 0.12, 0.25], attention: [-0.4, 0.2, 0.3], chat: [-0.42, 0.1, 0.35], agents: [0.2, 0.2, 0.6], cap: [0.5, 0.12, 0.4], forecast: [-0.45, 0.14, 0.25], blocks: [0.62, 0.42, 0.4], endless: [0.25, 0.12, 0.45] };

/* ---------- technology: a globe to turn, one topic in front at a time ---------- */
const tags = $('.tags'), topics = $$('.topics button'), fact = $('.fact'), TAU = Math.PI * 2;
const names = $$('button', tags).map((el) => ({ el, topic: +el.dataset.topic, at: el.dataset.at.split(',').map(Number) }));
let topic = 0, spin = 0, aim = 0, held = null;
const nearest = (t) => { const to = (-t / topics.length) * TAU; return to + Math.round((spin - to) / TAU) * TAU; };
function choose(name) {
  names.forEach((n) => n.el.setAttribute('aria-pressed', n === name));
  const { text, use, label } = name.el.dataset;
  fact.replaceChildren(Object.assign(document.createElement('h3'), { textContent: name.el.textContent }), Object.assign(document.createElement('p'), { textContent: text }));
  if (use) { const a = Object.assign(document.createElement('a'), { className: 'link', href: `./#case-${use}`, textContent: label }); fact.append(a); }
}
function show(t, turn = true) {
  topic = t; topics.forEach((b, i) => b.setAttribute('aria-pressed', i === t)); names.forEach((n) => n.el.classList.toggle('near', n.topic === t));
  choose(names.find((n) => n.topic === t)); if (turn) aim = nearest(t);
  const b = topics[t], row = b.parentElement; if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' });
  if (still && lens) draw(0);
}
topics.forEach((b, i) => (b.onclick = () => show(i)));
names.forEach((n) => (n.el.onclick = () => choose(n)));
const front = () => (((Math.round((-aim / TAU) * topics.length) % topics.length) + topics.length) % topics.length);
tags.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { held = { x: e.clientX, aim }; tags.setPointerCapture(e.pointerId); } });
tags.addEventListener('pointermove', (e) => { if (!held) return; aim = held.aim + ((e.clientX - held.x) / tags.clientWidth) * 2.4; if (front() !== topic) show(front(), false); if (still) draw(0); });
const release = () => { if (held) { held = null; aim = nearest(topic); if (still) draw(0); } };
tags.addEventListener('pointerup', release); tags.addEventListener('pointercancel', release);

/* ---------- the ball: always in the same place, always something new inside ---------- */
let lens, morph, masked = null, now = 0, state = null; const intro = { v: still ? 1 : 0 };
function pose(dt) {
  const H = innerHeight, mid = H / 2, b = ball.getBoundingClientRect();
  for (const s of steps) { const q = s.el.getBoundingClientRect(); s.c = q.top + q.height / 2; const off = Math.abs(s.c - mid) / H; s.o = 1 - ease(0.3, 0.52, off); s.in.style.setProperty('--o', s.o.toFixed(3)); }
  let i = steps.findIndex((s) => s.c > mid); if (i < 0) i = steps.length;
  const A = Math.max(0, i - 1), B = Math.min(steps.length - 1, i), span = steps[B].c - steps[A].c, goal = A + (span ? clamp((mid - steps[A].c) / span) : 0);
  now += (goal - now) * (still || Math.abs(goal - now) > 2.5 ? 1 : 1 - Math.pow(0.86, dt * 60)); // a jump to a far year goes straight there
  const a = clamp(Math.floor(now), 0, steps.length - 1), z = Math.min(steps.length - 1, a + 1), k = still ? Math.round(now - a) : ease(0.26, 0.74, now - a), here = Math.round(now);
  const t = lens ? lens.time() : 0, face = (n) => { const v = view[steps[n].shape]; return v ? [v[0] + (still ? 0 : Math.sin(t * 0.32) * v[2]), v[1]] : [spin, 0.08]; };
  spin += (aim - spin) * (still ? 1 : 1 - Math.pow(0.88, dt * 60));
  const f = face(a), g = face(z); // take the short way round
  const yaw = mix(f[0], g[0] - Math.round((g[0] - f[0]) / TAU) * TAU, k);
  state = { from: steps[a].shape, to: steps[z].shape, k, yaw, pitch: mix(f[1], g[1], k), sel: here === tech ? topic : -1, alpha: intro.v, r: b.width / 2 };
  steps.forEach((s, n) => { if (s.year) { if (n === here) { if (!s.year.hasAttribute('aria-current')) { s.year.setAttribute('aria-current', 'true'); const row = s.year.parentElement; if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: s.year.offsetLeft - row.clientWidth / 2 + s.year.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' }); } } else s.year.removeAttribute('aria-current'); } });
  tags.classList.toggle('live', Math.abs(now - tech) < 0.24);

  const age = clamp(now / tech), p = { x: b.left + b.width / 2, y: b.top + b.height / 2, r: (b.width / 2) * mix(0.55, 1, intro.v), energy: mix(0.95, 0.42, ease(0, 1, now)) * intro.v, glow: intro.v, hue: mix(-0.25, 0.6, age), net: 0, form: 'layers', light: isLight() ? 1 : 0 };
  const read = steps[here]; p.shades = [read.in.getBoundingClientRect()];
  const title = titles.find((el) => steps[here].el.contains(el));
  if (title) { const q = title.getBoundingClientRect(), dx = Math.max(q.left - p.x, 0, p.x - q.right), dy = Math.max(q.top - p.y, 0, p.y - q.bottom); if (Math.hypot(dx, dy) < p.r + 30) { p.text = title; p.textBox = q; p.textAlpha = 1; } }
  return p;
}
function draw(dt) {
  const p = pose(dt), o = lens.frame(dt, p);
  if (masked && masked !== p.text) { masked.classList.remove('cut'); masked = null; }
  if (p.text) { const s = p.text.style; masked = p.text; masked.classList.add('cut'); s.setProperty('--mx', `${o.x - p.textBox.left}px`); s.setProperty('--my', `${o.y - p.textBox.top}px`); s.setProperty('--mr', `${p.r}px`); }
  // names ride on the globe
  if (tags.classList.contains('live')) {
    const c = Math.cos(state.yaw), s = Math.sin(state.yaw), C = Math.cos(state.pitch), S = Math.sin(state.pitch), R = tags.clientWidth / 2, dx = o.x - p.x, dy = o.y - p.y;
    for (const n of names) { if (n.topic !== topic) continue; const [x, y, z] = n.at, X = x * c + z * s, Z = z * c - x * s, Y = y * C - Z * S, q = 1 / (1 - (y * S + Z * C) * 0.24) * 0.95; n.el.style.transform = `translate(${(R + X * q * R + dx).toFixed(1)}px,${(R - Y * q * R + dy).toFixed(1)}px) translate(-50%,-50%)`; }
  }
}

async function start() {
  await Promise.race([Promise.all([document.fonts.load('300 100px "Albert Sans"', 'A'), document.fonts.load('600 100px "Albert Sans"', 'A?')]).then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 3000))]);
  const [{ createLens }, { createMorph }] = await Promise.all([import('./gl.js'), import('./morph.js')]);
  const sizes = topics.map((_, i) => names.filter((n) => n.topic === i).length);
  morph = createMorph(touch ? 5200 : 9000, sizes);
  lens = createLens($('#gl'), { still, touch, after: (renderer, cam, U, size) => state && morph.draw(renderer, cam, U, size, state) });
  const texts = () => titles.forEach((el) => lens.setText(el)); texts(); show(0);
  let W = innerWidth, wait;
  addEventListener('resize', () => { lens.resize(); if (innerWidth !== W) { W = innerWidth; clearTimeout(wait); wait = setTimeout(() => { texts(); if (still) draw(0); }, 150); } if (still) draw(0); });
  onTheme(() => draw(0));
  if (still) { addEventListener('scroll', () => requestAnimationFrame(() => draw(0)), { passive: true }); draw(0); }
  else { gsap.to(intro, { v: 1, duration: 2, ease: 'power3.out' }); gsap.ticker.add((_, ms) => draw(Math.min(ms, 60) / 1000)); }
  // shape the rest while nothing else is going on, so no year has to wait
  const rest = [...new Set(steps.map((s) => s.shape))], idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 60));
  const next = () => { const s = rest.shift(); if (s) { morph.warm(s); idle(next); } }; idle(next);
  root.dataset.lens = 'on';
}
if (lenis) gsap.ticker.add((t) => lenis.raf(t * 1000));
start().catch((e) => { console.warn('3D view unavailable, showing the static background.', e.message); root.classList.add('no-gl'); titles.forEach((t) => t.classList.remove('cut')); show(0); });
