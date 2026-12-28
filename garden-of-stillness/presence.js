import {buildOwnerWings} from './owner-flight.js';
import {createRemoteMotionTrack,poseStamp,presencePollDelay} from './remote-motion.js';
import {hudData} from './hud-writes.js';
import {poseRescuedVisitor} from './rescue-visitor.js';
import {createRememberedGuest} from './remember-guest.js';
import {createPresenceClock} from './presence-clock.js';
import {createSmoothWalkers,GUIDE as GUIDE_TUNE,guideCorners} from './smooth-walkers.js';
import {groundActor} from './contact-visuals.js';
import * as T from './vendor/three.module.min.js';
import {initialGuide,advanceRescueGuide,GUIDE_ID,MAX_PLAYERS,surfaceLevel,waterLevel,WATER_LEVEL,pathTo,NAV_NODES} from './guide.js';
import {createCharacter,poseCharacter,distantHairGeometry} from './characters.js';
import {chooseDetailVisitors} from './refinement.js';
import {followEligible,PICK_RANGE} from './social-follow.js';
import {createCanoeModel,fallingCanoePose} from './canoe.js';
import {createRescueAngel,remoteRescuePose,RESCUE_LANDING} from './shore-rescue.js';
function key(){let a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a).map(v=>v.toString(16).padStart(2,'0')).join('');}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const angular=(a,b)=>{let d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+d;};
const headGeo=new T.SphereGeometry(.134,12,8),limbGeo=new T.CylinderGeometry(.07,.09,.45,7),torsoGeo=new T.CylinderGeometry(.18,.25,.67,8),legGeo=new T.CylinderGeometry(.065,.085,.62,7),boxGeo=new T.BoxGeometry(1,1,1);
export function visitorPhase(id){return parseInt(id.slice(0,8),16)/0xffffffff*40;}
function floorDistance(a,b){return a.level===b.level||surfaceLevel(a.level)&&surfaceLevel(b.level)?Math.hypot(a.x-b.x,a.z-b.z):a.level==='flight'||b.level==='flight'?Math.hypot(a.x-b.x,a.z-b.z,((a.flightY??0)-(b.flightY??0))):Infinity;}
export function makePresence({scene,player,ground,positionY,statusElement,onChairs=()=>{},onSnapshot=()=>{},getChairVersion=()=>0,onSeatDenied=()=>{},onLiveEvent=()=>{},onRoundTrip=()=>{},onFlightDenied=()=>{},cloudStyle={}}){
 const id=key(),secret=key(),shared=new Map(),recentlyRemoved=new Map(),companion=createCharacter(0,true);
 let guestStorage;try{guestStorage=globalThis.localStorage;}catch{}
 const rememberedGuest=createRememberedGuest({storage:guestStorage,key});
 function setRememberGuest(v){rememberedGuest.set(v);heartbeat();}
 scene.add(companion.group);
 const colors=[0x816f57,0x6d8c84,0x9b7658,0x697c92,0x8a769b,0x8e9872,0x977e75];
 let lastFullPosition=null,pendingFull=false,urgentTimer=null,nextFullAt=0;let network='connecting',lastResponse=0,closed=false,inflight=false,seq=0,lifecycle=0,serverGuide=null,target=null,local=initialGuide([player],Date.now()),simAt=Date.now(),shown={...local},lastWorldLevel=player.level,localReturn=0,pendingLocalReturn=null;
 const guideWalker=createSmoothWalkers({tune:GUIDE_TUNE,faceTravel:true,corners:guideCorners(pathTo,NAV_NODES)});
 const avatarGroup=new T.Group();avatarGroup.name='Other visitors';scene.add(avatarGroup);
 // Allocate a small guardian pool lazily, and reuse the original local model.
 // Ordinary distant visitor batching remains unchanged for 64-seat capacity.
 const rescuePool=[];const nearbyRescueLimit=8;const serverClock=createPresenceClock();
 function drawRemoteRescues(entries,time,cameraPosition){
  const nearest=entries.filter(r=>r.rescueFrame?.angel).sort((a,b)=>Math.hypot(a.rescueFrame.player.x-cameraPosition.x,a.rescueFrame.player.z-cameraPosition.z)-Math.hypot(b.rescueFrame.player.x-cameraPosition.x,b.rescueFrame.player.z-cameraPosition.z)).slice(0,nearbyRescueLimit);
  for(let i=0;i<nearest.length;i++){if(!rescuePool[i])rescuePool[i]=createRescueAngel(T,avatarGroup,createCharacter,cloudStyle);rescuePool[i].frame(nearest[i].rescueFrame,time);}
  for(let i=nearest.length;i<rescuePool.length;i++)rescuePool[i].frame(null,time);
  hudData(statusElement,'remoteRescues',nearest.length);return nearest;
 }

 let showVisitors=true,alone=false,followAllowed=true;try{showVisitors=localStorage.getItem('garden-show-visitors')!=='off';alone=localStorage.getItem('garden-alone')==='on';followAllowed=localStorage.getItem('garden-follow-allowed')!=='off';}catch{}
 function setShowVisitors(v){showVisitors=v===true;if(!showVisitors&&player.followTarget){player.followTarget='';heartbeat();}avatarGroup.visible=showVisitors;try{localStorage.setItem('garden-show-visitors',showVisitors?'on':'off');}catch{}}
 avatarGroup.visible=showVisitors;
 // Near visitors retain a full model; a batch of low-poly avatars represents the rest.
 const remoteParts=[
  {g:torsoGeo,x:0,y:1.10,z:0,w:1,h:1,d:.72,kind:'cloth'},
  {g:headGeo,x:0,y:1.59,z:-.007,w:.94,h:1.13,d:.84,kind:'skin'},
  {g:distantHairGeometry,x:0,y:1.487,z:0,w:1,h:1,d:1,kind:'hair'},
  {g:limbGeo,x:-.30,y:1.09,z:0,w:1,h:1.13,d:1,kind:'cloth',a:-1},
  {g:limbGeo,x:.30,y:1.09,z:0,w:1,h:1.13,d:1,kind:'cloth',a:1},
  {g:legGeo,x:-.11,y:.36,z:0,w:1,h:1,d:1,kind:'legs',a:1},
  {g:legGeo,x:.11,y:.36,z:0,w:1,h:1,d:1,kind:'legs',a:-1}
 ];
 const farModels=remoteParts.map(p=>{let m=new T.MeshLambertMaterial({color:0xffffff,flatShading:false});let o=new T.InstancedMesh(p.g,m,63);o.count=0;o.frustumCulled=false;avatarGroup.add(o);return o;});
 const dummy=new T.Object3D(),instanceTint=new T.Color();
 // Water visitors are actual remote occupants, rendered with batched hulls.
 // One model prototype supplies component geometry for all 63 possible guests.
 const boatPrototype=createCanoeModel();boatPrototype.frame(0,{moving:false});boatPrototype.group.updateMatrixWorld(true);
 const boatParts=[];boatPrototype.group.traverse(o=>{if(o.isMesh){
   const mesh=new T.InstancedMesh(o.geometry,o.material,63);mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;avatarGroup.add(mesh);
   boatParts.push({mesh,transform:o.matrixWorld.clone()});
 }});
 const boatDummy=new T.Object3D(),boatMatrix=new T.Matrix4(),boatTransforms=Array.from({length:MAX_PLAYERS-1},()=>new T.Matrix4());
 function drawRemoteBoats(entries,time){
   const afloat=entries.map(r=>{const p=r.shown,q=r.rescueFrame;
    if(q?.boat){const f=fallingCanoePose({...q.source,fell:true},q.elapsed);return f;}
    if(q||p.level!=='water')return null;
    return {...p,y:WATER_LEVEL+Math.sin(time*1.7)*.035,pitch:0,roll:0};
   }).filter(Boolean);
   // Compute each moving hull's rigid transform once, not once per component.
   for(let i=0;i<afloat.length;i++){const p=afloat[i];boatDummy.position.set(p.x,p.y,p.z);boatDummy.rotation.set(p.pitch,p.yaw,p.roll);boatDummy.updateMatrix();boatTransforms[i].copy(boatDummy.matrix);}
   for(const {mesh,transform} of boatParts){
    mesh.count=afloat.length;mesh.visible=afloat.length>0;if(!afloat.length)continue;for(let i=0;i<afloat.length;i++){boatMatrix.multiplyMatrices(boatTransforms[i],transform);mesh.setMatrixAt(i,boatMatrix);
    }mesh.instanceMatrix.needsUpdate=true;
   }
   hudData(statusElement,'remoteCanoes',afloat.length);
 }
 // Opaque depth-writing surfaces avoid the x-ray effect of fading dozens of
 // overlapping meshes. Hide only at intersecting/camera-near distances.
 function fadeVisitor(actor,d){const threshold=actor.nearHidden?1.02:.72;actor.nearHidden=d<threshold;return !actor.nearHidden;}
 // Share a single ground sample, direction and gait calculation across the
 // seven parts of each distant visitor. Colors are immutable per part and
 // visitor: update a color buffer only if an occupied slot actually changes.
 const farColors=remoteParts.map(()=>new Array(MAX_PLAYERS-1));
 function updateFar(batch,time){
  const poses=batch.map(r=>{const p=r.shown;return {p,color:r.color,seated:p.seated||p.level==='water',c:Math.cos(p.yaw),sn:Math.sin(p.yaw),walk:p.walking?Math.sin(time*6.5+r.phase)*.24:0,y:Number.isFinite(p.rescueY)?p.rescueY:p.level==='flight'&&Number.isFinite(p.flightY)?p.flightY:positionY(p.x,p.z,p.level)};});
  for(let k=0;k<farModels.length;k++){
   const o=farModels[k],part=remoteParts[k],colors=farColors[k];o.count=poses.length;o.visible=poses.length>0;if(!poses.length)continue;let changed=false;
   for(let i=0;i<poses.length;i++){
    const {p,color,seated,c,sn,walk,y}=poses[i];
    dummy.position.set(p.x+c*part.x+sn*part.z,y+part.y*(seated?.75:1)-(seated?.20:0),p.z-sn*part.x+c*part.z);
    dummy.rotation.set(seated&&part.kind==='legs'?-1.05:walk*(part.a||0),p.yaw,0);dummy.scale.set(part.w,part.h,part.d);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);
    const tint=part.kind==='cloth'?color:part.kind==='skin'?0xc29b77:part.kind==='hair'?0x534036:0x81735d;
    if(colors[i]!==tint){colors[i]=tint;o.setColorAt(i,instanceTint.set(tint));changed=true;}
   }
   o.instanceMatrix.needsUpdate=true;if(changed&&o.instanceColor)o.instanceColor.needsUpdate=true;
  }
 }

 const status=(v,count=1)=>{network=v;let label=v==='shared'?count+' / '+MAX_PLAYERS+' sessions':v==='full'?'World full · solo':v==='closed'?'Lobby paused · solo':v==='restricted'?'Shared access restricted · solo':v==='alone'?'Alone · private island':v==='solo'?'Solo · reconnecting':'Joining shared world…';if(statusElement.textContent!==label)statusElement.textContent=label;hudData(statusElement,'network',v);hudData(statusElement,'count',v==='shared'?count:1);};
 if(alone)closed=true;status(alone?'alone':'connecting');
 function releaseModel(r){if(!r.model)return;avatarGroup.remove(r.model.group);if(r.model.dispose)r.model.dispose();else for(let m of new Set(r.model.parts.map(o=>o.material)))m.dispose();r.model=null;}
 // A confirmed owner removal must disappear immediately, even if an older
 // presence response is still in flight. No visitor is suppressed without
 // a successful server moderation action. The server retains the restriction.
 function dismissRemovedVisitor(pid){const r=shared.get(pid);if(r){releaseModel(r);shared.delete(pid);}recentlyRemoved.set(pid,Date.now()+10000);hudData(statusElement,'others',shared.size);}
 function syncRemote(players,serverTime=Date.now()){
  const now=Date.now();for(const [pid,until] of recentlyRemoved)if(until<=now)recentlyRemoved.delete(pid);
  if(!players.length)serverClock.reset();else serverClock.sync(serverTime);
  let ids=new Set();for(let p of players){if(p.id===id||recentlyRemoved.has(p.id))continue;p={...p,emoteLocalUntil:Date.now()+Math.max(0,(p.emote_until||0)-serverTime)};ids.add(p.id);let current=shared.get(p.id);
    if(!current){let color=colors[parseInt(p.id.slice(0,2),16)%colors.length],variant=parseInt(p.id.slice(2,4),16)%12;current={model:null,color,variant,phase:visitorPhase(p.id),shown:{...p},target:{...p},last:Date.now(),lastDetail:0};shared.set(p.id,current);}
    const stamp=poseStamp(p,serverTime);
    if(stamp!==null){
     if(!current.playback)current.playback=createRemoteMotionTrack(p,stamp);
     else if(!current.playback.accept(p,stamp))continue;
    }else current.playback=null;
    current.target={...p};if(p.rescue)current.rescueMeta=p.rescue;current.last=Date.now();
  }
  for(let [pid,r] of shared)if(!ids.has(pid)){releaseModel(r);shared.delete(pid);}
  hudData(statusElement,'others',shared.size);
 }
 // Explicit visitor actions must not disappear behind a pending motion request.
 // Coalesce them, serialize with motion, and respect the server's full-lease throttle.
 function flushFull(){
  if(!pendingFull||alone||closed||inflight||document.hidden||urgentTimer)return;
  const delay=Math.max(25,nextFullAt-Date.now());
  urgentTimer=setTimeout(()=>{urgentTimer=null;heartbeat(false);},delay);
 }
 async function heartbeat(urgent=true){
  if(alone||closed||document.hidden)return;
  if(urgent)pendingFull=true;
  if(inflight){flushFull();return;}
  if(Date.now()<nextFullAt){pendingFull=true;flushFull();return;}
  if(urgentTimer){clearTimeout(urgentTimer);urgentTimer=null;}
  pendingFull=false;const life=lifecycle;inflight=true;const requestStart=performance.now();
  try{
   let ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),5000);
   let r;const sentSeq=++seq;const sentPrivacy=rememberedGuest.snapshot();const sentPosition={x:player.x,z:player.z,level:player.level,yaw:player.yaw,seated:player.seated===true,...(player.level==='flight'?{flightY:player.flightY}:{})};
   try{r=await fetch('/api/presence',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,secret,seq:sentSeq,chairs:true,chairVersion:getChairVersion(),position:sentPosition,seatClaim:player.seatClaim||null,privacyNotice:1,...sentPrivacy,follow:player.followTarget||'',followAllowed}),signal:ctrl.signal,cache:'no-store'});}finally{clearTimeout(timer);}
   let d=await r.json();if(closed||life!==lifecycle)return;if(d.status==='flight-denied'){onFlightDenied();pendingFull=true;return;}if(['full','closed','restricted'].includes(d.status)){status(d.status);pendingFull=false;nextFullAt=0;serverGuide=null;guideWalker.reset();local=initialGuide([player],Date.now());shown={...local};syncRemote([]);onLiveEvent(null);return;}
   if(!r.ok||d.status!=='shared'||!Array.isArray(d.players)||d.guide?.id!==GUIDE_ID)throw Error('not shared');
   const accepted=d.acceptedSeq===undefined||d.acceptedSeq===sentSeq;
   if(d.acceptedSeq!==undefined)nextFullAt=Date.now()+610;
   if(accepted){onRoundTrip('full',requestStart,performance.now());lastResponse=Date.now();lastFullPosition=sentPosition;rememberedGuest.acknowledge(sentPrivacy.forgetGuest);if(rememberedGuest.pending)pendingFull=true;}
   else pendingFull=true;
   hudData(statusElement,'fullAck',accepted?'accepted':'queued');
   if(network!=='shared'){guideWalker.reset();shown={...d.guide};target=d.guide;companion.group.visible=false;}
   serverGuide=d.guide;guideWalker.update([d.guide],d.serverTime);target={...d.guide,emoteLocalUntil:Date.now()+Math.max(0,(d.guide.waveUntil||0)-d.serverTime)};status('shared',d.count);syncRemote(d.players,d.serverTime);onLiveEvent(d.liveEvent,d.serverTime);if(Array.isArray(d.chairs))onChairs(d.chairs,d.chairVersion);if(accepted&&d.seatDenied&&player.seated&&sentPosition.level===player.level&&Math.hypot(player.x-sentPosition.x,player.z-sentPosition.z)<.15)onSeatDenied();hudData(statusElement,'guideVersion',d.guide.version);hudData(statusElement,'guideId',d.guide.id);hudData(statusElement,'guideEmote',d.guide.emote||'');hudData(statusElement,'guidePosition',[d.guide.x.toFixed(2),d.guide.z.toFixed(2),d.guide.level].join(','));
  }catch{if(closed||life!==lifecycle)return;nextFullAt=Date.now()+800;if(!lastResponse||Date.now()-lastResponse>8000){if(network==='shared'){local=initialGuide([player],Date.now());guideWalker.reset();shown={...local};}serverGuide=null;status('solo');syncRemote([]);onLiveEvent(null);}}
  finally{if(life===lifecycle){inflight=false;onSnapshot();flushFull();}}
 }
 function motionNearby(){return showVisitors&&network==='shared'&&['upper','lower'].includes(player.level)&&!player.seated&&lastFullPosition?.level===player.level&&!lastFullPosition?.seated&&[...shared.values()].some(r=>floorDistance(player,r.target)<24);}
 async function motion(){
  if(alone||closed||inflight||pendingFull||document.hidden||!motionNearby())return;
  const life=lifecycle;inflight=true;let retryFull=false;const requestStart=performance.now();
  try{
   const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),1800);let r;try{r=await fetch('/api/motion',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,secret,seq:++seq,position:{x:player.x,z:player.z,level:player.level,yaw:player.yaw,seated:false}}),signal:ctrl.signal,cache:'no-store'});}finally{clearTimeout(t);}
   const d=await r.json();if(closed||life!==lifecycle)return;
   if(!r.ok||d.status!=='shared'||!Array.isArray(d.players)){retryFull=r.status!==429;return;}
   onRoundTrip('motion',requestStart,performance.now());syncRemote(d.players,d.serverTime);status('shared',d.count);
  }catch{retryFull=true;}finally{if(life===lifecycle){inflight=false;if(retryFull){lastResponse=0;pendingFull=true;}flushFull();}}
 }
 let timer=null;function schedule(){if(alone||closed||document.hidden)return;clearTimeout(timer);const near=motionNearby(),delay=presencePollDelay(near,network,shared.size+1);timer=setTimeout(async()=>{if(!pendingFull&&motionNearby()&&Date.now()-lastResponse<1500)await motion();else await heartbeat(false);schedule();},delay);}heartbeat().finally(schedule);
 function leave(){if(closed)return;closed=true;pendingFull=false;nextFullAt=0;clearTimeout(urgentTimer);urgentTimer=null;player.followTarget='';serverGuide=null;target=null;local=initialGuide([player],Date.now());guideWalker.reset();lifecycle++;inflight=false;clearTimeout(timer);syncRemote([]);drawRemoteRescues([],0,player);onLiveEvent(null);for(const model of farModels)model.count=0;drawRemoteBoats([],0);try{navigator.sendBeacon('/api/presence',new Blob([JSON.stringify({id,secret,seq:++seq,leave:true})],{type:'application/json'}));}catch{}}
 addEventListener('pagehide',leave);
 function resume(){if(alone||document.hidden)return;if(closed){closed=false;lifecycle++;lastResponse=0;serverGuide=null;target=null;local=initialGuide([player],Date.now());guideWalker.reset();shown={...local};status('connecting');}clearTimeout(timer);heartbeat().finally(schedule);}
 addEventListener('pageshow',e=>{if(e.persisted)resume();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else resume();});
 function setAlone(v){
  alone=v===true;try{localStorage.setItem('garden-alone',alone?'on':'off');}catch{}
  if(alone){leave();status('alone');onSnapshot();}
  else resume();
 }
 function setFollowAllowed(v){followAllowed=v===true;if(!v)player.followTarget='';try{localStorage.setItem('garden-follow-allowed',followAllowed?'on':'off');}catch{}heartbeat();}
 function nearbyVisitors(){if(!showVisitors||network!=='shared'||player.level==='flight')return [];return [...shared.values()].filter(r=>!r.rescueFrame&&visibleLevel(r.shown)&&floorDistance(player,r.shown)<=PICK_RANGE&&r.shown.level===player.level).map(r=>({...r.shown,distance:floorDistance(player,r.shown)})).sort((a,b)=>a.distance-b.distance);}
 function visitorTarget(pid){const r=shared.get(pid);return showVisitors&&network==='shared'&&r&&!r.rescueFrame?{...r.shown,following:r.target.following,followAllowed:r.target.followAllowed}:null;}
 function hitVisitor(ray,clear=()=>true){
  let best=null,dist=Infinity;for(const p of nearbyVisitors()){
   if(p.distance<.72||!clear(p))continue;
   const y=positionY(p.x,p.z,p.level)+(p.seated?.75:1.08);
   const hit=ray.ray.intersectSphere(new T.Sphere(new T.Vector3(p.x,y,p.z),p.seated?.64:.62),new T.Vector3());
   if(hit){let d=ray.ray.origin.distanceTo(hit);if(d<dist){best=p;dist=d;}}
  }return best;
 }
 function visibleLevel(p){if(p.level==='flight')return player.level==='flight'||surfaceLevel(player.level);if(player.level==='flight')return surfaceLevel(p.level);if(player.level===p.level||surfaceLevel(player.level)&&surfaceLevel(p.level))return true;if(player.level==='stairs'&&p.level==='upper'&&p.z>10&&player.z>9)return true;if(player.level==='stairs'&&p.level==='lower'&&p.z<2&&player.z<2)return true;return false;}
 function place(actor,p,dt,time,visible,phase=0){if(p.level==='flight'&&!actor.guide&&!actor.ownerWings)actor.ownerWings=buildOwnerWings(T,actor.group);actor.ownerWings?.frame(time,p.level==='flight');actor.group.visible=visible;actor.group.position.set(p.x,Number.isFinite(p.rescueY)?p.rescueY:p.level==='flight'&&Number.isFinite(p.flightY)?p.flightY:positionY(p.x,p.z,p.level),p.z);actor.group.rotation.y=p.yaw;const emote=p.level==='flight'?'flight':p.mutualDance?'dance':p.emoteLocalUntil>Date.now()?p.emote:'';poseCharacter(actor,{moving:!!p.walking&&!waterLevel(p.level)&&p.level!=='flight',time,phase:phase+(actor.guide?p.walkPhase||0:0),swimming:p.level==='swim',seated:p.seated||p.level==='water',emote,drapedGuide:actor.guide});if(p.rescuePose)poseRescuedVisitor(actor,p.rescuePose);groundActor(actor,p.level,positionY,{visible,seated:p.seated,rescue:!!p.rescue||Number.isFinite(p.rescueY),emote});}

 function blend(a,b,dt,rate=2.5){if(a.level!==b.level&&Math.hypot(a.x-b.x,a.z-b.z)>3.5)return {...b};let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>25)return {...b};let v=1-Math.exp(-dt*rate);return {...b,x:a.x+dx*v,z:a.z+dz*v,yaw:a.yaw+(angular(a.yaw,b.yaw)-a.yaw)*v,walking:b.walking||d>.10};}
 function frame(dt,time,cameraPosition=player){
  let now=Date.now();if(!serverGuide){
   if(player.level!==lastWorldLevel){local=initialGuide([player],now);guideWalker.reset();shown={...local};simAt=now;lastWorldLevel=player.level;}
   if(!guideWalker.size)guideWalker.update([local],now);
   if(now-simAt>=350){local=advanceRescueGuide(local,[{...player,id}],now,pendingLocalReturn);pendingLocalReturn=null;simAt=now;guideWalker.update([local],now);}target={...local,emoteLocalUntil:local.waveUntil||0};
  }
  guideWalker.step(dt);
  if(target){const g=guideWalker.get(GUIDE_ID);shown=g?{...target,x:g.x,z:g.z,yaw:g.yaw,level:g.level,walking:g.walking,walkPhase:g.walkPhase,emote:g.emote,emoteLocalUntil:g.emote==='wave'?now+100:0}:blend(shown,target,dt);place(companion,shown,dt,time,visibleLevel(shown)&&Math.hypot(cameraPosition.x-shown.x,cameraPosition.z-shown.z)>.82);hudData(statusElement,'guideRendered',[shown.x.toFixed(2),shown.z.toFixed(2),shown.level].join(','));hudData(statusElement,'guideRenderedEmote',shown.emote||'');}
  const shadows=companion.group.visible?[shown]:[];
  if(!showVisitors){drawRemoteRescues([],time,cameraPosition);for(const model of farModels)model.count=0;drawRemoteBoats([],time);return {state:network,others:shared.size,guide:shown,shadows};}
  let visible=[],landingY;for(let r of shared.values()){let p=r.target,p0=r.shown;
   if(p.level==='flight')r.rescueMeta=null;const meta=p.level==='flight'?null:p.rescue||r.rescueMeta;r.rescueFrame=meta?remoteRescuePose(meta,serverClock.now(),landingY??=positionY(RESCUE_LANDING.x,RESCUE_LANDING.z,'upper')):null;
   // A real return heartbeat can arrive just before the delayed observer has
   // seen the last bit of choreography. Complete that visual release locally;
   // departure still deletes the visitor and any event immediately.
   if(r.rescueFrame?.done&&!p.rescue){r.rescueMeta=null;r.rescueFrame=null;}
   if(r.rescueFrame){const q=r.rescueFrame;r.shown={...p,...q.player,level:'upper',rescueY:q.player.y,rescuePose:q,yaw:q.yaw??p.yaw,seated:false,walking:false,emote:''};}
   else if(p0.level!==p.level||Math.hypot(p.x-p0.x,p.z-p0.z)>(p.level==='flight'?26:10)||p0.rescuePose){r.shown={...p};if(r.playback)r.playback.reset(p,r.playback.stamp);}
   else if(r.playback)r.shown=r.playback.advance(dt,p);else r.shown=blend(p0,p,dt,6.5);
   r.d=floorDistance(player,r.shown);if(visibleLevel(r.shown)&&Math.hypot(player.x-r.shown.x,player.z-r.shown.z)<(r.rescueFrame||r.shown.level==='flight'||player.level==='flight'?145:68))visible.push(r);
  }
  const rescueDetails=drawRemoteRescues(visible,time,cameraPosition);
  const flightDetails=visible.filter(r=>r.shown.level==='flight').sort((a,b)=>a.d-b.d).slice(0,Math.max(0,8-rescueDetails.length));const priority=[...rescueDetails,...flightDetails];const detail=new Set([...priority,...chooseDetailVisitors(visible.filter(r=>!priority.includes(r)),Math.max(0,8-priority.length))]),distant=[];let creates=0;
  for(const r of shared.values())if(r.model&&!detail.has(r)){r.model.group.visible=false;if(now-r.lastDetail>2500)releaseModel(r);}
  // Build at most two full articulated models in a frame, keeping other visitors visible
  // as instances until their near model is ready. This avoids a 64-person allocation spike.
  for(const r of [...priority,...visible.filter(r=>!priority.includes(r))]){
   if(detail.has(r)){
     if(!r.model&&creates<2){r.model=createCharacter(r.color,false,r.variant);avatarGroup.add(r.model.group);creates++;}
     if(r.model){r.lastDetail=now;let cameraD=Math.hypot(cameraPosition.x-r.shown.x,cameraPosition.z-r.shown.z,r.rescueFrame?((cameraPosition.y??r.shown.rescueY)-r.shown.rescueY-1):r.shown.level==='flight'?((cameraPosition.y??r.shown.flightY)-r.shown.flightY-1):0);place(r.model,r.shown,dt,time,fadeVisitor(r.model,cameraD),r.phase);if(r.model.group.visible&&r.d<16&&!r.rescueFrame&&r.shown.level!=='flight')shadows.push(r.shown);continue;}
   }
   if(r.d>=1.1)distant.push(r);
  }
  // Bound the retained high-detail pool even after repeated long-distance teleports.
  const retained=[...shared.values()].filter(r=>r.model).sort((a,b)=>b.lastDetail-a.lastDetail);for(let i=12;i<retained.length;i++)if(!detail.has(retained[i]))releaseModel(retained[i]);
  updateFar(distant,time);drawRemoteBoats(visible,time);hudData(statusElement,'detailModels',retained.filter(r=>r.model).length);
  return {state:network,others:shared.size,guide:shown,shadows};
 }
 async function community(action,params={}){if(network!=='shared')return {error:'Join the shared world to use community features.'};try{let r=await fetch(action==='report'?'/api/moderation':action.startsWith('bulletin')||action==='hostNote'?'/api/bulletin':'/api/community',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,secret,action,...params}),cache:'no-store'}),d=await r.json();if(Array.isArray(d.chairs))onChairs(d.chairs,d.chairVersion);return d;}catch{return {error:'Community temporarily unavailable. Try again.'};}}
 function chairOccupied(c){return [...shared.values()].some(r=>r.target.level===(c.level||'upper')&&r.target.seated&&Math.hypot(r.target.x-c.x,r.target.z-c.z)<.65);}
 function spaceOccupied(p){return [...shared.values()].some(r=>r.target.level==='upper'&&Math.hypot(r.target.x-p.x,r.target.z-p.z)<.73);}
 function notifyRescue(){if(!serverGuide){pendingLocalReturn={id,seq:++localReturn};}else heartbeat();}
 function cloakTarget(){return {guide:{...shown},visible:companion.group.visible};}
 function hitCloak(ray){if(!companion.group.visible||!companion.cloak)return false;companion.group.updateMatrixWorld(true);return ray.intersectObject(companion.cloak,false).length>0;}
 return {cloakTarget,hitCloak,nearbyVisitors,visitorTarget,hitVisitor,dismissRemovedVisitor,setAlone,setFollowAllowed,get alone(){return alone;},get followAllowed(){return followAllowed;},frame,heartbeat,notifyRescue,id,leave,community,chairOccupied,spaceOccupied,get state(){return network;},get showVisitors(){return showVisitors;},setShowVisitors,get rememberGuest(){return rememberedGuest.remembered;},setRememberGuest};
}
