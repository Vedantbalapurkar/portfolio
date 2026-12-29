import gsap from 'gsap';
import { $, $$, clamp, isLight, lenis, mix, onTheme, root, still, touch } from './shell.js';
import { dbscan, isolationForest } from './anomaly.js';

const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const make = (tag, className = '', textContent = '') => Object.assign(document.createElement(tag), { className, textContent });
const pulse = { v: 0 }; // how busy the demo in view is; the ball glows with it

/* ---------- one model per demo, fetched only when somebody asks for it ---------- */
function model(kind, note) {
  let worker, jobs = {}, n = 0, ready = false;
  const say = (text, part) => { note.textContent = text; note.style.setProperty('--part', part ?? 0); note.classList.toggle('loading', part !== undefined); };
  const fail = (why) => { console.warn(why); worker?.terminate(); worker = null; ready = false; Object.values(jobs).forEach((j) => j.no(new Error(why))); jobs = {}; say('The model could not be loaded. Check your connection, then try again.'); };
  const boot = () => {
    worker = new Worker(new URL('./lab-worker.js', import.meta.url), { type: 'module' });
    worker.onerror = (e) => fail(e.message || 'worker failed');
    worker.onmessage = ({ data: m }) => {
      if (m.progress !== undefined) { if (!ready) say(m.progress < 1 ? `Loading the model, ${Math.round(m.progress * 100)}%` : 'Starting the model', Math.min(1, m.progress)); return; }
      const j = jobs[m.id]; delete jobs[m.id];
      if (m.error) { if (ready) { say('Something went wrong. Please try again.'); j?.no(new Error(m.error)); } else { if (j) jobs[m.id] = j; fail(m.error); } } else { if (!ready) { ready = true; say(''); } j?.ok(m.out); }
    };
  };
  return { get ready() { return ready; }, get started() { return !!worker; }, say, run(job, data = {}, move = []) {
    if (!worker) { boot(); say('Loading the model', 0); }
    return new Promise((ok, no) => { jobs[++n] = { ok, no }; worker.postMessage({ id: n, kind, job, ...data }, move); });
  } };
}
const leave = (el, fn) => new IntersectionObserver(([e]) => { if (!e.isIntersecting) fn(); }).observe(el);

/* ---------- 1. ask: search by meaning next to search by exact words ---------- */
{
  const pages = JSON.parse($('#passages').textContent), form = $('#ask form'), box = $('#q'), get = $('#ask .get'), cols = { meaning: $('#by-meaning'), words: $('#by-words') };
  const m = model('ask', $('#ask .say')); let asked = '', indexed = null;
  const skip = new Set('a an and are as at be but by can could did do does for from had has have he her his how i if in is it its me my of on or our she so that the their them they this to us was we were what when where which who why will with would you your vedant'.split(' '));
  const split = (t) => t.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter((w) => !skip.has(w)) ?? [];
  const bags = pages.map((p) => split(`${p.t} ${p.t} ${p.x}`)), mean = bags.reduce((s, b) => s + b.length, 0) / bags.length;
  const words = (q) => { const set = [...new Set(split(q))], idf = set.map((w) => { const n = bags.filter((b) => b.includes(w)).length; return Math.log(1 + (pages.length - n + 0.5) / (n + 0.5)); }); return bags.map((b) => set.reduce((s, w, i) => { const f = b.filter((x) => x === w).length; return s + (idf[i] * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * b.length) / mean)); }, 0)); };
  const list = (el, scores, floor, none) => {
    const top = scores.map((s, i) => [s, pages[i]]).filter(([s]) => s > floor).sort((a, b) => b[0] - a[0]).filter(([, p], i, all) => !p.h.includes('#case-') || all.findIndex(([, q]) => q.h === p.h) === i).slice(0, 3), max = top[0]?.[0];
    el.replaceChildren(...(top.length ? top.map(([s, p]) => { const li = make('li'), a = make('a', '', p.t); a.href = p.h; const bar = make('i'); bar.style.setProperty('--s', (s / max).toFixed(2)); li.append(a, make('p', '', p.x), bar); return li; }) : [make('li', 'none', none)]));
  };
  async function ask(q) {
    asked = q.trim(); if (!asked) return; box.value = asked; $('#ask .results').hidden = false;
    list(cols.words, words(asked), 0, 'No page contains these words.');
    if (!m.started) return;
    const now = asked; pulse.v = 1;
    try { await (indexed ??= m.run('index', { texts: pages.map((p) => `${p.t}. ${p.x}`) })); const s = await m.run('ask', { q: now }); if (now === asked) list(cols.meaning, s, 0.18, 'Nothing here is close to that question.'); } catch { indexed = null; get.hidden = false; }
  }
  form.onsubmit = (e) => { e.preventDefault(); ask(box.value); };
  $$('#ask .try button').forEach((b) => (b.onclick = () => ask(b.textContent)));
  get.onclick = () => { get.hidden = true; m.run('load').catch(() => (get.hidden = false)); ask(asked || $('#ask .try button').textContent); };
}

