// Each world control owns one pointer at a time. Independent fingers may move,
// look and run together, but an unrelated finger cannot replace or release one.
export function bindWorldPointers({canvas,stick,run,enabled,canTap=()=>true,onLook,onTap,onStick,onRun,onClear}){
 const active=new Map();
 function finish(control,event,allowTap=false){
  const state=active.get(control);
  if(!state||(event&&event.pointerId!==state.id))return false;
  active.delete(control); // lostpointercapture may fire on release; ignore it.
  try{if(state.el.hasPointerCapture(state.id))state.el.releasePointerCapture(state.id);}catch{}
  if(control==='stick')onStick(null);
  if(control==='run')onRun(false);
  if(control==='look'&&allowTap&&enabled(control)&&canTap()&&state.travel<7&&Math.hypot(event.clientX-state.startX,event.clientY-state.startY)<7)onTap(event);
  return true;
 }
 function bind(control,el,onStart,onMove){
  el.addEventListener('pointerdown',e=>{
   if(!enabled(control)||e.button!==0||active.has(control)||[...active.values()].some(s=>s.id===e.pointerId))return;
   const s={id:e.pointerId,el,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,travel:0};
   try{el.setPointerCapture(e.pointerId);}catch{return;}
   active.set(control,s);
   e.preventDefault();
   onStart?.(e);
  });
  el.addEventListener('pointermove',e=>{
   const s=active.get(control);if(!s||s.id!==e.pointerId)return;
   if(!enabled(control)){finish(control,e);return;}
   const dx=e.clientX-s.x,dy=e.clientY-s.y;
   s.travel+=Math.hypot(dx,dy);s.x=e.clientX;s.y=e.clientY;
   onMove?.(e,dx,dy);
  });
  el.addEventListener('pointerup',e=>finish(control,e,true));
  el.addEventListener('pointercancel',e=>finish(control,e));
  el.addEventListener('lostpointercapture',e=>finish(control,e));
 }
 bind('look',canvas,()=>canvas.focus({preventScroll:true}),(_e,dx,dy)=>onLook(dx,dy));
 bind('stick',stick,onStick,onStick);
 bind('run',run,()=>onRun(true));
 return {clear(){for(const control of [...active.keys()])finish(control);onClear();}};
}
