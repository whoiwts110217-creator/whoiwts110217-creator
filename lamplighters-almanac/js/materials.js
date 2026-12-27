// Surfaces. Leather, walnut, paper, marbling and the sky are baked on the graphics chip at start-up, so nothing is downloaded.
import * as T from '../lib/three.module.min.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';
import { rng } from './entries.js';
export { T, rng };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, outBack = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
export const TAU = Math.PI * 2;
export const U = { time: { value: 0 }, lamp: { value: 1 } };

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+17.3));}
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,per),b=mod(i+1.,per);return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y);}
float fbm(vec2 p,float per){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p,per);p*=2.;per*=2.;a*=.5;}return s;}
vec2 worley(vec2 p,float per){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h22(mod(i+g,per));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}`;
export const NOISE3 = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn3(p);p=p*2.03+7.1;a*=.5;}return s;}`;

/* ---------- baking ---------- */
let R; const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
export function bake(body, { w = 1024, h = 1024, srgb = false, uniforms = {}, rep = [1, 1], mips = true } = {}) {
  const rt = new T.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: mips, minFilter: mips ? T.LinearMipmapLinearFilter : T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: mips ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 1, colorSpace: srgb ? T.SRGBColorSpace : T.NoColorSpace });
  const m = new T.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + NOISE + NOISE3 + body, depthTest: false, toneMapped: false });
  quad.material = m; const prev = R.getRenderTarget(); R.setRenderTarget(rt); R.render(qs, qc); R.setRenderTarget(prev); m.dispose();
  const t = rt.texture; t.repeat.set(...rep); return t;
}
const normalOf = (H, k, w, h = w) => H + `void main(){vec2 e=vec2(1./${w}.,1./${h}.);float c=H(vUv);vec3 n=normalize(vec3((c-H(vUv+vec2(e.x,0.)))*${k.toFixed(2)},(c-H(vUv+vec2(0.,e.y)))*${k.toFixed(2)},1.));gl_FragColor=vec4(n*.5+.5,1.);}`;
export const tex = {};
const LEATHER = 'float leather(vec2 u){vec2 w=worley(u*34.+vec2(vn(u*8.,8.),vn(u*8.+3.,8.))*1.2,34.);float peb=smoothstep(.0,.34,w.y-w.x);return peb*.75+fbm(u*60.,60.)*.35-smoothstep(.62,.7,fbm(u*5.,5.))*.25;}';

