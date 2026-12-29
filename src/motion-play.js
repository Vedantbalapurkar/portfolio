// Plays the drawings from motion.js. Every story starts empty, builds the finished picture, holds it, and starts over.
import gsap from 'gsap';

const all = (el, s) => [...el.querySelectorAll(s)];
const POP = { scale: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.45, ease: 'back.out(2)' };

// draw a line from its start
const trace = (tl, els, vars, at) => [].concat(els).forEach((el, i) => {
  el.setAttribute('pathLength', 1);
  tl.fromTo(el, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut', ...vars }, at + i * (vars.each ?? 0));
});
// send a bright packet along a line
const send = (tl, dot, line, at, duration = 0.8, back = false) => {
  const o = { p: 0 };
  const put = () => { const L = line.getTotalLength(), q = line.getPointAtLength((back ? 1 - o.p : o.p) * L); dot.setAttribute('transform', `translate(${q.x} ${q.y})`); };
  tl.set(dot, { opacity: 1 }, at).fromTo(o, { p: 0 }, { p: 1, duration, ease: 'power1.inOut', onUpdate: put, immediateRender: false }, at).set(dot, { opacity: 0 }, at + duration);
};
const blink = (tl, el, at) => tl.to(all(el, '.m-eye'), { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.08, repeat: 1, yoyo: true }, at);

const stories = {
  rag(tl, el) {
    const glass = el.querySelector('.m-glass'), hit = all(el, '.m-hit'), mark = all(el, '.m-mark'), wire = all(el, '.m-wire'), line = all(el, '.m-line'), dots = all(el, '.m-packet');
    tl.from(all(el, '.m-chunk, .m-hit'), { ...POP, duration: 0.35, stagger: { amount: 0.5, from: 'random' } }, 0);
    trace(tl, line[0], {}, 0.3);
    // hits sit at columns 1, 1, 1 and rows 0, 2, 3 of the grid
    const spots = [[0, 0], [0, 60], [0, 90]];
    tl.from(glass, { opacity: 0, x: -34, y: 118, duration: 0.5 }, 0.5);
    spots.forEach(([x, y], i) => {
      const t = 1 + i * 0.85;
      tl.to(glass, { x: i % 2 ? 5 : x, y, duration: 0.5, ease: 'power2.inOut' }, t).fromTo(hit[i], { fillOpacity: 0 }, { fillOpacity: 1, duration: 0.25 }, t + 0.45);
      trace(tl, mark[i], { duration: 0.3 }, t + 0.45); trace(tl, wire[i], { duration: 0.6 }, t + 0.6);
      send(tl, dots[i], wire[i], t + 0.7, 0.75);
      tl.from(all(el, '.m-cite')[i], POP, t + 1.4); trace(tl, line[i + 1], { duration: 0.6 }, t + 1.45);
    });
    tl.to(glass, { opacity: 0, duration: 0.4 }, 3.6);
  },
  chat(tl, el) {
    const num = el.querySelector('.m-count'), o = { v: 0 };
    tl.from(el.querySelector('.m-bot'), { ...POP, duration: 0.7 }, 0);
    tl.from(all(el, '.m-person'), { ...POP, duration: 0.4, stagger: { amount: 2 } }, 0.5);
    tl.fromTo(o, { v: 0 }, { v: 5000, duration: 2.4, ease: 'power2.out', onUpdate: () => (num.textContent = Math.round(o.v).toLocaleString('en-US')) }, 0.5);
    tl.from(all(el, '.m-say'), { ...POP, duration: 0.5, stagger: 0.35 }, 0.9);
    tl.to(all(el, '.m-person'), { scale: 1.6, transformOrigin: '50% 50%', duration: 0.3, stagger: { amount: 1.2, repeat: 1, yoyo: true } }, 3);
    blink(tl, el, 1.5); blink(tl, el, 3.4);
  },
  agents(tl, el) {
    const dots = all(el, '.m-packet'), down = all(el, '.m-down'), up = all(el, '.m-up'), crew = all(el, '.m-agent'), done = all(el, '.m-done');
    tl.from(el.querySelector('.m-plan'), { ...POP, duration: 0.6 }, 0); trace(tl, down, { each: 0.08 }, 0.4);
    tl.from(crew, { ...POP, duration: 0.5, stagger: 0.12 }, 0.7); blink(tl, el, 1.3);
    down.forEach((l, i) => {
      const t = 1.4 + i * 0.25, busy = 0.5 + i * 0.3;
      send(tl, dots[i], l, t);
      tl.to(crew[i], { y: -4, duration: 0.16, repeat: 3 + i * 2, yoyo: true, ease: 'sine.inOut' }, t + 0.8);
      tl.from(done[i], POP, t + 0.9 + busy); trace(tl, up[i], { duration: 0.5 }, t + 1.1 + busy); send(tl, dots[i + 3], up[i], t + 1.2 + busy, 0.7);
    });
    tl.from(el.querySelector('.m-result'), { ...POP, duration: 0.6 }, 4);
  },
  live(tl, el) {
    const found = all(el, '.m-found');
    tl.fromTo(all(el, '.m-bar'), { scaleY: 0.15, transformOrigin: '50% 50%' }, { scaleY: 1, duration: 0.28, ease: 'sine.inOut', stagger: { each: 0.045, repeat: 11, yoyo: true } }, 0);
    trace(tl, all(el, '.m-word'), { duration: 0.9, each: 1, ease: 'steps(9)' }, 0.5);
    tl.fromTo(el.querySelector('.m-scan'), { x: 0, opacity: 1 }, { x: 228, duration: 3, ease: 'none' }, 0.5).to(el.querySelector('.m-scan'), { opacity: 0, duration: 0.2 }, 3.4);
    found.forEach((f, i) => tl.from(f, { scale: 1.5, opacity: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'power3.out' }, 1.2 + i * 0.95));
  },
  predict(tl, el) {
    const q = (s) => el.querySelector(s);
    trace(tl, q('.m-past'), { duration: 1.6, ease: 'none' }, 0.2);
    tl.from(q('.m-now'), POP, 1.7).from(q('.m-band'), { opacity: 0, duration: 0.8 }, 2.3);
    trace(tl, q('.m-next'), { duration: 1.2 }, 2);
    tl.from(q('.m-alert'), { ...POP, scale: 3 , ease: 'power3.out' }, 3).from(q('.m-warn'), { opacity: 0, y: 12, duration: 0.4, ease: 'back.out(2)' }, 3.2);
    tl.to(q('.m-alert'), { scale: 1.35, transformOrigin: '50% 50%', duration: 0.35, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 3.7);
  },
  ship(tl, el) {
    const line = el.querySelector('.m-ring'), post = all(el, '.m-post');
    tl.from(all(el, '.m-neuron'), { ...POP, stagger: 0.07 }, 0); trace(tl, line, { duration: 3.2, ease: 'none' }, 0.6);
    const o = { p: 0 }, dot = el.querySelector('.m-packet');
    tl.set(dot, { opacity: 1 }, 0.6).fromTo(o, { p: 0 }, { p: 1, duration: 3.2, ease: 'none', immediateRender: false, onUpdate: () => { const c = line.getPointAtLength(o.p * line.getTotalLength()); dot.setAttribute('transform', `translate(${c.x} ${c.y})`); } }, 0.6).set(dot, { opacity: 0 }, 3.8);
    post.forEach((p, i) => tl.from(p, { ...POP, duration: 0.5 }, 0.5 + i * 0.8));
    tl.to(all(el, '.m-neuron'), { scale: 1.6, transformOrigin: '50% 50%', duration: 0.3, stagger: { each: 0.06, repeat: 1, yoyo: true } }, 3.8);
  },
  work(tl, el) {
    const dots = all(el, '.m-packet'), out = all(el, '.m-out'), back = all(el, '.m-back'), tool = all(el, '.m-tool'), post = all(el, '.m-post');
    tl.from(el.querySelector('.m-mail'), { opacity: 0, x: -24, duration: 0.5, ease: 'power3.out' }, 0); trace(tl, el.querySelector('.m-in'), { duration: 0.4 }, 0.3);
    tl.from(el.querySelector('.m-plan'), { ...POP, duration: 0.6 }, 0.4); trace(tl, out, { each: 0.1 }, 0.8); tl.from(post, { ...POP, stagger: 0.12 }, 1);
    send(tl, dots[0], el.querySelector('.m-in'), 1.2, 0.5); blink(tl, el, 1.8);
    out.forEach((l, i) => {
      const t = 2 + i * 0.35;
      send(tl, dots[1 + i], l, t, 0.7);
      tl.to(tool[i], i === 1 ? { rotation: 180, transformOrigin: '50% 50%', duration: 0.9, ease: 'power1.inOut' } : { scale: 1.25, transformOrigin: '50% 50%', duration: 0.22, repeat: 3, yoyo: true }, t + 0.7);
      trace(tl, back[i], { duration: 0.5 }, t + 1.4); send(tl, dots[4 + i], back[i], t + 1.5, 0.7);
    });
    tl.from(el.querySelector('.m-result'), { ...POP, duration: 0.6 }, 4.7); trace(tl, el.querySelector('.m-tick'), { duration: 0.35 }, 5);
  },
};

export function story(svg) {
  const g = svg.firstElementChild, tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.2, defaults: { ease: 'power2.out' } });
  tl.set(all(g, '.m-packet'), { opacity: 0 }, 0).fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
  stories[svg.dataset.mg](tl, g);
  tl.to(g, { opacity: 0, duration: 0.45 }, `+=${1.8}`);
  return tl;
}
