import {normalizeDiscoveries,DISCOVERY_IDS} from './discoveries.js';
// Local-only voluntary scripture trail and motion activity. No network or account.
import {BOOK_QUESTIONS} from "./quiz-bank.js";
import {dateKey,dailySeed,earnedTrophies} from "./trophies.js";
export const QUESTIONS=[
 ['What begins Genesis 1:1?','In the beginning','Potatoes are great',0,'Genesis 1:1','In the beginning God created the heaven and the earth.'],
 ['Who built the ark?','Moses','Noah',1,'Genesis 6:13–22','Noah was told to build the ark.'],
 ['Which book contains “The LORD is my shepherd”?','Psalms','Proverbs',0,'Psalm 23:1','The LORD is my shepherd; I shall not want.'],
 ['Who was swallowed by a great fish?','Peter','Jonah',1,'Jonah 1:17','The LORD had prepared a great fish to swallow up Jonah.'],
 ['What did Jesus turn water into?','Wine','Bread',0,'John 2:1–11','At the wedding in Cana, the water was made wine.'],
 ['Who fought Goliath?','Solomon','David',1,'1 Samuel 17:49','David struck Goliath with a stone.'],
 ['What is the last book of the Bible?','Revelation','Romans',0,'Revelation 1:1','Revelation is the final book of this 66-book Bible.'],
 ['Which book says “Charity suffereth long”?','Acts','1 Corinthians',1,'1 Corinthians 13:4','The KJV wording is “Charity suffereth long, and is kind”.']
];
export const GATES=QUESTIONS.map((_,i)=>{
 // The arbor crosses the north garden ring at the former first gate.
 // Its first gate sits on the clear eastern approach; the opposite gate
 // begins after the outdoor stage, not while crossing its front posts.
 // The other six gates and all scenery remain unchanged.
 const a=Math.PI/2+i*2*Math.PI/QUESTIONS.length+(i===0?-Math.PI/8:i===4?Math.PI/8:0);
 return {x:25*Math.cos(a),z:25*Math.sin(a),fx:-Math.sin(a),fz:Math.cos(a)};
});
// Spawn sufficiently before the first gate that a stationary player does not start its clock.
export function trailStartPosition(){const g=GATES[0];return {x:g.x-g.fx*13,z:g.z-g.fz*13,yaw:Math.atan2(-g.fx,-g.fz)};}
const cap=(n,max)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
export function readProgress(raw){
 const books=[...new Set((Array.isArray(raw?.books)?raw.books:[]).filter(v=>Number.isInteger(v)&&v>=0&&v<66))].sort((a,b)=>a-b);
 const daily={};for(const [k,v] of Object.entries(raw?.daily||{}).filter(([k,v])=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&[6,7,8].includes(v)).sort().slice(-370))daily[k]=v;
 return {correct:cap(raw?.correct,100000),attempts:Math.max(cap(raw?.attempts,100000),cap(raw?.correct,100000)),skipped:cap(raw?.skipped,100000),laps:cap(raw?.laps,100000),steps:cap(raw?.steps,10000000),perfect:cap(raw?.perfect,100000),bookRounds:cap(raw?.bookRounds,100000),books,discoveries:normalizeDiscoveries(raw?.discoveries),daily,dailyCount:Math.max(Object.keys(daily).length,cap(raw?.dailyCount,100000))};
}
export function questionsFor(mode,p,day=dateKey()){
 if(mode==='books'){const first=p.bookRounds*8%66;return Array.from({length:8},(_,i)=>BOOK_QUESTIONS[(first+i)%66]);}
 if(mode==='daily'){const first=((dailySeed(day)%66)+66)%66;return Array.from({length:8},(_,i)=>BOOK_QUESTIONS[(first+i*7)%66]);}
 return QUESTIONS;
}
export function skill(p){const points=p.correct+Math.floor(p.steps/20),level=Math.min(5,Math.floor(points/3));return {points,level,boost:1+level*.04,title:['Wanderer','Pathfinder','Steady Steps','Trail Keeper','Garden Runner','Stillness Steward'][level]};}
export function coordinates(g,p){let dx=p.x-g.x,dz=p.z-g.z;return {along:dx*g.fx+dz*g.fz,side:-dx*g.fz+dz*g.fx};}
export function lane(side){return Math.abs(side)>2.65?null:side<-.56?0:side>.56?1:null;}
export function createTrail(raw){let progress=readProgress(raw),active=false,index=0,timer=null,picked=undefined,notice=null,noticeTime=0,course=QUESTIONS,mode="classic",eventDay=dateKey(),runCorrect=0,limit=5,auto=false,autoPaused=false;
 function start(kind="classic",day=dateKey(),seconds=5,autoRun=false){auto=!!autoRun;autoPaused=false;mode=["classic","books","daily"].includes(kind)?kind:"classic";eventDay=day;limit=mode==="daily"?5:seconds===10?10:5;course=questionsFor(mode,progress,day);runCorrect=0;active=true;index=0;timer=null;picked=undefined;notice=null;}
 function stop(){active=false;timer=null;picked=undefined;notice=null;auto=false;autoPaused=false;}
 function choose(answer){if(!active||!auto||autoPaused||timer===null||![0,1,null].includes(answer))return false;picked=answer;return true;}
 function pauseAuto(){if(auto)autoPaused=!autoPaused;}
 function manual(){auto=false;autoPaused=false;}
 function update(previous,position,dt,allowed=true){
  if(!active||!allowed||auto&&autoPaused)return false;const g=GATES[index],q=course[index],p=coordinates(g,position),a=coordinates(g,previous);let changed=false;
  if(noticeTime>0){noticeTime-=dt;if(noticeTime<=0)notice=null;}
  if(timer===null&&p.along>=-10&&p.along<=0&&Math.abs(p.side)<4.5){timer=limit;picked=undefined;}
  if(timer===null)return false;
  if(!auto&&picked===undefined&&a.along<0&&p.along>=0){
   const t=-a.along/(p.along-a.along);picked=lane(a.side+(p.side-a.side)*t);
  }
  timer=Math.max(0,timer-dt);
  if(timer>0)return false;
  const answer=picked===undefined?(auto?null:Math.abs(p.along)<=7?lane(p.side):null):picked,correct=answer===q[3];
  const old=earnedTrophies(progress);
  if(answer===null)progress.skipped++;else{progress.attempts++;if(correct){progress.correct++;runCorrect++;if(Number.isInteger(q[6])&&!progress.books.includes(q[6]))progress.books.push(q[6]);}}
  notice={kind:answer===null?'skip':correct?'correct':'wrong',ref:q[4],text:q[5],book:q[6]};noticeTime=5;changed=true;
  index++;timer=null;picked=undefined;
  if(index===GATES.length){progress.laps++;if(runCorrect===8)progress.perfect++;if(mode==='books')progress.bookRounds++;
   let medal=null;if(mode==='daily'&&runCorrect>=6){if(!progress.daily[eventDay])progress.dailyCount++;progress.daily[eventDay]=Math.max(runCorrect,progress.daily[eventDay]||0);medal=runCorrect===8?'Gold':'Silver';}
   index=0;active=false;noticeTime=Infinity;Object.assign(notice,{finished:true,runCorrect,medal});}
  notice.awards=earnedTrophies(progress).filter(id=>!old.includes(id));
  return changed;
 }
 function discover(id){if(!DISCOVERY_IDS.includes(id)||progress.discoveries.includes(id))return [];const previous=earnedTrophies(progress);progress.discoveries=normalizeDiscoveries([...progress.discoveries,id]);return earnedTrophies(progress).filter(v=>!previous.includes(v));}
 function addStep(){progress.steps=Math.min(10000000,progress.steps+1);}
 return {start,stop,update,choose,pauseAuto,manual,addStep,discover,restoreProgress(value){if(active)return false;progress=readProgress(value);return true;},get state(){return {active,index,timer,notice,auto,autoPaused,picked,progress:{...progress},skill:skill(progress),gate:GATES[index],question:course[index],mode,eventDay,runCorrect,limit};}};
}
// Simple conservative walking cadence estimator; no GPS, raw motion saved or upload.
// Supports acceleration without gravity, or change in magnitude with gravity.
export function createStepEstimator(){let baseline=null,armed=true,last=-Infinity;
 return {reset(){baseline=null;armed=true;last=-Infinity;},sample(value,now,gravity=false){
  if(!Number.isFinite(value)||!Number.isFinite(now))return false;
  if(baseline===null)baseline=value;
  const strength=gravity?Math.abs(value-baseline):value;
  baseline=baseline*.94+value*.06;
  if(strength<.65)armed=true;
  if(armed&&strength>1.45&&now-last>=300){armed=false;last=now;return true;}
  return false;
 }};
}