export function initTextures(renderer) {
  R = renderer;
  tex.leatherN = bake(normalOf(LEATHER + 'float H(vec2 u){return leather(u);}', 3.2, 1024), { rep: [2.6, 3.5] });
  tex.wood = bake(`void main(){vec2 u=vUv*vec2(2.05,1.9);float plank=floor(u.y*4.);u.x+=h21(vec2(plank,3.))*7.;vec2 g=vec2(u.x*3.,u.y*16.);float warp=fbm(vec2(u.x*3.,u.y*4.+plank*7.),64.)*2.4;float ring=abs(sin((u.y*26.+warp*3.2+plank*5.)*2.));float fine=fbm(vec2(u.x*14.,u.y*260.),512.);float pore=smoothstep(.62,.8,fbm(vec2(u.x*40.,u.y*420.),1024.));
    vec3 a=vec3(.052,.021,.010),b=vec3(.165,.074,.032);vec3 c=mix(a,b,.25+.45*pow(ring,1.6)*.8+.35*fine);c*=.82+.36*h21(vec2(plank,9.));c*=1.-.6*pore;float gap=smoothstep(.0,.006,abs(fract(u.y*4.+.5)-.5)*-1.+.5);c*=mix(.25,1.,smoothstep(0.,.014,min(fract(u.y*4.),1.-fract(u.y*4.))));gl_FragColor=vec4(c,1.);}`, { srgb: true, w: 2048, h: 2048 });
  tex.woodN = bake(normalOf(`float H(vec2 u){u*=vec2(2.05,1.9);u.x+=h21(vec2(floor(u.y*4.),3.))*7.;float p=min(fract(u.y*4.),1.-fract(u.y*4.));return -smoothstep(.62,.8,fbm(vec2(u.x*40.,u.y*420.),1024.))*.35+smoothstep(0.,.02,p)*1.2+fbm(vec2(u.x*14.,u.y*260.),512.)*.2;}`, 2.2, 1024));
  tex.woodR = bake(`void main(){float fine=fbm(vec2(vUv.x*29.,vUv.y*490.),1024.),s=fbm(vUv*10.,10.);float ring=smoothstep(.012,.0,abs(length(vUv-vec2(.83,.55))-.034+vn(vUv*60.,64.)*.002));gl_FragColor=vec4(1.,clamp(.36+.25*fine+.22*s-ring*.16,0.,1.),0.,1.);}`);
  tex.paper = bake(`void main(){vec2 u=vUv;float f=fbm(u*8.,8.),g=fbm(u*90.,90.),fib=smoothstep(.70,.80,vn(vec2(u.x*220.+fbm(u*14.,14.)*26.,u.y*46.),1024.))*.5+smoothstep(.72,.82,vn(vec2(u.x*44.,u.y*230.+fbm(u*13.,13.)*26.),1024.))*.5;
    vec3 c=mix(vec3(.80,.685,.485),vec3(.735,.60,.40),f);c*=.955+.09*g;c-=fib*vec3(.045,.055,.06);float fox=smoothstep(.17,.03,worley(u*9.,9.).x)*step(.80,h21(floor(u*9.)+2.));c=mix(c,vec3(.53,.33,.155),fox*.28*g*1.6);gl_FragColor=vec4(c,1.);}`, { srgb: true });
  tex.paperN = bake(normalOf(`float H(vec2 u){return fbm(u*110.,110.)*.5+fbm(u*14.,14.)*1.6+smoothstep(.7,.8,vn(vec2(u.x*220.,u.y*46.),1024.))*.18;}`, 1.6, 1024));
  tex.marble = bake(`void main(){vec2 u=vUv*vec2(1.,1.33);vec2 q=u*5.;q.x+=sin(q.y*3.1)*.22+fbm(u*4.,64.)*1.3;q.y+=sin(q.x*9.)*.12;float comb=abs(fract(q.x*1.6+sin(q.y*2.6)*.18)-.5)*2.;float v=fract(q.y*1.35+comb*1.5+fbm(q*1.5,64.)*1.1);
    vec3 a=vec3(.020,.008,.055),b=vec3(.20,.010,.035),c=vec3(.006,.070,.115),d=vec3(.62,.34,.07),e=vec3(.50,.38,.22);vec3 k=v<.26?a:v<.31?d:v<.52?b:v<.56?e:v<.80?c:v<.84?d:a;k*=.82+.3*fbm(u*60.,64.);gl_FragColor=vec4(k,1.);}`, { srgb: true });
  tex.edge = bake(normalOf(`float H(vec2 u){return h21(vec2(floor(u.y*150.),1.))*1.+vn(vec2(u.x*20.,u.y*150.),1024.)*.6;}`, 1.5, 512, 512), { w: 512, h: 512 });
  tex.sky = bake(`
    vec3 dir(vec2 u){float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.14159265;return vec3(cos(b)*sin(a),sin(b),-cos(b)*cos(a));}
    float star(vec3 d,float s,float th,float sz){vec3 p=d*s,i=floor(p);float m=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=i+vec3(x,y,z);float r=h31(g+.5);if(r>th){vec3 c=g+vec3(h31(g+3.1),h31(g+5.7),h31(g+9.2));float q=length(p-c);m+=smoothstep(sz*(.4+r*2.*fract(r*77.)),0.,q);}}return m;}
    void main(){vec3 d=dir(vUv);float n=fbm3(d*2.1+fbm3(d*3.+4.)*1.7),m=fbm3(d*4.3-fbm3(d*2.2)*1.9+9.),fil=fbm3(d*9.+m*2.);
    vec3 band=normalize(vec3(.35,.72,.42));float b=exp(-pow(dot(d,band)*2.5+(n-.5)*1.1,2.));
    vec3 c=mix(vec3(.0045,.004,.016),vec3(.012,.008,.040),smoothstep(-.2,.9,d.y));
    c+=b*mix(vec3(.075,.018,.155),vec3(.012,.11,.165),smoothstep(.35,.66,m))*(.35+1.4*smoothstep(.36,.78,n));
    c+=b*vec3(.42,.07,.24)*pow(smoothstep(.45,.95,m*n*2.05),2.)*.6+b*vec3(.02,.20,.24)*pow(smoothstep(.45,.9,fil*n*1.8),2.)*.7;
    c*=1.-.72*b*smoothstep(.52,.72,fil);
    gl_FragColor=vec4(c,1.);}`, { w: 2048, h: 1024, srgb: true, mips: false });
  tex.sky.mapping = T.EquirectangularReflectionMapping; tex.sky.minFilter = T.LinearFilter;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.18, 'rgba(255,255,255,.55)'); gr.addColorStop(.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); tex.dot = new T.CanvasTexture(c);
}

