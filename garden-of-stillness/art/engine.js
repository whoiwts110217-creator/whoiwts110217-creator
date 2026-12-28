// The engine every surface on the island shares: carved, woven and cast detail worked out from the shape itself,
// one sun, and light indoors that was worked out in advance for every candle, lamp and window.
import * as T from '../vendor/three.module.min.js';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { FINE } from './phone.js';
export { T, mergeGeometries };
export const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const rng = seed => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; let t = s ^ s >>> 15; t = Math.imul(t, 2246822507); return ((t ^ t >>> 13) >>> 0) / 4294967296; }; };
export const J = { ruby: '#d4102f', rose: '#ff4d7e', amber: '#ff9a1f', gold: '#ffc233', leaf: '#6fbf2a', emerald: '#0fa353', teal: '#0fa3a3', sky: '#3fb6f0', cobalt: '#1546d6', violet: '#7a2be0', night: '#0b1a5c', plum: '#4a1246' };

// low in the south-west, so the west windows and the rose throw colour across the nave
export const SUN = new T.Vector3(-44, 34, 41).normalize();
const blank = (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })();
const blank3 = (() => { const t = new T.Data3DTexture(new Uint8Array([120, 120, 120, 255]), 1, 1, 1); t.needsUpdate = true; return t; })();
export const SH = {
  uT: { value: 0 }, uSunD: { value: SUN }, uN: { value: blank3 }, uVol: { value: blank3 }, uVolB: { value: blank3 }, uPanes: { value: blank }, uRoom: { value: blank },
  uDay: { value: 1 }, uFlick: { value: 1 }, uGlass: { value: 1 }, uSunK: { value: 1 }, uFogA: { value: new T.Color('#a6d6e8') }, uFogB: { value: new T.Color('#ffeecb') }, uFogK: { value: .0042 }, uWind: { value: 1 }, uGnd: { value: blank }, uFocus: { value: new T.Vector3() }
};
export const share = s => { Object.assign(s.uniforms, SH); return s; };

