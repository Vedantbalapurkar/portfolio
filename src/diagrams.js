// One drawing per pipeline step, on a 240 x 240 grid centred on 0,0.
// Classes: a = white line, s = blue line, d = quiet line, f/g/w = blue, sky, white fills.
const n1 = (v) => +v.toFixed(1);
const rect = (x, y, w, h, c = 'a', r = 4) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" class="${c}"/>`;
const line = (x1, y1, x2, y2, c = 'a') => `<path d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}" class="${c}"/>`;
const circ = (x, y, r, c = 'a') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" class="${c}"/>`;
const path = (d, c = 'a') => `<path d="${d}" class="${c}"/>`;
const text = (x, y, t, size, c = 'w') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" class="${c}">${t}</text>`;
const play = (x, y, s, c = 'w') => path(`M${x - s * 0.5} ${y - s * 0.62}L${x + s * 0.62} ${y}L${x - s * 0.5} ${y + s * 0.62}Z`, c);
const words = (x, y, widths, c = 'g', gap = 14) => [].concat(widths).map((w, i) => rect(x, y + i * gap, w, 5, c, 2.5)).join('');
// speech as vertical bars; rough = uneven, otherwise a smooth envelope
const wave = (x, y, w, amp, rough = true, c = 'g', step = 7) => Array.from({ length: Math.floor(w / step) }, (_, i) => {
  const k = i / (w / step - 1), env = Math.sin(Math.PI * k) * 0.75 + 0.25;
  const h = Math.max(4, amp * env * (rough ? 0.25 + 0.75 * Math.abs(Math.sin(i * 12.9898) * Math.cos(i * 4.1)) : 0.55 + 0.45 * Math.sin(i * 0.9)));
  return rect(x + i * step, y - h, 3.4, h * 2, c, 1.7);
}).join('');
const check = (x, y, s, c = 'a') => path(`M${x - s} ${y}l${s * 0.7} ${s * 0.7}l${s * 1.3} ${-s * 1.5}`, c);
const bubble = (x, y, w, h, side = -1, c = 'a') => rect(x, y, w, h, c, 14) + path(side < 0 ? `M${x + 18} ${y + h}v14l16-14` : `M${x + w - 18} ${y + h}v14l-16-14`, c);
const person = (x, y, c = 'a') => circ(x, y - 7, 6.5, c) + path(`M${x - 11} ${y + 13}a11 11 0 0 1 22 0`, c);

// three surgical tools, drawn the same way in "watch" and "detect"
const tools = () =>
  `<g transform="translate(-46 -14) rotate(-52)">${rect(-34, -3.5, 44, 7, 'a', 3.5)}${path('M10 -3.5L34 0L12 3.5Z', 'g')}</g>` +
  `<g transform="translate(8 6) rotate(18)">${path('M-6 -40L8 12M6 -40L-8 12')}${circ(12, 21, 9)}${circ(-12, 21, 9)}${circ(0, -17, 1.8, 'w')}</g>` +
  `<g transform="translate(58 -10) rotate(24)">${path('M-7 -34Q-9 6 0 34Q9 6 7 -34')}</g>`;
const corners = (x, y, w, h, l = 9) => path(`M${x} ${y + l}V${y}H${x + l}M${x + w - l} ${y}H${x + w}V${y + l}M${x + w} ${y + h - l}V${y + h}H${x + w - l}M${x + l} ${y + h}H${x}V${y + h - l}`, 'b');
const screen = () => rect(-96, -64, 192, 124, 'd', 8);

const cluster = [[-52, -34], [-38, -46], [-30, -28], [-60, -18], [-42, -14], [-24, -44], [-48, -52], [-20, -20], [-66, -36], [-34, -2]];
const cluster2 = [[24, 34], [38, 24], [46, 42], [30, 52], [14, 46], [52, 28], [20, 20], [42, 58]];
const dots = () => [...cluster, ...cluster2].map(([x, y]) => circ(x, y, 3.6, 'g')).join('');
const odd = (x, y) => circ(x, y, 5, 'w') + circ(x, y, 11, 'b');