// A small dark study with warm windows and candles: only ever seen as reflections in gold and glass.
export function studyEnv(renderer) {
  const s = new T.Scene(), box = (x, y, z, w, h, d, c, k) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  box(0, 0, 0, 24, 14, 24, '#1a1430', .32); box(0, -5.5, 0, 22, .2, 22, '#5a2f16', .4); box(0, .5, 11.5, 16, 2.2, .2, '#ffb566', 1.5); box(0, -4.6, 8, 18, .2, 6, '#ffa95c', 1.5);
  box(-7, 5, -8, 3, 5, .2, '#ffd9a0', 9); box(-2.4, 5, -9, 1.6, 6, .2, '#ffe9c8', 6); box(8, 4, -6, .2, 5, 4, '#ff9d4a', 7); box(9, 3, 5, .2, 3, 2, '#7da6ff', 5); box(-10, 3, 3, .2, 5, 5, '#6a8cff', 2.4); box(0, 6.8, 2, 7, .1, 3, '#ffe2b8', 1.6); box(0, 3, 11, 9, 2, .2, '#4d3f8a', 2.2);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}

/* ---------- materials ---------- */
export const mats = {}; const all = [];
export const reg = (m, e = 1) => { m.userData.env = e; all.push(m); return m; };
export function setLamp(L) { U.lamp.value = L; for (const m of all) if ('envMapIntensity' in m) m.envMapIntensity = m.userData.env * lerp(.16, 1, L); }
// Fine grain worked out from the object's own shape, so tiny things look carved, cast or woven up close.
function grain(m, { scale = 24, amt = .3, bump = .012, glow = false, blocks = false } = {}) {
  m.onBeforeCompile = s => {
    if (glow) s.uniforms.uGlow = m.userData.glow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;' + (glow ? 'uniform float uGlow;' : '') + NOISE3)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat gn=vn3(vOP*${scale.toFixed(1)})*.6+vn3(vOP*${(scale * 2.7).toFixed(1)})*.4;diffuseColor.rgb*=${(1 - amt * .55).toFixed(3)}+${amt.toFixed(3)}*gn;${blocks ? 'vec3 an=abs(normalize(cross(dFdx(vOP),dFdy(vOP))));if(an.y<.75){float hx=an.x>.65?vOP.z:vOP.x,row=floor(vOP.y/.112);vec2 bq=vec2((hx+mod(row,2.)*.105)/.21,vOP.y/.112),bf=.5-abs(fract(bq)-.5);float jo=min(bf.x*.21,bf.y*.112);diffuseColor.rgb*=(.74+.5*h31(vec3(floor(bq),2.)))*mix(.34,1.,smoothstep(.0025,.0085,jo));gn+=smoothstep(.001,.012,jo)*.9;}' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(gn),dFdy(gn))*${bump.toFixed(4)};vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(dh.x*r1+dh.y*r2);normal=normalize(abs(det)*normal-gr+normal*1e-9);}`)
      .replace('#include <emissivemap_fragment>', glow ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uGlow;' : '#include <emissivemap_fragment>');
  };
  m.customProgramCacheKey = () => 'grain' + scale + amt + bump + glow + blocks; return m;
}
export const glassMat = (glow = .25, opacity = .78) => { const m = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .06, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, transparent: opacity < 1, opacity, depthWrite: opacity > .5, side: T.DoubleSide }); m.userData.glow = { value: glow }; return reg(grain(m, { scale: 7, amt: .35, bump: .003, glow: true }), 1.5); };
export function initMaterials(env) {
  const set = (k, m, e) => { m.envMap = null; mats[k] = reg(m, e); };
  set('matte', grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: .86 }), { scale: 22, amt: .42, bump: .016 }), .55);
  set('soft', grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide }), { scale: 40, amt: .22, bump: .006 }), .6);
  set('stone', grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { scale: 13, amt: .55, bump: .035 }), .6);
  set('block', grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: .84 }), { scale: 17, amt: .5, bump: .02, blocks: true }), .6);
  set('moon', grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: .72 }), { scale: 46, amt: .3, bump: .006 }), .8);
  set('metal', grain(new T.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: .24 }), { scale: 11, amt: .22, bump: .0011 }), 1.2);
  mats.glass = glassMat(.22, .8);
  set('lit', new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), 1);
  set('one', grain(new T.MeshStandardMaterial({ roughness: .7, side: T.DoubleSide }), { scale: 30, amt: .25, bump: .006 }), .7); // tinted per copy
}
export const C = { brass: '#e0a84a', gold: '#ffc45c', copper: '#d07a4a', iron: '#4a4a55', oak: '#6b4122', dark: '#2c1a10', stone: '#a59c92', slate: '#4a5468', moss: '#5d7a34', grass: '#4f8a3a', cream: '#efe0bd', plaster: '#e6d3ae', warm: '#ffcf7a' };

