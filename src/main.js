import gsap from 'gsap';
import Lenis from 'lenis';
import { createFlow } from './flow.js';
import { story } from './motion-play.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, f) => a + (b - a) * f;

// "present" keeps moving on the timeline without a rebuild
{ const d = new Date(); root.style.setProperty('--now', Math.max(2026.5, d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12).toFixed(2)); }

/* ---------- light and dark: the new theme opens from the switch like a lens ---------- */
const mode = $('#mode'), themeColor = $('meta[name="theme-color"]');
const isLight = () => root.dataset.theme === 'light';
function paintTheme(light) {
  if (light) root.dataset.theme = 'light'; else delete root.dataset.theme;
  themeColor.content = light ? '#f3f6fb' : '#07080c';
  mode.setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} theme`);
}
paintTheme(isLight());
mode.onclick = () => {
  const light = !isLight(), b = mode.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch { /* private mode: the choice lasts for this visit */ }
  const apply = () => { paintTheme(light); if (lens) draw(0); };
  if (still || !document.startViewTransition) return apply();
  document.startViewTransition(apply).ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] },
    { duration: 750, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
};

/* ---------- scrolling and navigation ---------- */
const lenis = !still && !touch ? new Lenis({ anchors: true, lerp: 0.12 }) : null;
if (lenis) gsap.ticker.lagSmoothing(0);

const bar = $('.bar'), burger = $('.burger'), menu = $('#menu');
const setBar = () => bar.classList.toggle('solid', scrollY > innerHeight * 0.35);
addEventListener('scroll', setBar, { passive: true }); setBar();
const setMenu = (open) => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); root.style.overflow = open ? 'hidden' : ''; };
burger.onclick = () => setMenu(burger.getAttribute('aria-expanded') !== 'true');
menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
matchMedia('(min-width: 861px)').addEventListener('change', () => setMenu(false));

const spy = new IntersectionObserver((es) => es.forEach((e) => {
  const a = $(`#menu a[href="#${e.target.id}"]`); if (!a) return;
  if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
}), { rootMargin: '-50% 0px -50%' });
$$('main > section').forEach((s) => spy.observe(s));

$('#copy').onclick = async ({ currentTarget: b }) => {
  const out = $('span', b);
  try { await navigator.clipboard.writeText(b.dataset.mail); out.textContent = 'Copied'; } catch { out.textContent = 'Press Ctrl+C'; getSelection().selectAllChildren($('.mail a')); }
  setTimeout(() => (out.textContent = ''), 2200);
};

/* ---------- expertise: the row you read lights its cluster ---------- */
const skills = $$('.skills li[data-group]'); let hoverGroup = null, active = -1;
skills.forEach((li) => { li.onpointerenter = (e) => e.pointerType === 'mouse' && (hoverGroup = li); li.onpointerleave = () => (hoverGroup = null); });
function pickSkill() {
  const mid = innerHeight * 0.5; let best = hoverGroup;
  if (!best) for (const li of skills) { const b = li.getBoundingClientRect(); if (b.top < mid && b.bottom >= mid) best = li; }
  skills.forEach((li) => li.classList.toggle('on', li === best)); active = best ? +best.dataset.group : -1; showGraphic(active);
}

/* ---------- motion graphics: on wide screens the lens shows the skill you are reading, on phones each skill has its own ---------- */
const wide = matchMedia('(min-width: 861px)'), graphics = $$('.skills .mg'), skillStage = $('.expertise .stage');
const screen = document.createElement('div'); screen.className = 'screen'; skillStage.append(screen);
const tales = new Map(still ? [] : $$('.mg').map((el) => [el, story(el)])), inView = new Set(); let shown = 0;
const showing = (el) => inView.has(el) && (!wide.matches || !graphics.includes(el) || graphics[shown] === el);
const playTales = () => tales.forEach((tl, el) => tl.paused(!showing(el)));
function showGraphic(i) {
  if (i < 0 || i === shown) return;
  graphics[shown].classList.remove('on'); shown = i; graphics[i].classList.add('on');
  if (wide.matches) tales.get(graphics[i])?.restart(); playTales();
}
function placeGraphics() { graphics.forEach((g, i) => (wide.matches ? screen.append(g) : $('h3', skills[i]).after(g))); playTales(); }
graphics[0].classList.add('on'); placeGraphics(); wide.addEventListener('change', placeGraphics);
const tellers = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target))); playTales(); }, { threshold: 0.2 });
$$('.mg').forEach((el) => tellers.observe(el));

