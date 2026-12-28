import * as T from './vendor/three.module.min.js';
import {createCharacter} from './art/people.js';
export const CHEF_POSITION={x:7.2,z:14.13};
export const CHEF_COLLISION={x1:6.84,x2:7.56,z1:13.76,z2:14.48,cameraPassable:true};
// Original friendly hospitality volunteer in white jacket, apron, red neckerchief and toque. Never a network visitor.
export function buildPieChef({ground}){
 const root=new T.Group();root.name='Fictional volunteer pie chef';root.position.set(CHEF_POSITION.x,ground(CHEF_POSITION.x,CHEF_POSITION.z),CHEF_POSITION.z);
 const cook=createCharacter(0xffffff,false,0,{outfit:'chef'});cook.group.name='Pie chef';cook.group.rotation.y=Math.PI;root.add(cook.group);
 function update(time){const t=Number.isFinite(time)?time:0,{chest,head,arms,elbows,wrists,legs}=cook;
  chest.rotation.set(-.03+Math.sin(t*1.3)*.012,Math.sin(t*.31)*.05,0);head.rotation.set(-.05+Math.sin(t*.47)*.05,Math.sin(t*.55)*.22,Math.sin(t*.60)*.03);
  const greet=Math.max(0,Math.sin(t*.21))**8;
  arms[0].rotation.set(.52+Math.sin(t*.72)*.03,0,-.30);elbows[0].rotation.set(.95,0,.20);
  arms[1].rotation.set(.52*(1-greet)+.30*greet,0,.30*(1-greet)+1.25*greet);elbows[1].rotation.set(.95*(1-greet)+.2*greet,0,-.20*(1-greet)+(1.1+Math.sin(t*6)*.22)*greet);wrists[1].rotation.y=1.45*greet;
  legs[0].rotation.z=-.05;legs[1].rotation.z=.05;const b=((t+1.7)%4.7)-.15;cook.look(Math.max(0,1-Math.abs(b)/.13),Math.sin(t*.55)*.06,0);}
 update(0);return {root,update,head:cook.head,arms:cook.arms,actor:cook,drawBatches:1};
}