/* ---------- building things out of many small parts, drawn in one go per surface ---------- */
const M4 = new T.Matrix4(), QT = new T.Quaternion(), EU = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3();
export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V1.set(x, y, z), QT.setFromEuler(EU.set(rx, ry, rz)), V2.set(sx, sy, sz));
export class Kit {
  constructor() { this.b = {}; this.r = rng(7); this.pre = null; }
  add(kind, geo, color, m, { jit = .05, dark = 0, flat = false } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); if (flat) g.computeVertexNormals(); if (m) g.applyMatrix4(m); if (this.pre) g.applyMatrix4(this.pre);
    const n = g.attributes.position.count, col = new Float32Array(n * 3), fn = typeof color === 'function', c = new T.Color(fn ? '#fff' : color), k = 1 + (this.r() - .5) * 2 * jit, p = g.attributes.position;
    let lo = 1e9, hi = -1e9; if (dark) for (let i = 0; i < n; i++) { const y = p.getY(i); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    for (let i = 0; i < n; i++) { if (fn) color(p.getX(i), p.getY(i), p.getZ(i), c, i); const d = k * (dark ? lerp(1 - dark, 1, clamp((p.getY(i) - lo) / (hi - lo + 1e-6))) : 1); col[i * 3] = c.r * d; col[i * 3 + 1] = c.g * d; col[i * 3 + 2] = c.b * d; }
    const o = new T.BufferGeometry(); o.setAttribute('position', p); o.setAttribute('normal', g.attributes.normal); o.setAttribute('color', new T.BufferAttribute(col, 3)); (this.b[kind] ||= []).push(o); return this;
  }
  build(over = {}) {
    const g = new T.Group(); for (const k in this.b) { const m = new T.Mesh(mergeGeometries(this.b[k]), over[k] || mats[k]); m.castShadow = k !== 'lit' && k !== 'glass'; m.receiveShadow = k !== 'lit'; if (k === 'glass') m.renderOrder = 3; g.add(m); g[k] = m; } this.b = {}; return g;
  }
}
const cache = new Map(), memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const G = {
  box: memo('b', () => new T.BoxGeometry(1, 1, 1)),
  cyl: (a = 1, b = a, n = 20) => memo('c' + a + ',' + b + ',' + n, () => new T.CylinderGeometry(a, b, 1, n)),
  ball: (n = 20) => memo('s' + n, () => new T.SphereGeometry(1, n, Math.round(n * .7))),
  cone: (n = 20) => memo('k' + n, () => new T.ConeGeometry(1, 1, n)),
  ring: (t = .06, n = 48, m = 10) => memo('t' + t + ',' + n, () => new T.TorusGeometry(1, t, m, n)),
  lathe: (pts, n = 32) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n)
};
// A tube whose thickness changes along its length: stems, coral, snails, branches.
export function taper(points, radii, seg = 24, rad = 10, squash = 1) {
  const c = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), fr = c.computeFrenetFrames(seg), pos = [], idx = [], P = new T.Vector3();
  for (let i = 0; i <= seg; i++) { const t = i / seg, k = t * (radii.length - 1), a = Math.floor(k), r = lerp(radii[a], radii[Math.min(a + 1, radii.length - 1)], k - a); c.getPointAt(t, P); for (let j = 0; j < rad; j++) { const q = j / rad * TAU, u = Math.cos(q) * r, v = Math.sin(q) * r * squash, N = fr.normals[i], B = fr.binormals[i]; pos.push(P.x + N.x * u + B.x * v, P.y + N.y * u + B.y * v, P.z + N.z * u + B.z * v); if (i < seg) { const o = i * rad + j, e = i * rad + (j + 1) % rad; idx.push(o, e, o + rad, e, e + rad, o + rad); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// value noise on the processor, for shaping land
export function noise2(x, y, s = 0) { const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); }
export const fbm2 = (x, y, s = 0) => noise2(x, y, s) * .55 + noise2(x * 2.1, y * 2.1, s + 3) * .28 + noise2(x * 4.3, y * 4.3, s + 7) * .17;
// Round ground with a ragged edge. heightFn(x,z,r) -> y ; colourFn(x,y,z,colour)
export function land(kit, rx, rz, heightFn, colorFn, { rings = 26, seg = 72, kind = 'stone', skirt = .3, rag = .07 } = {}) {
  const pos = [], idx = []; for (let i = 0; i <= rings + 1; i++) for (let j = 0; j < seg; j++) { const a = j / seg * TAU, e = 1 + (noise2(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, rx * 9) - .5) * 2 * rag, r = Math.min(i / rings, 1), x = Math.cos(a) * r * rx * e, z = Math.sin(a) * r * rz * e; pos.push(x, i > rings ? -skirt : heightFn(x, z, r), z); }
  for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); kit.add(kind, g, colorFn, null, { jit: 0 });
}
export function inst(geo, mat, n, shadow = true) { const m = new T.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = shadow; return m; }
export const halo = (color, size, opacity = .6) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex.dot, color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); s.scale.setScalar(size); return s; };
// A pointed Gothic arch, base centred on the origin.
export function arch(w, h, Sh = T.Shape) { const s = new Sh(), k = w / 2, sp = h - w * .92; s.moveTo(-k, 0); s.lineTo(-k, sp); s.bezierCurveTo(-k, sp + w * .42, -k * .52, sp + w * .74, 0, h); s.bezierCurveTo(k * .52, sp + w * .74, k, sp + w * .42, k, sp); s.lineTo(k, 0); s.closePath(); return s; }
export const extr = (shape, d, bevel = .01, seg = 10) => new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: seg });
export function gable(w, h, d) { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
