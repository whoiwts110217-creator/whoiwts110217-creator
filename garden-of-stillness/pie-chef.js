import * as T from './vendor/three.module.min.js';
import {createCharacter} from './art/people.js';
export const CHEF_POSITION={x:7.2,z:14.13};
export const CHEF_COLLISION={x1:6.84,x2:7.56,z1:13.76,z2:14.48,cameraPassable:true};
// Original friendly hospitality volunteer in white jacket, apron, red neckerchief and toque. Never a network visitor.
export function buildPieChef({ground}){
 const root=new T.Group();root.name='Fictional volunteer pie chef';root.position.set(CHEF_POSITION.x,ground(CHEF_POSITION.x,CHEF_POSITION.z),CHEF_POSITION.z);
 const cook=createCharacter(0xffffff,false,0,{outfit:'chef'});cook.group.name='Pie chef';cook.group.rotation.y=Math.PI;root.add(cook.group);
 // A slice is served by hand: turn to the visitor, lift the plate, reach across the table, let go, smile.
 let serving=null,last=0;const ease=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);};
 function serve(guest,hand){if(serving)return false;serving={guest,hand,from:last,done:false};return true;}
 function update(time){const t=Number.isFinite(time)?time:0;last=t;const {chest,head,arms,elbows,wrists,legs}=cook;
  chest.rotation.set(-.03+Math.sin(t*1.3)*.012,Math.sin(t*.31)*.05,0);head.rotation.set(-.05+Math.sin(t*.47)*.05,Math.sin(t*.55)*.22,Math.sin(t*.60)*.03);
  const greet=Math.max(0,Math.sin(t*.21))**8;
  arms[0].rotation.set(.52+Math.sin(t*.72)*.03,0,-.36);elbows[0].rotation.set(.95,0,.20);
  arms[1].rotation.set(.52*(1-greet)+.30*greet,0,.30*(1-greet)+1.25*greet);elbows[1].rotation.set(.95*(1-greet)+.2*greet,0,-.20*(1-greet)+(1.1+Math.sin(t*6)*.22)*greet);wrists[1].rotation.y=1.45*greet;
  legs[0].rotation.z=-.05;legs[1].rotation.z=.05;const b=((t+1.7)%4.7)-.15;cook.look(Math.max(.16,1-Math.abs(b)/.13),Math.sin(t*.55)*.06,0);
  let face=Math.PI;if(serving){const s=t-serving.from,g=serving.guest,near=Math.hypot(g.x-CHEF_POSITION.x,g.z-CHEF_POSITION.z)<4.2,turn=ease(0,.45,s)*(1-ease(3.3,4.1,s)),lift=ease(.25,.8,s),out=ease(.85,1.5,s)*(1-ease(2.0,2.7,s));
   let want=Math.atan2(-(g.x-CHEF_POSITION.x),-(g.z-CHEF_POSITION.z))-Math.PI;want=Math.atan2(Math.sin(want),Math.cos(want));face+=Math.max(-.9,Math.min(.9,want))*turn;
   const k=lift*(1-ease(2.2,3.0,s)),a=.95+.35*out,e=1.05-.72*out;arms[0].rotation.set(.52+(a-.52)*k,0,-.30+.22*k);elbows[0].rotation.set(.95+(e-.95)*k,0,.20*(1-k));cook.pie.visible=s>.35&&!serving.done&&s<2.6;cook.pie.rotation.x=-(arms[0].rotation.x+elbows[0].rotation.x);head.rotation.set(-.10-.10*out,0,.05*Math.sin(s*3));chest.rotation.x=-.03-.10*out;
   if(!serving.done&&s>1.62){serving.done=true;serving.hand?.(near);}if(s>4.1){serving=null;cook.pie.visible=false;}}
  cook.group.rotation.y=face;}
 update(0);return {root,update,serve,get serving(){return !!serving;},head:cook.head,arms:cook.arms,actor:cook,drawBatches:1};
}