/* ---------- light, worked out once for the whole island ---------- */
export const CH = { x: 6.52, z: 13, y0: 1, y1: 15.2 }; // church box
const HEAD = `
varying vec3 vWP;uniform highp sampler3D uN,uVol,uVolB;uniform sampler2D uPanes,uRoom;uniform vec3 uSunD,uFogA,uFogB;uniform float uT,uDay,uFlick,uGlass,uSunK,uFogK;uniform sampler2D uGnd;uniform vec3 uFocus;
vec4 nz(vec3 p){return texture(uN,p);}
float inChurch(vec3 p){return smoothstep(6.78,6.5,abs(p.x))*smoothstep(13.2,12.9,abs(p.z))*smoothstep(.1,-.25,p.y-(16.2-abs(p.x)*1.1))*step(.98,p.y);}
float inBelow(vec3 p){return step(p.y,.98)*step(-9.4,p.y)*step(abs(p.x),17.3)*step(p.z,13.)*step(-43.,p.z)*step(.5,1.-step(1.5,p.z)*(1.-step(4.4,p.x)*step(p.x,6.4)));}
vec2 paneUV(vec3 p,float side){return side<.5?vec2((p.z+13.)/26.,.75+clamp((p.y-1.)/6.5,0.,1.)*.25):side<1.5?vec2((p.z+13.)/26.,.5+clamp((p.y-1.)/6.5,0.,1.)*.25):side<2.5?vec2((p.x+7.)/28.,clamp((p.y-1.)/14.,0.,1.)*.5):vec2((p.x+7.)/28.+.5,clamp((p.y-1.)/14.,0.,1.)*.5);}
// colour the sun has taken on by the time it reaches p: which pane did it come through?
vec3 sunThrough(vec3 p){float tx=(-6.52-p.x)/uSunD.x,tz=(13.-p.z)/uSunD.z;vec3 a=p+uSunD*tx,b=p+uSunD*tz;bool w=tx<tz;vec3 q=w?a:b;vec2 uv=paneUV(q,w?0.:3.);vec3 c=textureLod(uPanes,uv,0.).rgb;return c*(w?step(abs(q.z),12.9)*step(q.y,7.4):step(abs(q.x),6.9)*step(q.y,14.9));}
// what a polished surface sees: the lit glass on the walls around it
vec3 paneMirror(vec3 p,vec3 r,float rough){vec3 q=clamp(p,vec3(-6.4,0.,-12.8),vec3(6.4,20.,12.8));float tx=(sign(r.x)*6.52-q.x)/(abs(r.x)<1e-4?1e-4:r.x),tz=(sign(r.z)*13.-q.z)/(abs(r.z)<1e-4?1e-4:r.z);bool w=tx<tz;float t=w?tx:tz;vec3 h=q+r*t;vec2 uv=paneUV(h,w?(r.x<0.?0.:1.):(r.z<0.?2.:3.));float lod=clamp(log2(max(rough*rough*t*150.,1.)),0.,6.);return textureLod(uPanes,uv,lod).rgb*(w?step(h.y,7.5):step(abs(h.x),7.)*step(h.y,15.))*step(1.,h.y);}
float gInd=0.,gBel=0.,gShade=0.,gDry=0.;// gDry: how much of the surroundings' mirror image to leave out
`;
const sc = T.ShaderChunk;
{
  const v = sc.meshphysical_vert.replace('varying vec3 vViewPosition;', 'varying vec3 vViewPosition;\nvarying vec3 vWP;').replace('#include <fog_vertex>', `
  {vec4 wq=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  wq=instanceMatrix*wq;
  #endif
  vWP=(modelMatrix*wq).xyz;}`);
  let f = sc.meshphysical_frag.replace('varying vec3 vViewPosition;', 'varying vec3 vViewPosition;' + HEAD);
  f = f.replace('#include <lights_fragment_begin>', 'gInd=inChurch(vWP);gBel=inBelow(vWP);\n' + sc.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );directLight.color*=(1.-gBel)*(1.-gShade);if(gInd>.01){vec3 st=sunThrough(vWP);directLight.color*=mix(vec3(1.),(st*2.6+st*st*2.)*uGlass,gInd);}'));
  f = f.replace('#include <lights_fragment_maps>', `
  {vec3 wN=inverseTransformDirection(geometryNormal,viewMatrix),wV=normalize(cameraPosition-vWP),wR=reflect(-wV,wN);float inn=max(gInd,gBel);
   if(inn<.99){vec4 gd=texture2D(uGnd,vWP.xz/184.+.5);float wl=gd.g*smoothstep(4.6,1.4,vWP.y);iblIrradiance+=(getIBLIrradiance(geometryNormal)+vec3(1.,.52,.20)*wl*wl*5.)*(1.-inn);radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*(1.-inn);
   #ifdef USE_CLEARCOAT
   clearcoatRadiance+=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness)*(1.-inn);
   #endif
   }
   if(inn>.01){vec3 q=vWP+wN*(.42+.75*gBel),l=gBel>.5?texture(uVolB,(q-vec3(-17.4,-6.4,-42.6))/vec3(34.8,7.6,56.)).rgb:texture(uVol,(q-vec3(-7.,.8,-13.5))/vec3(14.,14.4,27.)).rgb;l*=uFlick;irradiance*=(1.-inn);iblIrradiance+=l*inn*PI;
    float lm=dot(l,vec3(.4,.4,.2));wR=normalize(mix(wR,wN,material.roughness*material.roughness));
    vec3 rm=textureCubeUV(uRoom,wR,material.roughness).rgb*(.25+lm*1.5)*mix(vec3(1.),l/(lm+.02),.5);if(gInd>.5)rm+=paneMirror(vWP,wR,material.roughness)*uGlass*1.5;radiance+=rm*inn;
    #ifdef USE_CLEARCOAT
    vec3 cN=inverseTransformDirection(geometryClearcoatNormal,viewMatrix),cR=reflect(-wV,cN);vec3 cm=textureCubeUV(uRoom,cR,material.clearcoatRoughness).rgb*(.25+lm*1.5);if(gInd>.5)cm+=paneMirror(vWP,cR,material.clearcoatRoughness)*uGlass*1.5;clearcoatRadiance+=cm*inn;
    #endif
   }
   radiance*=1.-gDry;}`);
  // air between you and it: cool away from the sun, gold towards it
  f = f.replace('#include <opaque_fragment>', `#include <opaque_fragment>
  {vec3 vv=vWP-cameraPosition;float dd=length(vv),in2=max(gInd,gBel);float k=1.-exp(-pow(dd*uFogK,1.35)*mix(1.,.62,smoothstep(2.,24.,vWP.y)));float s=pow(max(dot(vv/max(dd,.01),uSunD),0.),5.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uFogA,uFogB,s),k*(1.-in2));}`).replace('#include <fog_fragment>', '');
  T.ShaderLib.physical.vertexShader = T.ShaderLib.standard.vertexShader = v; T.ShaderLib.physical.fragmentShader = T.ShaderLib.standard.fragmentShader = f;
}
T.Material.prototype.onBeforeCompile = function (s) { if (this.isMeshStandardMaterial) share(s); };

