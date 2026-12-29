// The chat helper: a window on every page that answers from faq.js and takes people around the site.
import './chat.css';
import { $, root, still, lenis, isLight } from './shell.js';
import { answers, label } from './faq.js';
import { createBrain } from './brain.js';
import { createOrb } from './orb.js';

const byId = new Map(answers.map((a) => [a.id, a])), brain = createBrain(answers), phone = matchMedia('(max-width: 860px)'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SURE = [0.44, 0.45], MAYBE = [0.36, 0.3]; // with the model, and with words only
const START = { home: ['who', 'projects', 'impact', 'agents', 'tour'], learn: ['learn', 'history', 'tech', 'words', 'papers'], lab: ['lab', 'bot', 'speech', 'vision', 'private'] };
let memory = { log: [], topic: '' }, loading, busy = 0;
try { memory = { ...memory, ...JSON.parse(sessionStorage.getItem('ask')) }; } catch { /* storage is off: the chat lasts for this page */ }
const save = () => { try { sessionStorage.setItem('ask', JSON.stringify({ ...memory, log: memory.log.slice(-40) })); } catch { /* same */ } };
const make = (tag, className = '', textContent = '') => Object.assign(document.createElement(tag), { className, textContent });
const draw = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, ARROW = 'M5 12h14M13 6l6 6-6 6';

const box = make('section', 'chat'); box.hidden = true; box.dataset.lenisPrevent = ''; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'chat-name');
box.innerHTML = `<header><i class="orb" aria-hidden="true"></i><h2 id="chat-name" tabindex="-1">Ask about Vedant</h2><button class="again" type="button" aria-label="Start a new chat" title="New chat" hidden>${draw('M4 11a8 8 0 1 1 2.3 6.2M4 5v6h6')}</button><button class="shut" type="button" aria-label="Close chat" title="Close">${draw('M6 6l12 12M18 6L6 18')}</button></header>
<div class="log" role="log" aria-label="Conversation" tabindex="0"></div>
<form><label class="sr" for="chat-q">Your question</label><input id="chat-q" type="text" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Ask a question"><button type="submit" aria-label="Send">${draw('M12 19V5M6 11l6-6 6 6')}</button></form>`;
const log = $('.log', box), form = $('form', box), field = $('input', box), again = $('.again', box), launcher = $('.asker'), logo = createOrb($('header .orb', box), { stay: true });

/* ---------- where the visitor is: a page, or a case study on top of it ---------- */
const study = () => byId.get(box.closest('dialog')?.id.slice(5));
const starters = () => { const s = study(); return s ? ['how', 'why', 'tech', 'result', 'safe'].map((k) => `${s.id}-${k}`) : START[location.pathname.match(/(learn|lab)\.html$/)?.[1] ?? 'home']; };

/* ---------- going places ---------- */
const page = (u) => u.pathname.replace(/index\.html$/, '');
const inside = (href) => { const u = new URL(href, location.href); return u.origin === location.origin && !/\.pdf$/.test(u.pathname); };
async function go(href) {
  if (href === '#theme') return $('#mode').click();
  const u = new URL(href, location.href), over = box.closest('dialog');
  if (phone.matches) close();
  if (page(u) !== page(new URL(location.href))) { location.href = href; return; }
  if (over) { if (u.hash === `#${over.id}`) return over.scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' }); over.close(); await wait(500); } // leave the case study first
  const card = u.hash.startsWith('#case-') && $(`[data-case="${u.hash.slice(6)}"]`); if (card) return card.click();
  const to = u.hash ? document.getElementById(u.hash.slice(1)) : document.body; if (!to) return;
  history.pushState(null, '', u.hash || location.pathname); lenis ? lenis.scrollTo(to) : to.scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
}
function link(name, href, className = '') {
  const l = make('a', className, name); l.href = href;
  if (/\.pdf$/.test(href)) l.download = ''; else if (/^https?:/.test(href)) { l.target = '_blank'; l.rel = 'noopener'; }
  else if (!href.startsWith('mailto:')) l.onclick = (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); go(href); };
  return l;
}

