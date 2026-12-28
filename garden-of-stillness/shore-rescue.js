import {featherWing,cloudSeat} from './art/fixtures.js';
import {rescueGripWorld,rescueHoldAmount} from './rescue-visitor.js';
// A brief, optional-to-trigger fictional rescue. Existing ocean/terrain never change.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
export const RESCUE_LANDING={x:0,z:40};
// The orbit is local presentation only. It never alters the deterministic rescue
// frame, its timing, the shared angel, or the visitor's walking/boat heading.
export function createRescueCamera(){
 let yaw=0,pitch=0;
 return {
  reset(){yaw=0;pitch=0;},
  look(dx,dy,sensitivity=1){
   if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(sensitivity))return;
   yaw=(yaw-dx*.005*sensitivity)%(Math.PI*2);
   pitch=clamp(pitch+dy*.004*sensitivity,-1.25,1.25);
  },
  step(keys,dt,sensitivity=1){
   const x=Number(keys.has('arrowright'))-Number(keys.has('arrowleft'));
   const y=Number(keys.has('arrowdown'))-Number(keys.has('arrowup'));
   if(x||y)this.look(-x*270*dt,-y*270*dt,sensitivity);
  },
  pose(frame){return rescueCameraPose(frame,{yaw,pitch});}
 };
}
export function rescueCameraPose(state,orbit={yaw:0,pitch:0}){
 const p=state.player,a=state.yaw;
 const base={x:p.x+Math.cos(a)*7.0-Math.sin(a)*3.6,y:Math.max(p.y+4.35,3),z:p.z-Math.sin(a)*7.0-Math.cos(a)*3.6,targetX:p.x,targetY:p.y+2.65,targetZ:p.z};
 if(!orbit.yaw&&!orbit.pitch)return base;
 const dx=base.x-base.targetX,dz=base.z-base.targetZ,dy=base.y-base.targetY;
 const distance=Math.hypot(dx,dy,dz),azimuth=Math.atan2(dx,dz)+orbit.yaw;
 const floorPitch=Math.asin(clamp((3-base.targetY)/distance,-1,1));
 const elevation=clamp(Math.atan2(dy,Math.hypot(dx,dz))+orbit.pitch,Math.max(-1.2,floorPitch),1.35);
 const horiz=distance*Math.cos(elevation);
 return {...base,x:base.targetX+Math.sin(azimuth)*horiz,y:Math.max(3,base.targetY+Math.sin(elevation)*distance),z:base.targetZ+Math.cos(azimuth)*horiz};
}
export function crossedShore(x,z,radius){return Math.hypot(x,z)>=radius(Math.atan2(z,x))*.995;}
export function createRescue(){
 let state=null;
 return {
  get active(){return !!state;},
  begin(start,landing,ground){
   if(state)return false;
   const dist=Math.hypot(start.x-landing.x,start.z-landing.z);
   const cliff=['water','swim'].includes(start.level);
   state={start:{...start,y:cliff?-1.25:Math.max(-.90,ground(start.x,start.z))},cliff,landing:{...landing,y:ground(landing.x,landing.z)},t:0,duration:Math.min(10,Math.max(5,dist/11))};
   return true;
  },
  cancel(){state=null;},
  step(dt){
   if(!state)return null;state.t+=clamp(dt,0,.24);const {start,landing,t,duration,cliff}=state;
   const frame=sampleRescue(start,landing,t,duration,cliff);if(frame.done)state=null;return frame;
  }
 };
}
// Same deterministic choreography used by local and remote visitors.
export function sampleRescue(start,landing,t,duration,cliff=true){
 const angle=Math.atan2(start.x-landing.x,start.z-landing.z);
   const nx=Math.sin(angle),nz=Math.cos(angle);
   const caught={x:start.x+nx*.4,z:start.z+nz*.4,y:cliff?-4.3:Math.max(-1.02,start.y-.55)},high=24;
   let p,angel,stage;
   if(t<.85){let u=t/.85;p={x:mix(start.x,caught.x,u),z:mix(start.z,caught.z,u),y:mix(start.y,caught.y,u*u)};angel={x:caught.x+nx*mix(5,1.8,u),z:caught.z+nz*mix(5,1.8,u),y:mix(6,caught.y+2.55,smooth(u))};stage='falling';}
   else if(t<2.10){let u=smooth((t-.85)/1.25);p={x:caught.x,z:caught.z,y:mix(caught.y,high,u)};angel={x:p.x+nx*1.8,z:p.z+nz*1.8,y:p.y+2.55};stage='caught';}
   else if(t<2.10+duration){let u=smooth((t-2.10)/duration);p={x:mix(caught.x,landing.x,u),z:mix(caught.z,landing.z,u),y:high+Math.sin(u*Math.PI)*3};angel={x:p.x+nx*1.8,z:p.z+nz*1.8,y:p.y+2.55};stage='returning';}
   else if(t<4.10+duration){let u=smooth((t-2.10-duration)/2);p={...landing,y:mix(high,landing.y,u)};angel={x:p.x+nx*1.8,z:p.z+nz*1.8,y:p.y+2.55};stage='landing';}
   else if(t<5.5+duration){let u=smooth((t-4.10-duration)/1.4);p={...landing};angel={x:p.x+nx*(1.8+u*5),z:p.z+nz*(1.8+u*5),y:p.y+2.55+u*10};stage='released';}
   else{return {done:true,player:{...landing},angel:null,stage:'done'};}
   return {done:false,player:p,angel,stage,elapsed:t,yaw:angle,vanish:stage==='released'?1-clamp((t-4.10-duration)/1.4,0,1):stage==='falling'?mix(.18,1,smooth(clamp(t/.48,0,1))):1};
}
export function remoteRescuePose(meta,serverNow,landingY){
 if(!meta||!Number.isFinite(serverNow)||!Number.isFinite(landingY)||!Number.isFinite(meta.started)||!Number.isFinite(meta.x)||!Number.isFinite(meta.z)||!Number.isFinite(meta.yaw)||!['water','swim'].includes(meta.kind))return null;
 const radius=Math.hypot(meta.x,meta.z);if(radius<127.99||radius>128.81)return null;
 const t=Math.max(0,(serverNow-meta.started)/1000),start={x:meta.x,z:meta.z,y:-1.25},landing={...RESCUE_LANDING,y:landingY};
 const duration=Math.min(10,Math.max(5,Math.hypot(start.x-landing.x,start.z-landing.z)/11));const frame=sampleRescue(start,landing,t,duration,true);
 return {...frame,elapsed:t,source:{...meta},boat:meta.kind==='water'};
}
// Original articulated feather wings. One local guardian, visible only during
// the rescue. No altered guide, no divine dialogue, no extra network entity.
export function createRescueAngel(T,scene,createCharacter,cloudStyle={}){
 const group=new T.Group();group.name='Shore guardian · artistic depiction';group.visible=false;scene.add(group);
 const cloud=cloudSeat();group.add(cloud);
 const actor=createCharacter(0xeae4d1,false,1,{outfit:'angel'});group.add(actor.group);actor.group.scale.setScalar(1.12);actor.group.position.y=.33;
 // A small cedar fishing stool makes actual hip contact. The original cloud
 // meshes and row transforms above are untouched.
 const stoolMat=new T.MeshStandardMaterial({color:0x6a4020,roughness:.5}),stoolTop=new T.MeshStandardMaterial({color:0x8a5630,roughness:.45});
 const seatHeight=.737;
 function block(name,x,y,z,w,h,d,mat=stoolMat){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.name=name;m.position.set(x,y,z);group.add(m);return m;}
 const seat=block('Cloud fishing stool seat',0,seatHeight-.034,-.055,.53,.068,.43,stoolTop);
 for(const x of [-.18,.18])for(const z of [-.20,.08])block('Cedar stool leg',x,.46,z,.065,.49,.065);
 const wings=[];
 for(const sign of [-1,1]){const joint=new T.Group();joint.name='Articulated feather wing';joint.position.set(sign*.10,1.40,.17);joint.scale.x=1;joint.userData.sign=sign;group.add(joint);wings.push(joint);joint.add(featherWing(sign,1.18));}
 const rodLength=2.32,gripBack=.17,rodTip=new T.Vector3(),rodBase=new T.Vector3(),rodDirection=new T.Vector3(.03,.48,-.876).normalize();
 const rod=new T.Mesh(new T.CylinderGeometry(.021,.039,rodLength,8),new T.MeshStandardMaterial({color:0x9d7846}));rod.name='Cedar fishing rod';group.add(rod);
 const reel=new T.Mesh(new T.CylinderGeometry(.069,.069,.055,10),new T.MeshStandardMaterial({color:0x725c46}));reel.name='Fishing reel';group.add(reel);
 const grip=new T.Vector3(),up=new T.Vector3(0,1,0);
 const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));
 const line=new T.Line(lineGeo,new T.LineBasicMaterial({color:0xe9b666,transparent:true,opacity:.8}));line.frustumCulled=false;line.visible=false;scene.add(line);
 const tip=new T.Vector3(),end=new T.Vector3();
 const handle=new T.Mesh(new T.CylinderGeometry(.021,.021,.23,10),new T.MeshStandardMaterial({color:0xf8d985,emissive:0xbda24d,emissiveIntensity:.28}));handle.name='Gentle rescue handle';handle.visible=false;line.add(handle);
 return {group,actor,seat,rod,line,handle,wings,frame(state,time){
  group.visible=!!state?.angel;line.visible=group.visible&&state.stage!=='released';handle.visible=line.visible&&rescueHoldAmount(state)>.92;if(!group.visible)return;
  group.position.set(state.angel.x,state.angel.y,state.angel.z);group.rotation.y=state.yaw;
  group.scale.setScalar(state.vanish??1);
  const flap=Math.sin(time*3.7)*.22;
  wings[0].rotation.y=-.43-flap*.7;wings[1].rotation.y=.43+flap*.7;wings[0].rotation.z=.12+flap*.28;wings[1].rotation.z=-.12-flap*.28;
  actor.pelvis.position.y=.47;for(let i=0;i<2;i++){actor.legs[i].rotation.x=Math.PI/2;actor.knees[i].rotation.x=-Math.PI/2;actor.arms[i].rotation.set(i?.46:.25,0,i?.10:-.10);actor.elbows[i].rotation.x=i?.75:.55;}
  actor.head.rotation.x=.055+Math.sin(time*1.8)*.027;
  // The rod passes through the right palm on every frame, not a fixed
  // unrelated point. The left arm rests near the lap.
  group.updateMatrixWorld(true);grip.set(0,-.036,-.008);actor.wrists[1].localToWorld(grip);group.worldToLocal(grip);
  rodDirection.set(.025,.46+Math.sin(time*1.8)*.035,-.88).normalize();
  rodBase.copy(grip).addScaledVector(rodDirection,-gripBack);rodTip.copy(grip).addScaledVector(rodDirection,rodLength-gripBack);
  rod.position.copy(rodBase).lerp(rodTip,.5);rod.quaternion.setFromUnitVectors(up,rodDirection);
  reel.position.copy(grip).addScaledVector(rodDirection,.11);reel.position.y-=.085;reel.rotation.z=Math.PI/2;
  if(line.visible){group.updateMatrixWorld(true);tip.copy(rodTip).applyMatrix4(group.matrixWorld);end.copy(rescueGripWorld(state));handle.position.copy(end);handle.rotation.set(0,state.yaw,Math.PI/2);
   const a=lineGeo.attributes.position;a.setXYZ(0,tip.x,tip.y,tip.z);a.setXYZ(1,(tip.x+end.x)/2,(tip.y+end.y)/2-.20,(tip.z+end.z)/2);a.setXYZ(2,end.x,end.y,end.z);a.needsUpdate=true;
  }
 }};
}
