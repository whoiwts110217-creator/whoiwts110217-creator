// A bounded, local visual index of the existing KJV library. No WebGL context,
// external assets, spiritual scoring, or changes to the canonical reading data.
import {VERSES_PER_PAGE} from './reader-session.js';
const TAU=Math.PI*2, GOLDEN=Math.PI*(3-Math.sqrt(5));
export function spherePoints(count){
 if(!Number.isInteger(count)||count<1)return [];
 return Array.from({length:count},(_,i)=>{
  const y=count===1?0:1-2*(i+.5)/count,r=Math.sqrt(Math.max(0,1-y*y)),a=i*GOLDEN;
  return {x:Math.sin(a)*r,y,z:Math.cos(a)*r};
 });
}
export function projectSphere(points,yaw=0,pitch=0){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 return points.map((p,i)=>{const x=p.x*cy+p.z*sy,z0=-p.x*sy+p.z*cy,y=p.y*cp-z0*sp,z=p.y*sp+z0*cp;return {i,x,y,z};}).sort((a,b)=>a.z-b.z);
}
export function chapterNodes(book){
 return book.c.map((verses,i)=>({chapter:i+1,page:0,label:'Chapter '+(i+1),short:String(i+1),detail:verses.length+' verses · '+Math.ceil(verses.length/VERSES_PER_PAGE)+' pages'}));
}
export function pageNodes(book,chapter=null){
 return book.c.flatMap((verses,i)=>chapter!==null&&chapter!==i+1?[]:Array.from({length:Math.ceil(verses.length/VERSES_PER_PAGE)},(_,page)=>{
  const start=page*VERSES_PER_PAGE+1,end=Math.min(verses.length,start+VERSES_PER_PAGE-1);
  return {chapter:i+1,page,label:'Chapter '+(i+1)+' · Page '+(page+1),short:chapter===null?(i+1)+'.'+(page+1):String(page+1),detail:'Verses '+start+'–'+end};
 }));
}
export function spherePick(hit,x,y){
 // Painter order: the foremost visible hit wins; dim rear nodes never steal taps.
 for(let i=hit.length-1;i>=0;i--){const p=hit[i];if(p.z>=0&&Math.abs(x-p.px)<=p.hw&&Math.abs(y-p.py)<=p.hh)return p.i;}
 return null;
}
export function mountScriptureSphere(canvas,entries,{onSelect,cover=null,pauseButton=null,description=null}={}){
 const ctx=canvas.getContext('2d');if(!ctx||!entries.length)return {turn(){},press(){},focus(){},stop(){}};
 const points=spherePoints(entries.length),reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const art=cover?entries.map(cover):null;
 let yaw=0,pitch=.08,spinning=!reduced,drag=null,hit=[],frame=0,last=0,dirty=true,stopped=false;
 let hover=null,selected=null,width=0,height=0;
 // A touch holds the globe still; left alone for a while it drifts on again. Only the button stops it for good.
 let held=0,drift=reduced?0:1,zoom=1,spread=0;const fingers=new Map(),hold=()=>{held=performance.now();drift=0;},scale=z=>{zoom=clamp(z,.8,2.2);dirty=true;};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function pause(v){spinning=!v;dirty=true;if(pauseButton){pauseButton.textContent=spinning?'Pause rotation':'Resume rotation';pauseButton.setAttribute('aria-pressed',String(!spinning));}}
 if(pauseButton){pauseButton.onclick=()=>pause(spinning);pause(!spinning);}
 const show=(i)=>{if(description){const e=entries[i];description.textContent=e?e.label+' · '+e.detail:document.documentElement.dataset.input==='pad'?'Turn it with the right stick · X opens the one in front':'Drag to rotate · tap a visible '+(cover?'cover':'node');}};
 function draw(){
  const box=canvas.getBoundingClientRect(),dpr=Math.min(2,globalThis.devicePixelRatio||1);
  width=box.width;height=box.height;if(width<10||height<10)return;
  const w=Math.round(width*dpr),h=Math.round(height*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  const cx=width/2,cy=height/2,r=Math.min(width,height)*.39*zoom;
  let grad=ctx.createRadialGradient(cx-r*.28,cy-r*.3,4,cx,cy,r*1.18);
  grad.addColorStop(0,'#281542');grad.addColorStop(.68,'#190d29');grad.addColorStop(1,'#12091e');
  ctx.fillStyle=grad;ctx.beginPath();ctx.arc(cx,cy,r*1.12,0,TAU);ctx.fill();
  ctx.strokeStyle='#c4b6d366';ctx.lineWidth=1;ctx.stroke();
  ctx.strokeStyle='#c4b6d325';for(let k=-2;k<=2;k++){ctx.beginPath();ctx.ellipse(cx,cy+k*r*.34,r*Math.sqrt(1-(k*.34)**2),r*.16,0,0,TAU);ctx.stroke();}
  for(let k=0;k<4;k++){ctx.beginPath();ctx.ellipse(cx,cy,r*Math.abs(Math.sin(yaw+k*Math.PI/4))+.5,r,0,0,TAU);ctx.stroke();}
  const projection=projectSphere(points,yaw,pitch),base=(cover?clamp(350/Math.sqrt(entries.length),18,49):clamp(128/Math.sqrt(entries.length),4,23))*zoom;
  hit=[];
  for(const p of projection){
   const front=p.z>=0,scale=.72+.28*(p.z+1)/2,px=cx+p.x*r,py=cy-p.y*r,active=p.i===hover||p.i===selected,entry=entries[p.i];
   ctx.globalAlpha=front?(.65+.35*p.z):.14;
   if(art){
    const h=base*scale,w=h*.8;ctx.drawImage(art[p.i],px-w/2,py-h/2,w,h);ctx.strokeStyle=active?'#fff0b3':'#dbcb9377';ctx.strokeRect(px-w/2,py-h/2,w,h);hit.push({...p,px,py,hw:Math.max(w/2,11),hh:Math.max(h/2,11)});
   }else{
    const rad=base*scale;ctx.fillStyle=active?'#ffe6a0':front?'#d9b96c':'#9c8eac';ctx.beginPath();ctx.arc(px,py,rad,0,TAU);ctx.fill();
    if(front&&(entries.length<=150||active)){ctx.fillStyle='#150b22';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+Math.max(8,Math.min(13,rad*1.15))+'px Grenze, Georgia, serif';ctx.fillText(entry.short,px,py,rad*1.9);}
    hit.push({...p,px,py,hw:Math.max(rad,8),hh:Math.max(rad,8)});
   }
  }
  ctx.globalAlpha=1;
 }
 function loop(now){
  if(stopped||!canvas.isConnected)return;
  if(document.hidden){last=now;frame=requestAnimationFrame(loop);return;}
  if(now-last>=42){const dt=Math.min(.1,(now-last)/1000);last=now;if(spinning&&!drag&&now-held>6000){drift=Math.min(1,drift+dt*.5);yaw=(yaw+dt*.17*drift)%TAU;dirty=true;}const box=canvas.getBoundingClientRect();if(box.width!==width||box.height!==height)dirty=true;if(dirty){draw();dirty=false;}}
  frame=requestAnimationFrame(loop);
 }
 const pos=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];};
 const pinch=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);};
 canvas.addEventListener('wheel',e=>{e.preventDefault();hold();scale(zoom*Math.exp(-e.deltaY*.0015));},{passive:false});
 canvas.addEventListener('pointerdown',e=>{if(e.button>0)return;hold();fingers.set(e.pointerId,pos(e));if(fingers.size===2){spread=pinch()/zoom;drag=null;canvas.setPointerCapture?.(e.pointerId);return;}if(drag||fingers.size>2)return;const [x,y]=pos(e);drag={id:e.pointerId,x,y,startX:x,startY:y,moved:false};canvas.setPointerCapture?.(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{const [x,y]=pos(e);if(fingers.has(e.pointerId)){fingers.set(e.pointerId,[x,y]);hold();if(fingers.size===2){scale(pinch()/Math.max(20,spread));return;}}if(drag?.id===e.pointerId){const dx=x-drag.x,dy=y-drag.y;if(Math.hypot(x-drag.startX,y-drag.startY)>5)drag.moved=true;if(drag.moved){yaw=(yaw+dx*.011)%TAU;pitch=clamp(pitch+dy*.011,-Math.PI/2,Math.PI/2);dirty=true;}drag.x=x;drag.y=y;}else if(!drag&&e.pointerType==='mouse'){const i=spherePick(hit,x,y);if(i!==hover){hover=i;show(i);dirty=true;}}});
 canvas.addEventListener('pointerup',e=>{fingers.delete(e.pointerId);hold();if(drag?.id!==e.pointerId)return;const d=drag;drag=null;if(!d.moved){const i=spherePick(hit,...pos(e));if(i!==null){selected=i;onSelect?.(entries[i],i);}}});
 const cancel=e=>{fingers.delete(e.pointerId);if(drag?.id===e.pointerId)drag=null;};
 canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);
 canvas.addEventListener('pointerleave',()=>{if(!drag){hover=null;show(null);dirty=true;}});
 canvas.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();hold();scale(zoom*(e.key==='-'?.85:1.18));return;}if((e.key==='Enter'||e.key===' ')&&centre()!==null){e.preventDefault();const i=hover??centre();selected=i;onSelect?.(entries[i],i);return;}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();hold();if(e.key==='ArrowLeft')yaw-=.24;if(e.key==='ArrowRight')yaw+=.24;if(e.key==='ArrowUp')pitch=clamp(pitch-.24,-Math.PI/2,Math.PI/2);if(e.key==='ArrowDown')pitch=clamp(pitch+.24,-Math.PI/2,Math.PI/2);dirty=true;});
 show(null);draw();frame=requestAnimationFrame(loop);const centre=()=>projectSphere(points,yaw,pitch).at(-1)?.i??null;return {turn(dx,dy){hold();yaw=(yaw+dx)%TAU;pitch=clamp(pitch-dy,-Math.PI/2,Math.PI/2);const i=centre();if(i!==hover){hover=i;show(i);}dirty=true;},press(){const i=hover??centre();if(i===null)return;selected=i;onSelect?.(entries[i],i);},focus(i){const p=points[i];if(!p)return;pause(true);selected=i;hover=null;yaw=-Math.atan2(p.x,p.z);pitch=Math.atan2(p.y,Math.hypot(p.x,p.z));show(i);dirty=true;},stop(){stopped=true;cancelAnimationFrame(frame);}};
}