/* ---------- 2. listen: speech to text while you talk ---------- */
{
  const el = $('#listen'), go = $('.go', el), out = $('.out', el), meter = $('.meter', el), file = $('input[type=file]', el), lang = $('select', el), into = $('input[type=checkbox]', el), m = model('listen', $('.say', el)), MAX = 30, HZ = 16000;
  let live = null;
  const write = async (audio, last) => {
    let peak = 0; for (const x of audio) peak = Math.max(peak, Math.abs(x));
    if (peak < 0.012) { if (last) m.say('I couldn’t hear anything. Check the microphone, then try again.'); return; }
    const text = await m.run('listen', { audio, language: lang.value, task: into.checked ? 'translate' : 'transcribe' }); out.textContent = text || 'No words found in that recording.'; out.classList.toggle('draft', !last);
  };
  // any sample rate to the 16,000 a second Whisper expects
  const thin = (chunks, rate) => { const all = new Float32Array(chunks.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of chunks) { all.set(x, o); o += x.length; } const k = rate / HZ, res = new Float32Array(Math.floor(all.length / k)); for (let i = 0; i < res.length; i++) { const a = Math.floor(i * k), b = Math.max(a + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = a; j < b; j++) s += all[j]; res[i] = s / (b - a); } return res; };
  const label = (on) => { go.classList.toggle('on', on); $('span', go).textContent = on ? 'Stop' : 'Start talking'; };
  async function stop() { const l = live; if (!l) return; live = null; label(false); meter.style.setProperty('--v', 0); l.stream.getTracks().forEach((t) => t.stop()); l.ctx.close(); if (l.chunks.length) { m.say(m.ready ? 'Finishing' : 'Loading the model'); try { await write(thin(l.chunks, l.rate), true); if ($('.say', el).textContent === 'Finishing') m.say(''); } catch { /* the message is already shown */ } } }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) return m.say('This browser gives no access to a microphone. Try a recording instead.');
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }); } catch { return m.say('The microphone is blocked. Allow it in your browser, or use a recording.'); }
    const ctx = new AudioContext(), code = 'registerProcessor("tap",class extends AudioWorkletProcessor{process([i]){if(i[0])this.port.postMessage(i[0].slice());return true}})', url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url);
    const l = (live = { stream, ctx, rate: ctx.sampleRate, chunks: [], n: 0 }), tap = new AudioWorkletNode(ctx, 'tap');
    tap.port.onmessage = ({ data }) => { if (live !== l) return; l.chunks.push(data); l.n += data.length; let s = 0; for (const x of data) s += x * x; const v = Math.min(1, Math.sqrt(s / data.length) * 7); pulse.v = Math.max(pulse.v, v); meter.style.setProperty('--v', Math.max(v, (parseFloat(meter.style.getPropertyValue('--v')) || 0) * 0.94).toFixed(3)); meter.style.setProperty('--t', (l.n / l.rate / MAX).toFixed(3)); if (l.n / l.rate >= MAX) stop(); };
    ctx.createMediaStreamSource(stream).connect(tap); label(true); out.textContent = ''; m.say('');
    m.run('load').catch(stop);
    while (live === l) { if (m.ready && l.n / l.rate > 1.4) { try { await write(thin(l.chunks, l.rate), false); } catch { break; } } await new Promise((r) => setTimeout(r, 250)); }
  }
  go.onclick = () => (live ? stop() : start());
  file.onchange = async () => {
    const f = file.files[0]; file.value = ''; if (!f) return; await stop(); out.textContent = '';
    let a; try { a = await new OfflineAudioContext(1, 1, HZ).decodeAudioData(await f.arrayBuffer()); } catch { return m.say('That file has no sound this browser can read.'); }
    m.say('Listening to the recording'); pulse.v = 1;
    try { await write(a.getChannelData(0).slice(0, HZ * MAX), true); m.say(a.duration > MAX ? `This demo reads the first ${MAX} seconds.` : ''); } catch { /* shown */ }
  };
  leave(el, stop); addEventListener('pagehide', stop);
}