/* ---------- baking ---------- */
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
let R; const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
export function bake(body, { w = 1024, h = 1024, srgb = false, uniforms = {}, rep = [1, 1], mips = true } = {}) {
  const rt = new T.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: mips, minFilter: mips ? T.LinearMipmapLinearFilter : T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: mips ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 1, colorSpace: srgb ? T.SRGBColorSpace : T.NoColorSpace });
  const m = new T.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + NOISE + NOISE3 + body, depthTest: false, toneMapped: false });
  quad.material = m; const prev = R.getRenderTarget(); R.setRenderTarget(rt); R.render(qs, qc); R.setRenderTarget(prev); m.dispose();
  const t = rt.texture; t.repeat.set(...rep); return t;
}
export const normalOf = (H, k, w, h = w) => H + `void main(){vec2 e=vec2(1./${w}.,1./${h}.);float c=H(vUv);vec3 n=normalize(vec3((c-H(vUv+vec2(e.x,0.)))*${k.toFixed(2)},(c-H(vUv+vec2(0.,e.y)))*${k.toFixed(2)},1.));gl_FragColor=vec4(n*.5+.5,1.);}`;
export const tex = {};
// one small cube of noise that every material reads: r broad, g clouded, b fine, a veined
function noiseCube(n = 64) {
  const r = rng(11), d = new Uint8Array(n * n * n * 4), grid = (p, s) => { const a = new Float32Array(p * p * p); for (let i = 0; i < a.length; i++) a[i] = r(); return (x, y, z) => { x = x / n * p; y = y / n * p; z = z / n * p; const i = x | 0, j = y | 0, k = z | 0, f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), q = (I, J, K) => a[(I % p) + (J % p) * p + (K % p) * p * p]; const l = (A, B, t) => A + (B - A) * t; return l(l(l(q(i, j, k), q(i + 1, j, k), u), l(q(i, j + 1, k), q(i + 1, j + 1, k), u), v), l(l(q(i, j, k + 1), q(i + 1, j, k + 1), u), l(q(i, j + 1, k + 1), q(i + 1, j + 1, k + 1), u), v), w); }; };
  const a = grid(8), b = grid(16), c = grid(32), e = grid(4), f = grid(8), g2 = grid(16); let o = 0;
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const A = a(x, y, z), B = b(x, y, z), C = c(x, y, z), E = e(x, y, z), F = f(x, y, z), G2 = g2(x, y, z), cl = E * .5 + F * .3 + G2 * .2; d[o++] = A * 255; d[o++] = clamp((cl - .5) * 1.7 + .5) * 255; d[o++] = (C * .6 + r() * .4) * 255; d[o++] = clamp(1 - Math.abs(cl + (B - .5) * .18 - .5) * 9) * 255; }
  const t = new T.Data3DTexture(d, n, n, n); t.format = T.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export function initTextures(renderer) {
  R = renderer; SH.uN.value = noiseCube(); const LEATHER = 'float leather(vec2 u){vec2 w=worley(u*34.+vec2(vn(u*8.,8.),vn(u*8.+3.,8.))*1.2,34.);float peb=smoothstep(.0,.34,w.y-w.x);return peb*.75+fbm(u*60.,60.)*.35-smoothstep(.62,.7,fbm(u*5.,5.))*.25;}';
  tex.leatherN = bake(normalOf(LEATHER + 'float H(vec2 u){return leather(u);}', 3.2, 1024), { rep: [2.6, 3.5] });
  tex.paper = bake(`void main(){vec2 u=vUv;float f=fbm(u*8.,8.),g=fbm(u*90.,90.),fib=smoothstep(.70,.80,vn(vec2(u.x*220.+fbm(u*14.,14.)*26.,u.y*46.),1024.))*.5+smoothstep(.72,.82,vn(vec2(u.x*44.,u.y*230.+fbm(u*13.,13.)*26.),1024.))*.5;
    vec3 c=mix(vec3(.80,.685,.485),vec3(.735,.60,.40),f);c*=.955+.09*g;c-=fib*vec3(.045,.055,.06);float fox=smoothstep(.17,.03,worley(u*9.,9.).x)*step(.80,h21(floor(u*9.)+2.));c=mix(c,vec3(.53,.33,.155),fox*.28*g*1.6);gl_FragColor=vec4(c,1.);}`, { srgb: true });
  tex.paperN = bake(normalOf(`float H(vec2 u){return fbm(u*110.,110.)*.5+fbm(u*14.,14.)*1.6+smoothstep(.7,.8,vn(vec2(u.x*220.,u.y*46.),1024.))*.18;}`, 1.6, 1024));
  tex.marble = bake(`void main(){vec2 u=vUv*vec2(1.,1.33);vec2 q=u*5.;q.x+=sin(q.y*3.1)*.22+fbm(u*4.,64.)*1.3;q.y+=sin(q.x*9.)*.12;float comb=abs(fract(q.x*1.6+sin(q.y*2.6)*.18)-.5)*2.;float v=fract(q.y*1.35+comb*1.5+fbm(q*1.5,64.)*1.1);
    vec3 a=vec3(.020,.008,.055),b=vec3(.20,.010,.035),c=vec3(.006,.070,.115),d=vec3(.62,.34,.07),e=vec3(.50,.38,.22);vec3 k=v<.26?a:v<.31?d:v<.52?b:v<.56?e:v<.80?c:v<.84?d:a;k*=.82+.3*fbm(u*60.,64.);gl_FragColor=vec4(k,1.);}`, { srgb: true });
  tex.edge = bake(normalOf(`float H(vec2 u){return h21(vec2(floor(u.y*150.),1.))*1.+vn(vec2(u.x*20.,u.y*150.),1024.)*.6;}`, 1.5, 512, 512), { w: 512, h: 512 });
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.18, 'rgba(255,255,255,.55)'); gr.addColorStop(.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); tex.dot = new T.CanvasTexture(c);
  roomEnv(renderer);
}
// Only ever seen as reflections indoors: blue vault, warm candles, jewelled glass.
function roomEnv(renderer) {
  const s = new T.Scene(), box = (x, y, z, w, h, d, c, k) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  box(0, 0, 0, 24, 14, 24, '#2a2038', .35); box(0, -5.5, 0, 22, .2, 22, '#5a3420', .4); box(0, 6.4, 0, 20, .2, 22, '#1b2fae', .55); for (let i = 0; i < 9; i++) box(Math.sin(i * 2.4) * 7, 4 + Math.cos(i * 1.7) * 1.2, Math.cos(i * 3.1) * 8, .7, .9, .7, '#ffc46a', 12);
  for (const [x, z, c, k] of [[-11, -6, '#ff7a3a', 3.4], [-11, 0, '#4a86ff', 3], [-11, 6, '#ffc24a', 3.8], [11, -6, '#3fd08a', 2], [11, 0, '#c04aff', 2.4], [11, 6, '#ff4d6e', 2.6]]) box(x, .8, z, .2, 5.5, 2.4, c, k); box(0, .8, -11, 4, 6, .2, '#ffb45a', 2.6); box(0, -1, 11, 4, 5, .2, '#ffe6b8', 4);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); SH.uRoom.value = t;
}
// Light in the air: every lamp and window added up at each point of a coarse grid. Surfaces read it just in front of themselves.
export function lightVolume(size, min, span, lamps, { sky = [0, 0, 0], floor = null } = {}) {
  const [nx, ny, nz] = size, d = new Uint16Array(nx * ny * nz * 4); let o = 0; const hf = T.DataUtils.toHalfFloat;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = min[0] + (i + .5) / nx * span[0], y = min[1] + (j + .5) / ny * span[1], z = min[2] + (k + .5) / nz * span[2]; let r = sky[0], g = sky[1], b = sky[2];
    for (const L of lamps) { const dx = x - L.x, dy = y - L.y, dz = z - L.z, q = dx * dx + dy * dy + dz * dz; let e = L.k / (q + L.s); if (L.n) { const c = (dx * L.n[0] + dy * L.n[1] + dz * L.n[2]) / Math.sqrt(q + .05); e *= Math.max(0, c * .85 + .15); } if (L.r) e *= smooth(L.r, L.r * .5, Math.sqrt(q)); r += L.c.r * e; g += L.c.g * e; b += L.c.b * e; }
    d[o++] = hf(r); d[o++] = hf(g); d[o++] = hf(b); d[o++] = hf(1);
  }
  const t = new T.Data3DTexture(d, nx, ny, nz); t.format = T.RGBAFormat; t.type = T.HalfFloatType; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

