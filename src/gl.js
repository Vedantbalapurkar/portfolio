import {
  BufferAttribute, BufferGeometry, CanvasTexture, DynamicDrawUsage, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry,
  LinearFilter, Matrix3, Matrix4, Euler, Mesh, OrthographicCamera, PlaneGeometry, Points, Scene, ShaderMaterial, Vector2, Vector4,
  WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { formation, N } from './formations.js';

/* ---------- shaders ---------- */
const NOISE = `
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float g(float x, float w){ return exp(-x*x/(w*w)); }`;
// turn a colour around the grey axis, so each project can have its own light
const HUE = `
uniform float hue;
vec3 tint(vec3 k){ const vec3 x = vec3(.57735); float s = sin(hue), q = cos(hue); return max(k*q + cross(x, k)*s + x*dot(x, k)*(1. - q), 0.); }`;

// Pass 1: drifting ribbons of light. They are soft, so a small texture is enough,
// which leaves the budget for drawing the glass at full sharpness.
const AURORA = `
varying vec2 v; uniform float t, a; uniform vec2 mouse; ${NOISE}
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.), f.x), f.y); }
void main(){
  vec2 p = v * vec2(a + .5, 1.6);
  p += .1 * (mouse - p) * g(length(p - mouse), .7);
  float s = clamp(a / 1.6, .5, 1.);
  float w = .34*sin(p.y*1.7 + t*.16) + .5*(n(p*.9 + t*.05) - .5), l = p.x/s + w + .86, e = p.x/s - w*.8 - .72;
  vec3 k = vec3(.012,.012,.022);
  k += vec3(.08,.32,.36)*g(l+.34,.38)*.9 + vec3(.16,.44,.76)*g(l,.17) + vec3(.07,.05,.36)*g(l-.24,.2);
  k += vec3(.06,.05,.32)*g(e+.42,.26) + vec3(.15,.42,.76)*g(e+.08,.2) + vec3(.07,.3,.34)*g(e-.36,.42)*.85;
  k += vec3(.1,.34,.66)*g(length((p - vec2(1.35,-.75))*vec2(.7,1.3)), .6)*.7;
  gl_FragColor = vec4(k * (.72 + .5*n(p*1.3 - t*.04)), 1.);
}`;

const INK = `
uniform vec2 c; uniform float R, a, hasText; uniform vec4 box; uniform sampler2D text;
float ink(vec2 q){ vec2 u = (q - box.xy) / box.zw; if (u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.; return texture2D(text, u).a; }
float bend(float r2){ return .86 + .14*r2; }`;

// The light theme uses the same picture as ink on paper: whatever glows in the dark
// tints the page instead, so black becomes white and every colour keeps its hue.
const DAY = `
uniform float light;
vec3 tone(vec3 k){ return pow(max(k, 0.), vec3(.86)); }
vec3 day(vec3 k, vec3 paper, float s){ vec3 x = min(tone(k), 1.); return max(paper - (max(x.r, max(x.g, x.b)) - x) * s, 0.); }`;

// Pass 2: the world, and a clear glass ball in front of it.
const LENS = `
varying vec2 v; uniform float energy, glow; uniform sampler2D aurora; uniform vec4 shade[2]; ${INK} ${NOISE} ${HUE} ${DAY}
// quieter light behind blocks of text, so they stay readable
float calm(vec4 b, vec2 p){ return b.z <= 0. ? 0. : 1. - smoothstep(0., .34, length(max(abs(p - b.xy) - b.zw, 0.))); }
vec3 aur(vec2 p){ return texture2D(aurora, p / vec2(a + .5, 1.6) * .5 + .5).rgb; }
void main(){
  vec2 p = v * vec2(a, 1.), d = (p - c) / R; float r2 = dot(d,d), r = sqrt(r2), px = fwidth(r);
  float quiet = 1. - .58*max(calm(shade[0], p), calm(shade[1], p));
  vec3 k = tint(aur(p)) * energy * quiet + vec3(.006,.007,.012);
  float under = g(max(length((p - c)/R - vec2(0., -.09)), .96) - .96, .2) * min(glow, 1.); // a soft shadow on the page
  vec3 w = mix(tone(k * (1. - .55*g(max(r, 1.) - 1., .09))), day(k, vec3(.957,.969,.988), .68) * (1. - vec3(.16,.13,.08)*under), light);
  if (r < 1. + px) {
    float q = min(r, 1.), z = sqrt(1. - q*q);
    vec3 nrm = vec3(d, z);
    // light bends most near the edge; the middle stays dark and calm so the drawing reads
    vec2 b = -d*(1. - z*.5)*1.12 + vec2(.2,-.1) + c*.15;
    vec3 i = vec3(aur(b*1.03).r, aur(b).g, aur(b*.97).b);
    i *= mix(.2, 1.05, smoothstep(.25, .98, q));
    i += vec3(.012,.018,.05);
    // key light from the upper right, focused by the ball onto the opposite side
    float key = dot(nrm, normalize(vec3(.62,.5,.6)));
    i += vec3(.1,.3,.62) * pow(max(dot(d, normalize(vec2(-.62,-.6))), 0.), 5.) * smoothstep(.6, .97, q) * .5;
    // reflections: a clean rim, brightest where it faces the light
    float f = pow(1. - z, 3.);
    i += f * vec3(.3,.62,.95) * (.16 + .84*smoothstep(-.2, .95, key));
    float line = smoothstep(1. - max(px*3.5, .012), 1. - px*.8, q);
    i += line * vec3(.55,.8,1.) * (.22 + .6*smoothstep(-.1, .8, key));
    // one soft window reflection, following the curve of the glass
    float ang = atan(d.y, d.x), arc = smoothstep(.62, .2, abs(ang - 2.25));
    float shine = arc * smoothstep(.835, .86, q) * smoothstep(.935, .9, q);
    i += vec3(.8,.9,1.) * shine * .2;
    i = tint(i) * glow * mix(1., quiet, .8);
    float m = bend(r2);
    if (hasText > .001) { // calm the reflections behind the letters
      vec2 e = abs((p - box.xy)/box.zw - .5)*box.zw;
      i *= 1. - .34*hasText*(1. - smoothstep(0., .16, max(e.x - box.z*.5, e.y - box.w*.5)));
    }
    vec3 o = mix(tone(i), mix(day(i, vec3(.985,.99,1.), .84), vec3(1.), shine*.55*min(glow, 1.)), light);
    // the headline, bent by the glass
    if (hasText > .001) o = mix(o, mix(vec3(1.), vec3(.043,.071,.133), light), vec3(ink(c + d*R*(m+.0025*r)), ink(c + d*R*m), ink(c + d*R*(m-.0025*r))) * hasText);
    w = mix(w, o, 1. - smoothstep(1. - px, 1. + px*.5, r));
  }
  gl_FragColor = vec4(w + (h(gl_FragCoord.xy) - .5)*.008, 1.); // just enough to stop banding
}`;

// The drawing inside the glass. nc/nk nudge and scale it clear of the headline.
const PLACE = `
uniform mat3 rot; uniform vec2 nc; uniform float nk, sel;
vec3 place(vec3 o){ vec3 q = rot * o; float s = 1. / (1. - q.z*.26); return vec3(c + nc + q.xy*s*R*nk*.97, q.z); }
float lit(float gr){ return sel < 0. ? 1. : (abs(gr - sel) < .5 ? 1.5 : .42); }`;
// keep strokes off the letters of a refracted headline
const CLEAR = `float clearOf(vec2 p){ if (hasText < .001) return 1.; vec2 d = (p - c)/R; return 1. - .88*hasText*ink(c + d*R*bend(dot(d,d))); }`;

const DOT_V = `
attribute float hot, grp, sz; uniform float size; ${INK} ${PLACE}
varying float dp, b, hh, ps; varying vec2 P;
void main(){
  vec3 q = place(position); P = q.xy; gl_Position = vec4(q.xy / vec2(a, 1.), 0., 1.);
  dp = .5 + .5*q.z; hh = hot; b = lit(grp); ps = size * (.85 + .3*dp) * mix(1., 3.4, hot) * sz * min(b, 1.25);
  gl_PointSize = max(ps, .001) + 2.; if (sz < .02) gl_Position = vec4(9.);
}`;
const DOT_F = `
uniform float alpha, light; ${INK} ${CLEAR} ${HUE}
varying float dp, b, hh, ps; varying vec2 P;
void main(){
  float r = length(gl_PointCoord - .5) * (ps + 2.), R0 = ps * .5;       // in pixels
  float solid = 1. - smoothstep(-.7, .7, r - R0*mix(1., .46, hh));
  float ring = hh * (1. - smoothstep(0., 1.2, abs(r - R0*.88) - .35)) * .75;
  float o = max(solid, ring) * alpha * min(b, 1.) * mix(.45 + .55*dp, 1., hh);
  gl_FragColor = vec4(mix(mix(tint(vec3(.66,.82,1.)), vec3(1.), hh), mix(tint(vec3(.16,.3,.72)), vec3(.05,.1,.28), hh), light), o * clearOf((gl_PointCoord*0.) + P));
}`;
// every connection is a real stroke with smooth edges, not a one-pixel line
const LINE_V = `
attribute vec3 ia, ib; attribute float ig; uniform float wide, unit; ${INK} ${PLACE}
varying float dp, b, sd; varying vec2 P;
void main(){
  vec3 A = place(ia), B = place(ib); vec2 dir = B.xy - A.xy; float L = max(length(dir), 1e-5); dir /= L;
  float hw = (wide*.5 + 1.) * unit;
  vec2 q = mix(A.xy, B.xy, position.x) + dir*(position.x*2. - 1.)*wide*.5*unit + vec2(-dir.y, dir.x)*position.y*hw;
  sd = position.y * (wide*.5 + 1.); dp = .5 + .5*mix(A.z, B.z, position.x); b = lit(ig); P = q;
  gl_Position = vec4(q / vec2(a, 1.), 0., 1.);
}`;
const LINE_F = `
uniform float alpha, wide, light; ${INK} ${CLEAR} ${HUE}
varying float dp, b, sd; varying vec2 P;
void main(){
  float o = 1. - smoothstep(wide*.5 - .6, wide*.5 + .6, abs(sd));
  gl_FragColor = vec4(tint(mix(mix(vec3(.5,.7,1.), vec3(.86,.94,1.), dp), mix(vec3(.3,.44,.8), vec3(.1,.22,.62), dp), light)), o * alpha * (1. + .3*light) * b * (.3 + .7*dp) * clearOf(P));
}`;

/* ---------- scene ---------- */
export function createLens(canvas, { still, touch }) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const cam = new OrthographicCamera(), scene = new Scene(), sky = new Scene();
  const U = {
    t: { value: 0 }, a: { value: 1 }, R: { value: 0.001 }, c: { value: new Vector2() }, energy: { value: 0 }, glow: { value: 1 },
    mouse: { value: new Vector2(9, 9) }, hasText: { value: 0 }, box: { value: new Vector4(0, 0, 1, 1) }, text: { value: null }, aurora: { value: null },
    light: { value: 0 }, hue: { value: 0 }, shade: { value: [new Vector4(), new Vector4()] },
  };
  const full = (fragmentShader) => { const o = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv*2.-1.; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader })); o.frustumCulled = false; o.renderOrder = -1; return o; };
  const rt = new WebGLRenderTarget(448, 224, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false });
  sky.add(full(AURORA)); scene.add(full(LENS)); U.aurora.value = rt.texture;

  // the network
  const attr = (n, k = 1) => new BufferAttribute(new Float32Array(n * k), k).setUsage(DynamicDrawUsage);
  const NU = { ...U, rot: { value: new Matrix3() }, nc: { value: new Vector2() }, nk: { value: 1 }, sel: { value: -1 }, size: { value: 4 }, wide: { value: 2 }, unit: { value: 0.002 }, alpha: { value: 0 } };
  const EU = { ...NU, alpha: { value: 0 } }, PU = { ...NU, sel: { value: -1 }, alpha: EU.alpha };
  const mat = (uniforms, vertexShader, fragmentShader) => new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false });
  const geo = (p, hot, grp, sz) => new BufferGeometry().setAttribute('position', p).setAttribute('hot', hot).setAttribute('grp', grp).setAttribute('sz', sz);
  const base = new Float32Array(N * 3), pos = attr(N, 3), hot = attr(N), grp = attr(N), sz = attr(N); // base morphs; pos adds a slight drift
  const dots = new Points(geo(pos, hot, grp, sz), mat(NU, DOT_V, DOT_F));
  const MAX = 640, inst = (k) => new InstancedBufferAttribute(new Float32Array(MAX * k), k).setUsage(DynamicDrawUsage);
  const ia = inst(3), ib = inst(3), ig = inst(1), lg = new InstancedBufferGeometry();
  lg.setAttribute('position', new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); lg.setIndex([0, 1, 2, 0, 2, 3]);
  lg.setAttribute('ia', ia).setAttribute('ib', ib).setAttribute('ig', ig); lg.instanceCount = 0;
  const lm = mat(EU, LINE_V, LINE_F); lm.side = 2; const lines = new Mesh(lg, lm);
  const PN = 14, ppos = attr(PN, 3), phot = attr(PN), pgrp = attr(PN), psz = attr(PN); pgrp.array.fill(-9); psz.array.fill(1.5);
  const pulses = new Points(geo(ppos, phot, pgrp, psz), mat(PU, DOT_V, DOT_F));
  for (const o of [lines, dots, pulses]) { o.frustumCulled = false; scene.add(o); }

  let cur = null, want = null, edges = [], runs = null, w = 1, h = 1, dpr = 0, cap = 1, spin = 0, turn = 0;
  const m = { x: 0, y: 0, tx: 0, ty: 0, seen: false };
  addEventListener('pointermove', (e) => { m.tx = (e.clientX / w) * 2 - 1; m.ty = 1 - (e.clientY / h) * 2; m.seen = true; }, { passive: true });

  const applyEdges = () => { edges = want.e.slice(0, MAX); runs = want.run ?? null; lg.instanceCount = edges.length; edges.forEach(([i], k) => { ig.array[k] = want.g[i]; }); ig.needsUpdate = true; grp.array.set(want.g); grp.needsUpdate = true; cur = want; };
  function setForm(name) {
    const f = formation(name); if (f === want) return; want = f;
    if (still || !cur) { want.p.forEach((p, i) => base.set(p, i * 3)); hot.array.set(want.hot); sz.array.set(want.s); hot.needsUpdate = sz.needsUpdate = true; applyEdges(); }
  }

  function resize() {
    w = innerWidth; h = canvas.clientHeight || innerHeight;
    // full screen sharpness (every edge is smoothed in the shader, so more is wasted), within a sane pixel budget
    cap = Math.min(Math.max(devicePixelRatio, touch ? 1 : 1.25), 2, Math.sqrt((touch ? 3.2e6 : 5.5e6) / (w * h)));
    dpr = dpr ? Math.min(dpr, cap) : cap;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); U.a.value = w / h;
  }

  /* headline textures: drawn once, sampled only inside the glass */
  const glass = new Map();
  function setText(el) {
    const cs = getComputedStyle(el), box = el.getBoundingClientRect(), k = Math.min(3, Math.max(2, devicePixelRatio * 1.2)), pad = 4;
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = Math.ceil((box.width + pad * 2) * k); cv.height = Math.ceil((box.height + pad * 2) * k); g.scale(k, k);
    g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    for (const ln of el.querySelectorAll('.ln')) {
      const b = ln.getBoundingClientRect(), s = cs.textTransform === 'uppercase' ? ln.textContent.toUpperCase() : ln.textContent, q = g.measureText(s);
      if (!q.width) continue;
      const base = b.top - box.top + (b.height + q.fontBoundingBoxAscent - q.fontBoundingBoxDescent) / 2;
      g.save(); g.translate(b.left - box.left + pad, base + pad); g.scale(b.width / q.width, 1); g.fillText(s, 0, 0); g.restore();
    }
    glass.get(el)?.tex.dispose();
    const tex = new CanvasTexture(cv); tex.minFilter = LinearFilter; tex.generateMipmaps = false; glass.set(el, { tex, pad });
  }

  // Where the drawing goes: [right, down, scale] in ball radii. It moves below a
  // headline that covers the upper part, and always stays inside the glass.
  const EDGE = 0.9;
  function room(pose, f, flat) {
    if (pose.form === 'sphere') return [0.17, 0, 0.74]; // the hero: clear of the headline on its left
    if (pose.form === 'v') return [0.08, 0.02, 0.98]; // the closing initial has the ball to itself
    const b = pose.text && pose.textBox, { x, y, r } = pose; let off = 0, k = 1;
    if (b) {
      const over = (Math.min(b.right, x + r) - Math.max(b.left, x - r)) / (2 * r);
      if (over > 0.3 && b.bottom > y - r * 0.7 && b.bottom < y + r * 0.35) { const top = (b.bottom - y) / r + 0.04; off = (top + EDGE) / 2; k = (EDGE - top) / 2 / f.tall; }
    }
    // the largest scale at which every point is still inside
    if (flat) for (const [px, py] of f.p) { const A = px * px + py * py, B = -py * off, C = off * off - EDGE * EDGE; if (A > 1e-4) k = Math.min(k, (-B + Math.sqrt(B * B - A * C)) / A); }
    else k = Math.min(k, (EDGE - off) / f.wide);
    return [0, off, Math.max(0.5, Math.min(1.08, k))];
  }

  /* pose: { x, y, r } in CSS pixels, energy, form, sel */
  let slow = 0, frames = 0, bad = 0, good = 0, ceiling = 9, ox = 0, off = 0, fit = 1;
  const E = new Euler(), M4 = new Matrix4(), toP = (x, y) => [((x / w) * 2 - 1) * U.a.value, 1 - (y / h) * 2];
  function frame(dt, pose) {
    if (!still) U.t.value += dt; else U.t.value = 12;
    const t = U.t.value;
    m.x += (m.tx - m.x) * 0.06; m.y += (m.ty - m.y) * 0.06;
    const drift = still ? 0 : 0.02, [cx, cy] = toP(pose.x, pose.y);
    U.c.value.set(cx + m.x * drift, cy + m.y * drift); U.R.value = Math.max(0.0001, pose.r / (h / 2));
    U.energy.value = pose.energy; U.glow.value = pose.glow ?? 1; U.hue.value = pose.hue ?? 0; U.light.value = pose.light ?? 0;
    U.shade.value.forEach((s, i) => { const b = pose.shades?.[i]; if (!b) return s.set(0, 0, 0, 0); const [x, y] = toP(b.left + b.width / 2, b.top + b.height / 2); s.set(x, y, b.width / h, b.height / h); });
    U.mouse.value.set(m.seen && !touch ? m.x * U.a.value : 9, m.y);
    setForm(pose.form);

    // morph points, each at its own pace; edges fade out, swap, fade back in
    let far = 0;
    if (!still) {
      for (let i = 0; i < N; i++) {
        const k = 1 - Math.pow(1 - (0.045 + 0.06 * ((i * 0.618) % 1)), dt * 60), q = want.p[i];
        for (let j = 0; j < 3; j++) { const D = q[j] - base[i * 3 + j]; base[i * 3 + j] += D * k; far = Math.max(far, Math.abs(D)); }
        hot.array[i] += (want.hot[i] - hot.array[i]) * k; sz.array[i] += (want.s[i] - sz.array[i]) * k;
      }
      hot.needsUpdate = sz.needsUpdate = true;
    }
    const swap = cur !== want, ea = EU.alpha.value, la = (cur ?? want).la, target = swap ? 0 : (far > 0.35 ? 0.1 : 1) * (pose.net ?? 1) * la;
    EU.alpha.value += (target - ea) * (still ? 1 : swap ? 0.2 : 0.06);
    if (swap && ea < 0.04) applyEdges();
    NU.alpha.value += ((pose.net ?? 1) - NU.alpha.value) * (still ? 1 : 0.08);
    NU.sel.value = pose.active ?? -1;

    const A = pos.array, drf = want.calm ? 0 : 0.012;
    for (let i = 0; i < N; i++) { const s = (i * 0.618) % 1; A[i * 3] = base[i * 3] + drf * Math.sin(t + s * 40); A[i * 3 + 1] = base[i * 3 + 1] + drf * Math.cos(t * 0.8 + s * 30); A[i * 3 + 2] = base[i * 3 + 2] + drf * Math.sin(t * 0.7 + s * 20); }
    pos.needsUpdate = true;
    for (let k = 0; k < edges.length; k++) { const [i, j] = edges[k]; for (let q = 0; q < 3; q++) { ia.array[k * 3 + q] = A[i * 3 + q]; ib.array[k * 3 + q] = A[j * 3 + q]; } }
    ia.needsUpdate = ib.needsUpdate = true;

    // flat, readable layouts sway; the rest turn
    const flat = /segments|wave|boxes|^flow|^v$/.test(pose.form);
    const sways = flat || /agents|outliers|six|cloud/.test(pose.form); // turning these fully would hide one part behind another
    spin = sways ? 0 : spin + dt * 0.1;
    const amp = want.calm ? 0.2 : 0.35, aim = still ? amp * 0.7 : sways ? Math.sin(t * 0.4) * amp : spin;
    turn += (aim - turn) * (still ? 1 : 0.08); const sway = turn;
    E.set((want.calm ? 0.08 : 0.16) - m.y * 0.2, sway + m.x * (want.calm ? 0.25 : 0.5), 0); NU.rot.value.setFromMatrix4(M4.makeRotationFromEuler(E));
    const rr = Math.min(pose.r, 420);
    NU.size.value = Math.max(3.2, rr / 66) * dpr; NU.wide.value = Math.max(1.15, rr / 210) * dpr * (want.lw ?? 1); NU.unit.value = 2 / (h * dpr);
    const [X, Y, K] = room(pose, want, flat), ease = still ? 1 : 0.09; ox += (X - ox) * ease; off += (Y - off) * ease; fit += (K - fit) * ease;
    NU.nc.value.set(ox * U.R.value, -off * U.R.value); NU.nk.value = fit;

    // pulses: along whole wires in a workflow, along random links elsewhere
    const a = ppos.array;
    for (let i = 0; i < PN; i++) {
      const T = t * (runs ? 0.42 : 0.5) + i * 0.37, k = Math.floor(T); let f = T % 1, x, y;
      if (runs) { const r = runs[(i * 5 + k * 3) % runs.length], q = f * (r.length - 1), s = Math.min(r.length - 2, Math.floor(q)); x = r[s]; y = r[s + 1]; f = q - s; }
      else [x, y] = edges[(i * 13 + k * 7) % edges.length];
      for (let j = 0; j < 3; j++) a[i * 3 + j] = A[x * 3 + j] * (1 - f) + A[y * 3 + j] * f;
    }
    ppos.needsUpdate = true;

    // headline under the glass
    const g = pose.text && glass.get(pose.text);
    U.hasText.value = g ? pose.textAlpha : 0;
    if (g) { const b = pose.textBox, k = 2 / h, [x, y] = toP(b.left - g.pad, b.bottom + g.pad); U.text.value = g.tex; U.box.value.set(x, y, (b.width + g.pad * 2) * k, (b.height + g.pad * 2) * k); }
    renderer.setRenderTarget(rt); renderer.render(sky, cam); renderer.setRenderTarget(null); renderer.render(scene, cam);

    // Match the resolution to the device: only step down after sustained slowness
    // (pauses and background tabs don't count), and step back up when it recovers.
    if (!still && t > 2.5 && dt < 0.055) {
      slow += dt;
      if (++frames === 50) {
        const avg = slow / 50; slow = frames = 0;
        if (avg > 0.024) { good = 0; if (++bad > 1 && dpr > Math.min(1, cap)) { bad = 0; ceiling = dpr * 0.95; dpr = Math.max(Math.min(1, cap), dpr * 0.85); resize(); } }
        else { bad = 0; if (avg < 0.0175 && dpr < cap && ++good > 5) { good = 0; const up = Math.min(cap, dpr * 1.12); if (up < ceiling) { dpr = up; resize(); } } }
      }
    }
    return { x: ((U.c.value.x / U.a.value + 1) / 2) * w, y: ((1 - U.c.value.y) / 2) * h };
  }
  resize();
  return { frame, resize, setText };
}
