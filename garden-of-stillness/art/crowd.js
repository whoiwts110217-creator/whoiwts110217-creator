// Everyone who is further away: the same four sculpted figures, thinned out, drawn together in four calls and posed on the graphics chip.
import { T, surface } from './engine.js';
import { PAINT, LOOK, TONES, HAIRS, EYES, dye } from './people.js';
// Only people far away need this file, so losing it must never keep anyone out of the garden: one more try, then go on without.
const far = () => fetch(new URL('./crowd.bin', import.meta.url)).then(r => { if (!r.ok) throw Error('The figures did not load.'); return r.arrayBuffer(); });
const file = await far().catch(far).catch(() => null);
const hl = file && new DataView(file).getUint32(4, true), head = file && JSON.parse(new TextDecoder().decode(new Uint8Array(file, 8, hl))), B0 = 8 + hl;
const POSE = `
attribute vec4 ex,jw;attribute vec3 iTone,iCloth,iHair;attribute vec4 iPose;attribute vec3 iMove;varying vec3 vGP,vNw,vTone,vCloth,vHair;varying vec4 vEx;
void bendX(inout vec3 p,inout vec3 n,vec3 c,float a){float k=cos(a),s=sin(a);vec3 d=p-c;p=c+vec3(d.x,d.y*k-d.z*s,d.y*s+d.z*k);n=vec3(n.x,n.y*k-n.z*s,n.y*s+n.z*k);}
void bendZ(inout vec3 p,inout vec3 n,vec3 c,float a){float k=cos(a),s=sin(a);vec3 d=p-c;p=c+vec3(d.x*k-d.y*s,d.x*s+d.y*k,d.z);n=vec3(n.x*k-n.y*s,n.x*s+n.y*k,n.z);}
void stand(inout vec3 p,inout vec3 n){float s=p.x<0.?-1.:1.,w=iMove.x*s,one=iMove.z<.5||s>0.?1.:0.;vec4 a=iPose;
 bendX(p,n,vec3(s*.098,.44,0.),(a.y-max(0.,-w)*1.5)*jw.w);bendX(p,n,vec3(s*.098,.805,0.),(a.x+w)*jw.z);
 bendX(p,n,vec3(s*.218,1.025,0.),(mix(.12,a.w,one)+abs(w)*.4)*jw.y);bendX(p,n,vec3(s*.218,1.301,0.),(a.z*one-w*.8)*jw.x);bendZ(p,n,vec3(s*.218,1.301,0.),s*(.06+iMove.y*one)*jw.x);}`;