/* ---------- messages ---------- */
const bottom = () => { const last = log.lastElementChild, q = last?.previousElementSibling; if (last) log.scrollTo({ top: (q?.classList.contains('me') ? q : last).offsetTop - 16, behavior: still ? 'instant' : 'smooth' }); };
const choices = (ids, className = 'pick') => { const row = make('div', className); ids.filter((id) => byId.has(id)).forEach((id) => { const b = make('button'); b.type = 'button'; b.append(make('span', '', label(byId.get(id)))); if (className === 'rows') b.insertAdjacentHTML('beforeend', draw(ARROW)); b.onclick = () => ask(b.textContent, id); row.append(b); }); return row; };
function welcome() {
  const s = study(), el = make('div', 'hello'), h = make('h3', '', s ? `Questions about ${s.topic}?` : 'What would you like to know?');
  const big = make('i', 'orb'); big.setAttribute('aria-hidden', 'true'); createOrb(big); el.append(big, h, choices(starters(), 'rows')); log.replaceChildren(el); log.scrollTop = 0;
}
const body = (say) => {
  const out = [make('p', '', say.text ?? say)];
  if (say.list) { const ul = make('ul'); say.list.forEach((x) => { const [, name, rest] = x.match(/^([^:.(]{2,26}): (.+)$/s) ?? [], li = make('li'); if (name) li.append(make('b', '', name), make('span', '', rest[0].toUpperCase() + rest.slice(1))); else li.textContent = x; ul.append(li); }); out.push(ul); }
  if (say.stats) { const dl = make('ul', 'stats'); say.stats.forEach(([n, t, w]) => { const li = make('li'); li.append(make('b', '', n), make('span', '', t), make('em', '', w)); dl.append(li); }); out.push(dl); }
  if (say.cards) { const div = make('div', 'cards'); say.cards.forEach(([name, line, href, accent]) => { const a = link('', href); a.append(make('b', '', name), make('span', '', line)); a.insertAdjacentHTML('beforeend', draw(ARROW)); if (accent) { a.style.setProperty('--night', accent[0]); a.style.setProperty('--day', accent[1]); } div.append(a); }); out.push(div); }
  return out;
};
function show(m) {
  const el = make('div', m.me ? 'me' : 'it');
  if (m.me) { el.append(make('p', '', m.me)); log.append(el); return; }
  const a = byId.get(m.id), say = m.say ?? a?.say; if (!say) return; el.append(...body(say));
  const links = (a?.links ?? []).filter(([, h]) => h !== `./#case-${study()?.id}`); // no button to the case study already open
  if (links.length) { const row = make('div', 'to'); links.forEach(([name, href]) => row.append(link(name, href))); el.append(row); }
  if (m.more?.length) el.append(choices(m.more)); log.append(el);
}
const add = (m) => { log.querySelectorAll('.pick,.hello').forEach((p) => p.remove()); memory.log.push(m); save(); again.hidden = false; show(m); bottom(); };

function answer(q, id) {
  if (id) return { id, more: byId.get(id).next };
  const n = brain.ready ? 0 : 1, found = brain.find(q, memory.topic), [best] = found, others = found.slice(1).filter((f) => f.score >= MAYBE[n]);
  const wants = q.match(/\b(dark|night|light|bright)/i)?.[1].toLowerCase();
  if (best.answer.id === 'theme' && wants && !/\btoo\b/i.test(q) && isLight() === /light|bright/.test(wants)) return { say: `The ${isLight() ? 'light' : 'dark'} theme is already on.` };
  if (best.score >= SURE[n]) {
    const close = best.score < 0.6 && others[0]?.score > best.score - 0.08, a = best.answer; // two answers nearly tied: offer the other one too
    return { id: a.id, more: close ? [...new Set([others[0].answer.id, ...a.next])].slice(0, 3) : a.next, sure: best.score > 0.5, go: /^(please |can you |could you )*(take me|go to|open|bring me|jump|navigate|scroll|switch|turn|change)\b/i.test(q) };
  }
  if (best.score >= MAYBE[n]) return { say: 'I’m not sure I understood. Did you mean one of these?', more: [best, ...others].slice(0, 3).map((f) => f.answer.id) };
  return { say: 'I don’t have an answer for that. I only know about Vedant’s work, this site and AI basics.', more: ['help', 'projects', 'contact'] };
}
async function ask(q, id) {
  q = q.trim(); if (!q || busy) return; busy = 1; logo.think(true); add({ me: q }); field.value = '';
  const dots = make('div', 'it dots'); dots.innerHTML = '<i></i><i></i><i></i>'; dots.setAttribute('aria-label', 'Looking for an answer'); log.append(dots); bottom();
  if (!id && !brain.ready && loading) await Promise.race([loading, wait(6000)]);
  await wait(still ? 0 : 420); dots.remove(); logo.think(false); if (!memory.log.length) { busy = 0; return; } // a new chat was started meanwhile
  const { sure, go: move, ...m } = answer(q, id), a = byId.get(m.id); if (a) memory.topic = a.topic ?? study()?.topic ?? ''; add(m); busy = 0;
  const to = a?.links[0]?.[1] ?? a?.say.cards?.find(([n]) => q.toLowerCase().includes(n.toLowerCase()))?.[2]; if (move && sure && to && (to === '#theme' || inside(to)) && !to.startsWith('mailto:')) { await wait(700); go(to); }
}
form.onsubmit = (e) => { e.preventDefault(); ask(field.value); };
again.onclick = () => { memory = { log: [], topic: study()?.topic ?? '', open: true }; save(); again.hidden = true; welcome(); (phone.matches ? $('h2', box) : field).focus({ preventScroll: true }); };

/* ---------- opening, closing and moving ---------- */
function load() {
  if (loading || brain.ready || navigator.connection?.saveData) return; // with data saver on, it matches words only
  loading = brain.load((p) => box.style.setProperty('--load', p)).catch((e) => console.warn('Word search only.', e.message)).then(() => box.classList.add('ready'));
}
const fit = () => { const v = visualViewport; if (box.hidden || !phone.matches || !v) { box.style.height = box.style.top = ''; return; } box.style.height = `${v.height}px`; box.style.top = `${v.offsetTop}px`; }; // stays above the phone keyboard
visualViewport?.addEventListener('resize', fit); visualViewport?.addEventListener('scroll', fit); phone.addEventListener('change', () => { root.classList.toggle('asking', !box.hidden && phone.matches); fit(); });
// the window sits next to its button: on the page, or inside the open case study
function settle() {
  const top = log.scrollTop; if (box.parentNode !== launcher.parentNode) { launcher.parentNode.append(box); log.scrollTop = top; }
  if (study()) memory.topic = study().topic; if (memory.log.length) { const last = log.lastElementChild, s = study(); if (s && last?.classList.contains('it') && !last.classList.contains('dots')) { log.querySelectorAll('.pick').forEach((p) => p.remove()); const row = choices(starters().slice(0, 4)); row.prepend(make('p', '', `About ${s.topic}`)); last.append(row); } } else welcome();
}
addEventListener('askmoved', settle);
export function open(focus = true) {
  box.hidden = false; launcher.hidden = true; launcher.setAttribute('aria-expanded', 'true'); memory.open = true; root.classList.toggle('asking', phone.matches); if (phone.matches) lenis?.stop();
  if (memory.log.length && !log.childElementCount) { log.classList.add('calm'); memory.log.forEach((m, i) => show(i < memory.log.length - 1 ? { ...m, more: null } : m)); again.hidden = false; setTimeout(() => log.classList.remove('calm'), 50); }
  settle(); save(); fit(); load(); if (memory.log.length) log.scrollTop = log.scrollHeight; if (focus) (phone.matches ? $('h2', box) : field).focus({ preventScroll: true });
}
export function close() { box.hidden = true; launcher.hidden = false; launcher.setAttribute('aria-expanded', 'false'); memory.open = false; save(); root.classList.remove('asking'); if (!root.classList.contains('inside')) lenis?.start(); launcher.focus({ preventScroll: true }); }
$('.shut', box).onclick = close;
box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }); // closes the chat, and leaves the case study open