/* ---------- solution designs: the row you point at takes shape in the lens ---------- */
const designs = $$('.designs li a'), designStage = $('.designs .stage');
function showDesign(a) { designs.forEach((x) => x.classList.toggle('on', x === a)); designStage.dataset.form = a.dataset.form; designStage.nextElementSibling.textContent = a.dataset.caption; }
designs.forEach((a) => { a.onpointerenter = (e) => e.pointerType === 'mouse' && showDesign(a); a.onfocus = () => showDesign(a); });
if (touch && designs.length) { // no pointer: follow the row in the middle of the screen
  const mid = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && showDesign(e.target)), { rootMargin: '-50% 0px -50%' });
  designs.forEach((a) => mid.observe(a));
}
showDesign(designs[0]);

/* ---------- case studies: zoom through the glass ---------- */
const zoom = { v: 0 }; let openId = null, opener = null, closing = false, timer;
const flows = new Map($$('dialog.case').map((d) => [d.id.slice(5), createFlow($('.how', d), still)]));
const caseId = () => location.hash.match(/^#case-(.+)$/)?.[1];
/* Leaving a case study returns to the exact spot it was opened from. The spot is kept in the
   history entry, measured from the article, so it survives a reload or a resized window. */
const spot = (id) => ({ id, top: document.getElementById(id).getBoundingClientRect().top });
function returnTo(at) {
  const el = at && document.getElementById(at.id); if (!el) return;
  const y = Math.round(scrollY + el.getBoundingClientRect().top - at.top);
  if (Math.abs(y - scrollY) > 1) lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' });
}
const goTo = (el) => (lenis ? lenis.scrollTo(el, { immediate: true, force: true }) : el.scrollIntoView({ behavior: 'instant' }));
function openCase(id) {
  const d = document.getElementById(`case-${id}`); if (!d || openId) return;
  openId = id; opener = document.activeElement; root.classList.add('inside'); lenis?.stop(); root.style.overflow = 'hidden';
  gsap.killTweensOf(zoom); gsap.to(zoom, { v: 1, duration: still ? 0 : 1.1, ease: 'power3.inOut' }); clearTimeout(timer);
  timer = setTimeout(() => showCase(id), still ? 0 : 620);
}
function showCase(id) {
  const d = document.getElementById(`case-${id}`);
  d.showModal(); d.scrollTop = 0; d.classList.remove('scrolled'); $('.case-in', d).focus({ preventScroll: true });
  if (!still) gsap.fromTo([...$('.case-in', d).children], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' });
  flows.get(id).start();
}
// "Next case study" swaps the content and stays inside the lens. Leaving later still returns to the starting spot.
function nextCase(id) {
  const from = openId; if (!from || from === id) return;
  openId = id; flows.get(from).stop();
  history.replaceState(history.state, '', `#case-${id}`);
  showCase(id); document.getElementById(`case-${from}`).close();
}
function leaveCase() {
  const id = openId; if (!id) return; openId = null; flows.get(id).stop(); clearTimeout(timer);
  root.classList.remove('inside'); root.style.overflow = ''; lenis?.start();
  gsap.killTweensOf(zoom); gsap.to(zoom, { v: 0, duration: still ? 0 : 0.9, ease: 'power3.inOut' });
  // closed with the button or Escape: step back to the entry it was opened from
  if (caseId()) { if (history.state?.opened) { closing = true; history.back(); } else { history.replaceState(null, '', `#${id}`); goTo(document.getElementById(id)); } }
  const back = opener?.dataset?.case ? opener : $(`[data-case="${id}"]`); setTimeout(() => back.focus({ preventScroll: true }), 60);
}
$$('dialog.case').forEach((d) => { d.dataset.lenisPrevent = ''; 
  d.addEventListener('close', () => d.id === `case-${openId}` && leaveCase());
  d.addEventListener('scroll', () => d.classList.toggle('scrolled', d.scrollTop > 140), { passive: true });
});
$$('[data-next]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); nextCase(a.dataset.next); }));
$$('[data-leave]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault(); e.stopPropagation();
  const d = a.closest('dialog'), to = $(a.hash);
  history.replaceState(null, '', a.hash); leaveCase(); d.close(); history.scrollRestoration = 'auto';
  setTimeout(() => { goTo(to); $('a', to).focus({ preventScroll: true }); }, 80);
}));
$$('[data-case]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if (openId) return;
  const at = spot(a.dataset.case);
  history.scrollRestoration = 'manual'; // otherwise Back makes the browser jump to the address's own position
  history.replaceState({ at }, ''); history.pushState({ at, opened: true }, '', a.hash); openCase(a.dataset.case);
}));
const route = () => {
  const id = caseId(), at = history.state?.at, leaving = openId || closing || history.scrollRestoration === 'manual'; closing = false;
  if (openId && id !== openId) { const d = document.getElementById(`case-${openId}`); d.open ? d.close() : leaveCase(); }
  if (id && !openId) { if (at) returnTo(at); else document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }); openCase(id); }
  // some browsers apply their own scroll after this event, so settle it once more right after
  if (!id && at && leaving) { returnTo(at); setTimeout(returnTo, 0, at); history.scrollRestoration = 'auto'; }
};
addEventListener('popstate', route);