/* ---------- materials ---------- */
export const mats = {};
const BUMP = k => `{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(gh),dFdy(gh))*${k.toFixed(4)};vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(dh.x*r1+dh.y*r2);normal=normalize(abs(det)*normal-gr+normal*1e-9);}`;
// A surface recipe: `code` may change diffuseColor, gh (height in metres-ish), rough and glow. gp follows each part's own length.
export function surface(m, { code = '', bump = .01, key, gp = true, vert = '', head = '', uniforms = {} } = {}) {
  m.onBeforeCompile = s => {
    share(s); Object.assign(s.uniforms, uniforms);
    if (gp) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 gp;varying vec3 vGP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGP=gp;' + vert); else if (vert) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (gp ? 'varying vec3 vGP;' : '') + head).replace('#include <color_fragment>', `#include <color_fragment>\nfloat gh=0.,rough=0.,met=0.;vec3 glow=vec3(0.);{${code}}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+rough,.04,1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=clamp(metalnessFactor+met,0.,1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (bump ? BUMP(bump) : '')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;');
  }; m.customProgramCacheKey = () => key || code.length + ':' + bump + gp + vert.length; return m;
}
const std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
const GRAIN = (s, a) => `vec4 n1=nz(vGP*${s.toFixed(3)}),n2=nz(vGP*${(s * 5.3).toFixed(3)}+.3);float gn=n1.r*.45+n1.b*.2+n2.r*.35;diffuseColor.rgb*=${(1 - a * .5).toFixed(3)}+${a.toFixed(3)}*gn;gh=gn;rough=(gn-.5)*.16;`;
// coursed ashlar in world metres: soft joints, every block its own colour, tool marks, damp near the ground outside
const ASHLAR = `vec3 an=abs(normalize(cross(dFdx(vWP),dFdy(vWP))));float hx=an.x>.65?vWP.z:vWP.x;float hh=.34,row=floor(vWP.y/hh);float ww=.62+.16*sin(row*2.7);vec2 bq=vec2((hx+mod(row,2.)*ww*.5+sin(row*9.)*.1)/ww,vWP.y/hh),id=floor(bq),bf=.5-abs(fract(bq)-.5);float jo=an.y<.75?min(bf.x*ww,bf.y*hh):.2;vec4 c1=nz(vec3(id*.137,row*.31)+.01),n1=nz(vWP*.33),n2=nz(vWP*2.1),n3=nz(vWP*7.3);float fade=1.-smoothstep(.006,.03,fwidth(hx)+fwidth(vWP.y));
 float out1=1.-max(inChurch(vWP),inBelow(vWP));float hs=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5),h2=fract(hs*57.3);diffuseColor.rgb*=(.74+.34*hs)*mix(vec3(1.07,.985,.88),vec3(.92,.965,1.08),h2);diffuseColor.rgb*=.66+.42*n1.g+.30*(n2.r-.5)+.24*(n3.b-.5)+.1;float j=smoothstep(.004,.020,jo);diffuseColor.rgb*=mix(mix(.34,.30,out1),1.,mix(.80,j,fade));float moss=smoothstep(.5,.78,n1.g+.35*(1.-smoothstep(1.,4.,vWP.y))+.12*n2.r)*out1;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.78,.46),moss*.42);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.45,.35,.32),vec3(.31,.26,.38),smoothstep(.36,.64,n1.b))*(.86+.22*smoothstep(1.,9.,vWP.y)),out1);gh=(smoothstep(.0,.026,jo)*1.1+n2.r*.42+n3.b*.22)*mix(.25,1.,fade);rough=(n2.r-.5)*.15;`;