// shared parts for the blueprints
const env = (x, y, w, h, c = 'a') => rect(x, y, w, h, c, 6) + path(`M${x + 4} ${y + 5}L${x + w / 2} ${y + h * 0.58}L${x + w - 4} ${y + 5}`, c.startsWith('card') ? 'a' : c);
const bot = (x, y, k = 1, c = 'card') => `<g transform="translate(${x} ${y}) scale(${k})">${line(0, -30, 0, -21)}${circ(0, -33, 3.5, 'w')}${rect(-24, -21, 48, 38, c, 12)}${circ(-9, -3, 4, 'w')}${circ(9, -3, 4, 'w')}</g>`;
const doc = (x, y, w, h, rows, c = 'card') => rect(x, y, w, h, c, 6) + words(x + 10, y + 13, rows, 'g', 12);
const cross = (x, y, s, c = 'a') => path(`M${x - s} ${y - s}l${2 * s} ${2 * s}M${x + s} ${y - s}l${-2 * s} ${2 * s}`, c);
const choice = (x, y) => circ(x, y, 17, 'w') + check(x - 1, y + 2, 7, 'k') + circ(x + 44, y, 17, 's') + cross(x + 44, y, 5.5, 's');
const lens = (x, y, r) => circ(x, y, r, 'b') + line(x + r * 0.72, y + r * 0.72, x + r * 1.5, y + r * 1.5, 'b');
const table = (x, y, w, rows, rh = 20) => rect(x, y, w, rows * rh, 'card', 6) + Array.from({ length: rows - 1 }, (_, i) => line(x, y + (i + 1) * rh, x + w, y + (i + 1) * rh, 'd')).join('');
const bell = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${path('M-24 16h48c-7 -7 -7 -14 -7 -24a17 17 0 0 0 -34 0c0 10 0 17 -7 24Z', 'card')}${path('M-6 24a6 6 0 0 0 12 0')}${line(0, -31, 0, -25)}</g>`;

export const diagrams = {
  medlearn: [
    // a full-length recording
    rect(-90, -70, 180, 104, 'a', 8) + play(0, -18, 26) + rect(-90, 54, 180, 6, 'dq', 3) + rect(-90, 54, 26, 6, 'w', 3) + circ(-64, 57, 7, 'w') + path('M0 -112v22M-9 -103l9 -9l9 9', 's'),
    // speech becomes text
    wave(-88, -44, 178, 34) + path('M0 2v20M-7 15l7 7l7 -7', 's') + words(-88, 42, [176, 140, 162, 96], 'w'),
    // the same words, sorted by who said them
    person(-84, -42) + person(-84, 44, 's') + line(-60, 1, 92, 1, 'd') +
      [[-58, 46], [22, 30], [66, 26]].map(([x, w]) => rect(x, -56, w, 28, 'w', 5)).join('') + [[-8, 26], [54, 10], [-58, 12]].map(([x, w]) => rect(x, 30, w, 28, 'g', 5)).join('') + rect(74, 30, 18, 28, 'g', 5),
    // cut into steps, each with metadata
    [[-92, 30], [-56, 44], [-6, 24], [24, 40], [70, 22]].map(([x, w], i) => rect(x, -44, w, 52, i % 2 ? 'g' : 'f', 5) + words(x, 26, [w * 0.86, w * 0.55], 'w', 11)).join('') + [-59, -9, 21, 67].map((x) => path(`M${x} -72V20`, 'cut')).join(''),
    // lessons with progress
    [[-24, -68], [-12, -50], [0, -32]].map(([x, y], i) => rect(x - 66, y, 132, 78, i === 2 ? 'card' : 'd', 8)).join('') + play(-32, 7, 20) + words(-8, -4, [54, 38], 'g') + rect(-66, 68, 132, 7, 'dq', 3.5) + rect(-66, 68, 88, 7, 'w', 3.5) + check(84, 71, 7, 's'),
  ],
  transcriber: [
    rect(-17, -74, 34, 66, 'a', 17) + path('M-34 -26v4a34 34 0 0 0 68 0v-4M0 12v24M-18 36h36') + [54, 72, 90].map((r, i) => path(`M${-r} ${-58 + i * 4}q-8 24 0 48M${r} ${-58 + i * 4}q8 24 0 48`, i === 2 ? 'd' : 's')).join('') + wave(-60, 74, 122, 20),
    wave(-98, 0, 82, 48) + path('M-10 0h22M5 -7l7 7l-7 7', 's') + words(28, -38, [70, 54, 66, 40, 60, 30], 'w'),
    rect(-94, -58, 88, 88, 'card', 14) + rect(6, -28, 88, 88, 'cardb', 14) + text(-50, 5, 'A', 50) + text(50, 34, 'अ', 46) + path('M22 -58q28 -2 30 20M44 -46l8 8l8 -8M-22 60q-28 2 -30 -20M-60 48l8 -8l8 8', 's'),
    rect(-94, -66, 188, 122, 'a', 8) + line(-26, 74, 26, 74) + person(-34, -22, 'd') + person(34, -22, 'd') + rect(-78, 6, 156, 38, 'f', 6) + words(-66, 16, [126, 82], 'w', 13) + rect(24, 26, 3, 11, 'w', 1),
  ],
  shopping: [
    bubble(-92, -76, 138, 64) + words(-74, -58, [100, 74, 46], 'w') + bubble(-44, 14, 138, 52, 1, 's') + wave(-28, 40, 108, 15),
    [[-68, -56], [68, -56], [-68, 56], [68, 56]].map(([x, y]) => path(`M${x * 0.32} ${y * 0.32}L${x * 0.74} ${y * 0.74}`, 'cut') + circ(x, y, 21, 'card')).join('') + circ(0, 0, 25, 'g') +
      circ(-70, -58, 7) + line(-65, -53, -60, -48) + path('M68 -66l3 7l8 .6l-6 5l2 8l-7 -4l-7 4l2 -8l-6 -5l8 -.6Z') + path('M-79 49h5l4 12h13l3 -9h-19') + rect(64, 45, 8, 14, 'a', 4) + path('M60 55a8 8 0 0 0 16 0M68 63v5') + rect(-9, -7, 18, 12, 'k', 4) + path('M-4 5v5l5 -5', 'k'),
    [[-94, 0], [-30, 1], [34, 0]].map(([x, hot]) => rect(x, hot ? -62 : -46, 60, hot ? 112 : 84, hot ? 'card' : 'd', 8) + rect(x + 9, hot ? -52 : -37, 42, hot ? 52 : 36, hot ? 'g' : 'dq', 5) + words(x + 9, hot ? 12 : 10, hot ? [42, 28] : [38, 22], hot ? 'w' : 'dq', 12)).join('') + path('M0 64l4.5 10l11 1l-8.5 7l3 11l-10 -6l-10 6l3 -11l-8.5 -7l11 -1Z', 'w'),
    path('M-92 -52h20l22 80h84l20 -58h-114') + circ(-38, 50, 9) + circ(22, 50, 9) + rect(-42, -62, 30, 28, 'g', 4) + rect(-6, -76, 30, 42, 'f', 4) + circ(76, -58, 17, 'w') + path('M76 -66v16M68 -58h16', 'k'),
  ],
  instruments: [
    screen() + tools() + circ(-80, -48, 5, 'w') + rect(-96, 74, 192, 5, 'dq', 2.5) + rect(-96, 74, 120, 5, 'g', 2.5),
    screen() + tools() + corners(-76, -48, 58, 66) + corners(-20, -42, 48, 88) + corners(36, -48, 42, 76) + words(-76, 74, [44], 'g') + words(-18, 74, [44], 'g') + words(38, 74, [40], 'g'),
    text(-34, 34, '3', 128) + [-44, -4, 36].map((y) => rect(28, y - 8, 64, 22, 'card', 6) + check(42, y + 4, 5, 's') + words(56, y, [26], 'g')).join(''),
    person(-80, -46) + bubble(-54, -74, 146, 50, -1) + words(-38, -58, [112, 78], 'w') + person(80, 48, 's') + bubble(-92, 20, 146, 50, 1, 's') + words(-76, 36, [104, 66], 'g'),
    rect(-66, -86, 132, 166, 'card', 8) + words(-48, -66, [64], 'w') + [26, 44, 34, 58].map((h, i) => rect(-48 + i * 25, 22 - h, 17, h, i === 3 ? 'w' : 'g', 3)).join('') + line(-48, 24, 48, 24, 'd') + words(-48, 40, [96, 70], 'dq') + circ(62, 74, 19, 'w') + check(61, 76, 7, 'k'),
  ],
  anomaly: [
    path('M-92 -46l14 -8l14 14l14 -22l14 18l14 -10l14 14l14 -18l14 12l14 -8l14 10l14 -6l14 4', 's') + path('M-92 6l14 6l14 -10l14 8l14 -4l14 6l14 -44l14 46l14 -8l14 6l14 -8l14 6l14 -4') + path('M-92 60l14 -6l14 8l14 -10l14 12l14 -8l14 6l14 -10l14 8l14 -4l14 6l14 -8l14 6', 's') + line(-92, -82, -92, 84, 'd') + line(-92, 84, 88, 84, 'd'),
    // a stray point needs only a few cuts to be isolated
    rect(-86, -76, 172, 152, 'd', 6) + dots() + odd(56, -46) + path('M0 -76V76M0 -12H86M34 -76V-12', 'cut'),
    dots() + `<ellipse cx="-43" cy="-29" rx="38" ry="38" class="s"/><ellipse cx="33" cy="39" rx="33" ry="33" class="s"/>` + odd(56, -46) + odd(-58, 56),
    bubble(-92, -78, 118, 46) + text(-70, -46, '?', 28) + words(-52, -64, [62, 42], 'w', 13) + bubble(-30, -8, 124, 78, 1, 's') + path('M-14 46l16 -8l14 6l16 -34l14 32l16 -8l14 4') + circ(32, 10, 5, 'w'),
    path('M-24 -8L-66 34a13 13 0 0 0 18 18L-6 10M-24 -8A36 36 0 0 1 22 -54L2 -34L8 -14L28 -8L48 -28A36 36 0 0 1 -6 10') + circ(52, 46, 27, 'g') + check(50, 49, 10, 'k'),
  ],
  service: [
    bubble(-92, -66, 104, 60) + words(-76, -48, [72, 50], 'g') + path('M46 -62l42 14v32c0 30 -20 46 -42 56c-22 -10 -42 -26 -42 -56v-32Z', 'card') + check(45, -8, 12, 'b') + words(-92, 44, [58, 40], 'dq') + cross(-14, 53, 8, 's'),
    bot(-58, 4, 1.15) + [[-58], [0], [58]].map(([y], i) => path(`M-26 4C10 4 10 ${y} 42 ${y}`, i === 0 ? 'cut' : 'd') + circ(66, y, 21, i === 0 ? 'w' : 'card')).join('') + path('M59 -66h14v18l-3.500 -3l-3.500 3l-3.500 -3l-3.500 3Z', 'k') + path('M59 2a10 10 0 0 1 14 0M55 -5a16 16 0 0 1 22 0M66 8v1') + path('M59 58l5 5l10 -12'),
    [-52, 0, 52].map((y, i) => (i ? line(-68, y - 37, -68, y - 15, 'cut') : '') + circ(-68, y, 15, i ? 'card' : 'w') + text(-68, y + 6, i + 1, 17, i ? 'w' : 'ink') + rect(-38, y - 17, 126, 34, i ? 'd' : 'card', 7) + words(-24, y - 3, [[86], [66], [94]][i], i ? 'dq' : 'g')).join(''),
    rect(-88, -62, 176, 124, 'card', 12) + words(-68, -42, [78], 'w') + words(-68, -8, [62, 44], 'g') + rect(24, -12, 46, 25, 'g', 12.5) + circ(57.5, 0.5, 9, 'w') + rect(-68, 28, 60, 20, 'w', 6) + rect(0, 28, 60, 20, 's', 6),
    bot(-62, -14) + path('M-28 -14H22M13 -23l9 9l-9 9', 'cut') + person(58, -14) + path('M43 -20a15 15 0 0 1 30 0') + doc(-50, 34, 100, 46, [80, 56]),
  ],
  incident: [
    path('M-92 40h40l12 -10l12 14l12 -8l16 -76l16 84l12 -8l12 6h52', 's') + line(-92, -14, 92, -14, 'cut') + circ(1, -40, 6, 'w') + bell(58, -56, 0.85),
    doc(-94, -66, 56, 70, [36, 24, 34, 20]) + rect(-28, -66, 56, 70, 'card', 6) + path('M-20 -20l10 -8l8 5l10 -26l10 18') + rect(38, -66, 56, 70, 'card', 6) + path('M52 -50v38M52 -34c0 14 26 4 26 -14') + circ(52, -52, 4, 'w') + circ(52, -12, 4, 'w') + circ(78, -50, 4, 'g') + [-66, 0, 66].map((x) => path(`M${x} 12L${x * 0.2} 40`, 'cut')).join('') + bot(0, 72, 0.8),
    [[126, 'w'], [82, 'g'], [48, 'dq']].map(([w, c], i) => text(-84, -40 + i * 46, i + 1, 24) + rect(-62, -58 + i * 46, w, 20, c, 5) + words(-62, -32 + i * 46, [w * 0.6], 'dq')).join('') + lens(66, 34, 20),
    person(-74, 4) + bubble(-50, -62, 140, 60, -1, 'card') + words(-34, -44, [104, 70], 'g') + choice(-4, 44),
    path('M-92 -44h28l10 -22l14 60l14 -38l10 12h108', 's') + doc(-88, 8, 74, 72, [50, 36, 46]) + path('M4 44h22M18 36l8 8l-8 8', 's') + circ(64, 44, 27, 'g') + check(62, 47, 11, 'k'),
  ],
  claims: [
    rect(-88, -76, 74, 136, 'a', 12) + rect(-78, -58, 54, 50, 'card', 5) + path('M-74 -14l14 -18l10 11l8 -8l14 15') + circ(-38, -46, 5, 'w') + words(-78, 6, [54, 38], 'g') + path('M-4 0h24M12 -8l8 8l-8 8', 's') + doc(32, -48, 60, 98, [40, 30, 40, 24, 36, 28]),
    doc(-86, -72, 92, 124, [70, 54, 66, 40, 62, 48, 30]) + path('M46 -28a42 42 0 0 1 44 42h-88a42 42 0 0 1 44 -42Z', 'cardb') + path('M46 -36v84a9 9 0 0 1 -18 0'),
    path('M-76 -14a18 18 0 0 1 4 -35a25 25 0 0 1 47 -4a20 20 0 0 1 3 39Z', 'card') + path('M-66 2l-7 16M-48 2l-7 16M-30 2l-7 16', 'b') + path('M-44 36V58M50 36V58M-44 58H50', 'cut') + rect(16, -52, 62, 66, 'd', 6) + words(26, -38, [40, 26, 34], 'dq') + lens(48, -14, 21) + circ(3, 58, 9, 'w'),
    rect(-52, -82, 116, 148, 'd', 7) + rect(-66, -70, 116, 148, 'card', 7) + [-46, -14, 18, 50].map((y, i) => check(-46, y, 6, 'b') + words(-30, y - 4, [[64], [48], [58], [38]][i], i === 3 ? 'w' : 'g')).join(''),
    person(-58, -20) + circ(-58, -18, 34, 's') + choice(-80, 54) + [0, 1, 2].map((i) => `<ellipse cx="56" cy="${28 - i * 15}" rx="30" ry="11" class="${i === 2 ? 'w' : 'card'}"/>`).join('') + path('M56 -62v28M46 -44l10 10l10 -10', 's'),
  ],
  support: [
    env(-94, -74, 60, 42, 'card') + bubble(-94, -16, 60, 32, -1, 'card') + rect(-94, 44, 60, 42, 'card', 6) + words(-84, 54, [40, 26], 'g') + [-53, 0, 65].map((y) => path(`M-28 ${y}C10 ${y} 8 0 38 0`, 'cut')).join('') + circ(66, 0, 26, 'w') + path('M57 -8a12 12 0 1 1 5 21M66 0l-12 12', 'k'),
    [[-58, 'w', 74], [-12, 'g', 96], [34, 'dq', 60]].map(([y, c, w]) => rect(-90, y, 180, 36, 'card', 7) + words(-76, y + 15, [w], 'g') + rect(38, y + 9, 40, 18, c, 9)).join(''),
    path('M-90 -42q24 -12 45 4q21 -16 45 -4v84q-24 -12 -45 4q-21 -16 -45 -4ZM-45 -38v84', 'card') + words(-80, -20, [24, 20, 24], 'g') + words(-34, -20, [24, 20, 24], 'g') + path('M8 0h18M18 -8l8 8l-8 8', 's') + bubble(34, -36, 60, 58, 1, 'card') + words(44, -20, [40, 28, 36], 'w', 13),
    rect(-88, -74, 176, 148, 'card', 12) + bot(-60, -40, 0.62) + words(-34, -56, [98, 66], 'g') + rect(-72, -14, 144, 34, 'd', 6) + words(-60, 0, [104], 'dq') + rect(-72, 36, 66, 24, 'w', 7) + check(-40, 49, 5, 'k') + rect(4, 36, 66, 24, 's', 7) + cross(37, 48, 4.5, 's'),
    table(-90, -66, 112, 6, 22) + [0, 1, 2, 3, 4, 5].map((i) => circ(-76, -55 + i * 22, 4, i === 3 ? 'w' : 'g') + words(-64, -57.5 + i * 22, [[60], [42], [70], [50], [64], [36]][i], i === 3 ? 'w' : 'dq')).join('') + [22, 38, 30, 58].map((h, i) => rect(36 + i * 15, 66 - h, 10, h, i === 3 ? 'w' : 'g', 3)).join('') + path('M36 14l18 -18l14 8l24 -32M82 -30l10 2l-1 10', 's'),
  ],
  invoices: [
    doc(-42, -84, 84, 90, [60, 44, 56, 36]) + path('M-82 -22L0 34L82 -22V66a8 8 0 0 1 -8 8H-74a8 8 0 0 1 -8 -8Z', 'cardb') + path('M-82 -22l40 -26M82 -22l-40 -26'),
    rect(-90, -76, 84, 146, 'card', 6) + rect(-80, -64, 40, 14, 'b', 3) + rect(-46, -36, 32, 14, 'b', 3) + rect(-80, -8, 64, 26, 'b', 3) + rect(-46, 40, 32, 16, 'b', 3) + words(-74, -59.5, [28], 'w') + words(-40, -31.500, [20], 'w') + words(-74, -2, [52, 38], 'g', 11) + words(-40, 45.500, [20], 'w') + path('M34 -56c-12 0 -10 14 -10 26s-2 24 -10 24c8 0 10 12 10 24s-2 26 10 26M76 -56c12 0 10 14 10 26s2 24 10 24c-8 0 -10 12 -10 24s2 26 -10 26', 's') + words(38, -36, [34, 24, 34, 28], 'w', 18),
    [[-92, -70], [36, -70], [-28, 6]].map(([x, y], i) => doc(x, y, 56, 68, [36, 26, 36], i === 2 ? 'cardb' : 'card')).join('') + path('M-36 -36H36M-52 4l18 22M52 4l-18 22', 'cut') + circ(0, -36, 14, 'w') + path('M-6 -39h12M-6 -33h12', 'k'),
    rect(-84, -72, 168, 88, 'card', 12) + words(-66, -52, [76], 'g') + rect(-66, -30, 98, 14, 'w', 5) + words(-66, -4, [54], 'dq') + path('M58 -54l14 25h-28ZM58 -45v8', 'b') + choice(-22, 52),
    table(-90, -70, 120, 5, 26) + [0, 1, 2, 3, 4].map((i) => words(-78, -59.5 + i * 26, [[44], [56], [38], [50], [42]][i], i === 4 ? 'w' : 'dq') + rect(-6, -61 + i * 26, 24, 8, i === 4 ? 'w' : 'g', 3)).join('') + rect(20, 6, 72, 66, 'cardb', 8) + line(20, 24, 92, 24) + line(38, -2, 38, 12) + line(74, -2, 74, 12) + check(54, 48, 10, 'a'),
  ],
  leads: [
    rect(-76, -76, 130, 146, 'card', 10) + words(-58, -56, [54], 'w') + rect(-58, -38, 94, 22, 'd', 5) + rect(-58, -4, 94, 22, 'd', 5) + words(-50, -29.500, [52], 'g') + words(-50, 4.500, [68], 'g') + rect(-58, 34, 60, 20, 'w', 6) + path('M20 36l50 20l-21 8l-9 21Z', 'cardb'),
    rect(-44, -44, 88, 92, 'card', 10) + person(0, -14) + words(-28, 16, [56, 38], 'g') + [[-78, -58], [78, -58], [-78, 58], [78, 58]].map(([x, y]) => path(`M${x * 0.58} ${y * 0.72}L${x * 0.78} ${y * 0.84}`, 'cut') + circ(x, y, 16, 'card')).join('') + path('M-87 -58h18M-78 -67v18') + path('M71 -49v-16h14v16M76 -60h4M76 -54h4') + path('M-85 62l5 -8l5 5l5 -9') + path('M72 58h12M78 52v12M72 52l12 12'),
    path('M-76 40a76 76 0 0 1 152 0', 'd') + path('M-76 40a76 76 0 0 1 114 -65.800', 'b') + line(0, 40, 32, -16) + circ(0, 40, 8, 'w') + [180, 225, 270, 315, 360].map((a) => { const r = (a * Math.PI) / 180; return line(Math.cos(r) * 60, 40 + Math.sin(r) * 60, Math.cos(r) * 52, 40 + Math.sin(r) * 52, 's'); }).join('') + words(-48, 66, [96, 62], 'g'),
    circ(-80, 0, 8, 'w') + line(-70, 0, -52, 0) + path('M-20 -34L14 0L-20 34L-54 0Z', 'card') + text(-20, 9, '?', 26) + path('M4 -14C24 -44 34 -50 52 -50', 'cut') + path('M4 14C24 44 34 50 52 50', 'd') + circ(74, -50, 20, 'w') + path('M74 -60l3 6.500l7 .8l-5 5l1.300 7l-6.300 -3.500l-6.300 3.500l1.300 -7l-5 -5l7 -.8Z', 'k') + circ(74, 50, 20, 'card') + words(65, 45, [18, 12], 'g', 8),
    bell(-52, -22, 1.4) + path('M-2 -20h20M10 -28l8 8l-8 8', 's') + rect(28, -58, 64, 78, 'card', 9) + person(60, -30) + words(42, 2, [36], 'w') + table(-88, 38, 176, 2, 20) + words(-74, 45.500, [60], 'g') + words(-74, 65.500, [84], 'dq') + circ(72, 48, 4.500, 'w') + circ(72, 68, 4.500, 'g'),
  ],
};
