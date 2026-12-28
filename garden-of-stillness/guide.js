import {LIBRARY_BOUNDS} from "./library-layout.js";
// Deterministic shared movement along navigable paths. It does not assign quests or control visitors.
export const MAX_PLAYERS=64, LEASE_MS=24000, GUIDE_ID='one-companion';
export const WATER_EDGE_RADIUS=128,WATER_LEVEL=-1.25;
export const coastRadius=a=>85+5*Math.sin(3*a+.4)+3*Math.sin(7*a+1.1)+2.2*Math.cos(11*a);
export const surfaceLevel=l=>l==='upper'||l==='water'||l==='swim';
export const waterLevel=l=>l==='water'||l==='swim';
function guidePlayer(p){if(!waterLevel(p.level))return p;const a=Math.atan2(p.z,p.x);return {...p,level:'upper',x:70*Math.cos(a),z:70*Math.sin(a)};}
const TAU=Math.PI*2, nodes=[], edges=new Map();
function node(name,x,z,level='upper',kind='path'){const id=nodes.length;nodes.push({id,name,x,z,level,kind});edges.set(id,[]);return id;}
function connect(a,b){let p=nodes[a],q=nodes[b],cost=Math.hypot(p.x-q.x,p.z-q.z)+(p.level!==q.level?1:0);edges.get(a).push({id:b,cost});edges.get(b).push({id:a,cost});}
function chain(...ids){for(let i=1;i<ids.length;i++)connect(ids[i-1],ids[i]);return ids;}
const path=chain(node('shore',0,72),node('forest path',0,56),node('approach',0,42),node('garden path',0,31),node('church approach',0,19),node('church doors',0,14.1,'upper','church'),node('church entrance',0,11.1,'upper','church'),node('nave',0,5,'upper','church'),node('chancel',0,-4,'upper','church'));
const ring25=[],ring56=[],ring72=[];for(let i=0;i<16;i++){let a=i*TAU/16;ring25.push(node('garden walk',25*Math.cos(a),25*Math.sin(a)));ring56.push(node('woodland trail',56*Math.cos(a),56*Math.sin(a)));ring72.push(node('shore walk',70*Math.cos(a),70*Math.sin(a)));}
for(let i=0;i<16;i++){let j=(i+1)%16;connect(ring25[i],ring25[j]);connect(ring56[i],ring56[j]);connect(ring72[i],ring72[j]);if(i%4===0){connect(ring25[i],ring56[i]);connect(ring56[i],ring72[i]);}}
connect(path[0],ring72[4]);connect(path[1],ring56[4]);connect(path[3],ring25[4]);connect(path[4],ring25[4]);
const seats=[node('east garden seat',8,16,'upper','seat'),node('west garden seat',-8,16,'upper','seat'),node('east quiet seat',18,-15.5,'upper','seat'),node('west quiet seat',-18,-15.5,'upper','seat')];
connect(seats[0],path[4]);connect(seats[1],path[4]);connect(seats[0],ring25[2]);connect(seats[1],ring25[6]);connect(seats[2],ring25[14]);connect(seats[3],ring25[10]);
const stairTop=node('library stair landing',5.42,12.3,'upper','church');const foyer=node('rear aisle',0,12.25,'upper','church');connect(path[6],foyer);connect(foyer,stairTop);
const stair=chain(stairTop,node('upper stair',5.42,10,'stairs'),node('middle stair',5.42,6,'stairs'),node('lower stair',5.42,2,'stairs'),node('stair foot',5.42,.25,'lower'),node('library door',5.42,-1.5,'lower','church'),node('library entrance',0,-2.2,'lower','church'));
const lower=chain(stair.at(-1),node('library aisle',0,-8,'lower'),node('library aisle',0,-16,'lower'),node('library aisle',0,-24,'lower'),node('library reading desk',0,-28.8,'lower','seat'));
for(let z of [-3.6,-9.7,-15.8,-21.9,-28])for(let s of [-1,1]){let k=node('library corridor',s*11.8,z,'lower','path');let near=nodes.filter(n=>n.level==='lower'&&Math.abs(n.x-s*11.8)<.01&&n.id!==k).sort((a,b)=>Math.abs(a.z-z)-Math.abs(b.z-z))[0];if(near)connect(k,near.id);if(z===-3.6){let portal=node('library side corridor',s*11.8,-1.5,'lower');connect(portal,k);connect(portal,stair.at(-2));}}
for(let [z,center] of [[-8,lower[1]],[-16,lower[2]],[-24,lower[3]]]){for(let s of [-1,1]){let n=node('reflection aisle',s*2,z,'lower','seat');connect(center,n);}}
const eastRear=chain(lower.at(-1),node('reading hall approach',2.5,-29,'lower'),node('reading hall east passage',2.5,-33,'lower'),node('reading hall central aisle',0,-36,'lower','path'),node('reading hall quiet seat',0,-40,'lower','seat'));
chain(lower.at(-1),node('reading hall west approach',-2.5,-29,'lower'),node('reading hall west passage',-2.5,-33,'lower'),eastRear[3]);
export const NAV_NODES=nodes;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function closestNode(p){p=guidePlayer(p);return nodes.filter(n=>n.level===p.level).reduce((a,b)=>dist(a,p)<=dist(b,p)?a:b);}
export function pathTo(a,b){if(a===b)return [a];const distances=new Map([[a,0]]),prev=new Map(),remaining=new Set(nodes.map(n=>n.id));while(remaining.size){let v=-1,best=Infinity;for(let x of remaining){let d=distances.get(x)??Infinity;if(d<best){best=d;v=x;}}if(v===-1)break;remaining.delete(v);if(v===b)break;for(let e of edges.get(v)){let d=best+e.cost;if(d<(distances.get(e.id)??Infinity)){distances.set(e.id,d);prev.set(e.id,v);}}}if(!distances.has(b))return [a];const path=[b];while(path[0]!==a)path.unshift(prev.get(path[0]));return path;}
function lineOfSight(n,p){
 // Ground-floor church walls occlude points except through the actual front opening.
 if(n.level!=='upper'||p.level!=='upper')return true;
 const inside=q=>Math.abs(q.x)<6.3&&Math.abs(q.z)<12.7;
 if(inside(n)===inside(p))return true;
 let a=inside(n)?n:p,b=inside(n)?p:n;const dz=b.z-a.z;
 if(Math.abs(dz)<.001)return false;
 const t=(13-a.z)/dz;return t>0&&t<1&&Math.abs(a.x+(b.x-a.x)*t)<1.5;
}
function goalScore(n,players,origin,now){
 let coverage=0,visible=0,comfort=0,near=0;for(let p of players){
  if(p.level!==n.level)continue;
  let d=dist(n,p);if(d<=24){coverage++;let yaw=Number.isFinite(p.yaw)?p.yaw:0,facing=((-Math.sin(yaw)*(n.x-p.x)-Math.cos(yaw)*(n.z-p.z))/(d||1));if(lineOfSight(n,p))visible+=facing>-.20?1:.30;}if(d<2.6)near+=1.8;
  // Distance preference is invitational: close enough to notice, but never crowd.
  comfort+=Math.exp(-Math.pow((d-8)/11,2))*2.8;
 }
 let typeBias=n.kind==='church'?.67:n.kind==='seat'?.38:0;
 if(n.kind==='seat')typeBias+=Math.sin(now/26000+n.id)*.21;
 let churchBias=n.level==='upper'?.80*(1-Math.min(1,Math.hypot(n.x,n.z-14)/88)):0;return coverage*4.0+visible*1.15+comfort+typeBias+churchBias-near-dist(n,origin)*.019;
}
export function chooseGoal(players,origin,now=0){if(!players.length)return closestNode(origin).id;let best=nodes[0],score=-Infinity;for(let n of nodes){let s=goalScore(n,players,origin,now);if(s>score){best=n;score=s;}}return best.id;}
export function initialGuide(players,now=0){players=players.filter(p=>p.level!=='flight').map(guidePlayer);const p=players.length?players[0]:{x:0,z:42,level:'upper'},goal=chooseGoal(players,p,now),n=nodes[goal];return {id:GUIDE_ID,x:n.x,z:n.z,level:n.level,yaw:Math.atan2(n.x-p.x,n.z-p.z),node:n.id,next:n.id,goal:n.id,decide:now+4500,at:now,walking:false};}
function lerpLevel(a,b,z){if(a.level===b.level)return a.level;if(a.level==='stairs'||b.level==='stairs'){if(z>11.8)return 'upper';if(z<.3)return 'lower';return 'stairs';}return b.level;}
export function advanceGuide(state,players,now){players=players.filter(p=>p.level!=='flight').map(guidePlayer);
 if(!state||!Number.isFinite(state.x)||!nodes[state.node]||!nodes[state.next]||now-state.at>90000)return initialGuide(players,now);
 const s={...state,id:GUIDE_ID};const dt=Math.max(0,Math.min(3.5,(now-s.at)/1000));s.at=now;if(!players.length){s.walking=false;return s;}
 if(now>=s.decide){let candidate=chooseGoal(players,s,now),old=nodes[s.goal];if(!old||goalScore(nodes[candidate],players,s,now)>goalScore(old,players,s,now)+.55)s.goal=candidate;s.decide=now+4500;}
 let remaining=dt*(players.length===1?3.05:2.6);let loops=0;s.walking=false;
 while(remaining>.015&&loops++<12){
  if(s.next===s.node){if(s.goal===s.node)break;let path=pathTo(s.node,s.goal);if(path.length<2)break;s.next=path[1];}
  const a=nodes[s.node],b=nodes[s.next],dx=b.x-s.x,dz=b.z-s.z,d=Math.hypot(dx,dz);
  if(d<.01){s.x=b.x;s.z=b.z;s.level=b.level;s.node=s.next;continue;}
  const step=Math.min(remaining,d);s.x+=dx/d*step;s.z+=dz/d*step;s.yaw=Math.atan2(-dx,-dz);s.level=lerpLevel(a,b,s.z);s.walking=step>.015;remaining-=step;
  if(step>=d-.005){s.x=b.x;s.z=b.z;s.node=s.next;s.level=b.level;}
 }
 if(!s.walking){let near=players.filter(p=>p.level===s.level&&dist(p,s)<24);if(near.length){let x=near.reduce((v,p)=>v+p.x,0)/near.length,z=near.reduce((v,p)=>v+p.z,0)/near.length;if(Math.hypot(x-s.x,z-s.z)>1.5)s.yaw=Math.atan2(s.x-x,s.z-z);}}return s;
}
export function sanitizePosition(p){if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||!Number.isFinite(p.yaw))return null;let level=p.level;if(!['upper','stairs','lower','water','swim'].includes(level))return null;
 if(level==='upper'&&Math.hypot(p.x,p.z)>95)return null;
 if(waterLevel(level)){const r=Math.hypot(p.x,p.z),shore=coastRadius(Math.atan2(p.z,p.x));if(r<shore-.35||r>WATER_EDGE_RADIUS+.8)return null;}
 if(level==='stairs'&&(p.x<4.4||p.x>6.5||p.z<0||p.z>12.4))return null;
 if(level==='lower'&&(Math.abs(p.x)>17||p.z<LIBRARY_BOUNDS.zMin-.38||p.z>2))return null;
 return {x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100,level,yaw:((p.yaw%TAU)+TAU)%TAU,seated:!waterLevel(level)&&p.seated===true};
}

