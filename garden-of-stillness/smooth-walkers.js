// Smooth walkers: draws other people (and the guide) a moment behind the server, on the path
// they really took and at the pace they really had, instead of chasing the newest position.
// Mechanics from Poho 317 dist/world-online.js (clockOf, track, playback, replay, present),
// rewritten for x/z/yaw/level. No rendering, no network, no storage, no three.js.
// Yaw convention: a person at yaw 0 faces -Z, so forward is (-sin yaw, -cos yaw).
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const turn=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));

// Milliseconds unless noted. Start/stop, carry-on, snap and away values are Poho's. The delay rule is
// changed for the Garden, which updates every 0.4 s near other people but only every 2 s otherwise:
// it sits just behind the slowest of the last few updates, so it adapts within seconds either way.
export const VISITORS=Object.freeze({min:110,margin:40,recent:4,cap:2600,
 idle:30,idleShare:.35,
 ramp:.3,ease:.15,               // how fast the delay may grow, and shrink again (0.15 = walks 15% faster)
 full:.07,soft:.06,              // seconds carried on past the newest sample, then eased to a stop
 snap:4,snapSpeed:.5,            // metres off before jumping instead of gliding
 reach:11,reachSpeed:30,quiet:2500, // what still counts as the same walk
 away:4000,gone:15000,           // only used when rows carry their own `at`
 pace:2.8});                     // m/s at which the normal walk cycle speed looks right
// The guide only gets a new position every 2 s, so he stays that far behind even while standing.
// His first walk is timed for that too, so he does not hurry his opening steps.
export const GUIDE=Object.freeze({...VISITORS,gap:2000,idleShare:.9,recent:6,ease:.08,snap:7,full:0,soft:.001});

// Garden stairs: the level follows depth along the staircase while someone is on it.
export function stairLevel(a,b,x,z,f){
 if(a.level===b.level)return a.level;
 if(a.level==='stairs'||b.level==='stairs')return z>11.8?'upper':z<.3?'lower':'stairs';
 return f<1?a.level:b.level;
}
// Bends the guide's path round the corners it really took. Pass guide.js's own pathTo and NAV_NODES.
// Falls back to a straight line when the rows do not carry node/next.
export function guideCorners(pathTo,nodes){
 return (a,b)=>{
  if(!Number.isInteger(a?.next)||!Number.isInteger(b?.node)||a.node===b.node&&a.next===b.next)return [];
  if(!nodes[a.next]||!nodes[b.node])return [];
  const ids=pathTo(a.next,b.node);if(ids.at(-1)!==b.node||ids.length>12)return [];
  return ids.map(i=>({x:nodes[i].x,z:nodes[i].z,level:nodes[i].level}));
 };
}