/* ---------- 3. see: boxes around what the camera finds ---------- */
{
  const el = $('#see'), view = $('.view', el), video = $('video', el), over = $('canvas', el), cam = $('.go', el), file = $('input[type=file]', el), sure = $('input[type=range]', el), found = $('.found', el), speed = $('.speed', el), m = model('see', $('.say', el)), small = document.createElement('canvas');
  let stream = null, last = null; // last: { boxes, photo }
  function paint() {
    if (!last) return; const g = over.getContext('2d'), W = over.width, H = over.height, min = +sure.value / 100, keep = last.boxes.filter((b) => b.score >= min), px = W / over.clientWidth || 1;
    g.clearRect(0, 0, W, H); if (last.photo) g.drawImage(last.photo, 0, 0, W, H);
    g.lineWidth = 2.5 * px; g.font = `500 ${15 * px}px "Albert Sans", Arial, sans-serif`; g.textBaseline = 'middle';
    for (const { box: b, label, score } of keep.sort((a, c) => a.score - c.score)) {
      const x = clamp(b.xmin) * W, y = clamp(b.ymin) * H, w = clamp(b.xmax) * W - x, h = clamp(b.ymax) * H - y, t = `${label} ${Math.round(score * 100)}%`, tw = g.measureText(t).width + 16 * px, th = 25 * px, ty = Math.max(0, y - th);
      g.strokeStyle = '#8fe6ff'; g.beginPath(); g.roundRect(x, y, w, h, 7 * px); g.stroke(); g.fillStyle = '#8fe6ff'; g.beginPath(); g.roundRect(Math.min(x, W - tw), ty, tw, th, 7 * px); g.fill(); g.fillStyle = '#06121c'; g.fillText(t, Math.min(x, W - tw) + 8 * px, ty + th / 2);
    }
    const count = {}; keep.forEach((b) => (count[b.label] = (count[b.label] ?? 0) + 1));
    const text = Object.entries(count).map(([k, n]) => `${k} ${n}`), now = text.join('|') || '-'; if (found.dataset.now !== now) { found.dataset.now = now; found.replaceChildren(...(text.length ? text : ['Nothing yet. Try more light, or move closer.']).map((t) => make('li', '', t))); }
  }
  async function look(source, w, h) {
    const k = Math.min(1, 480 / Math.max(w, h)); small.width = Math.round(w * k); small.height = Math.round(h * k); const g = small.getContext('2d', { willReadFrequently: true }); g.drawImage(source, 0, 0, small.width, small.height);
    const { data } = g.getImageData(0, 0, small.width, small.height), t = performance.now(), first = !m.ready, boxes = await m.run('see', { data: data.buffer, w: small.width, h: small.height }, [data.buffer]);
    if (!first) speed.textContent = `${Math.round(performance.now() - t)} milliseconds per look`; return boxes;
  }
  const fit = (w, h) => { view.style.setProperty('--ratio', w / h); view.classList.add('open'); over.width = Math.min(1280, w); over.height = Math.round((over.width * h) / w); };
  const label = (on) => { cam.classList.toggle('on', on); $('span', cam).textContent = on ? 'Stop' : 'Start the camera'; };
  function stop() { if (!stream) return; stream.getTracks().forEach((t) => t.stop()); stream = null; video.srcObject = null; label(false); view.classList.remove('open'); last = null; found.replaceChildren(); found.dataset.now = ''; speed.textContent = ''; }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) return m.say('This browser gives no access to a camera. Try a photo instead.');
    let s; try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 960 } } }); } catch { return m.say('The camera is blocked. Allow it in your browser, or use a photo.'); }
    m.say(''); stream = s; video.srcObject = s; label(true); last = null; await video.play().catch(() => {}); if (stream !== s) return; fit(video.videoWidth || 4, video.videoHeight || 3); over.getContext('2d').clearRect(0, 0, over.width, over.height);
    while (stream === s) { try { const boxes = await look(video, video.videoWidth, video.videoHeight); if (stream !== s) break; last = { boxes }; pulse.v = Math.max(pulse.v, 0.7); paint(); } catch { stop(); } await new Promise(requestAnimationFrame); }
  }
  cam.onclick = () => (stream ? stop() : start());
  file.onchange = async () => {
    const f = file.files[0]; file.value = ''; if (!f) return; stop();
    let photo; try { photo = await createImageBitmap(f); } catch { return m.say('That file is not a photo this browser can read.'); }
    fit(photo.width, photo.height); found.replaceChildren(); found.dataset.now = ''; last = { boxes: [], photo }; over.getContext('2d').drawImage(photo, 0, 0, over.width, over.height); pulse.v = 1; m.say(m.ready ? 'Looking' : 'Loading the model');
    try { last = { boxes: await look(photo, photo.width, photo.height), photo }; paint(); m.say(''); } catch { /* shown */ }
  };
  sure.oninput = () => { $('output', el).textContent = `${sure.value}%`; paint(); };
  leave(el, stop); addEventListener('pagehide', stop);
}

