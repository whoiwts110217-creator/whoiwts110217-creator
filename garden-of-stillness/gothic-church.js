// Vibrant Gothic church for the Garden: same footprint, same door, same collisions, new building.
// Pointed arches, steep patterned slate, octagonal spire, pinnacles, tracery, a rose window, a star-painted
// vault, and Bible windows that lay crisp colour on the floor. All original, drawn in code, no downloads.
// Dark stone with light painted into it: candle pools, window glow and deep corners cost no extra lights.
// Everything merges by material, so the whole church is about a dozen draws.
import {paintBibleGlass} from './bible-glass.js';
const TAU=Math.PI*2;

// Points of a pointed arch, left foot to right foot. k is roundness: .5 is a semicircle, 1 is equilateral.
export function pointedArch(w,spring,k=1,steps=10){
 const r=k*w,h=Math.sqrt(r*r-(r-w/2)**2),L=[];
 for(let i=0;i<=steps;i++){const y=h*Math.sin(i/steps*Math.PI/2);L.push([-(Math.sqrt(Math.max(0,r*r-y*y))-(r-w/2)),spring+y]);}
 return [...L,...L.slice(0,-1).reverse().map(([x,y])=>[-x,y])];
}
export const archTop=(w,spring,k=1)=>spring+Math.sqrt((k*w)**2-(k*w-w/2)**2);

