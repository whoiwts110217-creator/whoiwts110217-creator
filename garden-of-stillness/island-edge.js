// One finite navigable sea, one continuous waterfall, one hidden sculptural underside.
import {WATER_EDGE_RADIUS,WATER_LEVEL} from './guide.js';
export {WATER_EDGE_RADIUS,WATER_LEVEL};
export const EDGE_SEGMENTS=192;
export const WATERFALL_DEPTH=47;
const TAU=Math.PI*2;
export const isBeyondWaterEdge=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x,z)>WATER_EDGE_RADIUS;
export const isInsideWaterEdge=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x,z)<=WATER_EDGE_RADIUS;
// The hand and chains are quiet background lore. They are hidden from every ordinary view (walking, swimming,
// canoe, rescue and its free camera, the island overview) and appear only while a verified, winged owner is
// deliberately flying beneath the island. This hides them in play; it is not a security boundary.
export function hiddenLoreEligible(player,{flightAuthorized=false,winged=false,cameraView='',rescuing=false,shoreRadius}={}){
 if(flightAuthorized!==true||winged!==true||cameraView!=='flight'||rescuing||player?.level!=='flight'||typeof shoreRadius!=='function')return false;
 const {x,z,flightY}=player;
 if(![x,z,flightY].every(Number.isFinite)||flightY>=-65||flightY<-100)return false;
 const shore=shoreRadius(Math.atan2(z,x));
 return Number.isFinite(shore)&&shore>0&&Math.hypot(x,z)<=shore;
}
export function syncHiddenLoreVisibility(lore,player,options){const visible=hiddenLoreEligible(player,options);if(lore)lore.visible=visible;return visible;}
export function waterfallGeometry(T){
 // A thin crest overlays the existing sea at the edge; curved curtain below it.
 const rings=[[WATER_EDGE_RADIUS-1.35,WATER_LEVEL+.026,0],[WATER_EDGE_RADIUS,WATER_LEVEL,.05],[WATER_EDGE_RADIUS+.45,WATER_LEVEL-2,.12],[WATER_EDGE_RADIUS+1.45,WATER_LEVEL-8,.23],[WATER_EDGE_RADIUS+3.1,WATER_LEVEL-21,.5],[WATER_EDGE_RADIUS+5,WATER_LEVEL-WATERFALL_DEPTH,1]];
 const pos=[],uv=[],idx=[];
 for(let j=0;j<rings.length;j++){const [r,y,v]=rings[j];for(let i=0;i<=EDGE_SEGMENTS;i++){const a=i/EDGE_SEGMENTS*TAU;pos.push(Math.cos(a)*r,y,Math.sin(a)*r);uv.push(i/EDGE_SEGMENTS,v);if(i<EDGE_SEGMENTS&&j<rings.length-1){const n=j*(EDGE_SEGMENTS+1)+i;idx.push(n,n+EDGE_SEGMENTS+1,n+1,n+1,n+EDGE_SEGMENTS+1,n+EDGE_SEGMENTS+2);}}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeBoundingSphere();return geo;
}
function undersideGeometry(T,shoreRadius){
 const seg=64,rings=[[.99,-1.31],[.91,-8.4],[.69,-18],[.45,-31],[.20,-39],[.012,-46]],pos=[],colors=[],idx=[];
 const rock=new T.Color();
 for(let j=0;j<rings.length;j++){const [scale,base]=rings[j];for(let i=0;i<=seg;i++){
  const a=i/seg*TAU,shape=1+.055*Math.sin(a*9+j*1.7)+.041*Math.cos(a*5-j*2.4),r=shoreRadius(a)*scale*(j===0?1:shape),y=base+(j===0?0:Math.sin(a*11+j)*1.4+Math.cos(a*5-j)*1.1);
  pos.push(Math.cos(a)*r,y,Math.sin(a)*r);rock.set(j%2?0x594e3e:0x746554).multiplyScalar(.75+.18*Math.cos(a*7+j*3));colors.push(rock.r,rock.g,rock.b);
  if(i<seg&&j<rings.length-1){const k=j*(seg+1)+i;idx.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1);}
 }}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
function sculpture(T){
 const root=new T.Group();root.name='Hidden under-island lore';
 const bronze=new T.MeshStandardMaterial({color:0x8a7964,roughness:.86,metalness:.22,flatShading:true});
 const g=new T.SphereGeometry(1,9,7),parts=[
 // Narrow wrist reaching below the rocky point, spread palm and five finger shapes.
 [0,-52,1,4.8,9.4,4.3,0,0,-.12],[0,-45.3,-.7,8,4.1,6.7,0,.23,-.08],
 [-6.8,-44,3.2,2.1,5,2.05,.1,0,-.78],[-9.1,-39.9,3,2,3.8,1.9,.2,0,-.38],
 [-6,-42.1,-4.3,1.8,4.8,1.95,-.15,0,-.26],[-6.7,-37.1,-4.8,1.64,3.65,1.75,-.1,0,.12],
 [-1.9,-41.6,-6.1,1.9,5.3,1.95,-.26,0,-.07],[-2.1,-35.8,-7.5,1.65,3.9,1.7,.22,0,.08],
 [2.7,-42,-5.8,1.78,4.8,1.8,-.28,0,.15],[3.7,-36.8,-7,1.6,3.7,1.6,.24,0,.16],
 [6.5,-43,-3.5,1.65,4.1,1.7,-.3,0,.35],[8.2,-39,-4.5,1.46,3.5,1.5,.27,0,.3]
 ];
 const hand=new T.InstancedMesh(g,bronze,parts.length);hand.name='Ancient holding hand';const d=new T.Object3D();
 parts.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.scale.set(p[3],p[4],p[5]);d.rotation.set(p[6],p[7],p[8]);d.updateMatrix();hand.setMatrixAt(i,d.matrix);});hand.instanceMatrix.needsUpdate=true;root.add(hand);
 // Each link is a genuine closed loop and alternates 90 degrees along the drape.
 const linksPerChain=24,angles=[.3,1.87,3.44,5.01],chain=new T.InstancedMesh(new T.TorusGeometry(1.19,.265,5,10),new T.MeshStandardMaterial({color:0x655c4c,roughness:.64,metalness:.51}),angles.length*linksPerChain);chain.name='Four ancient chain drapes';
 const point=new T.Vector3(),tangent=new T.Vector3(),up=new T.Vector3(0,1,0),qa=new T.Quaternion(),qb=new T.Quaternion();let k=0;
 angles.forEach((a,j)=>{const sx=Math.cos(a)*40,sz=Math.sin(a)*40,ex=Math.cos(a)*6,ez=Math.sin(a)*6;
  for(let i=0;i<linksPerChain;i++){
   const t=i/(linksPerChain-1),sag=8*Math.sin(t*Math.PI);
   point.set(sx+(ex-sx)*t,-12-30*t-sag,sz+(ez-sz)*t);
   tangent.set(ex-sx,-30-8*Math.PI*Math.cos(t*Math.PI),ez-sz).normalize();
   qa.setFromUnitVectors(up,tangent);qb.setFromAxisAngle(up,(i%2)*Math.PI/2+a);qa.multiply(qb);
   d.position.copy(point);d.quaternion.copy(qa);d.scale.set(1,1.42,1);d.updateMatrix();chain.setMatrixAt(k++,d.matrix);
  }
 });chain.instanceMatrix.needsUpdate=true;root.add(chain);return root;
}
export function buildIslandEdge(T,scene,{ocean,seaUniform,shoreRadius}){
 if(!ocean?.geometry||!ocean?.material||!seaUniform?.t||typeof shoreRadius!=='function')throw new Error('Existing ocean mesh/time/shore radius required.');
 // Replace only the plane geometry: same exact material, shader, uniform, colors and water elevation.
 const plane=ocean.geometry;ocean.geometry=new T.CircleGeometry(WATER_EDGE_RADIUS,EDGE_SEGMENTS);plane.dispose();
 const root=new T.Group();root.name='Finite ocean edge and hidden underside';
 const curtain=new T.Mesh(waterfallGeometry(T),new T.ShaderMaterial({uniforms:{t:seaUniform.t},side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 fUV;varying vec3 vP;void main(){fUV=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float t;varying vec2 fUV;varying vec3 vP;void main(){
   float a=fUV.x*6.2831853;float v=fUV.y;float flows=sin(a*177.+sin(a*18.)*1.3+2.*v-.8*t);
   float thin=smoothstep(.2,.94,flows)*(.57+.43*sin(a*53.+6.*v-t*.7));
   float sheets=.5+.5*sin(a*76.+sin(a*11.)*3.+v*8.-t*2.);
   float lip=1.-smoothstep(.015,.15,v);float foam=(.4+.6*thin)*lip;
   vec3 c=mix(vec3(.10,.42,.65),vec3(.30,.73,.83),.3+thin*.48+sheets*.10);
   c=mix(c,vec3(.85,.97,.91),foam*.50+thin*smoothstep(.12,.4,v)*.34);
   float fade=1.-smoothstep(.57,1.,v);gl_FragColor=vec4(c,fade*.96);
  }`}));
 curtain.name='Continuous waterfall curtain';root.add(curtain);
 const bottom=new T.Mesh(undersideGeometry(T,shoreRadius),new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}));bottom.name='Tapered hidden rock mass';root.add(bottom);root.add(sculpture(T));scene.add(root);return root;
}