// which way each gesture bends hip, knee, shoulder, elbow; how far the arms open; one arm only
const GESTURE = { wave: [0, 0, .35, 2.0, 1.25, 1], greeting: [0, 0, .35, 2.0, 1.25, 1], pray: [.80, -2.28, .65, 1.5, -.30, 0], prayer: [.80, -2.28, .65, 1.5, -.30, 0], kneel: [.80, -2.28, .65, 1.5, -.30, 0], clap: [0, 0, .75, 1.18, -.16, 0], raise: [0, 0, 2.5, .36, .42, 0], hands: [0, 0, 2.5, .36, .42, 0], praise: [0, 0, 2.5, .36, .42, 0], sing: [0, 0, 1.9, .5, .5, 0], read: [0, 0, .59, 1.21, -.22, 0], reading: [0, 0, .59, 1.21, -.22, 0], bow: [0, 0, .26, .55, -.12, 0], thank: [0, 0, .5, 1.6, -.25, 0], thanks: [0, 0, .5, 1.6, -.25, 0], heart: [0, 0, .8, 1.48, -.3, 1], pie: [0, 0, .8, 1.3, -.1, 1], eat: [0, 0, .8, 1.3, -.1, 1], dance: [0, 0, 1.6, .6, .5, 0], rest: [Math.PI / 2, -Math.PI / 2, .36, .6, 0, 0] };
export function createCrowd(parent, most = 63) {
  if (!file) return { clear() { }, update() { } };
  const o = new T.Object3D(), c = new T.Color(), none = { value: 0 };
  const sets = LOOK.map((L, li) => {
    const p = head.parts['far' + li], src = new Int16Array(file, B0 + p.pos, p.v * 4), pos = new Float32Array(p.v * 3); for (let i = 0; i < p.v; i++) { pos[i * 3] = src[i * 4] / 26000; pos[i * 3 + 1] = src[i * 4 + 1] / 26000 + 1; pos[i * 3 + 2] = src[i * 4 + 2] / 26000; }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(file, B0 + p.nor, p.v * 4), 4, true)); g.setAttribute('ex', new T.BufferAttribute(new Uint8Array(file, B0 + p.ex, p.v * 4), 4)); g.setAttribute('jw', new T.BufferAttribute(new Uint8Array(file, B0 + p.jw, p.v * 4), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(file, B0 + p.idx, p.i), 1));
    const at = {}; for (const [n, w] of [['iTone', 3], ['iCloth', 3], ['iHair', 3], ['iPose', 4], ['iMove', 3]]) { at[n] = new T.InstancedBufferAttribute(new Float32Array(most * w), w); at[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, at[n]); }
    const pal = [TONES[li], '#888888', L.legs ?? L.second, L.shirt, L.shoe, HAIRS[0], EYES[li], L.button ?? '#ffc45c', '#1c1718', '#140d0a'].map(v => new T.Color(v)), m = surface(new T.MeshStandardMaterial({ roughness: .74, side: T.DoubleSide }), { gp: false, key: 'crowd', bump: .0011, uniforms: { pal: { value: pal }, uFace: { value: new T.Vector4(L.w, L.brow, L.lip, L.stubble) }, uGaze: { value: new T.Vector2() }, uTrim: none, uSmile: none }, code: PAINT.replaceAll('pal[', 'hue[').replace('int m=', 'vec3 hue[10]=pal;hue[0]=vTone;hue[1]=vCloth;hue[5]=vHair;int m='), head: 'uniform vec3 pal[10];uniform vec4 uFace;uniform vec2 uGaze;uniform float uTrim,uSmile;varying vec3 vGP,vNw,vTone,vCloth,vHair;varying vec4 vEx;flat varying float vM;' });
    const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nflat varying float vM;' + POSE).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 posed=position;stand(posed,objectNormal);vNw=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=posed;vGP=position;vEx=vec4(ex.x,ex.yzw/255.);vM=ex.x;vTone=iTone;vCloth=iCloth;vHair=iHair;'); };
    const mesh = new T.InstancedMesh(g, m, most); mesh.name = 'Visitors further away'; mesh.count = 0; mesh.visible = false; mesh.frustumCulled = false; mesh.receiveShadow = true; parent.add(mesh); return { mesh, at, n: 0 };
  });
  const put = (a, i, ...v) => { a.array.set(v, i * a.itemSize); };
  return {
    clear() { for (const s of sets) { s.mesh.count = 0; s.mesh.visible = false; } },
    // people: [{x,y,z,yaw,color,variant,seated,walking,emote,phase}]
    update(people, time) {
      for (const s of sets) s.n = 0;
      for (const p of people) { const v = Math.abs(Math.trunc(p.variant || 0)) % 12, s = sets[v % 4], i = s.n; if (i >= most) continue; s.n++; const e = p.seated ? GESTURE.rest : p.walking ? null : GESTURE[p.emote], kneel = e && e[1] < -2, beat = Math.sin(time * 5 + p.phase);
        o.position.set(p.x, p.y - (p.seated ? .37 : kneel ? .46 : 0), p.z); o.rotation.set(0, p.yaw, 0); o.updateMatrix(); s.mesh.setMatrixAt(i, o.matrix);
        put(s.at.iPose, i, e ? e[0] : 0, e ? e[1] : 0, e ? e[2] : 0, e ? e[3] + (e[4] > 1 || p.emote === 'clap' ? beat * .18 : 0) : .14); put(s.at.iMove, i, p.walking ? Math.sin(time * 6.5 + p.phase) * .48 : 0, e ? e[4] : 0, e ? e[5] : 0);
        c.set(TONES[v % 4]); put(s.at.iTone, i, c.r, c.g, c.b); dye(c.set(p.color)); put(s.at.iCloth, i, c.r, c.g, c.b); c.set(HAIRS[Math.floor(v / 3) % 4]); put(s.at.iHair, i, c.r, c.g, c.b); }
      for (const s of sets) { s.mesh.count = s.n; s.mesh.visible = s.n > 0; if (!s.n) continue; s.mesh.instanceMatrix.needsUpdate = true; for (const a of Object.values(s.at)) a.needsUpdate = true; }
    }
  };
}