/* ---------- 4. spot: find the odd readings ---------- */
{
  const el = $('#spot'), cv = $('canvas', el), g = cv.getContext('2d'), say = $('.count', el), sliders = { share: $('#share'), eps: $('#eps'), min: $('#min') }; let way = 'forest', pts = [], seed = 4, flagged = [], score = null, heat = null, hover = null;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646, bell = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.28318 * rnd());
  function fresh() { pts = []; const a = [0.27 + rnd() * 0.08, 0.3 + rnd() * 0.1], b = [0.66 + rnd() * 0.08, 0.6 + rnd() * 0.1]; for (let i = 0; i < 70; i++) pts.push([a[0] + bell() * 0.05, a[1] + bell() * 0.06]); for (let i = 0; i < 80; i++) { const t = bell() * 0.075; pts.push([b[0] + t, b[1] + t * 0.6 + bell() * 0.04]); } for (let i = 0; i < 6; i++) pts.push([0.06 + rnd() * 0.88, 0.06 + rnd() * 0.88]); pts = pts.map((p) => p.map((v) => clamp(v, 0.02, 0.98))); }
  function think(relearn = true) {
    if (way === 'forest') {
      if (relearn || !score) { const s0 = seed; seed = 99; score = isolationForest(pts, { random: rnd }); seed = s0; const N = 44, M = 30; heat = { N, M, v: Array.from({ length: N * M }, (_, i) => score([((i % N) + 0.5) / N, (Math.floor(i / N) + 0.5) / M])) }; }
      const all = pts.map(score), n = Math.round((pts.length * sliders.share.value) / 100), cut = [...all].sort((a, b) => b - a)[n - 1] ?? Infinity; flagged = all.map((s) => (s >= cut ? -1 : 0));
    } else flagged = dbscan(pts, sliders.eps.value / 100, +sliders.min.value);
    const n = flagged.filter((f) => f < 0).length, groups = new Set(flagged.filter((f) => f >= 0)).size;
    say.textContent = `${n} of ${pts.length} readings flagged${way === 'forest' ? '.' : `, and ${groups} normal group${groups === 1 ? '' : 's'} found.`}`; paint();
  }
  function paint() {
    const dpr = Math.min(2, devicePixelRatio), W = (cv.width = cv.clientWidth * dpr), H = (cv.height = cv.clientHeight * dpr), css = getComputedStyle(document.body), col = (v) => css.getPropertyValue(v).trim(), light = isLight(); if (!W) return;
    if (way === 'forest' && heat) { const { N, M, v } = heat; const t = document.createElement('canvas'); t.width = N; t.height = M; const q = t.getContext('2d'), im = q.createImageData(N, M); v.forEach((s, i) => { const o = ((M - 1 - Math.floor(i / N)) * N + (i % N)) * 4, k = clamp((s - 0.42) / 0.36); im.data.set(light ? [180, 82, 10, k * 70] : [255, 170, 90, k * 80], o); }); q.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(t, 0, 0, W, H); }
    g.strokeStyle = col('--line'); g.lineWidth = dpr; g.beginPath(); for (let i = 1; i < 6; i++) { g.moveTo((W * i) / 6, 0); g.lineTo((W * i) / 6, H); } for (let i = 1; i < 4; i++) { g.moveTo(0, (H * i) / 4); g.lineTo(W, (H * i) / 4); } g.stroke();
    const tones = light ? ['#1f6fc4', '#6b3fd0', '#08756a', '#8a3a86'] : ['#7fd6f5', '#b7a4ff', '#86e6c4', '#eab2f5'];
    pts.forEach(([x, y], i) => { const X = x * W, Y = (1 - y) * H, odd = flagged[i] < 0; g.beginPath(); g.arc(X, Y, (odd ? 4.6 : 3.7) * dpr, 0, 7); g.fillStyle = odd ? col('--alert') : tones[(way === 'forest' ? 0 : flagged[i]) % 4]; g.globalAlpha = odd ? 1 : 0.82; g.fill(); g.globalAlpha = 1; if (odd) { g.beginPath(); g.arc(X, Y, 9.5 * dpr, 0, 7); g.lineWidth = 1.8 * dpr; g.strokeStyle = col('--alert'); g.stroke(); } });
    if (hover && way === 'groups') { g.beginPath(); g.ellipse(hover[0] * W, (1 - hover[1]) * H, (sliders.eps.value / 100) * W, (sliders.eps.value / 100) * H, 0, 0, 7); g.setLineDash([5 * dpr, 5 * dpr]); g.lineWidth = 1.4 * dpr; g.strokeStyle = col('--white'); g.stroke(); g.setLineDash([]); }
  }
  const add = (p) => { pts.push(p); pulse.v = 1; think(); };
  const at = (e) => { const b = cv.getBoundingClientRect(); return [clamp((e.clientX - b.left) / b.width, 0.01, 0.99), clamp(1 - (e.clientY - b.top) / b.height, 0.01, 0.99)]; };
  cv.onclick = (e) => add(at(e)); cv.onpointermove = (e) => { if (e.pointerType === 'mouse' && way === 'groups') { hover = at(e); paint(); } }; cv.onpointerleave = () => { if (hover) { hover = null; paint(); } };
  $$('input[name=way]', el).forEach((r) => (r.onchange = () => { way = r.value; $$('[data-way]', el).forEach((x) => (x.hidden = x.dataset.way !== way)); think(); }));
  Object.entries(sliders).forEach(([k, s]) => (s.oninput = () => { s.nextElementSibling.textContent = k === 'min' ? s.value : `${s.value}%`; think(false); }));
  $('.odd', el).onclick = () => add([rnd() < 0.5 ? 0.04 + rnd() * 0.12 : 0.84 + rnd() * 0.12, rnd() < 0.5 ? 0.05 + rnd() * 0.1 : 0.88 + rnd() * 0.08]);
  $('.new', el).onclick = () => { fresh(); pulse.v = 1; think(); };
  fresh(); think(); onTheme(paint); new ResizeObserver(paint).observe(cv);
}

