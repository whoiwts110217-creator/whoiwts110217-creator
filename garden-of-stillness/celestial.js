import {STARS} from './celestial-data.js';
export const CELESTIAL_COUNT=STARS.length;
export const CELESTIAL_SOURCE='https://heasarc.gsfc.nasa.gov/W3Browse/star-catalog/bsc5p.html';
const D=Math.PI/180,C=Math.cos(35*D),S=Math.sin(35*D);
// A fixed celestial panorama, not a real-time sky for a geographic location.
// Orientation places the Orion region high toward the church without modifying
// angular separations, constellation shapes, or relative positions.
export function celestialDirection(ra,dec){
 const a=(ra-85)*D,b=dec*D,x=Math.cos(b)*Math.sin(a),y=Math.sin(b),z=-Math.cos(b)*Math.cos(a);
 return [x,y*C-z*S,y*S+z*C];
}
export function starColor(bv){
 if(bv===null||!Number.isFinite(bv))return [1,.97,.94];
 const t=Math.max(0,Math.min(1,(bv+.2)/1.85));
 return [0.78+.22*Math.min(1,t*2),.9+.08*(1-Math.abs(t-.3))-.28*Math.max(0,t-.4),1-.49*t];
}
export function starAttributes(){
 let positions=new Float32Array(STARS.length*3),colors=new Float32Array(STARS.length*3),magnitudes=new Float32Array(STARS.length);
 STARS.forEach(([,ra,dec,mag,bv],i)=>{positions.set(celestialDirection(ra,dec).map(v=>v*451),i*3);colors.set(starColor(bv),i*3);magnitudes[i]=mag;});
 return {positions,colors,magnitudes};
}
// Real observed positions in 2 draw calls: one catalog point cloud,
// one translucent artist's rendering of the Milky Way's angular plane.
// No random dots, no geometry covering the original clouds/terrain/water.
export function buildCelestialSky(T,scene,sky){
 const group=new T.Group();group.name='Observed celestial panorama';
 const {positions,colors,magnitudes}=starAttributes(),geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setAttribute('starTone',new T.BufferAttribute(colors,3));geo.setAttribute('vmag',new T.BufferAttribute(magnitudes,1));
 const stars=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 starTone;attribute float vmag;varying vec3 tone;varying float strength;
   void main(){vec3 d=normalize(position);float bright=clamp((6.3-vmag)/7.7,0.,1.);tone=starTone;
   strength=(0.075+0.82*pow(bright,1.45))*smoothstep(.025,.29,d.y);
   gl_PointSize=1.40+2.6*pow(bright,2.1);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 tone;varying float strength;void main(){vec2 uv=gl_PointCoord*2.-1.;float r=length(uv);if(r>1.)discard;float core=pow(1.-r,.55);gl_FragColor=vec4(tone,core*strength);}`}));
 stars.frustumCulled=false;stars.renderOrder=3;group.add(stars);
 const pole=celestialDirection(192.85948,27.12825),center=celestialDirection(266.4051,-28.936175);
 const haze=new T.Mesh(new T.SphereGeometry(455,32,20),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,
  uniforms:{pole:{value:new T.Vector3(...pole)},center:{value:new T.Vector3(...center)}},
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;uniform vec3 pole;uniform vec3 center;
   void main(){vec3 d=normalize(v);float b=abs(dot(d,pole));float band=exp(-b*b*45.);float core=pow(max(dot(d,center),0.),9.);
   float dust=0.87+0.13*sin(d.x*41.+d.z*27.);float horizon=smoothstep(.03,.28,d.y);
   float alpha=(band*.077+core*band*.055)*dust*horizon;gl_FragColor=vec4(mix(vec3(.66,.78,1.),vec3(1.,.82,.65),core),alpha);}`}));
 haze.renderOrder=2;group.add(haze);
 group.position.copy(sky?.position??new T.Vector3());scene.add(group);return group;
}