// Follow the existing ring using ordinary collision-checked movement, not teleportation.
export function autoJogStep(player,state,dt){
 if(!state.active||!state.auto||state.autoPaused||player.level!=='upper')return null;
 const r=Math.hypot(player.x,player.z);if(r<20||r>32)return null;
 const a=Math.atan2(player.z,player.x),gateAngle=Math.atan2(state.gate.z,state.gate.x);
 const relative=Math.atan2(Math.sin(a-gateAngle),Math.cos(a-gateAngle));
 // The countdown must resolve this question BEFORE the runner enters the next
 // gate's approach. Pace the current gate, while retaining the earned boost on
 // the stretches between questions; otherwise max-rank runners outrun the timer.
 const nominal=3.7*state.skill.boost;
 const speed=state.timer===null?nominal:Math.min(nominal,Math.max(.5,(.18-relative)*r/Math.max(dt,state.timer)));
 const desired=state.picked===0?26.45:state.picked===1?23.55:25,
 nr=r+Math.max(-dt*1.7,Math.min(dt*1.7,desired-r)),next=a+dt*speed/Math.max(23,r);
 const dx=Math.cos(next)*nr-player.x,dz=Math.sin(next)*nr-player.z;
 return {dx,dz,yaw:Math.atan2(-dx,-dz)};
}

// Navigation keys are answer shortcuts only for the voluntary auto-run.
// Consume them even between gates or while paused, so a held key can never
// silently leave auto mode or answer the following question.
export function handleAutoTrailKey(trail,key,repeat=false){
 const s=trail.state;
 if(!s.active||!s.auto||!['arrowleft','arrowright','arrowup'].includes(key))return false;
 if(!repeat&&!s.autoPaused&&s.timer!==null)trail.choose(key==='arrowleft'?0:key==='arrowright'?1:null);
 return true;
}
