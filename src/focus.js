// Small drawings for the "what comes in, what you get" list, in the order of
// `focus` in content.js, plus one for the shopping agents in Measured impact. Each picture is 340 x 76: input on the left, output on the right.
const path = (d, c = '') => `<path d="${d}"${c && ` class="${c}"`}/>`;
const box = (x, y, w, h, c = '', r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${c && ` class="${c}"`}/>`;
const dot = (x, y, r, c = '') => `<circle cx="${x}" cy="${y}" r="${r}"${c && ` class="${c}"`}/>`;
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const tick = (x, y) => path(`M${x} ${y}l4 4 8-9`, 'hi');

const raw = [
  // one long, unbroken film strip
  box(2, 20, 122, 36) + path(range(9, (i) => `M${12 + i * 13} 26h5M${12 + i * 13} 50h5`)) + path('M2 32h122M2 44h122', 'dim'),
  // a rough sound wave
  path([9, 22, 14, 34, 10, 26, 38, 18, 30, 12, 24, 34, 16, 28, 8, 20, 32, 14, 22, 10].map((h, i) => `M${5 + i * 6.2} ${38 - h * 0.8}v${h * 1.6}`).join('')),
  // a stack of dense pages
  box(44, 5, 48, 60, 'dim') + box(36, 9, 48, 60, 'fill') + path(range(8, (i) => `M43 ${17 + i * 6}h${[34, 30, 34, 24, 33, 28, 34, 19][i]}`)),
  // scattered readings
  [[6, 40], [14, 31], [22, 46], [31, 35], [39, 43], [47, 30], [55, 42], [63, 36], [71, 12], [79, 40], [87, 33], [95, 45], [103, 36], [111, 41], [119, 32]].map(([x, y]) => dot(x, y, 2.6, 'solid')).join(''),
  // overlapping product photos
  `<g transform="rotate(-9 30 38)">${box(8, 16, 46, 44, 'fill') + path('M14 52l12-15 9 9 6-6 8 12') + dot(42, 27, 3.5)}</g><g transform="rotate(7 88 38)">${box(66, 14, 46, 46, 'fill') + path('M80 26h18l-3 26H83zM85 26c0-8 8-8 8 0')}</g>`,
  // a crowded text message
  path('M14 10h98a8 8 0 0 1 8 8v32a8 8 0 0 1-8 8H36L22 70V58h-8a8 8 0 0 1-8-8V18a8 8 0 0 1 8-8z', 'fill') + path('M17 23h30m5 0h9m6 0h38M17 34h12m5 0h36m6 0h31M17 45h40m6 0h16'),
  // separate jobs: search, recommend, cart
  dot(20, 35, 11) + path('M28 43l9 9') + path('M64 22l5 10 11 1.6-8 7.8 2 11-10-5.2-10 5.2 2-11-8-7.8 11-1.6z') + path('M92 24h6l5 22h18l5-16h-26') + dot(105, 54, 3) + dot(119, 54, 3),
];

const clean = [
  // short, separate clips
  range(4, (i) => box(218 + i * 30, 22, 24, 32, i ? '' : 'on') + path(`M${227 + i * 30} 32l8 6-8 6z`, i ? '' : 'solid')),
  // two speakers, in clean lines
  dot(224, 22, 5, 'hi') + path('M238 18h92M238 27h58') + dot(224, 52, 5) + path('M238 48h78M238 57h92'),
  // an answer per requirement
  range(3, (i) => tick(220, 17 + i * 21) + path(`M242 ${17 + i * 21}h${[88, 68, 80][i]}`)),
  // the one that matters
  path('M218 46h112', 'dim') + [226, 242, 258, 290, 306, 322].map((x, i) => dot(x, [42, 46, 41, 45, 42, 46][i], 2.6, 'solid')).join('') + dot(274, 20, 3.4, 'solid') + dot(274, 20, 10, 'hi') + path('M274 34v12', 'hi'),
  // the same product, ranked by price
  range(3, (i) => box(218, 12 + i * 20, [58, 84, 112][i], 12, i ? '' : 'on', 3)),
  // a tidy table
  box(218, 11, 114, 54) + path('M218 29h114M218 47h114M256 11v54M298 11v54') + path('M226 20h20M264 20h24M306 20h16', 'hi') + path('M226 38h20M264 38h16M306 38h16M226 56h14M264 56h24M306 56h16'),
  // one conversation
  path('M224 8h64a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6h-50l-10 8v-8h-4a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z') + path('M230 20h46', 'hi') + path('M260 40h64a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6h-2v8l-10-8h-52a6 6 0 0 1-6-6V46a6 6 0 0 1 6-6z', 'on') + path('M268 52h42', 'hi'),
];

export const picture = (i) => `<svg class="turn" viewBox="0 0 340 76" aria-hidden="true">
    <g class="in">${raw[i]}</g><path class="wire" d="M130 38h12M200 38h12"/>
    <g class="lens">${dot(171, 38, 28, 'ball')}<path class="shine" d="M150 27a24 24 0 0 1 14-11"/><path class="go" d="M160 38h22m-7-7 7 7-7 7"/></g>
    <g class="out">${clean[i]}</g></svg>`;