export function raiseGothicChurch(T,{scene,base,stoneMap,slateMap,wall=6.52,length=26,bays=[-9,-3,3,9],piers=[-12,-6,0,6,12],tower=8.8,sun=[-46,60,38],stair=null,candles=[],anisotropy=4}){
 const root=new T.Group();root.name='Gothic church';root.position.y=base;
 const L=(color,o={})=>new T.MeshLambertMaterial({color,flatShading:true,...o});
 const paint={stone:L(0xffffff,{map:stoneMap}),pier:L(0xffffff,{map:stoneMap}),trim:L(0xeadfce),shade:L(0x5b2b9c,{emissive:0x1a0c3a,emissiveIntensity:.4}),ruby:L(0x8f1236,{emissive:0x300310,emissiveIntensity:.4}),slate:L(0xffffff,{map:slateMap}),gold:L(0xffbe2e,{emissive:0x8a5200,emissiveIntensity:.7}),dark:L(0x120b20)};
 paint.stone.color.setRGB(.98,.90,1.10);paint.pier.color.setRGB(1.16,1.07,1.20);paint.slate.color.setRGB(1.75,1.0,2.6);
 // Light painted into the walls. Inside: deep stone, warm pools by the candles, colour round each window.
 // Outside: darker near the ground and under the eaves, with patterned slate.
 // The nave is even, so each spot only looks up its nearest candle and window: no loops, kind to phones.
 const lamps=[...new Set(candles.map(c=>Math.abs(c[2])))].sort((a,b)=>a-b),mood={gothCandle:{value:candles.length?new T.Vector4(Math.abs(candles[0][0]),candles[0][1],lamps[0],lamps.at(-1)):new T.Vector4(0,-99,0,0)},gothTint:{value:['#ffb02e','#3f7bff','#19a5ff','#4fd060','#3d6bff','#3fd07a','#3fa0ff','#ff9a3a'].map(c=>new T.Color(c))}};
 function light(m,roof=false){m.onBeforeCompile=s=>{if(!s.vertexShader.includes('#include <project_vertex>')||!s.fragmentShader.includes('#include <opaque_fragment>'))return;Object.assign(s.uniforms,mood);
   s.vertexShader='varying vec3 vGoth;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n	vGoth=transformed;');
   s.fragmentShader='varying vec3 vGoth;uniform vec4 gothCandle;uniform vec3 gothTint[8];\n'+s.fragmentShader.replace('#include <opaque_fragment>',roof?`{
	float row=floor(vGoth.y/.29),col=floor((abs(vGoth.x)>2.45||vGoth.y<14.5?vGoth.z:atan(vGoth.x,vGoth.z-SPIRE)*1.6)/.4);
	if(vGoth.y>19.25){float r=mod(row,9.);if(r<1.)outgoingLight=mix(outgoingLight,vec3(.93,.58,.08),.72);else if(r<2.)outgoingLight=mix(outgoingLight,vec3(.70,.04,.16),.62);}
	else{float d=abs(mod(col+.5,12.)-6.)+abs(mod(row+.5,12.)-6.);if(d>5.4&&d<6.6)outgoingLight=mix(outgoingLight,vec3(.80,.47,.08),.50);else if(d<1.6)outgoingLight=mix(outgoingLight,vec3(.66,.04,.18),.55);}
	outgoingLight*=mix(.70,1.12,smoothstep(6.4,13.5,vGoth.y));}
	#include <opaque_fragment>`:`{
	float inside=smoothstep(6.62,6.20,abs(vGoth.x))*smoothstep(13.05,12.62,abs(vGoth.z))*step(vGoth.y,11.2);
	vec3 base=outgoingLight;
	vec3 room=base*vec3(.50,.45,.62)*mix(.62,1.10,smoothstep(.2,3.4,vGoth.y))*mix(1.,.62,smoothstep(5.2,8.6,vGoth.y));
	{float az=abs(vGoth.z);vec3 q=vec3(abs(vGoth.x)-gothCandle.x,vGoth.y-gothCandle.y,min(abs(az-gothCandle.z),abs(az-gothCandle.w)));room+=base*vec3(1.25,.74,.30)*exp(-dot(q,q)*.62);}
	{float bay=clamp(floor((12.-vGoth.z)/6.),0.,3.);vec2 g=max(abs(vec2(vGoth.z-9.+6.*bay,vGoth.y-3.9))-vec2(1.02,2.0),0.);vec3 tint=gothTint[int(bay)+(vGoth.x<0.?0:4)];room+=(base*.85+.05)*tint*exp(-length(g)*2.1)*smoothstep(3.6,5.9,abs(vGoth.x));}
	{vec2 g=max(abs(vec2(vGoth.x,vGoth.y-5.4))-vec2(1.8,2.6),0.);room+=(base*.8+.04)*vec3(1.,.42,.30)*exp(-length(g)*1.25)*smoothstep(-10.5,-12.6,vGoth.z);}
	vec3 open=base*mix(vec3(.60,.56,.72),vec3(1.),smoothstep(-.2,4.6,vGoth.y))*mix(1.,.80,smoothstep(5.2,6.5,vGoth.y)*step(vGoth.y,6.7));
	outgoingLight=mix(open,room,inside);}
	#include <opaque_fragment>`).replace(/SPIRE/g,tower.toFixed(3));};
  m.customProgramCacheKey=()=>'goth-mood-2|'+roof;}
 for(const k of ['stone','pier','trim','shade','ruby'])light(paint[k]);light(paint.slate,true);
 const piles=new Map(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),Z=new T.Vector3();
 function put(kind,g,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  M.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),Z.set(sx,sy,sz));let l=piles.get(kind);if(!l)piles.set(kind,l=[]);
  const s=g.index?g.toNonIndexed():g,p=s.attributes.position,out=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)V.fromBufferAttribute(p,i).applyMatrix4(M).toArray(out,i*3);l.push(out);
 }
 const cube=new T.BoxGeometry(1,1,1),gem=new T.OctahedronGeometry(1,0),round=new T.CylinderGeometry(1,1,1,10),spike4=new T.ConeGeometry(Math.SQRT1_2,1,4,1,true).rotateY(Math.PI/4),spike8=new T.ConeGeometry(1,1,8,1,true).rotateY(Math.PI/8);
 const box=(k,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(k,cube,x,y,z,w,h,d,rx,ry,rz);
 const post=(k,x,y0,y1,z,r)=>put(k,round,x,(y0+y1)/2,z,r,y1-y0,r);
 const outline=(pts)=>{const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;};
 const hole=pts=>{const h=new T.Path();pts.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.closePath();return h;};
 const lancet=(x,w,sill,spring,k=1,n=9)=>[[x-w/2,sill],...pointedArch(w,spring,k,n).map(([a,b])=>[a+x,b]),[x+w/2,sill]];
 const circle=(x,y,r,n=36)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*TAU)*r,y+Math.sin(i/n*TAU)*r]);
 const slab=(shape,depth)=>new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:1});
 // A moulding of rectangular section following a flat path. place() turns it to face any wall.
 function moulding(kind,pts,width,z0,z1,place=[0,0,0,0],closed=false){
  const n=pts.length,side=[],P=[];
  for(let i=0;i<n;i++){const a=pts[closed?(i-1+n)%n:Math.max(0,i-1)],b=pts[closed?(i+1)%n:Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],q=Math.hypot(dx,dy)||1;side.push([-dy/q*width/2,dx/q*width/2]);}
  const quad=(a,b,c,d)=>P.push(...a,...b,...c,...a,...c,...d);
  for(let i=0;i<(closed?n:n-1);i++){const j=(i+1)%n,[ax,ay]=pts[i],[bx,by]=pts[j],[ox,oy]=side[i],[qx,qy]=side[j],o0=z=>[ax+ox,ay+oy,z],o1=z=>[bx+qx,by+qy,z],i0=z=>[ax-ox,ay-oy,z],i1=z=>[bx-qx,by-qy,z];
   quad(i0(z1),i1(z1),o1(z1),o0(z1));quad(o0(z0),o1(z0),i1(z0),i0(z0));quad(o0(z1),o1(z1),o1(z0),o0(z0));quad(i0(z0),i1(z0),i1(z1),i0(z1));}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));put(kind,g,place[0],place[1],place[2],1,1,1,0,place[3]);
 }
 // A square rib between points in space, for the vault.
 function rib(kind,pts,w,h=w){const a=new T.Vector3(),b=new T.Vector3(),o=new T.Object3D();for(let i=0;i<pts.length-1;i++){a.fromArray(pts[i]);b.fromArray(pts[i+1]);o.position.copy(a).add(b).multiplyScalar(.5);o.lookAt(b);put(kind,cube,o.position.x,o.position.y,o.position.z,w,h,a.distanceTo(b)+w*.35,o.rotation.x,o.rotation.y,o.rotation.z);}}
 const finial=(x,y,z,s=1)=>{put('gold',gem,x,y+.20*s,z,.13*s,.24*s,.13*s);box('gold',x,y+.62*s,z,.07*s,.62*s,.07*s);box('gold',x,y+.70*s,z,.34*s,.07*s,.07*s);};
 const knobs=(x0,y0,x1,y1,z,n,s=.13)=>{for(let i=1;i<=n;i++){const t=i/(n+1);put('trim',gem,x0+(x1-x0)*t,y0+(y1-y0)*t,z,s,s*1.35,s,0,0,.5*Math.sign(x1-x0));}};
 // Pier top: gabled block, needle, gold tip.
 function pinnacle(x,y,z,w,h){box('stone',x,y+w*.6,z,w,w*1.2,w);box('trim',x,y+w*1.2,z,w*1.22,.12,w*1.22);for(const s of [-1,1]){box('dark',x+s*w*.505,y+w*.62,z,.02,w*.72,w*.36);box('dark',x,y+w*.62,z+s*w*.505,w*.36,w*.72,.02);}
  put('trim',spike4,x,y+w*1.2+h/2,z,w*1.02,h,w*1.02);for(let i=1;i<4;i++)for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const r=w*.51*(1-i/4.4);put('trim',gem,x+a*r,y+w*1.2+h*i/4.4,z+b*r,.075,.10,.075);}finial(x,y+w*1.2+h-.08,z,.8);}

 function picture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=anisotropy;return t;}
 // ---- Glass: every window is a Bible passage (see bible-glass.js) -----------------------------------
 const {maps,cells}=paintBibleGlass(T,{anisotropy}),glassPaint=maps.map(map=>new T.MeshBasicMaterial({map,side:T.DoubleSide}));for(const m of glassPaint)m.color.setScalar(1.12);
 const panes=new Map();
 // flip keeps the words readable from inside on the east wall.
 function pane(id,pts,x,y,z,ry=0,flip=false){const c=cells[id],material=glassPaint[c.sheet],g=new T.ShapeGeometry(outline(pts),1),p=g.attributes.position,uv=g.attributes.uv;let a=1e9,b=-1e9,l=1e9,d=-1e9;for(let i=0;i<p.count;i++){a=Math.min(a,p.getX(i));b=Math.max(b,p.getX(i));l=Math.min(l,p.getY(i));d=Math.max(d,p.getY(i));}
  for(let i=0;i<p.count;i++){const u=(p.getX(i)-a)/(b-a);uv.setXY(i,c.u+(flip?1-u:u)*c.w,c.v+(p.getY(i)-l)/(d-l)*c.h);}M.compose(V.set(x,y,z),Q.setFromEuler(E.set(0,ry,0)),Z.set(1,1,1));g.applyMatrix4(M);const s=g.toNonIndexed();if(!panes.has(material))panes.set(material,[]);panes.get(material).push(s);}
 // Stone frame with a fine gold line. Nothing crosses the picture.
 function tracery(w,sill,spring,k,place){
  moulding('trim',lancet(0,w+.10,sill,spring,k),.20,-.42,.42,place);moulding('gold',lancet(0,w-.10,sill,spring,k),.045,-.10,.10,place);
  moulding('trim',[[-w/2-.22,sill-.06],[w/2+.22,sill-.06]],.18,-.50,.50,place);
 }

 // ---- Walls: the openings are real, so light and views pass through -------------------------------
 const eave=6.6,ridge=14,half=6.86,W=2.1,SILL=1.85,SPRING=4.35;
 const sideShape=outline([[-length/2,0],[length/2,0],[length/2,eave],[-length/2,eave]]);for(const z of bays)sideShape.holes.push(hole(lancet(z,W,SILL,SPRING)));
 const sideSlab=slab(sideShape,.68);
 for(const s of [-1,1]){
  put('stone',sideSlab,s*wall-.34,0,0,1,1,1,0,Math.PI/2);
  bays.forEach((z,i)=>{const q=-z;pane((s<0?['light','bow','sea','shepherd']:['star','loaves','storm','risen'])[i],lancet(0,W,SILL,SPRING),s*wall,0,q,Math.PI/2,s>0);tracery(W,SILL,SPRING,1,[s*wall,0,q,Math.PI/2]);
   // Steep gablet over each window breaks the roof line.
   const face=[s*(wall+.30),0,q,s*Math.PI/2],g=[[-1.55,5.7],[0,8.75],[1.55,5.7]];put('stone',slab(outline([[-1.45,5.9],[1.45,5.9],[0,8.6]]),.34),s*(wall+.12)+(s>0?0:0),0,q,1,1,1,0,s*Math.PI/2);moulding('trim',g,.20,0,.30,face);
   moulding('trim',circle(0,7.05,.34,12),.10,.10,.42,face,true);moulding('dark',circle(0,7.05,.15,8),.30,.30,.36,face,true);
   for(const e of [-1,1])for(let n=1;n<5;n++){const t=n/5;put('trim',gem,s*(wall+.46),5.7+3.05*t,q+e*1.60*(1-t),.11,.15,.11);}finial(s*(wall+.42),8.72,q,.95);});
  box('trim',s*(wall+.42),.55,0,.32,.24,length+.4);box('trim',s*(wall+.40),1.62,0,.16,.12,length);box('trim',s*(wall+.42),eave+.06,0,.36,.26,length+.6);
  for(let z=-12.5;z<=12.6;z+=1){if(bays.some(b=>Math.abs(b-z)<1.6)||piers.some(b=>Math.abs(b-z)<.6))continue;box('trim',s*(wall+.42),eave+.42,z,.20,.50,.42);put('trim',spike4,s*(wall+.42),eave+.82,z,.30,.32,.44);}
  for(const z of piers){const x=s*7.03;box('pier',x,1.55,z,1.05,3.1,1.1);box('trim',x,3.16,z,1.16,.14,1.2);put('slate',cube,x+s*.18,3.42,z,.78,.10,1.04,0,0,-s*.72);box('pier',x-s*.12,4.9,z,.76,3.5,.84);box('trim',x-s*.12,6.66,z,.92,.16,1.0);pinnacle(x-s*.02,6.7,z,.66,1.95);
   // Slim corner shafts inside, rising into the vault.
   for(const [dx,dz,r] of [[0,0,.15],[.05,.20,.095],[.05,-.20,.095]])post('trim',s*(5.98+dx),.3,4.86,z*.985+dz,r);box('trim',s*6.02,.42,z*.985,.42,.24,.66);box('gold',s*6.0,4.92,z*.985,.46,.17,.70);}
 }
 const gable=[[-half,0],[half,0],[half,eave],[0,ridge],[-half,eave]],DOOR=3.4,DOORSPRING=3.35,DK=.8,ROSE=[0,9.95,1.62];
 const front=outline([[-half,0],[-DOOR/2,0],...pointedArch(DOOR,DOORSPRING,DK,10),[DOOR/2,0],[half,0],[half,eave],[0,ridge],[-half,eave]]);
 front.holes.push(hole(circle(...ROSE,40)));for(const s of [-1,1])front.holes.push(hole(lancet(s*4.95,1.15,1.95,4.7)));front.holes.push(hole(circle(0,12.45,.36,12)));
 put('stone',slab(front,.65),0,0,12.68);
 const EAST=[3.7,2.65,5.15];const back=outline(gable);back.holes.push(hole(lancet(0,...EAST)));put('stone',slab(back,.65),0,0,-13.32);
 pane('altar',lancet(0,...EAST),0,0,-13);{const [w,sill,spring]=EAST,p=[0,0,-13,0],top=archTop(w,spring);moulding('trim',lancet(0,w+.12,sill,spring),.24,-.44,.44,p);moulding('gold',lancet(0,w-.12,sill,spring),.06,-.12,.12,p);}
 for(const s of [-1,1]){pane(s>0?'vine':'lamp',lancet(s*4.95,1.15,1.95,4.7),0,0,13);moulding('trim',lancet(s*4.95,1.22,1.95,4.7),.17,-.40,.42,[0,0,13,0]);moulding('trim',[[s*4.95-.8,1.88],[s*4.95+.8,1.88]],.16,-.42,.48,[0,0,13,0]);}
 for(const z of [13.36,-13.36]){const p=[0,0,z,0],o=z>0?[0,.26]:[-.26,0];moulding('trim',[[-half-.25,eave-.25],[0,ridge+.05],[half+.25,eave-.25]],.30,...o,p);for(const s of [-1,1])knobs(s*(half+.1),eave,0,ridge+.2,z,9,.17);finial(0,ridge+.1,z,1.7);}

 // ---- Rose window --------------------------------------------------------------------------------
 {const [x,y,r]=ROSE,p=[0,0,13.33,0];pane('rose',circle(x,y,r,40),0,0,13);for(const [q,w,d] of [[r+.12,.26,.30],[r-.10,.10,.12],[r*.30,.10,.14]])moulding('trim',circle(x,y,q,q>1?40:16),w,-.12,d,p,true);moulding('gold',circle(x,y,r+.30,40),.09,0,.34,p,true);
  for(let i=0;i<12;i++){const a=i/12*TAU,c=Math.cos(a),n=Math.sin(a);moulding('trim',[[x+c*r*.32,y+n*r*.32],[x+c*r*.72,y+n*r*.72]],.075,-.08,.10,p);const b=a+TAU/24;moulding('trim',circle(x+Math.cos(b)*r*.79,y+Math.sin(b)*r*.79,r*.165,10),.06,-.08,.10,p,true);}
  moulding('trim',circle(0,12.45,.38,12),.13,-.08,.24,p,true);pane('rose',circle(0,12.45,.36,12),0,0,13);}

 // ---- Great door ---------------------------------------------------------------------------------
 {const p=[0,0,13.33,0];
  for(let i=0;i<4;i++){const w=DOOR+.26+i*.46,z=.10+i*.11;moulding(['trim','shade','trim','ruby'][i],pointedArch(w,DOORSPRING+.10,DK,12),.24,-.05,z,p);for(const s of [-1,1]){post(['trim','shade','trim','ruby'][i],s*w/2,.28,DOORSPRING-.05,13.33+z-.06,.105);box('trim',s*w/2,.20,13.33+z-.06,.27,.26,.27);box('gold',s*w/2,DOORSPRING+.02,13.33+z-.06,.27,.17,.27);}}
  moulding('gold',pointedArch(DOOR+.26+4*.46-.18,DOORSPRING+.10,DK,12),.08,0,.50,p);
  // Glass above the lintel, with the garden's name on the lintel itself.
  const y0=4.28,head=pointedArch(DOOR,DOORSPRING,DK,14).filter(q=>q[1]>y0),r=DK*DOOR,xe=Math.sqrt(r*r-(y0-DOORSPRING)**2)-(r-DOOR/2);pane('book',[[-xe,y0],...head,[xe,y0]],0,0,13.05);box('trim',0,4.06,13.02,DOOR,.46,.52);
  const b=[2.98,4.15],a=[0,8.15];moulding('trim',[[-b[0],b[1]],a,[b[0],b[1]]],.24,.02,.52,p);for(const s of [-1,1])knobs(s*(b[0]+.1),b[1]+.1,0,a[1]+.22,13.72,7,.14);finial(0,8.2,13.68,1.35);moulding('trim',circle(0,7.0,.26,12),.09,.0,.40,p,true);
  put('stone',slab(outline([[-2.7,4.45],[-1.2,6.5],[0,6.75],[1.2,6.5],[2.7,4.45],[0,8.0]]),.10),0,0,13.32);}
 for(const s of [-1,1]){box('pier',s*3.62,3.6,13.42,.62,7.2,.52);box('trim',s*3.62,3.3,13.44,.74,.14,.60);box('trim',s*3.62,7.24,13.44,.76,.16,.62);pinnacle(s*3.62,7.3,13.42,.50,1.7);
  box('pier',s*6.92,4.6,13.0,1.16,9.2,1.16);for(const y of [3.2,6.6,9.2])box('trim',s*6.92,y,13.0,1.32,.18,1.32);pinnacle(s*6.92,9.25,13.0,.98,3.3);box('stone',s*6.92,4.1,-13.0,1.10,8.2,1.10);box('trim',s*6.92,8.2,-13.0,1.26,.18,1.26);pinnacle(s*6.92,8.25,-13.0,.92,2.7);}

 // ---- Steep roof ---------------------------------------------------------------------------------
 {const rise=ridge-eave+.12,run=half+.28,slope=Math.hypot(rise,run),a=Math.atan2(rise,run);for(const s of [-1,1])box('slate',s*run/2,eave-.02+rise/2,0,slope,.22,length+.5,0,0,-s*a);for(let z=-12.6;z<=4.6;z+=.62){box('gold',0,ridge+.30,z,.05,.34,.30);put('gold',gem,0,ridge+.56,z,.07,.13,.07);}box('trim',0,ridge+.10,-4,.22,.16,17.6);}

 // ---- Tower and spire ----------------------------------------------------------------------------
 {const z=tower,h=2.4,y0=11.3,y1=19.2;box('stone',0,(y0+y1)/2,z,h*2,y1-y0,h*2);for(const y of [14.55,y1])box('trim',0,y,z,h*2+.36,.26,h*2+.36);
  for(let f=0;f<4;f++){const ry=f*Math.PI/2,p=[Math.sin(ry)*(h+.01),0,z+Math.cos(ry)*(h+.01),ry];
   for(const s of [-1,1]){const pts=lancet(s*.92,1.12,15.0,17.2);put('dark',new T.ShapeGeometry(outline(pts),1),p[0],0,p[2],1,1,1,0,ry);moulding('trim',pts,.17,-.02,.20,[p[0],0,p[2],ry]);for(let y=15.25;y<17.6;y+=.34)put('shade',cube,p[0]+Math.cos(ry)*s*.92,y,p[2]-Math.sin(ry)*s*.92,1.0,.07,.20,-.5,ry);}
   moulding('trim',[[-1.95,17.3],[0,20.6],[1.95,17.3]],.18,-.02,.26,p);put('stone',slab(outline([[-1.75,18],[1.75,18],[0,20.5]]),.14),p[0]-Math.sin(ry)*.06,0,p[2]-Math.cos(ry)*.06,1,1,1,0,ry);moulding('gold',circle(0,18.75,.30,12),.09,.05,.22,p,true);finial(p[0]+Math.sin(ry)*.12,20.6,p[2]+Math.cos(ry)*.12,1.0);
   for(let k=-3;k<=3;k++)if(Math.abs(k)>1)put('trim',cube,p[0]+Math.cos(ry)*k*.62,y1+.36,p[2]-Math.sin(ry)*k*.62,.34,.52,.18,0,ry);}
  for(const a of [-1,1])for(const b of [-1,1]){box('pier',a*h,15.6,z+b*h,.82,8.2,.82);for(const y of [14.55,19.6])box('trim',a*h,y,z+b*h,1.0,.18,1.0);pinnacle(a*h,19.66,z+b*h,.78,2.9);}
  const sy=y1+.1,sh=13.4,sr=2.25;put('slate',spike8,0,sy+sh/2,z,sr,sh,sr);for(let e=0;e<8;e++){const a=e/8*TAU+Math.PI/8;for(let i=1;i<13;i++){const t=i/13,r=sr*(1-t);put(i%4?'trim':'gold',gem,Math.sin(a)*r,sy+sh*t,z+Math.cos(a)*r,.10,.15,.10);}}
  const cy=sy+sh;put('gold',gem,0,cy+.05,z,.26,.34,.26);box('gold',0,cy+1.15,z,.16,2.0,.16);box('gold',0,cy+1.45,z,1.15,.16,.16);}

 // ---- Painted vault ------------------------------------------------------------------------------
 // Two pointed barrels crossing. The greater height wins, which gives the folds over each window.
 const span=6.2,across=x=>{const r=span*1.2,c=r-span,a=Math.min(span,Math.abs(x));return 5+.74*Math.sqrt(Math.max(0,r*r-(a+c)**2));},along=z=>{const b=bays.reduce((m,q)=>Math.abs(q-z)<Math.abs(m-z)?q:m,bays[0]),u=Math.min(3,Math.abs(z-b)),r=3.6;return 5+.455*Math.sqrt(Math.max(0,r*r-(u+.6)**2));},vault=(x,z)=>Math.max(across(x),along(z));
 const sky=picture(512,512,(g,w)=>{g.fillStyle='#15249c';g.fillRect(0,0,w,w);let s=77;const r=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;for(let i=0;i<5;i++)for(let j=0;j<5;j++){const x=(i+.5+(j&1)*.5)*w/5%w,y=(j+.5)*w/5,q=(i+j)%3?17:26;g.fillStyle='#ffce3a';for(const ox of [-w,0,w]){g.beginPath();for(let k=0;k<16;k++){const a=k/16*TAU,m=k&1?q*.34:k%4?q*.62:q;g.lineTo(x+ox+Math.cos(a)*m,y+Math.sin(a)*m);}g.fill();}}for(let i=0;i<130;i++){g.fillStyle=i%2?'#ffe79a':'#8fb0ff';g.fillRect(r()*w|0,r()*w|0,3,3);}});sky.wrapS=sky.wrapT=T.RepeatWrapping;
 {const nx=36,nz=104,P=[],U=[],C=[],I=[],z0=-12.68,z1=12.68;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*span,z=z0+(z1-z0)*j/nz,y=vault(x,z),d=.05,sx=(vault(x+d,z)-vault(x-d,z))/(2*d),tone=Math.min(1.12,.30+.155*(y-5))*(1-.10*Math.sign(sx)*Math.min(1,Math.abs(sx)));P.push(x,y,z);U.push(Math.sign(x)*(Math.abs(x)+Math.max(0,8.5-y)*.7)/2.6,z/2.6);C.push(tone,tone,tone);}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
  const o=new T.Mesh(g,new T.MeshBasicMaterial({map:sky,vertexColors:true,side:T.DoubleSide}));o.name='Star vault';root.add(o);
  for(const z of piers)rib('trim',Array.from({length:25},(_,i)=>{const x=(i/12-1)*span;return [x,across(x)-.05,z*.985];}),.24,.28);
  for(const b of bays)for(const s of [-1,1])for(const e of [-1,1]){const pts=[];for(let i=0;i<=8;i++){const z=b+e*3*(1-i/8),t=along(z);let lo=0,hi=span;for(let k=0;k<22;k++){const m=(lo+hi)/2;if(across(m)>t)lo=m;else hi=m;}pts.push([s*lo,t-.03,z]);}rib('trim',pts,.15,.17);}
  rib('gold',[[0,across(0)-.03,z0],[0,across(0)-.03,z1]],.13,.16);for(const z of [...bays,...piers.slice(1,-1)]){put('gold',gem,0,across(0)-.14,z,.30,.20,.30);}}

 // ---- Colour on the floor: each west window projected along the real sun direction ------------------
 {const [dx,dy,dz]=sun,f=.385,list=[];bays.forEach((z,i)=>{const c=cells[['light','bow','sea','shepherd'][i]],g=new T.ShapeGeometry(outline(lancet(0,W-.1,SILL,SPRING)),1),p=g.attributes.position,uv=g.attributes.uv,top=archTop(W,SPRING);
   for(let k=0;k<p.count;k++){const u=p.getX(k),y=p.getY(k),h=y-f;uv.setXY(k,c.u+(u/W+.5)*c.w,c.v+(y-SILL)/(top-SILL)*c.h);p.setXYZ(k,-wall+.34-dx/dy*h,f,-z-u-dz/dy*h);}list.push(g.toNonIndexed());});
  const m=new T.MeshBasicMaterial({map:maps[0],transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});m.color.setScalar(.34);panes.set(m,list);}
 // Shade laid over the pale floor, leaving pools of light in the aisle. The stair opening stays clear.
 {const pic=picture(256,512,(g,w,h)=>{g.fillStyle='#6d6488';g.fillRect(0,0,w,h);const pool=(x,z,r,c)=>{const X=(x/12.5+.5)*w,Y=(z/25.4+.5)*h,q=g.createRadialGradient(X,Y,0,X,Y,r/12.5*w);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h);};g.globalCompositeOperation='lighter';for(const z of [-7,1,9])pool(0,z,4.6,'rgba(150,116,66,.85)');for(const [x,,z] of candles)pool(x,z,2.4,'rgba(130,86,40,.7)');pool(0,12.7,4.2,'rgba(140,140,120,.8)');g.globalCompositeOperation='multiply';for(const x of [0,w]){const q=g.createLinearGradient(x,0,x?w*.86:w*.14,0);q.addColorStop(0,'#5a5270');q.addColorStop(1,'#ffffff');g.fillStyle=q;g.fillRect(0,0,w,h);}});
  const P=[],U=[],quad=(x1,x2,z1,z2,y)=>{if(x2<=x1||z2<=z1)return;for(const [x,z] of [[x1,z1],[x1,z2],[x2,z2],[x1,z1],[x2,z2],[x2,z1]]){P.push(x,y,z);U.push(x/12.5+.5,.5-z/25.4);}},a=stair??{x1:0,x2:0,z1:0,z2:0};
  quad(-6.18,a.x1,-5.2,12.66,.372);quad(a.x2,6.18,-5.2,12.66,.372);quad(a.x1,a.x2,-5.2,a.z1,.372);quad(a.x1,a.x2,a.z2,12.66,.372);quad(-5.98,5.98,-7.0,-5.25,.562);quad(-5.78,5.78,-12.6,-7.0,.642);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));const o=new T.Mesh(g,new T.MeshBasicMaterial({map:pic,transparent:true,blending:T.MultiplyBlending,premultipliedAlpha:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));o.name='Floor shade';o.renderOrder=0;root.add(o);}
 // Two verses run the length of the nave, under the windows.
 bays.forEach(z=>{for(const s of [-1,1]){const c=cells[s<0?'frieze0':'frieze1'],w=2.5,h=.47,x=s*6.165,g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,c.u+uv.getX(i)*c.w,c.v+uv.getY(i)*c.h);M.compose(V.set(x,.98,z),Q.setFromEuler(E.set(0,-s*Math.PI/2,0)),Z.set(1,1,1));g.applyMatrix4(M);panes.get(glassPaint[c.sheet]).push(g.toNonIndexed());}});

 // ---- Merge --------------------------------------------------------------------------------------
 for(const [kind,list] of piles){const n=list.reduce((a,b)=>a+b.length,0),P=new Float32Array(n);let k=0;for(const a of list){P.set(a,k);k+=a.length;}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n/3*2),2));g.computeVertexNormals();const o=new T.Mesh(g,paint[kind]);o.name='Gothic '+kind;o.castShadow=kind!=='dark'&&kind!=='gold';o.receiveShadow=true;root.add(o);}
 for(const [mat,list] of panes){const n=list.reduce((a,g)=>a+g.attributes.position.count,0),P=new Float32Array(n*3),U=new Float32Array(n*2);let k=0;for(const g of list){P.set(g.attributes.position.array,k*3);U.set(g.attributes.uv.array,k*2);k+=g.attributes.position.count;}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.computeVertexNormals();const o=new T.Mesh(g,mat);o.name=mat.transparent?'Window light':'Jewel glass';if(mat.transparent)o.renderOrder=1;root.add(o);}
 scene.add(root);return {root,paint,vault};
}
