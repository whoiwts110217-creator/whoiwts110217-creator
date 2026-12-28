import {hudText,hudHidden,hudDisabled,hudData,hudAttribute} from './hud-writes.js';
import * as T from './vendor/three.module.min.js';
import {TROPHIES} from './trophies.js';
import {createStepEstimator} from './trail.js';
import {createMotionControl} from './motion-control.js';
export function mountTrail({scene,ground,trail,onSave,onRead}){
 const $=id=>document.getElementById(id),ui=$('trailHud'),row=$('trailChoices'),question=$('trailQuestion'),status=$('trailStatus'),clock=$('trailClock');
 $('trailRead').onclick=()=>{if(trail.state.notice)onRead?.(trail.state.notice);};
 const pause=$('trailPause');pause.onclick=()=>trail.pauseAuto(); Array.from(row.children).forEach((b,i)=>b.onclick=()=>trail.choose(i===0?0:i===1?null:1));
 const group=new T.Group();scene.add(group);group.visible=false;
 const mats=[0xa4c3a4,0xd9cda9,0xa4c3a4].map(color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.77,side:T.DoubleSide,depthWrite:false}));
 const tiles=mats.map((m,i)=>{const mesh=new T.Mesh(new T.PlaneGeometry(i===1?1.08:1.9,2.8),m);mesh.rotation.x=-Math.PI/2;group.add(mesh);return mesh;});
 const sprites=[];for(let i=0;i<3;i++){let c=document.createElement('canvas');c.width=512;c.height=i===0?160:128;let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:true,transparent:true}));sprite.scale.set(i===0?5.5:2.3,i===0?1.72:.575,1);group.add(sprite);sprites.push({sprite,c,tex});}
 function label(i,lines){const {c,tex}=sprites[i],ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#142e26ea';ctx.fillRect(5,5,c.width-10,c.height-10);ctx.strokeStyle='#daca93';ctx.lineWidth=5;ctx.strokeRect(5,5,c.width-10,c.height-10);ctx.font='bold '+(lines.length>70?'24':'31')+'px system-ui';ctx.fillStyle='#fff5d7';ctx.textAlign='center';ctx.textBaseline='middle';let words=lines.split(' '),rows=[''];for(let w of words){if(ctx.measureText(rows.at(-1)+' '+w).width>470&&rows.at(-1))rows.push(w);else rows[rows.length-1]+=(rows.at(-1)?' ':'')+w;}rows.slice(0,4).forEach((s,k)=>ctx.fillText(s,256,c.height/2+(k-(Math.min(rows.length,4)-1)/2)*34,470));tex.needsUpdate=true;}
 let sig='',lastText='',announced='',est=createStepEstimator();
 function save(){onSave(trail.state.progress);}
 function frame(player,mode){const s=trail.state,visible=player.level==='upper'&&mode!=='aerial'&&s.active;group.visible=visible;hudHidden(ui,!(visible||s.notice?.finished&&player.level==='upper'&&mode!=='aerial'));
  if(ui.hidden){announced='';lastText='';hudText($('trailAnnounce'),'');return;}
  const g=s.gate,q=s.question,k=s.index,signature=String(k)+':'+s.active+':'+q[4];
  if(sig!==signature){sig=signature;group.position.set(g.x,ground(g.x,g.z),g.z);group.rotation.y=Math.atan2(-g.fx,-g.fz);
   for(let i=0;i<3;i++){const side=(i-1)*1.57,wx=g.x-g.fz*side,wz=g.z+g.fx*side;tiles[i].position.set(side,ground(wx,wz)-ground(g.x,g.z)+.09,0);}
   sprites[0].sprite.position.set(0,3.1,0);sprites[1].sprite.position.set(-1.57,1.55,0);sprites[2].sprite.position.set(1.57,1.55,0);label(0,q[0]);label(1,q[1]);label(2,q[2]);}
  let d=Math.hypot(g.x-player.x,g.z-player.z),heading=Math.atan2(-(g.x-player.x),-(g.z-player.z)),angle=Math.atan2(Math.sin(heading-player.yaw),Math.cos(heading-player.yaw)),dir=Math.abs(angle)<.55?'ahead':Math.abs(angle)>2.6?'behind':angle>0?'left':'right';
  let msg=s.notice?(s.notice.kind==='correct'?'✓ Correct · ':s.notice.kind==='wrong'?'✕ Not quite · ':'○ Skipped · ')+s.notice.ref+' · '+s.notice.text:s.active?'Gate '+(k+1)+' / '+8+' · '+Math.round(d)+' m '+dir:'';
  if(s.notice?.finished)msg='Completed '+s.notice.runCorrect+'/8 correct'+(s.notice.medal?' · '+s.notice.medal+' daily medal':'')+' · '+msg;
  if(s.notice?.awards?.length)msg+=' · Trophy: '+s.notice.awards.map(id=>TROPHIES.find(t=>t[0]===id)?.[1]).join(', ');
  const txt=JSON.stringify([signature,msg,s.timer===null?null:Math.ceil(s.timer),s.skill.points,s.notice?.finished,s.auto,s.autoPaused,s.picked]);if(txt===lastText)return;lastText=txt;
  hudText(question,s.notice?.finished?'Trail completed · '+s.notice.runCorrect+'/8':q[0]);hudHidden(row,!s.active);hudText(row.children[0],'Left: '+q[1]);hudText(row.children[1],'Straight: skip');hudText(row.children[2],'Right: '+q[2]);hudText($('trailMode'),!s.active?'Lap complete · Exit to explore':s.auto?(s.autoPaused?'Auto-jog paused':'Auto-jog · tap answers or use ← ↑ → during countdown'):'Manual trail · steer into the lanes');hudHidden(pause,!s.active||!s.auto);hudText(pause,s.autoPaused?'Resume auto-jog':'Pause auto-jog');for(let i=0;i<3;i++){const b=row.children[i];hudDisabled(b,!s.auto||s.autoPaused||s.timer===null);hudAttribute(b,'aria-pressed',s.auto&&s.picked!==undefined&&s.picked===(i===0?0:i===1?null:1));}hudText(clock,s.timer!==null?String(Math.ceil(s.timer)):s.active?'Gate '+(k+1):'Done');if(status.textContent!==msg)status.textContent=msg;const announce=s.notice?(s.notice.finished?'Trail complete. ':'')+s.notice.kind+' '+s.notice.ref+' '+s.notice.text:'Gate '+(k+1)+'. '+q[0];if(announce!==announced){announced=announce;$('trailAnnounce').textContent=announce;}hudData(status,'result',s.notice?.kind||'');hudHidden($('trailRead'),!s.notice);hudText($('trailStats'),s.skill.title+' · '+s.skill.points+' points · +'+Math.round((s.skill.boost-1)*100)+'% jog');
 }
 function event(e){if(!motion.active||document.hidden)return;let a=e.acceleration,gravity=false;if(!a||![a.x,a.y,a.z].every(Number.isFinite)){a=e.accelerationIncludingGravity;gravity=true;}if(!a||![a.x,a.y,a.z].every(Number.isFinite))return;if(est.sample(Math.hypot(a.x,a.y,a.z),performance.now(),gravity)){trail.addStep();save();const el=$('motionStatus');if(el)el.textContent=trail.state.progress.steps+' estimated steps · '+Math.floor(trail.state.progress.steps/20)+' activity points';}}
 const motion=createMotionControl({start(){est.reset();addEventListener('devicemotion',event,{passive:true});},stop(){removeEventListener('devicemotion',event);est.reset();}});
 document.addEventListener('visibilitychange',()=>est.reset());
 return {frame,enableMotion:motion.enable,disableMotion:motion.disable,get motion(){return motion.active;},get motionPending(){return motion.pending;}};
}
