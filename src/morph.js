// Thousands of points that flow from one sculpture to the next inside the glass ball.
import { BufferAttribute, BufferGeometry, CustomBlending, Euler, Matrix3, Matrix4, OneFactor, OneMinusSrcAlphaFactor, Points, Scene, ShaderMaterial, Vector2 } from 'three';
import { shapes } from './shapes.js';

const VERT = `
attribute vec3 pb; attribute float ha, hb, ga, gb, seed;
uniform mat3 rot; uniform vec2 c; uniform float R, a, k, size, sel, t;
varying float glow, dim, lean, near;
float lit(float g){ return sel < -.5 || g < -.5 ? 1. : abs(g - sel) < .5 ? 1.7 : .4; }
void main(){
  float e = clamp(k*1.6 - seed*.6, 0., 1.); e = e*e*(3. - 2.*e);
  vec3 o = mix(position, pb, e); float air = sin(3.14159*e);
  o += air * .26 * vec3(sin(seed*91. + o.y*4.), sin(seed*57. + o.z*4.), sin(seed*33. + o.x*4.)); // loosen on the way
  o += .005 * vec3(sin(t + seed*40.), cos(t*.8 + seed*30.), sin(t*.7 + seed*20.));
  vec3 q = rot * o; float s = 1. / (1. - q.z*.24); vec2 p = q.xy * s * .95;
  glow = mix(ha, hb, e); dim = mix(lit(ga), lit(gb), e) * smoothstep(.97, .9, length(p));
  lean = clamp(.5 + .55*(q.x*.7 - q.y*.5), 0., 1.); near = clamp(.5 + .55*q.z, 0., 1.);
  gl_PointSize = size * (.72 + .5*fract(seed*7.3) + .75*glow) * s;
  gl_Position = vec4((c + p*R) / vec2(a, 1.), 0., 1.);
}`;
const FRAG = `
uniform float light, alpha; varying float glow, dim, lean, near;
void main(){
  float r = length(gl_PointCoord - .5) * 2., o = smoothstep(1., .35, r);
  vec3 night = mix(mix(vec3(.3,.86,.92), vec3(.66,.62,1.), lean), vec3(.97,.99,1.), glow);
  vec3 dayk = mix(mix(vec3(0.,.4,.55), vec3(.27,.2,.8), lean), vec3(.03,.06,.2), glow);
  float v = o * alpha * dim * (.24 + .56*near + .35*glow);
  // premultiplied: light adds up in the dark theme and covers like ink in the light one
  gl_FragColor = vec4(mix(night, dayk, light) * min(v, 1.), min(v, 1.) * mix(.25, 1., light));
}`;

export function createMorph(count, sizes) {
  const get = shapes(count, sizes), attrs = {}, scene = new Scene(), geo = new BufferGeometry(), E = new Euler(), M = new Matrix4();
  const of = (name) => (attrs[name] ??= (({ at, hot, group }) => ({ p: new BufferAttribute(at, 3), h: new BufferAttribute(hot, 1), g: new BufferAttribute(group, 1) }))(get(name)));
  const seed = new Float32Array(count).map((_, i) => (i * 0.61803) % 1);
  const U = { rot: { value: new Matrix3() }, c: { value: new Vector2() }, R: { value: 1 }, a: { value: 1 }, k: { value: 0 }, size: { value: 2 }, sel: { value: -1 }, t: { value: 0 }, light: { value: 0 }, alpha: { value: 0 } };
  const points = new Points(geo, new ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }));
  geo.setAttribute('seed', new BufferAttribute(seed, 1)); points.frustumCulled = false; scene.add(points);
  let from = '', to = '';
  return {
    warm: of,
    // state: { from, to, k, yaw, pitch, sel, alpha }
    draw(renderer, cam, lens, view, s) {
      if (s.from !== from) { from = s.from; const f = of(from); geo.setAttribute('position', f.p); geo.setAttribute('ha', f.h); geo.setAttribute('ga', f.g); }
      if (s.to !== to) { to = s.to; const f = of(to); geo.setAttribute('pb', f.p); geo.setAttribute('hb', f.h); geo.setAttribute('gb', f.g); }
      U.c.value.copy(lens.c.value); U.R.value = lens.R.value; U.a.value = lens.a.value; U.t.value = lens.t.value; U.light.value = lens.light.value;
      U.k.value = s.k; U.sel.value = s.sel; U.alpha.value = s.alpha;
      U.size.value = Math.max(1.7, (s.r / 128) * Math.sqrt(9000 / count)) * view.dpr;
      U.rot.value.setFromMatrix4(M.makeRotationFromEuler(E.set(s.pitch, s.yaw, 0)));
      renderer.autoClear = false; renderer.render(scene, cam); renderer.autoClear = true;
    },
  };
}
