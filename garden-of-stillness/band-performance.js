import * as T from './vendor/three.module.min.js';

// The stage reacts to the original scheduler's existing note onsets. These are
// visual envelopes only: no additional notes, percussion or audio are produced.
export const WORSHIP_BEAT=.84;
export const WORSHIP_MEASURE=WORSHIP_BEAT*4;
export const WORSHIP_MELODY_OFFSETS=Object.freeze([.42,1.3,2.1,2.65,3.35]);
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function timedEvent(events,elapsed){
  let best=null;
  for(const event of events){if(event.at<=elapsed+.10&&(!best||event.at>best.at))best=event;}
  if(!best)return {note:null,index:0,pulse:0};
  const dt=elapsed-best.at;
  // Approach, contact, then release; a precise contact at the sound onset.
  return {...best,pulse:clamp(dt<0?1+dt/.10:1-dt/.19,0,1)};
}
export function worshipPerformanceFrame(now,bars){
  let bar=null;for(let i=bars.length-1;i>=0;i--){const b=bars[i];if(b.start<=now+.10&&now<b.start+WORSHIP_MEASURE){bar=b;break;}}
  if(!bar)return null;
  const elapsed=now-bar.start;
  const accompaniment=timedEvent(bar.chord.map((_,i)=>({at:i*WORSHIP_BEAT,note:bar.chord[(i+1)%bar.chord.length]+12,index:i})),elapsed);
  const melody=timedEvent(bar.melody.map((note,i)=>({at:WORSHIP_MELODY_OFFSETS[i]*WORSHIP_BEAT,note,index:i})),elapsed);
  return {accompaniment,melody,beat:elapsed/WORSHIP_BEAT};
}

// Standard seated rig has pelvis centre .47 m, hips contacting a .37 m
// bench/stool, and floor-level feet. Keep visitor and guide rigs untouched.
export const MUSICIAN_SEAT_HEIGHT=.37;
const DOWN=new T.Vector3(0,-1,0);
const vec=()=>new T.Vector3();
function directBone(bone,direction){
  const q=bone.parent.getWorldQuaternion(new T.Quaternion()).invert();
  bone.quaternion.setFromUnitVectors(DOWN,direction.clone().normalize().applyQuaternion(q));
  bone.updateWorldMatrix(true,true);
}
function placeWrist(actor,i,target,direction){
  const shoulder=actor.arms[i],elbow=actor.elbows[i],wrist=actor.wrists[i];
  const s=shoulder.getWorldPosition(vec()),delta=target.clone().sub(s);
  const d=clamp(delta.length(),.04,.529),u=delta.normalize();
  // Elbows naturally hang below the shoulder-to-hand line.
  const bend=DOWN.clone().addScaledVector(u,-DOWN.dot(u));
  if(bend.lengthSq()<.00001)bend.set(i?1:-1,0,0).addScaledVector(u,-u.x*(i?1:-1));
  bend.normalize();
  const a=.276,b=.255,along=(a*a-b*b+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along));
  const e=s.clone().addScaledVector(u,along).addScaledVector(bend,height),w=s.clone().addScaledVector(u,d);
  directBone(shoulder,e.clone().sub(s));
  directBone(elbow,w.clone().sub(e));
  directBone(wrist,direction);
}
export function playStageHands(actor,kind,instrument,frame){
  actor.group.updateWorldMatrix(true,true);
  instrument.updateWorldMatrix(true,false);
  const accompaniment=frame?.accompaniment,melody=frame?.melody;
  for(let i=0;i<2;i++){
    // Actor faces +Z; his rig's x-axis reverses under the stage rotation.
    const side=i===0?1:-1,event=kind==='keys'?(side<0?accompaniment:melody):accompaniment;
    const p=event?.pulse||0,offset=event?.note==null?0:clamp((event.note-66)*.013,-.12,.12);
    const strike=kind==='drums'&&(event?.index%2===i)?p:0;
    const keyX=-.67+Math.round((side*.22+offset+.67)/.074)*.074;
    const local=kind==='keys'?new T.Vector3(keyX,.886+.055*(1-p),-.17):
      new T.Vector3(side<0?-.37:.35,(side<0?.919:.939)+.16*(1-strike),side<0?.12:.03);
    const tip=instrument.localToWorld(local),directionLocal=kind==='keys'?new T.Vector3(0,-.7,.714):new T.Vector3(0,-.5,.866);
    const origin=instrument.localToWorld(vec()),direction=instrument.localToWorld(directionLocal).sub(origin).normalize();
    const target=tip.clone().addScaledVector(direction,kind==='keys'?-.108:-.28);
    placeWrist(actor,i,target,direction);
  }
  actor.group.updateWorldMatrix(true,true);
}