/* ---------- the ball: one stage per demo, and it moves between them as you scroll ---------- */
const stages = $$('.stage').map((el) => ({ el, shape: el.dataset.shape })), title = $('[data-glass]'), texts = $$('[data-shade]');
const view = { flask: [0.2, 0.12, 0.5], galaxy: [-0.2, 0.12, 0.45], voice: [-0.35, 0.1, 0.45], frame: [-0.4, 0.16, 0.4], odd: [-0.3, 0.2, 0.5], core: [0.3, 0.2, 0.5] };
let lens, morph, state = null, busy = 0, cut = false; const intro = { v: still ? 1 : 0 };
function pose(dt) {
  const H = innerHeight, mid = H / 2; for (const s of stages) { const q = (s.r = s.el.getBoundingClientRect()); s.c = q.top + q.height / 2; }
  let i = stages.findIndex((s) => s.c > mid); if (i < 0) i = stages.length;
  const A = stages[Math.max(0, i - 1)], B = stages[Math.min(stages.length - 1, i)], gap = B.c - A.c, x = gap ? clamp((mid - A.c) / gap) : 0, stay = still || innerWidth <= 860 || (A.el.closest('.bench') && B.el.closest('.bench')), k = stay ? +(x >= 0.5) : ease(0.3, 0.7, x), t = lens.time(); // between demos the ball leaves with its text, so it never covers words
  const box = (s) => [s.r.left + s.r.width / 2, s.c, s.r.width / 2], a = box(A), b = box(B), turn = (s) => { const v = view[s.shape]; return [v[0] + (still ? 0 : Math.sin(t * 0.32) * v[2]), v[1]]; }, f = turn(A), h = turn(B);
  busy += (pulse.v - busy) * (1 - Math.pow(0.8, dt * 60)); pulse.v *= Math.pow(0.955, dt * 60);
  const [px, py, r] = a.map((v, n) => mix(v, b[n], k)), R = r * mix(0.55, 1, intro.v) * (1 + busy * 0.03) * (stay && !still && A !== B ? mix(0.05, 1, ease(0, 0.14, Math.abs(x - 0.5))) : 1);
  state = { from: A.shape, to: B.shape, k, yaw: mix(f[0], h[0], k), pitch: mix(f[1], h[1], k), sel: -1, alpha: intro.v, r };
  const p = { x: px, y: py, r: R, energy: (0.42 + busy * 0.6) * intro.v, glow: intro.v, hue: mix(-0.1, 0.75, stages.indexOf(A) / stages.length + (k / stages.length)), net: 0, form: 'layers', light: isLight() ? 1 : 0, shades: texts.map((e) => e.getBoundingClientRect()).filter((q) => q.bottom > 0 && q.top < H).slice(0, 4) };
  const q = title.getBoundingClientRect(), dx = Math.max(q.left - px, 0, px - q.right), dy = Math.max(q.top - py, 0, py - q.bottom); if (q.bottom > 0 && Math.hypot(dx, dy) < R + 30) { p.text = title; p.textBox = q; p.textAlpha = 1; }
  return p;
}
function draw(dt) {
  const p = pose(dt), o = lens.frame(dt, p);
  if (!!p.text !== cut) { cut = !!p.text; title.classList.toggle('cut', cut); }
  if (cut) { const s = title.style; s.setProperty('--mx', `${o.x - p.textBox.left}px`); s.setProperty('--my', `${o.y - p.textBox.top}px`); s.setProperty('--mr', `${p.r}px`); }
}
async function start() {
  await Promise.race([document.fonts.load('300 100px "Albert Sans"', 'A').then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 3000))]);
  const [{ createLens }, { createMorph }] = await Promise.all([import('./gl.js'), import('./morph.js')]);
  morph = createMorph(touch ? 5200 : 9000, []);
  lens = createLens($('#gl'), { still, touch, after: (...a) => state && morph.draw(...a, state) }); lens.setText(title);
  let W = innerWidth, wait;
  addEventListener('resize', () => { lens.resize(); if (innerWidth !== W) { W = innerWidth; clearTimeout(wait); wait = setTimeout(() => { lens.setText(title); if (still) draw(0); }, 150); } if (still) draw(0); });
  onTheme(() => draw(0));
  if (still) { addEventListener('scroll', () => requestAnimationFrame(() => draw(0)), { passive: true }); new ResizeObserver(() => draw(0)).observe(document.body); draw(0); }
  else { gsap.to(intro, { v: 1, duration: 2, ease: 'power3.out' }); gsap.ticker.add((_, ms) => draw(Math.min(ms, 60) / 1000)); }
  stages.forEach((s, i) => setTimeout(() => morph.warm(s.shape), 400 + i * 120));
  root.dataset.lens = 'on';
}
if (lenis) gsap.ticker.add((t) => lenis.raf(t * 1000));
start().catch((e) => { console.warn('3D view unavailable, showing the static background.', e.message); root.classList.add('no-gl'); title.classList.remove('cut'); });
