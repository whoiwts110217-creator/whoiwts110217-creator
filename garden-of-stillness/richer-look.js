// Richer look: real detail on the surfaces the Garden already has. Same models, same palette, no downloads.
// Pictures are painted once on small canvases at start-up. Each surface costs one or two texture reads.
//  stone, slate : full-size blocks laid in world metres, so long walls stop looking like stretched planks
//  leaves       : overlapping leaves, shaded undersides, and a leafy uneven edge instead of a smooth ball
//  ground       : grass texture with gentle patches of colour, and the big flat triangles smoothed away
//  plain paint  : a fine mottle for trim, path, rock, bark and floor
// Uses its own random numbers, so the Garden's seeded layout does not move.
function dice(seed){let s=seed>>>0;const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};return {r,range:(a,b)=>a+(b-a)*r(),pick:l=>l[Math.floor(r()*l.length)]};}
const SIZE=512;
function canvas(size=SIZE){const c=document.createElement('canvas');c.width=c.height=size;return [c,c.getContext('2d')];}
// Draw something at x,y and again across each edge so the picture tiles without a seam.
const wrap=(x,y,r,size,draw)=>{for(const ox of [-size,0,size])for(const oy of [-size,0,size])if(x+ox>-r&&x+ox<size+r&&y+oy>-r&&y+oy<size+r)draw(x+ox,y+oy);};
const gray=(v,a=1)=>`rgba(${v|0},${v|0},${v|0},${a})`;

