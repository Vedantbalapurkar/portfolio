// What every page shares: the theme switch, smooth scrolling and the floating header.
import gsap from 'gsap';
import Lenis from 'lenis';
import { createOrb } from './orb.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const root = document.documentElement;
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, f) => a + (b - a) * f;

/* ---------- light and dark: the new theme opens from the switch like a lens ---------- */
const mode = $('#mode'), themeColor = $('meta[name="theme-color"]'), repaint = [];
export const isLight = () => root.dataset.theme === 'light', onTheme = (fn) => repaint.push(fn);
function paintTheme(light) {
  if (light) root.dataset.theme = 'light'; else delete root.dataset.theme;
  themeColor.content = light ? '#f3f6fb' : '#07080c';
  mode.setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} theme`);
}
paintTheme(isLight());
mode.onclick = () => {
  const light = !isLight(), b = mode.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch { /* private mode: the choice lasts for this visit */ }
  const apply = () => { paintTheme(light); repaint.forEach((fn) => fn()); };
  if (still || !document.startViewTransition) return apply();
  document.startViewTransition(apply).ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] },
    { duration: 750, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
};

/* ---------- scrolling and navigation ---------- */
export const lenis = !still && !touch ? new Lenis({ anchors: true, lerp: 0.12 }) : null;
if (lenis) gsap.ticker.lagSmoothing(0);

const bar = $('.bar'), burger = $('.burger'), menu = $('#menu');
const setBar = () => bar.classList.toggle('solid', scrollY > innerHeight * 0.35);
addEventListener('scroll', setBar, { passive: true }); setBar();
const setMenu = (open) => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); root.style.overflow = open ? 'hidden' : ''; };
burger.onclick = () => setMenu(burger.getAttribute('aria-expanded') !== 'true');
menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
document.addEventListener('click', (e) => menu.classList.contains('open') && !bar.contains(e.target) && setMenu(false));
matchMedia('(min-width: 861px)').addEventListener('change', () => setMenu(false));
// the highlight in the header follows the pointer, then returns to the section being read
export const mark = (a = $('[aria-current]', menu)) => { menu.classList.toggle('marked', !!a); if (a) { menu.style.setProperty('--x', `${a.offsetLeft}px`); menu.style.setProperty('--w', `${a.offsetWidth}px`); } };
menu.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (a) mark(a); }); menu.addEventListener('pointerleave', () => mark());
addEventListener('resize', () => mark()); document.fonts.ready.then(() => mark());

/* ---------- a slim scroll bar that floats over the page ---------- */
if (matchMedia('(scripting: enabled) and (hover: hover) and (pointer: fine)').matches) {
  const track = Object.assign(document.createElement('div'), { className: 'slider', innerHTML: '<i></i>' }), PAD = 6; track.setAttribute('aria-hidden', 'true'); document.body.append(track);
  let size, room, far, held = null;
  const place = () => { track.style.setProperty('--y', `${PAD + (far ? clamp(scrollY / far) : 0) * room}px`); };
  const measure = () => { const all = root.scrollHeight, view = innerHeight; far = all - view; size = Math.max(44, (view / all) * (view - 2 * PAD)); room = view - 2 * PAD - size; track.hidden = far < 2; track.style.setProperty('--h', `${size}px`); place(); };
  const to = (y) => { const top = clamp((y - PAD) / room) * far; lenis ? lenis.scrollTo(top, { immediate: true }) : scrollTo({ top, behavior: 'instant' }); };
  track.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); const at = e.clientY - PAD - clamp(scrollY / far) * room; held = at >= 0 && at <= size ? at : size / 2; track.setPointerCapture(e.pointerId); track.classList.add('held'); to(e.clientY - held); });
  track.addEventListener('pointermove', (e) => held !== null && to(e.clientY - held));
  track.addEventListener('lostpointercapture', () => { held = null; track.classList.remove('held'); });
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.body); measure();
}

/* ---------- the chat helper: its code loads when somebody opens it ---------- */
const askButton = Object.assign(document.createElement('button'), { className: 'asker', type: 'button', innerHTML: '<i class="orb" aria-hidden="true"></i><span>Ask</span>' });
askButton.setAttribute('aria-label', 'Ask a question about Vedant'); askButton.setAttribute('aria-expanded', 'false'); document.body.append(askButton);
const logo = createOrb($('.orb', askButton)); askButton.addEventListener('pointerenter', logo.nudge); askButton.addEventListener('focus', logo.nudge);
const chat = (focus) => import('./chat.js').then((m) => m.open(focus)).catch((e) => console.warn('The chat could not open.', e.message));
askButton.onclick = () => chat(true);
// a case study covers the page, so the button moves into it, and back out when it closes
const follow = new MutationObserver(() => { const to = $('dialog[open]') ?? document.body; if (askButton.parentNode !== to) { to.append(askButton); dispatchEvent(new Event('askmoved')); } });
$$('dialog').forEach((d) => follow.observe(d, { attributeFilter: ['open'] }));
try { if (innerWidth > 860 && JSON.parse(sessionStorage.getItem('ask'))?.open) chat(false); } catch { /* nothing kept from another page */ }
