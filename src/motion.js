// Motion graphics, drawn once at build time and animated by motion-play.js.
// Each drawing is the finished picture, so it also works standing still (reduced motion, no JavaScript).
// Classes a, s, d, b, card, f, g, w are the shared line and fill styles; m-* names are hooks for the animation.
const n1 = (v) => +v.toFixed(1);
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const rect = (x, y, w, h, c, r = 4) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" class="${c}"/>`;
const circ = (x, y, r, c) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" class="${c}"/>`;
const path = (d, c) => `<path d="${d}" class="${c}"/>`;
const at = (x, y, s, c = '') => `<g transform="translate(${n1(x)} ${n1(y)})"><g${c && ` class="${c}"`}>${s}</g></g>`;
const packet = (c = '') => `<g class="m-packet ${c}">${circ(0, 0, 9, 'halo')}${circ(0, 0, 4, 'w')}</g>`;
const bot = path('M0-19V-13', 'a') + circ(0, -21, 2.4, 'w') + rect(-17, -13, 34, 27, 'card', 9) + circ(-6.5, 0, 2.8, 'w m-eye') + circ(6.5, 0, 2.8, 'w m-eye');
const tick = (s = 1) => path(`M${-6 * s} 0l${4.5 * s} ${4.5 * s}l${8 * s}-${9.5 * s}`, 'a m-tick');

// 1. RAG: search the pieces, pull out the ones that match, answer from them
const hits = [1, 7, 10];
const rag = range(15, (i) => rect(-122 + (i % 3) * 31, -72 + Math.floor(i / 3) * 30, 25, 22, hits.includes(i) ? 'card m-hit' : 'd m-chunk', 4)) +
  hits.map((i) => path(`M${-118 + (i % 3) * 31} ${-64 + Math.floor(i / 3) * 30}h17m-17 6h11`, 'b m-mark')).join('') +
  hits.map((i, k) => path(`M${-97 + (i % 3) * 31} ${-61 + Math.floor(i / 3) * 30}C0 ${-61 + Math.floor(i / 3) * 30} -8 ${-26 + k * 22} 32 ${-26 + k * 22}`, 's m-wire')).join('') +
  rect(32, -58, 92, 104, 'card', 10) + path('M46 46v18l18-18', 'a') + path('M46-40h34', 'a m-line') +
  [66, 54, 60].map((w, k) => circ(47, -18 + k * 20, 3, 'g m-cite') + path(`M56 ${-18 + k * 20}h${w - 8}`, 'a m-line')).join('') +
  `<g class="m-glass">${circ(-109 + 31, -61, 17, 'b')}${path('M-66-49l12 12', 'b')}</g>${hits.map(() => packet()).join('')}`;

// 2. chatbots at scale: one bot, thousands of conversations at the same moment
const says = [[-78, -70], [80, -62], [-104, -8], [102, 2]];
const crowd = [[26, 58], [32, 78], [38, 98]].map(([n, r], k) => range(n, (i) => {
  const a = (i / n) * Math.PI * 2 + k * 0.4, y = Math.sin(a) * r * 0.78 - 12;
  const x = Math.cos(a) * r * 1.18;
  return y > 44 || says.some(([u, v]) => Math.abs(x - u) < 23 && Math.abs(y - v) < 20) ? '' : circ(x, y, 3.1, `${(i + k) % 4 ? 'g' : 'w'} m-person`);
})).join('');
const chat = crowd + at(0, -14, `<g transform="scale(1.35)">${bot}</g>`, 'm-bot') +
  says.map(([x, y]) => at(x, y, path('M-14-10h28a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-18l-7 6v-6h-3a4 4 0 0 1-4-4v-11a4 4 0 0 1 4-4z', 'card') + path('M-10-3h20m-20 6h12', 's'), 'm-say')).join('') +
  '<text y="84" text-anchor="middle" font-size="34" class="w m-count">5,000</text>';

// 3. multi-agent systems: a planner splits the task, specialists work, the result comes back
const crew = [-88, 0, 88];
const agents = crew.map((x) => path(`M0-34C0 0 ${x} -14 ${x} 16`, 's m-down')).join('') + crew.map((x) => path(`M${x} 48C${x} 74 0 58 0 78`, 'd m-up')).join('') +
  at(0, -56, `<g transform="scale(1.25)">${bot}</g>`, 'm-plan') +
  crew.map((x) => at(x, 32, bot, 'm-agent') + at(x + 21, 14, circ(0, 0, 8.5, 'f') + `<g transform="scale(.62)">${tick()}</g>`, 'm-done')).join('') +
  at(0, 82, circ(0, 0, 10, 'f') + `<g transform="scale(.8)">${tick()}</g>`, 'm-result') + range(6, () => packet());