export function initMaterials() {
  mats.matte = surface(std({ roughness: .86 }), { code: GRAIN(1.4, .42), bump: .004, key: 'matte' });
  mats.soft = surface(std({ roughness: .95, side: T.DoubleSide }), { code: GRAIN(4.2, .24), bump: .0022, key: 'soft' });
  mats.stone = surface(std({ roughness: .78 }), { code: `vec4 n1=nz(vGP*.5),n2=nz(vGP*3.1+.2),n3=nz(vGP*11.);diffuseColor.rgb*=.72+.36*n1.g+.22*n2.r+.10*n3.b;gh=n2.r*.7+n3.b*.3;rough=(n2.r-.5)*.2;float out1=1.-max(inChurch(vWP),inBelow(vWP));diffuseColor.rgb*=mix(vec3(1.),vec3(.88,.97,.72),smoothstep(.55,.8,n1.g)*out1*.7);diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.38,.47),out1*step(abs(vWP.x),9.5)*step(abs(vWP.z),18.5));`, bump: .006, key: 'stone' });
  mats.block = surface(std({ roughness: .84 }), { code: ASHLAR, bump: .011, key: 'block' });
  mats.polish = surface(std({ roughness: .16 }), { code: `vec4 n1=nz(vGP*.45),n2=nz(vGP*1.3+n1.rgb*.25);diffuseColor.rgb*=.78+.4*n1.g;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*2.2+.06,n2.a*n2.a*.4);rough=n1.b*.05;`, bump: 0, key: 'polish' });
  mats.wood = surface(std({ roughness: .40 }), { code: `vec4 w1=nz(vec3(vGP.x*.22,vGP.yz*.9));vec2 rc=vGP.yz*vec2(9.,7.)+w1.rg*3.2;float ring=abs(fract(length(rc-1.7)*1.35)-.5)*2.;vec4 f1=nz(vec3(vGP.x*.55,vGP.yz*13.)),f2=nz(vec3(vGP.x*1.6,vGP.yz*34.));float px=length(fwidth(vGP.yz))*60.;float fd=1.-smoothstep(.5,2.5,px);diffuseColor.rgb*=.62+.42*mix(.5,ring,.75)*.8+.34*f1.r+(.2*(f2.r-.5))*fd;diffuseColor.rgb*=1.-.35*smoothstep(.72,.86,f2.b)*fd;gh=(f1.r*.6+f2.r*.5)*fd;rough=(f1.r-.4)*.3;`, bump: .0016, key: 'wood' });
  mats.metal = surface(std({ metalness: 1, roughness: .24 }), { code: `vec4 n1=nz(vGP*1.1),n2=nz(vGP*6.);diffuseColor.rgb*=.80+.28*n1.g;rough=(n1.r-.4)*.16+(n2.b-.5)*.05;gh=n2.r;`, bump: .0004, key: 'metal' });
  mats.velvet = surface(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .9, sheen: 1, sheenRoughness: .45, sheenColor: new T.Color('#ff8a9a').multiplyScalar(.5), side: T.DoubleSide }), { code: GRAIN(7, .3), bump: .002, key: 'velvet' });
  mats.linen = surface(std({ roughness: .92, side: T.DoubleSide }), { code: `vec4 n1=nz(vGP*1.7);float px=length(fwidth(vGP.xy))*900.;float wv=(sin(vGP.x*2600.)*sin(vGP.y*2600.))*(1.-smoothstep(.6,2.,px));diffuseColor.rgb*=.9+.12*n1.g+.05*wv;gh=wv*.4+n1.r;`, bump: .001, key: 'linen' });
  mats.lit = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  mats.glass = glassMat(.22, .8);
}
export const glassMat = (glow = .25, opacity = .78) => { const u = { value: glow }, m = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .06, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, transparent: opacity < 1, opacity, depthWrite: opacity > .5, side: T.DoubleSide }); m.userData.glow = u; return surface(m, { code: `vec4 n1=nz(vGP*1.2);diffuseColor.rgb*=.75+.5*n1.g;glow=diffuseColor.rgb*uGlow;`, head: 'uniform float uGlow;', uniforms: { uGlow: u }, bump: .0004, key: 'glass' }); };
export const C = { brass: '#e0a84a', gold: '#ffc45c', copper: '#d07a4a', iron: '#33343c', oak: '#7a4a24', dark: '#3a2110', walnut: '#5a3318', stone: '#b4a99c', pale: '#cfc4b2', slate: '#4a5468', moss: '#5d7a34', cream: '#efe0bd', warm: '#ffcf7a', wax: '#f3e6c8' };