function paintStone(){
 const [c,g]=canvas(),d=dice(7),rows=8,h=SIZE/rows;g.fillStyle='#8f8877';g.fillRect(0,0,SIZE,SIZE);
 for(let j=0;j<rows;j++){
  const widths=[];let left=SIZE;while(left>0){let w=d.range(88,168);if(left-w<80)w=left;widths.push(w);left-=w;}
  let x=(j%2)*46+d.range(0,20);
  for(const w of widths){const v=d.range(176,214),warm=d.range(-5,9),y=j*h;
   for(const o of [0,-SIZE]){const X=x+o+2.5,Y=y+2.5,W=w-5,H=h-5;if(X>SIZE||X+W<0)continue;
    g.fillStyle=`rgb(${v+warm+4|0},${v+1|0},${v-15-warm*.5|0})`;g.beginPath();g.roundRect(X,Y,W,H,5);g.fill();
    let q=g.createLinearGradient(0,Y,0,Y+H);q.addColorStop(0,'rgba(255,246,222,.34)');q.addColorStop(.16,'rgba(255,246,222,0)');q.addColorStop(.8,'rgba(60,48,34,0)');q.addColorStop(1,'rgba(60,48,34,.30)');g.fillStyle=q;g.fill();
    q=g.createLinearGradient(X,0,X+W,0);q.addColorStop(0,'rgba(255,246,222,.22)');q.addColorStop(.06,'rgba(255,246,222,0)');q.addColorStop(.94,'rgba(60,48,34,0)');q.addColorStop(1,'rgba(60,48,34,.24)');g.fillStyle=q;g.fill();}
   x+=w;}
 }
 for(let i=0;i<2600;i++){const x=d.range(0,SIZE),y=d.range(0,SIZE),r=d.range(.5,2.4);g.fillStyle=d.r()<.6?`rgba(70,58,42,${d.range(.06,.2)})`:`rgba(255,250,232,${d.range(.06,.2)})`;wrap(x,y,3,SIZE,(X,Y)=>{g.beginPath();g.ellipse(X,Y,r*d.range(1,1.8),r,0,0,7);g.fill();});}
 for(let i=0;i<34;i++){const x=d.range(0,SIZE),y=d.range(0,SIZE),r=d.range(14,46);wrap(x,y,r,SIZE,(X,Y)=>{const q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,`rgba(${i%3?'92,84,62':'112,122,84'},.15)`);q.addColorStop(1,'rgba(92,84,62,0)');g.fillStyle=q;g.fillRect(X-r,Y-r,r*2,r*2);});}
 return c;
}
function paintSlate(){
 const [c,g]=canvas(),d=dice(11),rows=8,h=SIZE/rows;g.fillStyle='#27333b';g.fillRect(0,0,SIZE,SIZE);
 for(let j=0;j<rows;j++)for(let i=0;i<=8;i++){const w=SIZE/8,x=i*w-(j%2)*w/2,v=[46,54,60,70,64,50,58,66][(i%8*5+j*3)%8]+((i%8*7+j*11)%5);g.fillStyle=`rgb(${v-4},${v+12},${v+24})`;g.beginPath();g.roundRect(x+1.5,j*h+1,w-3,h-2,[0,0,7,7]);g.fill();const q=g.createLinearGradient(0,j*h,0,j*h+h);q.addColorStop(0,'rgba(5,10,16,.5)');q.addColorStop(.3,'rgba(5,10,16,0)');q.addColorStop(.86,'rgba(190,214,228,.05)');q.addColorStop(1,'rgba(190,214,228,.38)');g.fillStyle=q;g.fill();}
 for(let i=0;i<900;i++){g.fillStyle=`rgba(200,220,230,${d.range(.02,.09)})`;g.fillRect(d.range(0,SIZE),d.range(0,SIZE),d.range(2,14),1);}
 return c;
}
function paintWood(){
 const [c,g]=canvas(),d=dice(5),n=8,w=SIZE/n;
 for(let i=0;i<n;i++){const [R,G,B]=[[130,96,68],[158,122,80],[146,106,68],[120,83,56]][(i*3+(i>4?1:0))%4];g.fillStyle=`rgb(${R},${G},${B})`;g.fillRect(i*w,0,w,SIZE);
  g.save();g.beginPath();g.rect(i*w+1,0,w-2,SIZE);g.clip();
  for(let k=0;k<26;k++){const x=i*w+d.range(0,w),a=d.range(1,5),f=Math.ceil(d.range(1,3)),p=d.range(0,6);g.strokeStyle=d.r()<.7?`rgba(52,33,20,${d.range(.10,.34)})`:`rgba(230,190,140,${d.range(.08,.2)})`;g.lineWidth=d.range(.6,2);g.beginPath();for(let y=0;y<=SIZE;y+=8)g.lineTo(x+Math.sin(y/SIZE*6.2832*f+p)*a,y);g.stroke();}
  g.restore();g.fillStyle='rgba(30,18,10,.62)';g.fillRect(i*w-1,0,2.4,SIZE);g.fillStyle='rgba(255,224,180,.20)';g.fillRect(i*w+2,0,1.4,SIZE);}
 return c;
}
// Red holds brightness, alpha holds how solid the leaf cover is. Used to fray the outline of crowns.
function paintLeaves(){
 const [c,g]=canvas(),d=dice(23);g.fillStyle=gray(82);g.fillRect(0,0,SIZE,SIZE);
 for(let i=0;i<1500;i++){const f=i/1500,x=d.range(0,SIZE),y=d.range(0,SIZE),L=d.range(15,27),W=L*d.range(.36,.52),a=d.range(0,6.28),v=94+f*112+d.range(-20,20);
  wrap(x,y,L,SIZE,(X,Y)=>{g.save();g.translate(X,Y);g.rotate(a);g.fillStyle=gray(v-46,.5);g.beginPath();g.ellipse(1.5,2.5,L/2,W/2,0,0,7);g.fill();g.fillStyle=gray(v);g.beginPath();g.moveTo(-L/2,0);g.quadraticCurveTo(0,-W,L/2,0);g.quadraticCurveTo(0,W,-L/2,0);g.fill();g.strokeStyle=gray(v+26,.7);g.lineWidth=1;g.beginPath();g.moveTo(-L/2,0);g.lineTo(L/2,0);g.stroke();g.restore();});}
 return c;
}
function paintGrass(){
 const [c,g]=canvas(),d=dice(31);g.fillStyle=gray(146);g.fillRect(0,0,SIZE,SIZE);
 for(let i=0;i<7600;i++){const f=i/7600,x=d.range(0,SIZE),y=d.range(0,SIZE),L=d.range(9,23),a=-1.57+d.range(-.75,.75),v=112+f*84+d.range(-24,24);wrap(x,y,L,SIZE,(X,Y)=>{g.strokeStyle=gray(v,.8);g.lineWidth=d.range(1.1,2.3);g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(a)*L*.5+1.5,Y+Math.sin(a)*L*.5,X+Math.cos(a)*L,Y+Math.sin(a)*L);g.stroke();});}
 return c;
}
function paintMottle(){
 const [c,g]=canvas(256),d=dice(43);g.fillStyle=gray(180);g.fillRect(0,0,256,256);
 for(let i=0;i<260;i++){const x=d.range(0,256),y=d.range(0,256),r=d.range(6,34),v=d.r()<.5?120:236;wrap(x,y,r,256,(X,Y)=>{const q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,gray(v,.16));q.addColorStop(1,gray(v,0));g.fillStyle=q;g.fillRect(X-r,Y-r,r*2,r*2);});}
 for(let i=0;i<1500;i++){const x=d.range(0,256),y=d.range(0,256);g.fillStyle=gray(d.r()<.5?96:250,d.range(.06,.2));g.fillRect(x,y,d.range(.8,2.4),d.range(.8,2));}
 return c;
}
const VERTEX=`
	vec4 richW = vec4( transformed, 1. );
	#ifdef USE_INSTANCING
		richW = instanceMatrix * richW;
	#endif
	vRich = ( modelMatrix * richW ).xyz;
	vRichN = normal; vRichSize = 1.;
	#ifdef USE_INSTANCING
		vRichSize = length( instanceMatrix[0].xyz );
	#endif`;