// 4. real-time speech and vision: sound becomes text, objects get found
const live = range(22, (i) => { const h = 6 + 17 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)); return rect(-120 + i * 5.4, -56 - h, 2.6, h * 2, 'g m-bar', 1.3); }) +
  path('M8-56h16m-6-6 6 6-6 6', 'a') + [78, 58, 70].map((w, i) => path(`M40 ${-72 + i * 16}h${w}`, 'a m-word')).join('') +
  rect(-120, -14, 240, 98, 'd', 8) +
  path('M-88 62L-58 8M-90 52l12 6', 'a') + path('M-14 6L6 44M12 6L-8 44', 'a') + circ(-13, 53, 8, 'a') + circ(11, 53, 8, 'a') + path('M66 10Q56 38 74 64Q92 38 82 10', 'a') +
  [[-102, 0, 56, 70], [-30, -2, 58, 70], [50, 2, 48, 70]].map(([x, y, w, h]) => `<g class="m-found"><path d="M${x} ${y + 12}v-12h12M${x + w - 12} ${y}h12v12M${x + w} ${y + h - 12}v12h-12M${x + 12} ${y + h}h-12v-12" class="b"/></g>`).join('') +
  path('M-114-8v86', 'b m-scan');

// 5. predicting failures: the line is still calm, the warning is already there
const past = [0, 6, -5, 8, -3, 5, -7, 4, 1, 9].map((v, i) => `${i ? 'L' : 'M'}${-122 + i * 14} ${n1(24 + v)}`).join('');
const predict = path('M-124 74h248M-124-74v148', 'd') + path('M-124-24h248', 'd m-limit') +
  path('M4 33C40 32 58 10 72-20C84-44 100-58 122-62L122-30C104-26 92-10 80 12C62 40 40 46 4 33Z', 'band m-band') +
  path(past, 'a m-past') + path('M4 33C46 36 62 12 76-14C88-36 102-46 122-48', 'b m-next') + circ(4, 33, 5, 'w m-now') +
  at(80, -22, circ(0, 0, 11, 'b') + circ(0, 0, 4, 'w'), 'm-alert') + at(80, -62, path('M0-13l14 24h-28z', 'card') + path('M0-5v7m0 4v.5', 'a'), 'm-warn');

// 6. to production: build, test, ship and watch, round and round
const ring = 68, posts = [[0, -ring], [ring * 1.35, 0], [0, ring], [-ring * 1.35, 0]];
const signs = [
  path('M-5-6l-6 6 6 6M5-6l6 6-6 6', 'a'), tick(1.1),
  path('M-10-5l10-5 10 5v10l-10 5-10-5zM-10-5l10 5 10-5M0 0v10', 'a'), path('M-11 2h5l4-9 5 15 3-6h5', 'a'),
];
const ship = `<ellipse rx="${ring * 1.35}" ry="${ring}" class="d"/><path d="M0-${ring}A${ring * 1.35} ${ring} 0 1 1-.1-${ring}" class="b m-ring"/>` +
  posts.map(([x, y], i) => at(x, y, circ(0, 0, 20, 'card') + signs[i], 'm-post')).join('') +
  at(0, 0, [[-26, -14], [-26, 14], [0, -20], [0, 0], [0, 20], [26, 0]].map(([x, y], i, all) => (i < 2 ? [2, 3, 4] : i < 5 ? [5] : []).map((j) => path(`M${x} ${y}L${all[j][0]} ${all[j][1]}`, 's')).join('')).join('') +
    [[-26, -14], [-26, 14], [0, -20], [0, 0], [0, 20], [26, 0]].map(([x, y]) => circ(x, y, 4, 'w m-neuron')).join('')) + packet();

const wrap = (name, d, box = '-134 -96 268 192') => `<svg class="mg" data-mg="${name}" viewBox="${box}" aria-hidden="true"><g class="dg">${d}</g></svg>`;
export const skillGraphics = [['rag', rag], ['chat', chat], ['agents', agents], ['live', live], ['predict', predict], ['ship', ship]].map(([n, d]) => wrap(n, d));

// Current job: a request arrives, an agent plans it, tools do the work, it is finished
const tools = [
  path('M-10-8c0-5 20-5 20 0v16c0 5-20 5-20 0zM-10-8c0 5 20 5 20 0M-10 0c0 5 20 5 20 0', 'a'),
  circ(0, 0, 5, 'a') + path(range(8, (i) => { const a = (i * Math.PI) / 4; return `M${n1(Math.cos(a) * 8)} ${n1(Math.sin(a) * 8)}L${n1(Math.cos(a) * 12)} ${n1(Math.sin(a) * 12)}`; }), 'a'),
  rect(-10, -12, 20, 24, 'a', 3) + path('M-5-5h10m-10 5h10m-10 5h6', 's'),
];
const rows = [-54, 0, 54];
export const workflowGraphic = wrap('work', path('M-152 0h48', 's m-in') + rows.map((y) => path(`M-46 0C-16 0-20 ${y} 12 ${y}`, 's m-out')).join('') + rows.map((y) => path(`M56 ${y}C92 ${y} 88 0 118 0`, 's m-back')).join('') +
  at(-172, 0, rect(-20, -15, 40, 30, 'card', 5) + path('M-17-11L0 3 17-11', 'a'), 'm-mail') +
  at(-75, 0, `<g transform="scale(1.45)">${bot}</g>`, 'm-plan') +
  rows.map((y, i) => at(34, y, rect(-22, -20, 44, 40, 'cardb', 9) + `<g class="m-tool">${tools[i]}</g>`, 'm-post')).join('') +
  at(140, 0, circ(0, 0, 21, 'f') + tick(1.6), 'm-result') + range(7, () => packet()), '-196 -80 362 160');
