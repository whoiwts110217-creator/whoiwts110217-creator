// Original noncombat flight. Server validates the same finite coordinate envelope
// only for the activated owner; local controls have no authority to grant it.
export const OWNER_FLIGHT_LIMITS=Object.freeze({radius:280,minY:-100,maxY:185,speed:9,boost:24,vertical:7,boostVertical:15});
export function sanitizeFlightPose(p) {
 const l=OWNER_FLIGHT_LIMITS;
 if(!p||p.level!=='flight'||![p.x,p.z,p.flightY,p.yaw].every(Number.isFinite)||Math.hypot(p.x,p.z)>l.radius+.001||p.flightY<l.minY||p.flightY>l.maxY||p.seated===true)return null;
 return {x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100,flightY:Math.round(p.flightY*100)/100,level:'flight',yaw:((p.yaw%(2*Math.PI))+2*Math.PI)%(2*Math.PI),seated:false};
}
const flightClamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export function flightStep(p,{forward=0,side=0,vertical=0,boost=false},dt,clear=()=>true){
 if(!sanitizeFlightPose(p))return p;
 const lim=OWNER_FLIGHT_LIMITS,step=flightClamp(Number.isFinite(dt)?dt:0,0,.24),norm=Math.max(1,Math.hypot(forward,side)),f=flightClamp(forward,-1,1)/norm,s=flightClamp(side,-1,1)/norm,v=flightClamp(vertical,-1,1);
 const speed=boost?lim.boost:lim.speed,dx=(-Math.sin(p.yaw)*f+Math.cos(p.yaw)*s)*speed*step,dz=(-Math.cos(p.yaw)*f-Math.sin(p.yaw)*s)*speed*step,dy=v*(boost?lim.boostVertical:lim.vertical)*step;
 let q={...p};const n=Math.max(1,Math.ceil(Math.hypot(dx,dz,dy)/.45));
 for(let i=0;i<n;i++){
  let x=q.x+dx/n,z=q.z+dz/n,y=flightClamp(q.flightY+dy/n,lim.minY,lim.maxY),r=Math.hypot(x,z);
  if(r>lim.radius){x*=lim.radius/r;z*=lim.radius/r;}
  if(clear(x,q.flightY,z))Object.assign(q,{x,z});
  if(clear(q.x,y,q.z))q.flightY=y;
 }
 return q;
}
// Conservative collision envelope derived from the original Gothic spire (35 m
// plus base), church footprint, existing sea edge and underside sculpture.
// The owner can circle below the waterfall and inspect the underside without
// crossing the actual church or rock. Camera uses the same conservative check.
export function flightClearance(x,y,z,{shoreRadius,terrainAt,blocked,edgeRadius=128,waterY=-1.25}){
 if(![x,y,z].every(Number.isFinite))return false;
 const r=Math.hypot(x,z),shore=shoreRadius(Math.atan2(z,x));
 if(r>edgeRadius+6)return true;
 if(y<-65)return true;
 if(r>shore)return y>=waterY+.9||y<-50;
 const surface=terrainAt(x,z);
 if(Math.abs(x)<5&&Math.abs(z-8.8)<5&&y<38)return false;
 if(Math.abs(x)<10&&z>-16&&z<17&&y<22)return false;
 if(y<surface+1.10)return false;
 if(y<surface+7&&blocked(x,z))return false;
 return true;
}
// Safe landing avoids collision geometry, avoids arbitrary underwater landings,
// and will use the established garden return if no local dry spot exists.
export function chooseFlightLanding(p,walkable,fallback={x:0,z:40}){
 if(p.flightY>=0&&walkable(p.x,p.z))return {x:p.x,z:p.z};
 if(p.flightY>=0)for(let r=1;r<=9;r+=1)for(let i=0;i<16;i++){const a=i*Math.PI/8,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(walkable(x,z))return {x,z};}
 return {...fallback};
}
export async function readFlightPermission(fetchImpl=globalThis.fetch){
 try{const r=await fetchImpl('/api/flight-permission',{method:'GET',credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}});if(!r.ok)return false;const d=await r.json();return d?.allowed===true&&Object.keys(d).length===1;}catch{return false;}
}
// The wings use a small, layered silhouette, shared geometry and three original
// tones. No copyrighted models, no extra Jesus figures, and no body changes.
// This file is also part of the server, which has no artwork: art/fixtures.js hands the feathers over when it loads in a browser.
let featherWing=null;
export const useFeathers=make=>{featherWing=make;};
export function buildOwnerWings(T,parent){
 const root=new T.Group();root.name='Owner wings';root.position.set(0,1.22,.14);root.visible=false;parent.add(root);
 const pivots=[];for(const side of [-1,1]){const pivot=new T.Group();pivot.position.x=side*.09;if(featherWing)pivot.add(featherWing(side,1.12));root.add(pivot);pivots.push(pivot);}
 return {root,frame(time,visible,boost=false){root.visible=!!visible;if(!visible)return;const wave=Math.sin(time*(boost?5.2:3.6))*.24;for(let i=0;i<2;i++){const side=i===0?-1:1;pivots[i].rotation.y=side*(.18+wave*.4);pivots[i].rotation.z=side*(.12+wave);} }};
}