// World-metre coordinates on whichever way a face points, sloping roofs included.
const COMMON=`uniform sampler2D richMap,richMap2;uniform float richAmount,richScale;uniform vec4 richFocus;varying vec3 vRich,vRichN;varying float vRichSize;
vec3 richFace(){return normalize(cross(dFdx(vRich),dFdy(vRich)));}
vec2 richUV(vec3 n){float side=sqrt(max(.0001,1.-n.y*n.y));return abs(n.y)>.86?vRich.xz:vec2(abs(n.x)>abs(n.z)?vRich.z:vRich.x,vRich.y/side);}
`;
const KINDS={
 // Full replacement of the stretched picture.
 blocks:'	vec4 sampledDiffuseColor=mix(texture2D(map,vMapUv),texture2D(richMap,richUV(richFace())*richScale),richAmount);\n	diffuseColor*=sampledDiffuseColor;\n',
 leaves:`	vec3 rn=richFace();vec2 ruv=richUV(rn);float leaf=texture2D(richMap,ruv*richScale).r;
	float far=smoothstep(16.,60.,length(vViewPosition));
	// Fray the outline of crowns and bushes close by, so they read as leaves rather than balls.
	if(vRichSize>.3&&richAmount>.5&&leaf<(1.-smoothstep(.06,.46,abs(dot(normalize(vNormal),normalize(vViewPosition)))))*.60*(1.-far))discard;
	// Leaves between the camera and you open up, with a leafy edge, so a tree never hides you.
	if(richFocus.w>.5){vec3 sight=richFocus.xyz-cameraPosition;float along=clamp(dot(vRich-cameraPosition,sight)/dot(sight,sight),0.,.93);if(distance(vRich,cameraPosition+sight*along)<.55+leaf*.55)discard;}
	diffuseColor.rgb*=mix(1.,mix(leaf*1.72,1.,far*.45)*mix(.70,1.14,smoothstep(-.8,.85,vRichN.y)),richAmount);
	diffuseColor.rgb+=diffuseColor.rgb*vec3(.20,.16,-.06)*smoothstep(.62,.86,leaf)*(1.-far)*richAmount;
`,
 ground:`	vec2 guv=vRich.xz;float near=1.-smoothstep(14.,58.,length(vViewPosition));float fine=texture2D(richMap,guv*.42).r,wide=texture2D(richMap2,guv*.031).r,mid=texture2D(richMap2,guv*.17+.37).r;
	float green=smoothstep(.0,.07,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
	vec3 lush=diffuseColor.rgb*mix(1.,fine*1.62,near*.9*mix(.35,1.,green))*(.72+mid*.40)*mix(vec3(.86,.97,.92),vec3(1.16,1.05,.86),smoothstep(.60,.80,wide));
	diffuseColor.rgb=mix(diffuseColor.rgb,lush,richAmount);
`,
 bark:'	{float grain=texture2D(richMap,richUV(richFace())*vec2(1.5,.20)).r,knot=texture2D(richMap2,richUV(richFace())*.55).r;diffuseColor.rgb*=mix(1.,.12+grain*.98+knot*.34,richAmount);}\n',
 mottle:'	{float spot=texture2D(richMap,richUV(richFace())*richScale).r;diffuseColor.rgb*=mix(1.,.36+spot*.92,richAmount);}\n'
};
export function createRicherLook(T,{amount=1,anisotropy=4}={}){
 const level={value:amount},focus={value:new T.Vector4()},pictures=new Map(),done=new WeakSet();
 const picture=(name,paint,color)=>{if(!pictures.has(name)){const t=new T.CanvasTexture(paint());t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=anisotropy;pictures.set(name,t);}return pictures.get(name);};
 function patch(material,kind,map,scale,map2=map){
  if(!material?.isMeshLambertMaterial||done.has(material)||(kind==='blocks'&&!material.map))return false;
  const before=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   before?.call(this,shader,renderer);
   const V=shader.vertexShader,F=shader.fragmentShader,slot=kind==='blocks'?'#include <map_fragment>':'#include <color_fragment>';
   // If a three.js update renames these, the surface simply keeps its original look.
   if(!V.includes('#include <project_vertex>')||!F.includes(slot))return;
   Object.assign(shader.uniforms,{richMap:{value:map},richMap2:{value:map2},richAmount:level,richScale:{value:scale},richFocus:focus});
   shader.vertexShader='varying vec3 vRich,vRichN;varying float vRichSize;\n'+V.replace('#include <project_vertex>','#include <project_vertex>'+VERTEX);
   shader.fragmentShader=COMMON+F.replace(slot,kind==='blocks'?KINDS.blocks:slot+'\n'+KINDS[kind]);
  };
  const key=material.customProgramCacheKey?.bind(material);material.customProgramCacheKey=()=>'richer-look-2|'+kind+'|'+(key?.()??'');
  material.needsUpdate=true;done.add(material);return true;
 }
 // Join up the big flat triangles of the ground. Real edges (cliffs, the stair opening) stay sharp.
 function smoothGround(geometry,material,limit=.80){
  const p=geometry.attributes.position,n=geometry.attributes.normal,c=geometry.attributes.color,at=new Map(),N=n.array.slice(),C=c?.array.slice();
  for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*200)+','+Math.round(p.getY(i)*200)+','+Math.round(p.getZ(i)*200);let l=at.get(k);if(!l)at.set(k,l=[]);l.push(i);}
  for(const l of at.values())for(const i of l){let x=0,y=0,z=0,r=0,g=0,b=0,m=0;for(const j of l){if(N[i*3]*N[j*3]+N[i*3+1]*N[j*3+1]+N[i*3+2]*N[j*3+2]<limit)continue;x+=N[j*3];y+=N[j*3+1];z+=N[j*3+2];if(C){r+=C[j*3];g+=C[j*3+1];b+=C[j*3+2];}m++;}
   const q=Math.hypot(x,y,z)||1;n.setXYZ(i,x/q,y/q,z/q);if(C)c.setXYZ(i,r/m,g/m,b/m);}
  n.needsUpdate=true;if(c)c.needsUpdate=true;material.flatShading=false;material.needsUpdate=true;
 }
 // Find every surface that uses the Garden's stone, roof and wood pictures, wherever it is built.
 function dress(scene,{stone,slate,wood}){
  const found=new Set();scene.traverse(o=>{for(const m of [].concat(o.material??[]))if(m.map)found.add(m);});let n=0;
  for(const m of found)n+=(m.map===stone?api.stone(m):m.map===slate?api.slate(m):m.map===wood?api.wood(m):false)?1:0;return n;
 }
 const api={dress,
  stone:m=>patch(m,'blocks',picture('stone',paintStone,true),1/2.7),
  slate:m=>patch(m,'blocks',picture('slate',paintSlate,true),1/3.2),
  // Timber keeps its own mapping, so grain still runs along each beam.
  wood(m){if(!m?.map||done.has(m))return false;m.map=picture('wood',paintWood,true);m.needsUpdate=true;done.add(m);return true;},
  leaves(m){const ok=patch(m,'leaves',picture('leaves',paintLeaves,false),1/1.5);if(ok)m.flatShading=false;return ok;},
  bark:m=>patch(m,'bark',picture('grass',paintGrass,false),1,picture('mottle',paintMottle,false)),
  ground(mesh){const ok=patch(mesh.material,'ground',picture('grass',paintGrass,false),1,picture('mottle',paintMottle,false));if(ok)smoothGround(mesh.geometry,mesh.material);return ok;},
  // Where your own figure's chest is, or nothing in first person.
  focus(x,y,z){if(x===undefined)focus.value.w=0;else focus.value.set(x,y,z,1);},
  mottle:(m,metres=1.6)=>patch(m,'mottle',picture('mottle',paintMottle,false),1/metres),
  set amount(v){level.value=Math.max(0,Math.min(1,v));},get amount(){return level.value;}
 };
 return api;
}