export function createSmoothWalkers({tune=VISITORS,clock=()=>performance.now(),levelBetween=stairLevel,corners=null,faceTravel=false,clip=null}={}){
 const people=new Map();let time=null;
 const fresh=()=>({skew:null,late:90,gap:tune.gap??250,at:0});
 const speed=(a,b)=>{const s=(b.t-a.t)/1000;return s>.05?Math.hypot(b.x-a.x,b.z-a.z)/s:0;};

 // rows: [{id,x,z,yaw,level,walking,seated,at?}]. `at` is when the server last heard from that person.
 // Without it serverTime is used, which still smooths but cannot tell a quiet visitor from a standing one.
 function update(rows,serverTime,received=clock()){
  time??=fresh();const seen=new Set(),good=[];
  for(const r of rows??[]){
   if(typeof r?.id!=='string'||![r.x,r.z,r.yaw].every(Number.isFinite))continue;
   const own=Number.isFinite(r.at),t=own?r.at:serverTime;if(!Number.isFinite(t))continue;
   good.push([r,t,own]);
   const guess=t-received,drift=time.skew===null?0:Math.max(0,received-time.at)*.002;
   time.skew=time.skew===null?guess:Math.max(guess,time.skew-drift);
  }
  time.at=received;
  for(const [r,t,own] of good){
   seen.add(r.id);let p=people.get(r.id);const last=p?.samples.at(-1),walking=r.walking===true;
   if(last&&t<=last.t){if(t===last.t)p.row=r;continue;}
   // No own time and an unmoved walker: the server simply has not heard from them yet. Not a stop.
   if(last&&!own&&walking&&last.walking&&r.x===last.x&&r.z===last.z&&t-last.t<1500){p.row=r;continue;}
   const next={t,x:r.x,z:r.z,yaw:r.yaw,level:r.level,walking,seated:r.seated===true};
   if(!p){people.set(r.id,{id:r.id,row:r,own,samples:[next],draw:{...next},needs:[],speed:0,walking:false,phase:0,resync:false,waves:r.emote==='wave'&&Number.isFinite(r.waveUntil)?[{x:r.x,z:r.z,level:r.level,yaw:r.yaw,until:r.waveUntil}]:[]});continue;}
   const span=t-last.t,moved=Math.hypot(r.x-last.x,r.z-last.z),floor=last.level!==next.level&&last.level!=='stairs'&&next.level!=='stairs';
   const jump=moved>Math.min(60,tune.reach+tune.reachSpeed*span/1000)||floor&&moved>3.5
    ||span>Math.max(tune.quiet,time.gap*4)&&Math.hypot(p.draw.x-r.x,p.draw.z-r.z)>1.5;
   if(last.walking&&walking&&span<4000)time.gap+=(span-time.gap)*.15;
   if(last.walking||walking){
    // How stale the newest sample had become when this one landed.
    const need=received+time.skew-last.t;
    if(need>0&&need<4000){p.needs.push(need);if(p.needs.length>tune.recent)p.needs.shift();}
   }
   time.late+=(Math.max(0,received+time.skew-t)-time.late)*.15;
   // They were waiting at the end of the known path: walk on from there instead of lunging to catch up.
   const T=p.lag===undefined?0:received+time.skew-p.lag;
   if(!jump&&last.walking&&T>last.t+60)p.lag=Math.min(tune.cap+400,received+time.skew-last.t-60);
   if(jump){p.samples=[next];p.resync=true;}
   else{
    const via=corners?corners(p.row,r):[];
    if(via.length){
     const all=[last,...via,next],len=all.slice(1).map((q,i)=>Math.hypot(q.x-all[i].x,q.z-all[i].z)),sum=len.reduce((a,b)=>a+b,0);
     // A pause before or after the walk is timed from walking pace, so corners are not crossed late.
     const took=Math.min(span,sum/tune.pace*1000),from=last.walking?last.t:t-took,over=last.walking&&!walking?took:t-from;
     let gone=0;if(sum>.05)via.forEach((q,i)=>{gone+=len[i];const at=from+over*gone/sum;if(at>p.samples.at(-1).t+1&&at<t-1)p.samples.push({t:at,x:q.x,z:q.z,yaw:r.yaw,level:q.level,walking:true,seated:false});});
    }
    p.samples.push(next);if(p.samples.length>24)p.samples.splice(0,p.samples.length-24);
   }
   if(r.emote==='wave'&&Number.isFinite(r.waveUntil)&&!p.waves.some(w=>w.until===r.waveUntil))p.waves.push({x:r.x,z:r.z,level:r.level,yaw:r.yaw,until:r.waveUntil});
   if(jump)p.waves=p.waves.filter(w=>w.until>=t);
   p.row=r;p.own=own;
  }
  for(const id of people.keys())if(!seen.has(id))people.delete(id);
 }

 // Where someone was at server time T. Starts and stops are timed from real walking speed.
 function playback(p,T){
  const s=p.samples,n=s.length,last=s[n-1],still=q=>({x:q.x,z:q.z,yaw:q.yaw,level:q.level,seated:q.seated,vx:0,vz:0});
  if(T<=s[0].t)return still(s[0]);
  for(let i=n-1;i>0;i--){
   const a=s[i-1],b=s[i];if(T<a.t)continue;if(T>=b.t)break;
   const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);let from=a.t,to=b.t;
   if(!a.walking&&b.walking){const c=s[i+1],v=c?.walking?speed(b,c):0;from=Math.max(a.t,b.t-d/Math.max(v>.5?v:tune.pace,.5)*1000);}
   else if(a.walking&&!b.walking){const c=s[i-2],v=c?.walking?speed(c,a):0;to=Math.min(b.t,a.t+d/Math.max(v>.5?v:tune.pace,.5)*1000);}
   const f=T<=from?0:T>=to?1:(T-from)/Math.max(1,to-from),on=T>from&&T<to&&d>.01,secs=Math.max(.001,(to-from)/1000);
   const x=a.x+dx*f,z=a.z+dz*f;
   return {x,z,yaw:on&&faceTravel&&d>.05?Math.atan2(-dx,-dz):a.yaw+turn(a.yaw,b.yaw)*f,level:levelBetween(a,b,x,z,f),
    seated:f<1?a.seated&&!on:b.seated,vx:on?dx/secs:0,vz:on?dz/secs:0};
  }
  const prev=s[n-2];
  if(!last.walking||!prev?.walking||last.t-prev.t<100||last.t-prev.t>2600)return still(last);
  // Past the newest sample: carry on briefly the way they were going, then ease to a halt. Never far.
  const e=(T-last.t)/1000,{full,soft}=tune,lead=e<=full?e:full+soft*(1-Math.exp(-(e-full)/soft)),ease=e<=full?1:Math.exp(-(e-full)/soft);
  const secs=(last.t-prev.t)/1000;let vx=(last.x-prev.x)/secs,vz=(last.z-prev.z)/secs,x=last.x+vx*lead,z=last.z+vz*lead;
  if(clip){const q=clip(last,vx*lead,vz*lead);if(q){if(Math.hypot(q.x-x,q.z-z)>.02)vx=vz=0;x=q.x;z=q.z;}}
  return {...still(last),x,z,vx:vx*ease,vz:vz*ease};
 }

 // Call once per drawn frame. dt in seconds.
 function step(dt,now=clock()){
  if(!time||time.skew===null)return;dt=clamp(dt,0,.25);
  const k=1-Math.exp(-dt*12),kh=1-Math.exp(-dt*14);
  for(const p of people.values()){
   const goal=clamp(Math.max(time.late,...(p.needs.length?p.needs:[time.gap]))+tune.margin,tune.min,tune.cap),last=p.samples.at(-1);p.lag??=goal;
   // Someone standing is shown nearly live, so a start is seen at once; the delay eases back in as they walk.
   if(!last.walking&&now+time.skew-p.lag>=last.t)p.lag=Math.min(p.lag,Math.max(tune.idle,goal*tune.idleShare));
   else p.lag=p.lag<goal?Math.min(goal,p.lag+dt*1000*tune.ramp):Math.max(goal,p.lag-dt*1000*tune.ease);
   const T=now+time.skew-p.lag,q=playback(p,T),d=p.draw;
   if(p.resync||Math.hypot(q.x-d.x,q.z-d.z)>tune.snap+Math.hypot(q.vx,q.vz)*tune.snapSpeed){d.x=q.x;d.z=q.z;d.yaw=q.yaw;p.resync=false;}
   const bx=d.x,bz=d.z;
   d.x+=q.vx*dt;d.z+=q.vz*dt;d.x+=(q.x-d.x)*k;d.z+=(q.z-d.z)*k;d.yaw+=turn(d.yaw,q.yaw)*kh;
   // Associate elevation with the position actually drawn, not a stair sample ahead of it.
   d.level=(q.level==='stairs'||d.level==='stairs')&&Math.abs(d.x-5.42)<.95?stairLevel({level:'stairs'},{level:q.level==='stairs'?'upper':q.level},d.x,d.z,1):q.level;
   d.seated=q.seated;
   const stepped=Math.hypot(d.x-bx,d.z-bz);
   p.speed=dt>0?stepped/dt:0;p.walking=!q.seated&&(Math.hypot(q.vx,q.vz)>.3||p.speed>.3);
   // Add this to the actor's phase: the legs keep today's look at normal pace and slow down when the body does.
   // The authoritative wave is presented only at its rendered arrival and time,
   // rather than beginning to wave while the delayed position is still in transit.
   p.waves=p.waves.filter(w=>w.until>=T-100);
   const wave=p.waves.find(w=>T>=w.until-2500&&T<w.until&&d.level===w.level&&Math.hypot(d.x-w.x,d.z-w.z)<.38&&!p.walking);
   p.wave=!!wave;if(wave)d.yaw+=turn(d.yaw,wave.yaw)*kh;
   if(p.walking)p.phase+=(clamp(p.speed/tune.pace,.35,1.6)-1)*dt;
   const quiet=p.own&&time.at?time.at+time.skew-last.t:0;p.away=quiet>tune.away;p.gone=quiet>tune.gone;
  }
 }
 const view=p=>({...p.row,x:p.draw.x,z:p.draw.z,yaw:p.draw.yaw,level:p.draw.level,seated:p.draw.seated,walking:p.walking,speed:p.speed,walkPhase:p.phase,emote:p.wave?'wave':'',away:!!p.away,gone:!!p.gone});
 return {update,step,get:id=>{const p=people.get(id);return p?view(p):null;},all:()=>[...people.values()].map(view),
  delay:id=>people.get(id)?.lag??0,reset(){people.clear();time=null;},get size(){return people.size;}};
}

