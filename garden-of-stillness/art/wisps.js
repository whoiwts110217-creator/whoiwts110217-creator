// Violet wisps: a few thin curls of coloured smoke beside each of the eight hidden stones, and larger ones far beneath the island.
// They are only something lovely to notice. They never cross a path, cover a word, tint the air or mean anything by themselves.
import { T, SH } from './engine.js';
const NOISE = `
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float ff(vec2 p){return vv(p)*.52+vv(p*2.03+7.1)*.27+vv(p*4.1+3.7)*.14+vv(p*8.3+1.9)*.07;}`;
const VERT = `attribute vec4 spot;attribute vec4 kind;uniform float uT;varying vec2 vP;varying vec4 vK;varying float vD,vH;varying vec3 vWP;
void main(){vec3 c=spot.xyz;vH=spot.w;vec2 to=normalize(cameraPosition.xz-c.xz+1e-4);vec3 side=vec3(to.y,0.,-to.x);vP=position.xy;vK=kind;
 vWP=c+side*position.x*kind.x+vec3(0.,position.y*spot.w,0.);vD=length(cameraPosition-vWP);gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);}`;
const FRAG = `uniform float uT,uCalm,uDeep,uDay;varying vec2 vP;varying vec4 vK;varying float vD,vH;varying vec3 vWP;${NOISE}
void main(){float s=vK.y,t=(uT*(1.-uCalm)+s*31.)*vK.z,y=vP.y,g=uDeep>.5?.10:1.;
 // smoke measured in metres, folded through itself so it curls instead of licking upward
 vec2 m=vec2(vP.x*vK.x,y*vH)*g,k0=vec2(s*13.,s*29.);
 vec2 f1=vec2(ff(m*1.25+k0-vec2(0.,t*.9)),ff(m*1.25+k0+vec2(5.2,1.3-t*.7)))-.5;
 vec2 f2=vec2(ff(m*2.3+f1*2.6+k0-vec2(t*.2,t*1.3)),ff(m*2.3+f1*2.6+k0+vec2(1.7,9.2-t*1.1)))-.5;
 float sway=(f1.x*1.5+f2.x*.55)*smoothstep(0.,.55,y),x=vP.x-sway*.85;
 float wide=mix(.10,.60,pow(y,1.15)),body=exp(-x*x/(wide*wide)*1.5);
 float k=ff(m*3.1+f2*2.2+f1*1.2+k0-vec2(0.,t*1.5)),veil=smoothstep(.26,.70,k);
 float d=body*(veil*.86+.10)*smoothstep(0.,.14,y)*pow(1.-y,.85)*smoothstep(1.,.70,abs(vP.x));
 vec3 L=mix(vec3(.075,.012,.36),vec3(.33,.070,.86),smoothstep(.30,.60,k));L=mix(L,vec3(.78,.36,1.20),smoothstep(.56,.80,k+f2.y*.35)*.7);
 L*=mix(.85,1.25,uDay)*(1.+uDeep*.5);
 float near=smoothstep(.9,2.6,vD),far=mix(1.-smoothstep(46.,64.,vD),1.,uDeep);
 float al=clamp(d*vK.w*1.55,0.,.72)*near*far*(1.-.35*uCalm);if(al<.004)discard;gl_FragColor=vec4(L,al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
// spots: [x, y, z, height, half-width, seed, speed, strength]
function draw(spots, name, deep) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = spots.length;
  g.setAttribute('spot', new T.InstancedBufferAttribute(new Float32Array(spots.flatMap(s => s.slice(0, 4))), 4)); g.setAttribute('kind', new T.InstancedBufferAttribute(new Float32Array(spots.flatMap(s => s.slice(4))), 4));
  const u = { uT: SH.uT, uDay: SH.uDay, uCalm: calm, uDeep: { value: deep ? 1 : 0 } }, m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: T.DoubleSide })); m.name = name; m.frustumCulled = false; m.renderOrder = 4; m.raycast = () => { }; return m;
}
const calm = { value: 0 };
export const WISP_CALM = 'garden-calm-effects';
export function setCalm(on) { calm.value = on ? 1 : 0; SH.uWind.value = on ? 0 : 1; }
export const isCalm = () => calm.value > .5;
// Each stone faces the path; its wisps rise behind and beside it, on the side away from the walkers.
export function wispSpots(stones, ground) {
  return stones.flatMap((d, i) => { const fx = Math.sin(d.yaw), fz = Math.cos(d.yaw), sx = fz, sz = -fx, at = (back, side, h, w, k, sp, al) => { const x = d.x - fx * back + sx * side, z = d.z - fz * back + sz * side; return [x, ground(x, z) - .04, z, h, w, (i * 3 + k) * .137 + .05, sp, al]; }; return [at(.72, -.28, 2.0, .85, 0, .17, .95), at(.95, .46, 1.45, .70, 1, .21, .85), at(1.55, .05, 2.6, 1.15, 2, .13, .75)]; });
}
export function buildWisps({ scene, lore, stones, ground }) {
  const top = draw(wispSpots(stones, ground), 'Violet wisps', false); scene.add(top);
  // Under the island, seen only by the winged owner who already sees the hand and its chains.
  const deep = []; for (let i = 0; i < 26; i++) { const a = i * 2.399963, r = 9 + 34 * Math.sqrt((i + .5) / 26), y = -92 + (i * 7.3) % 34; deep.push([Math.cos(a) * r, y, Math.sin(a) * r, 24 + (i * 5) % 17, 6 + (i * 3) % 6, i * .211 + .07, .10 + (i % 4) * .02, .30]); }
  if (lore) lore.add(draw(deep, 'Violet wisps beneath the island', true)); return { top, calm: setCalm };
}
