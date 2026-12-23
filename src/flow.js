// "How it works": a glass lens travels along the pipeline and brings each step
// into focus. It plays once, then follows the pointer, a click or the keyboard.
import gsap from 'gsap';

export function createFlow(root, still) {
  const strip = root.querySelector('.strip'), steps = [...root.querySelectorAll('.steps li')], btn = root.querySelector('.replay');
  const n = steps.length, pos = { x: 0.5 }; // position in steps: 0.5 = middle of the first
  let on = -1, tour = null, seen;
  const paint = () => {
    root.style.setProperty('--at', pos.x);
    const i = Math.min(n - 1, Math.max(0, Math.floor(pos.x)));
    if (i !== on) { on = i; steps.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); li.firstElementChild.setAttribute('aria-pressed', k === i); }); }
  };
  const label = (playing) => { btn.textContent = playing ? 'Pause' : 'Play the flow'; };
  const halt = () => { tour?.kill(); tour = null; label(false); };
  const go = (x, duration = 0.7) => { seen?.disconnect(); halt(); gsap.to(pos, { x, duration: still ? 0 : duration, ease: 'power3.out', overwrite: true, onUpdate: paint, onComplete: paint }); };
  const play = () => {
    halt(); gsap.killTweensOf(pos); pos.x = 0.5; paint(); label(true);
    tour = gsap.timeline({ onComplete: () => { tour = null; label(false); } });
    for (let i = 1; i < n; i++) tour.to(pos, { x: i + 0.5, duration: 1.1, ease: 'power2.inOut', onUpdate: paint }, '+=1.3');
  };

  // Scrolling under a resting mouse also fires pointer events; only real movement counts.
  let last = '';
  const moved = (e) => { const at = `${e.screenX},${e.screenY}`, yes = last && at !== last; last = at; return yes && e.pointerType === 'mouse'; };

  root.classList.add('live'); paint();
  if (still) btn.hidden = true;
  btn.onclick = () => (tour ? halt() : play());
  steps.forEach((li, i) => {
    li.firstElementChild.onclick = () => go(i + 0.5);
    li.onpointermove = (e) => { if (moved(e) && (tour || on !== i)) go(i + 0.5); };
  });
  strip.onpointermove = (e) => { if (!moved(e)) return; const b = strip.getBoundingClientRect(); go(Math.min(n - 0.5, Math.max(0.5, ((e.clientX - b.left) / b.width) * n)), 0.45); };
  strip.onpointerleave = () => { if (!tour) go(on + 0.5); };
  strip.onclick = (e) => { const b = strip.getBoundingClientRect(); go(Math.floor(((e.clientX - b.left) / b.width) * n) + 0.5); };

  return {
    start() { if (still || !strip.offsetParent) return; seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); play(); } }, { threshold: 0.6 }); seen.observe(strip); },
    stop() { seen?.disconnect(); halt(); gsap.killTweensOf(pos); pos.x = 0.5; paint(); },
  };
}
