// Original lightweight cedar canoe. The simulation is local; other visitors may
// render the same model from a validated water-level presence position.
// The world owns the rescue animation, map controls and shared ground navigation.
import {canoeModel} from './art/fixtures.js';
import * as T from './vendor/three.module.min.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), TAU=Math.PI*2;
export const CANOE_WATER_Y=-1.25;
const defaultShore=a=>85+5*Math.sin(3*a+.4)+3*Math.sin(7*a+1.1)+2.2*Math.cos(11*a);
const radiusAt=(r,a)=>typeof r==='function'?r(a):r;
const wrap=a=>((a%TAU)+TAU)%TAU;
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const direction=(a,r)=>({x:Math.cos(a)*r,z:Math.sin(a)*r});
// A moored hull is only a local obstacle, never an invisible sea-edge fence.
// The centerline capsule encloses the 4.4m hull and its curved rails.
export function hullDistance(state,x,z){
 const dx=x-state.x,dz=z-state.z,c=Math.cos(state.yaw),s=Math.sin(state.yaw);
 const lx=c*dx-s*dz,lz=s*dx+c*dz;
 return Math.hypot(lx,lz-clamp(lz,-1.65,1.65));
}
export function canPassMooredHull(state,from,x,z,aboard=false){
 if(aboard||state.fell||!from)return true;
 const next=hullDistance(state,x,z),previous=hullDistance(state,from.x,from.z);
 // If a saved/teleported position already overlaps, allow any step outward.
 const limit=.80;
 return next>=limit||(previous<limit&&next>previous+1e-6);
}
// The empty canoe keeps falling when the angel catches its rider. The effect
// reuses the existing local hull; no extra network entity or persistent debris.
export function fallingCanoePose(state,elapsed,waterY=CANOE_WATER_Y){
 if(!state.fell||!finite(elapsed)||elapsed<0||elapsed>3.5)return null;
 const r=Math.hypot(state.x,state.z)||1,t=elapsed,drift=2.35*t;
 return {x:state.x+state.x/r*drift,z:state.z+state.z/r*drift,
  y:waterY-.35*t-3.4*t*t,yaw:state.yaw+.42*t,pitch:.12+.84*t,roll:.56*t};
}
function bandGeometry(inner=false){
 const p=[], color=[], index=[], stations=20, zHalf=2.20;
 const tones=inner?[0xb88952,0xc2945d,0xab7542,0xd0a06b]:[0x89532e,0xa86f3e,0xbc8953,0x9f6536];
 const col=new T.Color();
 // From a shallow rounded keel to curved sheer; paired port/starboard skin.
 // Tapered and raised bow/stern taper all the way to the fine wooden ends.
 const profile=inner?[[0,.082],[.40,.09],[.70,.12],[.86,.19],[.91,.39]]:[[0,-.285],[.40,-.22],[.74,-.06],[.93,.14],[1,.42]];
 for(const side of [-1,1]){
   const start=p.length/3;
   for(let i=0;i<=stations;i++){
     let f=i/stations,z=(f*2-1)*zHalf,shape=.004+.996*Math.pow(Math.sin(Math.PI*f),.68),rise=.21*Math.pow(Math.abs(f*2-1),3);
     for(let j=0;j<profile.length;j++){
       const [x,y]=profile[j];p.push(side*x*.54*shape,y+rise,z);
       col.set(tones[Math.min(tones.length-1,j)]).multiplyScalar(1+.025*Math.cos(i*1.7+j*.9));color.push(col.r,col.g,col.b);
     }
   }
   for(let i=0;i<stations;i++)for(let j=0;j<profile.length-1;j++){
     const a=start+i*profile.length+j,b=a+profile.length;
     // Reverse winding between sides so the lambert normals face the surface.
     if((side<0)!==inner)index.push(a,a+1,b,a+1,b+1,b);else index.push(a,b,a+1,a+1,b,b+1);
   }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function sheer(side){
 const points=[];
 for(let i=0;i<=18;i++){const f=i/18,shape=.004+.996*Math.pow(Math.sin(Math.PI*f),.68);points.push(new T.Vector3(side*.54*shape,.42+.21*Math.pow(Math.abs(2*f-1),3),(2*f-1)*2.20));}
 return new T.CatmullRomCurve3(points);
}
export function createCanoeModel(){
 const {group,paddle}=canoeModel();
 return {group,paddle,frame(time,{moving=false,speed=0}={}){
  const t=finite(time)?time:0;
  let side=moving&&Math.floor(t*1.15)%2===1?-1:1;
  // A paddle travels fore/aft during alternating strokes; it rests along a thwart
  // when nobody is rowing. No helper avatar or additional moving world object.
  const phase=moving?t*7:0,stroke=Math.sin(phase);
  paddle.position.set(side*(moving?.66:.34),moving?.61:.46,moving?stroke*.5:.05);
  paddle.rotation.set(moving?-.22-stroke*.40:Math.PI*.48,0,moving?side*-.31:side*-.13);
  group.rotation.z=Math.sin(t*1.7)*.023+(moving?Math.sin(phase)*.008*Math.min(1,Math.abs(speed)):0);
  group.rotation.x=Math.cos(t*1.35)*.012;
 }};
}

export function createCanoe({scene=null,shoreRadius=defaultShore,edgeRadius=128,waterY=CANOE_WATER_Y,ground=null,canLandAt=()=>true}={}){
 // South approach aligns with the original garden path (ending near z=75).
 const launchAngle=Math.PI/2,clearance=1.65,landingInset=.96,boardingReach=3.6;
 const home=()=>{const coast=radiusAt(shoreRadius,launchAngle);return {...direction(launchAngle,coast+clearance+.4),yaw:Math.PI,speed:0,level:'water',fell:false};};
 let state=home(),aboard=false,turnRemaining=0;
 const model=scene?createCanoeModel():null;if(model)scene.add(model.group);
 function localShore(s=state){const a=Math.atan2(s.z,s.x);return {angle:a,radius:radiusAt(shoreRadius,a)};}
 function boardingPoint(s=state){
   const {angle,radius}=localShore(s);
   const make=a=>({...direction(a,radiusAt(shoreRadius,a)*landingInset),level:'upper',yaw:wrap(Math.atan2(s.x,s.z)+Math.PI)});
   const original=make(angle);if(canLandAt(original.x,original.z))return original;
   for(let offset=.4;offset<=2.8;offset+=.4)for(const side of [-1,1]){const p=make(angle+side*offset/radius);if(canLandAt(p.x,p.z))return p;}
   return original;
 }
 function nearBoard(player){
   if(!player||player.level!=='upper'||player.seated||aboard||state.fell)return false;
   const p=boardingPoint();
   return Math.hypot(state.x,state.z)-localShore().radius<=clearance+1.25&&Math.hypot(player.x-p.x,player.z-p.z)<=boardingReach&&(ground===null||finite(ground(p.x,p.z)))&&canLandAt(p.x,p.z);
 }
 function board(player){
   if(!nearBoard(player))return null;aboard=true;turnRemaining=0;state={...state,speed:0,fell:false};
   return {x:state.x,z:state.z,yaw:state.yaw,level:'water',seated:false};
 }
 function canLand(){
   if(!aboard||state.fell||Math.abs(state.speed)>1.4)return false;
   const p=boardingPoint(),coast=localShore().radius;
   return Math.hypot(state.x,state.z)-coast<=clearance+1.25&&(ground===null||finite(ground(p.x,p.z)))&&canLandAt(p.x,p.z);
 }
 function disembark(){
   if(!canLand())return null;
   const p=boardingPoint(),{angle,radius}=localShore();
   state={...state,...direction(angle,radius+clearance+.4),speed:0};aboard=false;turnRemaining=0;
   return {...p,seated:false};
 }
 function step(dt,{forward=0,turn=0}={}){
   if(!aboard||state.fell)return {...state};
   if(!finite(dt)||dt<=0)return {...state};
   const delta=Math.min(dt,.24),f=finite(forward)?clamp(forward,-1,1):0,y=finite(turn)?clamp(turn,-1,1):0;
   if(Math.abs(y)>.07)turnRemaining=0;
   const steps=Math.max(1,Math.ceil(delta/.035)),h=delta/steps;
   for(let i=0;i<steps;i++){
     // Smooth acceleration, gentle idle drag and reverse strokes. Positive turn
     // matches Garden's existing left turn and forward direction (-sin,-cos).
     const turning=turnRemaining>0;
     if(turning){const angle=Math.min(turnRemaining,h*1.42);state.yaw=wrap(state.yaw+angle);turnRemaining-=angle;}
     else state.yaw=wrap(state.yaw+y*h*(.82+.46*Math.min(1,Math.abs(state.speed)/3)));
     const target=turning?0:f*(f>=0?5.2:2.55),response=1-Math.exp(-(f===0?2.55:1.9)*h);
     state.speed+=(target-state.speed)*response;
     if(Math.abs(state.speed)<.008)state.speed=0;
     let x=state.x-Math.sin(state.yaw)*state.speed*h,z=state.z-Math.cos(state.yaw)*state.speed*h;
     const a=Math.atan2(z,x),r=Math.hypot(x,z),shore=radiusAt(shoreRadius,a),edge=radiusAt(edgeRadius,a);
     if(!finite(shore)||!finite(edge)||edge<=shore+clearance)break;
     // The hull cannot pass into dry land: glide along bank rather than clip in.
     if(r<shore+clearance){({x,z}=direction(a,shore+clearance));state.speed*=.50;}
     state.x=x;state.z=z;
     // The water's real outer lip, not the normal shoreline, causes a fall.
     if(Math.hypot(x,z)>edge){state.fell=true;state.speed=0;aboard=false;turnRemaining=0;break;}
   }
   return {...state};
 }
 return {
  get aboard(){return aboard;},get state(){return {...state};},get model(){return model;},
  get riderY(){return waterY-.20;},get cameraY(){return waterY+1.28;},
  get boardingPoint(){return boardingPoint();},nearBoard,board,canLand,disembark,step,
  canPass(from,x,z){return canPassMooredHull(state,from,x,z,aboard);},
  turnAround(){if(!aboard||state.fell)return false;turnRemaining=Math.PI;return true;},
  reset(){aboard=false;turnRemaining=0;state=home();},
  frame(time,visible=true,fallElapsed=null){
    if(!model)return;
    if(state.fell){const p=fallingCanoePose(state,fallElapsed,waterY);model.group.visible=!!p;if(p){model.frame(time,{moving:false});model.group.position.set(p.x,p.y,p.z);model.group.rotation.set(p.pitch,p.yaw,p.roll);}return;}
    const t=finite(time)?time:0;
    model.group.visible=visible&&!state.fell;
    model.group.position.set(state.x,waterY+Math.sin(t*1.7)*.035,state.z);model.group.rotation.y=state.yaw;
    model.frame(t,{moving:aboard&&Math.abs(state.speed)>.12,speed:state.speed});
  }
 };
}
