// People of the garden: shapes and looks live in art/people.js; the poses below are the game's own.
// Coordinates: feet at y=0, face forward along -Z, height approximately 1.78m.
import * as T from './vendor/three.module.min.js';
export {createCharacter} from './art/people.js';
// Scalp cap follows the head surface rather than stacking separate spheres around
// the forehead. Front hairline, temples and back are shaped independently.
function hairCap(style,steps=32,rings=11){
 const xyz=[],idx=[];
 for(let j=0;j<=rings;j++)for(let i=0;i<=steps;i++){
   let theta=i/steps*Math.PI*2,front=Math.max(0,Math.cos(theta)),back=Math.max(0,-Math.cos(theta));
   let cut=1.73-.63*front+.46*back;
   if(style===1)cut+=.12*front*Math.sin(theta*2+.8);
   if(style===2)cut+=.035*front*Math.sin(theta*2);
   if(style===3)cut+=.045*Math.sin(theta*7);
   let phi=.012+(cut-.012)*j/rings, ripple=1+.018*Math.sin(theta*9+phi*3)+.008*Math.sin(theta*17-phi*4);
   xyz.push(.138*Math.sin(phi)*Math.sin(theta)*ripple,.105+.172*Math.cos(phi),-.007-.137*Math.sin(phi)*Math.cos(theta)*ripple);
 }
 for(let j=0;j<rings;j++)for(let i=0;i<steps;i++){const a=j*(steps+1)+i,b=a+steps+1;idx.push(a,a+1,b,b,a+1,b+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export const distantHairGeometry=hairCap(0,12,6);
export function poseCharacter(actor,{moving=false,time=0,seated=false,emote='',swimming=false,phase=0,drapedGuide=false}={}){
 const {pelvis,chest,head,arms,elbows,wrists,legs,knees,ankles,pie,book}=actor;
 const t=time+phase,beat=Math.sin(t*5),walk=moving?Math.sin(t*5.4):0,robeStride=drapedGuide&&actor.guide;
 const {joints,previousPose}=actor;
 const previous=actor.poseTime!=null;
 if(previous)for(let i=0;i<joints.length;i++){const r=joints[i].rotation,k=i*3;previousPose[k]=r.x;previousPose[k+1]=r.y;previousPose[k+2]=r.z;}
 const yBefore=pelvis.position.y,dt=actor.poseTime==null?1:Math.max(.001,Math.min(.15,time-actor.poseTime));actor.poseTime=time;
 pelvis.position.y=.84;pelvis.rotation.set(0,0,0);chest.rotation.set(0,0,0);head.rotation.set(0,0,0);
 pie.visible=false;book.visible=false;
 for(let i=0;i<2;i++){
   const s=i?1:-1;arms[i].rotation.set(s*walk*.44,0,s*.07);elbows[i].rotation.set(.12+Math.max(0,s*walk)*.3,0,0);wrists[i].rotation.set(0,0,0);
   legs[i].rotation.set(s*walk*.42*(robeStride?.62:1),0,0);knees[i].rotation.set(-Math.max(0,-s*walk)*.55*(robeStride?.48:1),0,0);ankles[i].rotation.set(Math.max(0,-s*walk)*.1*(robeStride?.7:1),0,0);
 }
 if(moving)pelvis.position.y+=Math.abs(walk)*.023;
 else chest.rotation.x=Math.sin(t*1.5)*.013;
 {const blink=Math.max(0,1-Math.abs(((t+0.7)%4.3+4.3)%4.3-.15)/.13),g=t*.37+actor.joints.length;actor.look?.(['prayer','pray','kneel'].includes(emote)?1:emote==='rest'?.8:blink,Math.sin(Math.floor(g)*12.9)*.10*(g%1>.1?1:0),Math.sin(Math.floor(g)*7.1)*.05);}
 if(swimming&&!actor.guide){pelvis.position.y=.84+Math.sin(t*3.6)*.035;chest.rotation.x=.09+Math.sin(t*3.6)*.025;for(let i=0;i<2;i++){const s=i?1:-1,w=Math.sin(t*4.5+s*Math.PI/2);arms[i].rotation.set(-.65+w*.24,0,s*(.65+.20*w));elbows[i].rotation.set(-1.15+.18*w,0,0);legs[i].rotation.x=.20+s*w*.16;knees[i].rotation.x=-.35;}}
 if(seated||emote==='rest'){pelvis.position.y=.47;for(let i=0;i<2;i++){legs[i].rotation.x=Math.PI/2;knees[i].rotation.x=-Math.PI/2;arms[i].rotation.x=.36;elbows[i].rotation.x=.6;}}
 // Articulation faces -Z; positive X brings a hanging arm toward the face.
 const hand=(i,a,e,z=0)=>{arms[i].rotation.set(-a,0,z);elbows[i].rotation.x=-e;};
 const both=(a,e,z=.17)=>{hand(0,a,e,z);hand(1,a,e,-z);};
 // Both hands brought together in front: the elbows turn the forearms in, and the wrists turn the palms back to face each other.
 const palms=(reach,bend,inward,wrist)=>{for(let i=0;i<2;i++){const s=i?-1:1;arms[i].rotation.set(reach,0,s*.20);elbows[i].rotation.set(bend,0,s*inward);wrists[i].rotation.set(0,0,s*wrist);}};
 switch(String(emote).toLowerCase()){
   case 'flight':chest.rotation.x=-.12;head.rotation.x=.08;for(let i=0;i<2;i++){const side=i?1:-1;arms[i].rotation.z=side*.23;elbows[i].rotation.x=.19;legs[i].rotation.x=-.16;knees[i].rotation.x=-.16;ankles[i].rotation.x=.1;}break;
   case 'wave':case 'greeting': arms[1].rotation.set(.30,0,1.35);elbows[1].rotation.set(.25,0,1.18+beat*.20);wrists[1].rotation.set(0,1.45,beat*.10);head.rotation.z=.07;break;
   case 'nod': head.rotation.x=.19*Math.sin(t*4);break;
   case 'bow': case 'thank':case 'thanks':chest.rotation.x=-.25-Math.sin(t*2)*.12;head.rotation.x=-.10;both(-.26,-.55,.17);break;
   case 'prayer':case 'pray':case 'kneel': pelvis.position.y=.38;for(let i=0;i<2;i++){legs[i].rotation.x=.80;knees[i].rotation.x=-2.28;ankles[i].rotation.x=-1.20;}palms(.62,1.75,.63,-.64);head.rotation.x=-.20;break;
   case 'clap':palms(.72,1.22,.44+beat*.22,-.40-beat*.20);break;
   case 'dance':chest.rotation.z=beat*.11;pelvis.position.y+=Math.abs(beat)*.055;hand(0,-.65+beat*.65,-.8,-.44);hand(1,-.65-beat*.65,-.8,.44);legs[0].rotation.z=-.14*(1+beat);legs[1].rotation.z=.14*(1-beat);break;
   // The plate stays level at the chest; the other hand carries each bite from it to the mouth and back.
   case 'pie':case 'eat':{const w=.5-.5*Math.cos(t*2),bite=w*w*(3-2*w);pie.visible=true;arms[0].rotation.set(.40,0,.10);elbows[0].rotation.set(1.30,0,.30);pie.rotation.x=-1.70;arms[1].rotation.set(.48+.36*bite,0,-.10-.12*bite);elbows[1].rotation.set(1.22+.80*bite,0,-.62+.12*bite);wrists[1].rotation.x=.25*bite;head.rotation.x=-.16+.12*bite;break;}
   case 'read':case 'reading':book.visible=true;both(-.59,-1.21,.27);head.rotation.x=-.28;break;
   case 'hands':case 'raise':case 'praise':both(-2.42+Math.sin(t*1.4)*.05,-.42,-.20);head.rotation.x=.16;chest.rotation.z=Math.sin(t*2)*.03;break;
   case 'sing':both(-.72,-1.02-Math.sin(t*1.7)*.08,-.34);head.rotation.x=.12;chest.rotation.z=Math.sin(t*2)*.04;break;
   case 'breathe':chest.rotation.x=Math.sin(t*1.3)*.035;both(-.08,-.16,-.12-.08*Math.sin(t*1.3));break;
   case 'listen':head.rotation.z=.13;head.rotation.y=Math.sin(t)*.05;hand(1,-.3,-.65,-.13);break;
   case 'heart':both(-.8,-1.48,.38);head.rotation.x=-.08;break;
   case 'playkeys':both(-.55,-.68,.10);wrists[0].rotation.x=beat*.10;wrists[1].rotation.x=-beat*.10;break;
   case 'playdrums':both(-.66,-.65,.10);elbows[0].rotation.x+=beat*.22;elbows[1].rotation.x-=beat*.22;break;
 }
 if(previous){const a=1-Math.exp(-dt*15);for(let i=0;i<joints.length;i++){const j=joints[i],k=i*3,x=previousPose[k],y=previousPose[k+1],z=previousPose[k+2];j.rotation.x=x+(j.rotation.x-x)*a;j.rotation.y=y+(j.rotation.y-y)*a;j.rotation.z=z+(j.rotation.z-z)*a;}pelvis.position.y=yBefore+(pelvis.position.y-yBefore)*a;}
}