// A verified shore-return is a small courtesy, not a replacement for the
// companion's normal goal selection. A bounded FIFO stores one pending visit
// per present browser with a scalar repeat count; completed greetings do not impose a lifetime limit.
export function shoreReturn(previous,current){
 if(!previous||!current||current.level!=='upper')return false;
 if(waterLevel(previous.level))return Math.hypot(previous.x,previous.z)>=WATER_EDGE_RADIUS-2&&Math.hypot(current.x,current.z-40)<.35;
 if(previous.level!=='upper')return false;
 const a=Math.atan2(previous.z,previous.x),r=85+5*Math.sin(3*a+.4)+3*Math.sin(7*a+1.1)+2.2*Math.cos(11*a);
 return Math.hypot(previous.x,previous.z)>=r*.985&&Math.hypot(current.x,current.z-40)<.35;
}
export function advanceRescueGuide(state,players,now,event=null){const offshore=new Set(players.filter(p=>waterLevel(p.level)).map(p=>p.id));players=players.filter(p=>p.level!=='flight').map(guidePlayer);
 let s=state&&Number.isFinite(state.x)&&nodes[state.node]&&nodes[state.next]&&now-state.at<=90000?{...state}:initialGuide(players,now);
 const active=new Map(players.map(p=>[p.id,p]));
 let queue=(Array.isArray(s.rescueVisits)?s.rescueVisits:[]).filter(q=>active.has(q.id)).slice(0,64);
 const seen=Object.fromEntries(Object.entries(s.seenRescues??{}).filter(([id])=>active.has(id)));
 if(event&&active.has(event.id)&&Number.isSafeInteger(event.seq)&&event.seq>(seen[event.id]??0)){
  seen[event.id]=event.seq;
  const index=queue.findIndex(q=>q.id===event.id);
  if(index<0&&queue.length<64)queue.push({id:event.id,seq:event.seq,count:1});
  else if(index>=0){const queued=queue[index];queue[index]={...queued,seq:event.seq,count:Math.min(Number.MAX_SAFE_INTEGER,(queued.count??1)+1)};}
 }
 if(s.waveUntil&&(s.waveUntil<=now||queue[0]?.id!==s.waveId)){if(queue[0]?.id===s.waveId){const done=queue.shift();if((done.count??1)>1)queue.push({...done,count:done.count-1});}s.waveUntil=0;s.waveId=null;s.waveSeq=0;s.emote='';s.decide=now;}
 // A repeat visitor may board again before their turn. Keep the greeting
 // pending until they actually return to land; serve other waiting guests first.
 if(!(s.waveUntil>now)&&queue.length){
  const ready=queue.findIndex(q=>!offshore.has(q.id));
  if(ready<0){s.emote='';s.waveUntil=0;s.waveId=null;const next=advanceGuide(s,players,now);return {...next,rescueVisits:queue,seenRescues:seen};}
  if(ready>0)queue.push(...queue.splice(0,ready));
 }
 const target=queue[0]&&active.get(queue[0].id);
 if(!target){s.waveUntil=0;s.emote='';const next=advanceGuide(s,players,now);return {...next,rescueVisits:queue,seenRescues:seen};}
 if(s.waveUntil>now){
  s.at=now;s.walking=false;s.emote='wave';s.rescueVisits=queue;s.seenRescues=seen;return s;
 }
 // Use existing real path nodes, no teleport or direct path through a wall.
 const near=closestNode(target);s.goal=near.id;s.decide=now+4500;
 s=advanceGuide(s,players,now);s.rescueVisits=queue;s.seenRescues=seen;
 if(s.level===target.level&&(dist(s,target)<=4.5&&lineOfSight(s,target)||s.node===s.goal&&!s.walking)){
  s.waveUntil=now+2500;s.waveId=queue[0].id;s.waveSeq=queue[0].seq;s.walking=false;s.emote='wave';if(dist(s,target)>.4)s.yaw=Math.atan2(s.x-target.x,s.z-target.z);
 }else{s.waveUntil=0;s.emote='';}
 return s;
}