/* ---------- motion: things come into focus ---------- */
if (!still) {
  gsap.from('.hero .lead, .hero .acts, .down', { opacity: 0, y: 24, duration: 1, stagger: 0.12, delay: 0.7, ease: 'power3.out' });
  gsap.from('.hero h1', { opacity: 0, filter: 'blur(22px)', duration: 1.5, ease: 'power2.out', clearProps: 'filter' });
  // each animation is built paused and plays once, when its element scrolls in
  const plays = new Map();
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    seen.unobserve(e.target); const run = plays.get(e.target);
    run.forEach((a) => (e.isIntersecting ? a.play() : a.progress(1)));
  }), { rootMargin: '0px 0px -3%' });
  const onView = (el, ...anims) => { plays.set(el, anims); seen.observe(el); };
  const from = (el, vars) => gsap.from(el, { ...vars, paused: true, immediateRender: true });

  // project titles come into focus like the hero; section titles rise from behind an edge; text simply is there
  $$('.project .huge, .contact .huge').forEach((el) => onView(el, from(el, { opacity: 0, filter: 'blur(16px)', duration: 1.1, ease: 'power2.out', clearProps: 'filter,opacity' })));
  $$('.expertise > h2, .journey > h2, .impact > h2').forEach((el) => onView(el, gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)', y: '.55em' }, { clipPath: 'inset(0 0 -20% 0)', y: 0, duration: 1, ease: 'power4.out', paused: true, immediateRender: true, clearProps: 'clipPath,transform' })));
  onView($('.designs ul'), from('.designs li', { opacity: 0, x: -28, duration: 0.7, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' }));
  $$('.impact .num').forEach((el) => { const n = parseInt(el.textContent, 10), unit = el.textContent.replace(/\d+/, ''), o = { v: 0 }; onView(el, gsap.to(o, { v: n, duration: 1.4, ease: 'power3.out', paused: true, onUpdate: () => (el.firstChild.data = `${Math.round(o.v)}${unit}`) })); });
  // the glass slides off the raw input and leaves the clean output behind
  $$('.focus li').forEach((li) => onView(li, gsap.timeline({ paused: true, defaults: { ease: 'power2.out', immediateRender: true } })
    .from($('.raw', li), { filter: 'blur(12px)', opacity: 0.3, duration: 0.9, clearProps: 'filter,opacity' })
    .from($('.lens', li), { x: -108, duration: 1.1, ease: 'power3.inOut' }, 0)
    .from([...$('.out', li).children], { opacity: 0, x: -16, duration: 0.5, stagger: 0.05 }, 0.75)
    .from($('.use', li), { opacity: 0, x: -20, duration: 0.7, clearProps: 'transform,opacity' }, 0.85)));
  onView($('.chart'), from('.row i', { clipPath: 'inset(-9px 100% -9px 0)', duration: 1.2, stagger: 0.12, ease: 'power3.inOut', clearProps: 'clipPath' }), from('.row span', { opacity: 0, duration: 0.7, stagger: 0.12, delay: 0.5 }));
  // the hundred dots: improvements empty out, correct detections fill in
  $$('.hundred').forEach((el) => {
    const hits = $('[data-case="instruments"]', el.closest('li'));
    onView(el, from($$(hits ? 'circle:not(.off)' : '.off', el), { fillOpacity: hits ? 0 : 1, duration: 0.4, stagger: { amount: 1 }, delay: 0.3, clearProps: 'fillOpacity' }));
  });
}

/* ---------- the lens follows the .stage elements in the layout ---------- */
const shaded = $$('[data-shade]');
const stages = $$('.stage').map((el) => ({ el, get form() { return el.dataset.form; }, hue: +(el.dataset.hue ?? 0), energy: +el.dataset.energy, get net() { return el.classList.contains('far') ? 0.1 : el === skillStage && wide.matches ? 0.07 : 1; }, glow: el.classList.contains('far') ? 0.3 : 1 }));
const titles = $$('[data-glass]');
const intro = { v: still ? 1 : 0 };
let lens, masked = null;

function pose() {
  const H = innerHeight, mid = H / 2;
  for (const s of stages) { const b = s.el.getBoundingClientRect(); s.x = b.left + b.width / 2; s.y = b.top + b.height / 2; s.r = b.width / 2; }
  let i = stages.findIndex((s) => s.y > mid); if (i < 0) i = stages.length;
  const A = stages[Math.max(0, i - 1)], B = stages[Math.min(stages.length - 1, i)];
  // stay locked to one stage, then fly quickly to the next
  let f = A === B ? 0 : clamp((mid - A.y) / (B.y - A.y)); const raw = f; f = clamp((f - 0.36) / 0.28); f = f * f * (3 - 2 * f);
  const p = { x: mix(A.x, B.x, f), y: mix(A.y, B.y, f), r: mix(A.r, B.r, f), energy: mix(A.energy, B.energy, f), net: mix(A.net, B.net, f), form: raw < 0.5 ? A.form : B.form, glow: mix(A.glow, B.glow, f), hue: mix(A.hue, B.hue, f) };
  // in flight the lens passes behind text, so it dims on the way
  const air = Math.sqrt(Math.sin(Math.PI * f)), dim = innerWidth > 860 ? 0.62 : 0.9; p.glow *= 1 - dim * air; p.net *= 1 - dim * air;
  p.light = isLight() ? 1 : 0;
  p.shades = zoom.v < 0.5 ? shaded.map((el) => el.getBoundingClientRect()).filter((b) => b.bottom > -80 && b.top < H + 80) : [];
  p.active = p.form === 'six' ? active : -1;
  p.r *= mix(0.55, 1, intro.v); p.energy *= intro.v; p.glow *= intro.v; p.net *= intro.v;
  if (zoom.v) { const z = zoom.v; p.x = mix(p.x, innerWidth / 2, z); p.y = mix(p.y, mid, z); p.r = mix(p.r, Math.hypot(innerWidth, H) * 0.62, z); p.glow = mix(p.glow, 0.42, z); p.net = mix(p.net, 0.05, z); }
  // the big title nearest the glass gets refracted
  let best = null, dist = 1e9;
  if (zoom.v < 0.02) for (const el of titles) { const b = el.getBoundingClientRect(); const dx = Math.max(b.left - p.x, 0, p.x - b.right), dy = Math.max(b.top - p.y, 0, p.y - b.bottom), d = Math.hypot(dx, dy); if (d < p.r + 30 && d < dist) { dist = d; best = { el, b }; } }
  if (best) { p.text = best.el; p.textBox = best.b; p.textAlpha = best.el.style.opacity === '' ? 1 : +best.el.style.opacity; }
  return p;
}
function draw(dt) {
  pickSkill(); const p = pose(), o = lens.frame(dt, p);
  // the picture belongs to the glass: it drifts with it and goes out when the lens flies on
  if (wide.matches) { const s = stages.find((q) => q.el === skillStage), dx = o.x - s.x, dy = o.y - s.y, near = clamp(1.25 - Math.hypot(dx, dy) / (s.r * 0.4)) * (1 - zoom.v); screen.style.opacity = near.toFixed(2); if (near) screen.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; }
  else if (screen.style.opacity) screen.removeAttribute('style');
  if (masked && masked !== p.text) { masked.classList.remove('cut'); masked = null; }
  if (p.text) { const s = p.text.style; masked = p.text; masked.classList.add('cut'); s.setProperty('--mx', `${o.x - p.textBox.left}px`); s.setProperty('--my', `${o.y - p.textBox.top}px`); s.setProperty('--mr', `${p.r}px`); }
}

async function startLens() {
  await Promise.race([document.fonts.load('300 100px "Albert Sans"', 'A').then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 3000))]);
  const { createLens } = await import('./gl.js');
  lens = createLens($('#gl'), { still, touch });
  const texts = () => titles.forEach((el) => lens.setText(el));
  texts();
  let W = innerWidth, wait;
  addEventListener('resize', () => { lens.resize(); if (innerWidth !== W) { W = innerWidth; clearTimeout(wait); wait = setTimeout(() => { texts(); if (still) draw(0); }, 150); } if (still) draw(0); });
  if (still) { addEventListener('scroll', () => requestAnimationFrame(() => draw(0)), { passive: true }); gsap.to(zoom, { onUpdate: () => draw(0) }); draw(0); }
  else { gsap.to(intro, { v: 1, duration: 2, ease: 'power3.out' }); gsap.ticker.add((_, ms) => draw(Math.min(ms, 60) / 1000)); }
  root.dataset.lens = 'on';
}
if (lenis) gsap.ticker.add((t) => lenis.raf(t * 1000));
startLens().catch((e) => { console.warn('3D view unavailable, showing the static background.', e.message); root.classList.add('no-gl'); titles.forEach((t) => t.classList.remove('cut')); });
route();
