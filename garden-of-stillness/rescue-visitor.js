import * as T from './vendor/three.module.min.js';
// The same deterministic visitor pose is used by the rescued visitor and
// every observer. Hands hold a gentle gold rescue handle, never the neck.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const down=new T.Vector3(0,-1,0),v=()=>new T.Vector3();
const smooth=t=>t*t*(3-2*t);
export function rescueHoldAmount(frame){
 if(!frame||frame.done)return 0;
 if(frame.stage==='falling')return smooth(clamp(frame.elapsed/.85,0,1));
 if(frame.stage==='released')return smooth(clamp(frame.vanish,0,1));
 return 1;
}
export function rescueGripLocal(frame){const a=rescueHoldAmount(frame);return new T.Vector3(0,mix(.94,1.64,a),mix(-.16,-.24,a));}
export function rescueGripWorld(frame){
 const g=rescueGripLocal(frame),c=Math.cos(frame.yaw),s=Math.sin(frame.yaw);
 return new T.Vector3(frame.player.x+c*g.x+s*g.z,frame.player.y+g.y,frame.player.z-s*g.x+c*g.z);
}
function turn(bone,direction){const inv=bone.parent.getWorldQuaternion(new T.Quaternion()).invert();bone.quaternion.setFromUnitVectors(down,direction.clone().normalize().applyQuaternion(inv));bone.updateWorldMatrix(true,true);}
function aimPalm(actor,i,point){
 // Hand model's palm center is local (0,-.036,-.008). Aim its axes
 // along the vertical grip, solve the actual two-bone arm lengths.
 const shoulder=actor.arms[i],elbow=actor.elbows[i],wrist=actor.wrists[i],s=shoulder.getWorldPosition(v());
 const orientation=actor.group.getWorldQuaternion(new T.Quaternion());
 const offset=new T.Vector3(0,-.036,-.008).applyQuaternion(orientation);
 const target=point.clone().sub(offset),delta=target.clone().sub(s),d=clamp(delta.length(),.045,.530),u=delta.normalize();
 const bend=new T.Vector3(i?.85:-.85,-.36,0).applyQuaternion(orientation);bend.addScaledVector(u,-bend.dot(u)).normalize();
 const A=.276,B=.255,along=(A*A-B*B+d*d)/(2*d),height=Math.sqrt(Math.max(0,A*A-along*along));
 const e=s.clone().addScaledVector(u,along).addScaledVector(bend,height),w=s.clone().addScaledVector(u,d);
 turn(shoulder,e.clone().sub(s));turn(elbow,w.clone().sub(e));
 wrist.quaternion.copy(wrist.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation));wrist.updateWorldMatrix(true,true);
}
export function poseRescuedVisitor(actor,frame){
 if(!frame||frame.done||actor.guide)return;
 const t=frame.elapsed,a=rescueHoldAmount(frame),air=frame.stage==='released'?0:frame.stage==='landing'?clamp((frame.player.y-2.5)/3,0,1):a;
 actor.pelvis.position.y=.84;actor.pelvis.rotation.set(0,0,0);actor.chest.rotation.set(0,0,0);
 actor.head.rotation.set(.055*a,0,.035*Math.sin(t*2)*a);actor.pie.visible=false;actor.book.visible=false;
 for(let i=0;i<2;i++){const side=i?1:-1,phase=t*3+side*.85;
  actor.legs[i].rotation.set(air*(.075+.09*Math.sin(phase)),0,side*.045*air);
  actor.knees[i].rotation.set(-air*(.08+.055*Math.cos(phase)),0,0);actor.ankles[i].rotation.set(.04*air,0,0);
 }
 actor.group.updateWorldMatrix(true,true);
 const grip=rescueGripLocal(frame);
 for(let i=0;i<2;i++){
  const p=grip.clone();p.x=(i?1:-1)*mix(.28,.085,a);p.z+=.008;
  aimPalm(actor,i,actor.group.localToWorld(p));
 }
}