/* ---------- building things out of many small parts, drawn in one go per surface ---------- */
const M4 = new T.Matrix4(), QT = new T.Quaternion(), EU = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3();
export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V1.set(x, y, z), QT.setFromEuler(EU.set(rx, ry, rz)), V2.set(sx, sy, sz));
export class Kit {
  constructor(seed = 7) { this.b = {}; this.r = rng(seed); this.pre = null; }
  add(kind, geo, color, m, { jit = .05, dark = 0, flat = false, along = null } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); if (flat) g.computeVertexNormals();
    const s = new T.Vector3(1, 1, 1); if (m) s.setFromMatrixScale(m); if (this.pre) { const q = new T.Vector3().setFromMatrixScale(this.pre); s.multiply(q); }
    g.computeBoundingBox(); const bb = g.boundingBox, sz = [(bb.max.x - bb.min.x) * s.x, (bb.max.y - bb.min.y) * s.y, (bb.max.z - bb.min.z) * s.z], ax = along ?? sz.indexOf(Math.max(...sz)), n = g.attributes.position.count, p0 = g.attributes.position, gp = new Float32Array(n * 3), of = [this.r() * 9, this.r() * 9, this.r() * 9], S = [s.x, s.y, s.z], A = [ax, (ax + 1) % 3, (ax + 2) % 3];
    for (let i = 0; i < n; i++) { const v = [p0.getX(i), p0.getY(i), p0.getZ(i)]; for (let k = 0; k < 3; k++) gp[i * 3 + k] = v[A[k]] * S[A[k]] + of[k]; }
    if (m) g.applyMatrix4(m); if (this.pre) g.applyMatrix4(this.pre);
    if (m && m.determinant() < 0) { const a = g.attributes, sw = (q, w) => { for (let i = 0; i < n; i += 3) for (let k = 0; k < w; k++) { const t = q[i * w + k]; q[i * w + k] = q[(i + 1) * w + k]; q[(i + 1) * w + k] = t; } }; sw(a.position.array, 3); sw(a.normal.array, 3); sw(gp, 3); }
    const col = new Float32Array(n * 3), fn = typeof color === 'function', c = new T.Color(fn ? '#fff' : color), k = 1 + (this.r() - .5) * 2 * jit, p = g.attributes.position;
    let lo = 1e9, hi = -1e9; if (dark) for (let i = 0; i < n; i++) { const y = p.getY(i); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    for (let i = 0; i < n; i++) { if (fn) color(p.getX(i), p.getY(i), p.getZ(i), c, i); const d = k * (dark ? lerp(1 - dark, 1, clamp((p.getY(i) - lo) / (hi - lo + 1e-6))) : 1); col[i * 3] = c.r * d; col[i * 3 + 1] = c.g * d; col[i * 3 + 2] = c.b * d; }
    const o = new T.BufferGeometry(); o.setAttribute('position', p); o.setAttribute('normal', g.attributes.normal); o.setAttribute('color', new T.BufferAttribute(col, 3)); o.setAttribute('gp', new T.BufferAttribute(gp, 3)); if (this.zoneOf) { const q = p, B = new T.Box3().setFromBufferAttribute(q), z = this.zoneOf(B, kind); if (z) kind += '|' + z; } (this.b[kind] ||= []).push(o); return this;
  }
  box(kind, x, y, z, w, h, d, c, o = {}) { return this.add(kind, o.soft === 0 ? G.box : G.rbox(w, h, d, o.soft), c, at(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, ...(o.soft === 0 ? [w, h, d] : [1])), o); }
  geo(kind) { const g = mergeGeometries(this.b[kind]); delete this.b[kind]; return g; }
  build(over = {}) { const g = new T.Group(); g.zones = {}; for (const key in this.b) { const [k, z] = key.split('|'), m = new T.Mesh(join(this.b[key]), over[k] || mats[k]); this.b[key] = null; m.castShadow = k !== 'lit' && k !== 'glass'; m.receiveShadow = k !== 'lit'; if (k === 'glass') m.renderOrder = 3; if (z) { if (!g.zones[z]) g.add(g.zones[z] = new T.Group()); g.zones[z].add(m); } else g.add(m); g[k] = m; } this.b = {}; return g; }
}
// Corners that are alike in every way are kept once, and the triangles point at them: the same picture from about a quarter of the memory.
export function join(list) {
  const names = ['position', 'normal', 'color', 'gp'], total = list.reduce((s, g) => s + g.attributes.position.count, 0), ix = new Uint32Array(total), at = new Uint32Array(total); let n = 0, o = 0;
  const f = new Float32Array(1), b = new Uint32Array(f.buffer); let table = new Int32Array(1024);
  for (const g of list) {
    const c = g.attributes.position.count, A = names.map(k => g.attributes[k].array); let size = 1024; while (size < c * 2) size *= 2; if (table.length < size) table = new Int32Array(size); table.fill(0, 0, size); const mask = size - 1;
    for (let i = 0; i < c; i++) {
      let h = 2166136261; for (const a of A) for (let k = 0; k < 3; k++) { f[0] = a[i * 3 + k]; h = Math.imul(h ^ b[0], 16777619); h ^= h >>> 15; } h &= mask; let j;
      for (; (j = table[h]); h = h + 1 & mask) { const q = at[j - 1] * 3, p = i * 3; let same = true; for (const a of A) if (a[q] !== a[p] || a[q + 1] !== a[p + 1] || a[q + 2] !== a[p + 2]) { same = false; break; } if (same) break; }
      if (!j) { at[n] = i; table[h] = j = ++n; } ix[o + i] = j - 1;
    }
    g.userData.to = n; o += c;
  }
  const r = new T.BufferGeometry(); for (const k of names) { const out = new Float32Array(n * 3); let j = 0; for (const g of list) { const a = g.attributes[k].array; for (const e = g.userData.to; j < e; j++) { const q = at[j] * 3; out[j * 3] = a[q]; out[j * 3 + 1] = a[q + 1]; out[j * 3 + 2] = a[q + 2]; } } r.setAttribute(k, new T.BufferAttribute(out, 3)); }
  r.setIndex(new T.BufferAttribute(ix, 1)); r.userData.kit = true; return r;
}
// Scenery that never changes needs no second copy once the picture chip holds it.
export const settle = o => { const drop = function () { this.array = null; }; o.traverse(m => { const g = m.geometry; if (!m.isMesh || !g?.userData.kit || g.userData.settled) return; g.userData.settled = true; g.computeBoundingSphere(); g.computeBoundingBox(); for (const a of [g.index, ...Object.values(g.attributes)]) a.onUpload(drop); }); return o; };
export const still = o => { o.traverse(q => { q.updateMatrix(); q.matrixAutoUpdate = false; }); o.updateMatrixWorld(true); return o; };
const cache = new Map(), memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
// a box whose edges catch the light, as real edges do
function rbox(w, h, d, r) {
  const x = w / 2, y = h / 2, z = d / 2, P = [], N = [], q = new T.Vector3(), quadf = (a, b, c, e, n) => { for (const v of [a, b, c, a, c, e]) { P.push(...v); N.push(...n); } }, X = x - r, Y = y - r, Z = z - r;
  for (const s of [-1, 1]) { const f = (a, b, c, e, n) => s > 0 ? quadf(a, b, c, e, n) : quadf(a, e, c, b, n); f([s * x, -Y, -Z], [s * x, Y, -Z], [s * x, Y, Z], [s * x, -Y, Z], [s, 0, 0]); f([-X, s * y, -Z], [-X, s * y, Z], [X, s * y, Z], [X, s * y, -Z], [0, s, 0]); f([-X, -Y, s * z], [X, -Y, s * z], [X, Y, s * z], [-X, Y, s * z], [0, 0, s]); }
  const o = Math.SQRT1_2, strip = (a, b, c, e, n1, n2) => { const v = [a, b, c, a, c, e], m = [n1, n1, n2, n1, n2, n2]; const A = new T.Vector3(...a), B = new T.Vector3(...b), D = new T.Vector3(...c); q.crossVectors(B.clone().sub(A), D.clone().sub(A)); const fl = q.x * (n1[0] + n2[0]) + q.y * (n1[1] + n2[1]) + q.z * (n1[2] + n2[2]) < 0, ord = fl ? [0, 2, 1, 3, 5, 4] : [0, 1, 2, 3, 4, 5]; for (const i of ord) { P.push(...v[i]); N.push(...m[i]); } };
  for (const s of [-1, 1]) for (const t of [-1, 1]) { strip([s * x, t * Y, -Z], [s * x, t * Y, Z], [s * X, t * y, Z], [s * X, t * y, -Z], [s, 0, 0], [0, t, 0]); strip([s * x, -Y, t * Z], [s * x, Y, t * Z], [s * X, Y, t * z], [s * X, -Y, t * z], [s, 0, 0], [0, 0, t]); strip([-X, s * y, t * Z], [X, s * y, t * Z], [X, s * Y, t * z], [-X, s * Y, t * z], [0, s, 0], [0, 0, t]); for (const u of [-1, 1]) { const a = [s * x, t * Y, u * Z], b = [s * X, t * y, u * Z], c = [s * X, t * Y, u * z], fl = s * t * u < 0; for (const [v, n] of (fl ? [[a, [s, 0, 0]], [c, [0, 0, u]], [b, [0, t, 0]]] : [[a, [s, 0, 0]], [b, [0, t, 0]], [c, [0, 0, u]]])) { P.push(...v); N.push(...n); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g;
}
export const G = {
  box: memo('b', () => new T.BoxGeometry(1, 1, 1)),
  rbox: (w, h, d, r = Math.min(.018, Math.min(w, h, d) * .22)) => memo(`r${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(4)}`, () => rbox(w, h, d, r)),
  cyl: (a = 1, b = a, n = 20) => memo('c' + a + ',' + b + ',' + n, () => new T.CylinderGeometry(a, b, 1, n)),
  ball: (n = 20) => memo('s' + n, () => new T.SphereGeometry(1, n, Math.round(n * .7))),
  cone: (n = 20) => memo('k' + n, () => new T.ConeGeometry(1, 1, n)),
  ring: (t = .06, n = 48, m = 10) => memo('t' + t + ',' + n + ',' + m, () => new T.TorusGeometry(1, t, m, n)),
  lathe: (pts, n = 32) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n)
};
// A tube whose thickness changes along its length: stems, handles, branches.
export function taper(points, radii, seg = 24, rad = 10, squash = 1, curl = 0) {
  const c = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), fr = c.computeFrenetFrames(seg), pos = [], idx = [], P = new T.Vector3();
  for (let i = 0; i <= seg; i++) { const t = i / seg, k = t * (radii.length - 1), a = Math.floor(k), r = lerp(radii[a], radii[Math.min(a + 1, radii.length - 1)], k - a); c.getPointAt(t, P); for (let j = 0; j < rad; j++) { const q = j / rad * TAU + t * curl, u = Math.cos(q) * r, v = Math.sin(q) * r * squash, N = fr.normals[i], B = fr.binormals[i]; pos.push(P.x + N.x * u + B.x * v, P.y + N.y * u + B.y * v, P.z + N.z * u + B.z * v); if (i < seg) { const o = i * rad + j, e = i * rad + (j + 1) % rad; idx.push(o, e, o + rad, e, e + rad, o + rad); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function noise2(x, y, s = 0) { const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); }
export const fbm2 = (x, y, s = 0) => noise2(x, y, s) * .55 + noise2(x * 2.1, y * 2.1, s + 3) * .28 + noise2(x * 4.3, y * 4.3, s + 7) * .17;
export function land(kit, rx, rz, heightFn, colorFn, { rings = 26, seg = 72, kind = 'stone', skirt = .3, rag = .07 } = {}) {
  const pos = [], idx = []; for (let i = 0; i <= rings + 1; i++) for (let j = 0; j < seg; j++) { const a = j / seg * TAU, e = 1 + (noise2(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, rx * 9) - .5) * 2 * rag, r = Math.min(i / rings, 1), x = Math.cos(a) * r * rx * e, z = Math.sin(a) * r * rz * e; pos.push(x, i > rings ? -skirt : heightFn(x, z, r), z); }
  for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); kit.add(kind, g, colorFn, null, { jit: 0 });
}
export function inst(geo, mat, n, shadow = true) { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = shadow; return m; }
export const halo = (color, size, opacity = .6) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex.dot, color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); s.scale.setScalar(size); return s; };
// A pointed Gothic arch, base centred on the origin.
export function arch(w, h, Sh = T.Shape) { const s = new Sh(), k = w / 2, sp = h - w * .92; s.moveTo(-k, 0); s.lineTo(-k, sp); s.bezierCurveTo(-k, sp + w * .42, -k * .52, sp + w * .74, 0, h); s.bezierCurveTo(k * .52, sp + w * .74, k, sp + w * .42, k, sp); s.lineTo(k, 0); s.closePath(); return s; }
export const holeAt = (w, h, x = 0, y = 0, n = 26) => { const p = new T.Path(), q = arch(w, h, T.Path).getPoints(n); q.forEach((v, i) => i ? p.lineTo(v.x + x, v.y + y) : p.moveTo(v.x + x, v.y + y)); return p; };
// an arch-shaped band, open at the foot
export function hoop(w, h, t, th = t * .62, n = 24) { const o = arch(w, h).getPoints(n), i = arch(w - t * 2, h - th).getPoints(n), s = new T.Shape(), clean = a => a.filter((p, k) => !k || p.distanceTo(a[k - 1]) > 1e-5); const O = clean(o), I = clean(i).filter((p, k, a) => k < a.length - 1 || p.distanceTo(a[0]) > 1e-5).reverse(); if (O.at(-1).distanceTo(O[0]) < 1e-5) O.pop(); O.forEach((p, k) => k ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)); I.forEach(p => s.lineTo(p.x, p.y)); s.closePath(); return s; }
export const extr = (shape, d, bevel = .01, seg = 10) => new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: seg });
// ruled sheet from a function (u,v) -> [x,y,z]
export function sheet(f, nu, nv, flip = false) { const p = [], u = [], id = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...f(i / nu, j / nv)); u.push(i / nu, j / nv); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; flip ? id.push(a, b, c, b, d, c) : id.push(a, c, b, b, c, d); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(id); g.computeVertexNormals(); return g; }
export const canvasTex = (c, o = {}) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, o); return t; };
// Once a finished drawing has reached the picture chip, the sheet it was drawn on is handed back: phones count every sheet.
export const once = t => { t.onUpdate = () => { const c = t.image; t.onUpdate = null; if (c?.getContext) c.width = c.height = 0; }; return t; };
// a drawing sheet that keeps its own measurements but holds fewer dots on a phone
export const paper = (w, h = w) => { const [c, g] = canvas(Math.round(w * FINE), Math.round(h * FINE)); g.scale(c.width / w, c.height / h); g.imageSmoothingQuality = 'high'; return [c, g]; };
export const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// candle flame: always faces you, never the same twice
export const flameMat = () => new T.ShaderMaterial({ uniforms: { t: SH.uT, k: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: `varying vec2 q;varying float s;
 void main(){q=uv;vec4 o=vec4(0.,0.,0.,1.);float sc=1.;
 #ifdef USE_INSTANCING
 o=instanceMatrix*o;sc=length(instanceMatrix[1].xyz);
 #endif
 vec4 w=modelMatrix*o;s=fract(sin(dot(w.xz,vec2(12.98,78.2)))*437.5)*40.;vec4 m=viewMatrix*w;m.xy+=position.xy*sc;m.z+=.02;gl_Position=projectionMatrix*m;}`, fragmentShader: `varying vec2 q;varying float s;uniform float t,k;void main(){float T=t+s;vec2 p=vec2((q.x-.5)*2.,q.y);float hh=1.+.10*sin(T*9.)*sin(T*3.7);p.y/=hh;p.x+=sin(p.y*5.-T*7.)*.09*p.y+sin(T*3.1)*.05*p.y;float w=.40*sqrt(max(p.y,0.))*pow(max(1.-p.y,0.),.75)*1.7;float a=smoothstep(w,w*.35,abs(p.x));vec3 c=mix(vec3(1.,.36,.06),vec3(1.,.86,.5),smoothstep(w,0.,abs(p.x)));c=mix(vec3(.2,.4,1.),c,smoothstep(.02,.2,p.y));float h=exp(-dot(vec2(p.x,(p.y-.4)*1.1),vec2(p.x,(p.y-.4)*1.1))*3.2)*.34;gl_FragColor=vec4((c*a*1.5+vec3(1.,.55,.2)*h)*k,1.);}` });
