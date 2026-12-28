// Optional local-only measurement adapted from Poho's frame profiler.
// CPU submission is not GPU completion; request round trips are not input lag.
// Nothing is persisted or transmitted, including when a visitor copies a result.
const rounded=n=>Math.round(n*10)/10;
function timing(samples){
 if(!samples.length)return null;
 const s=samples.slice().sort((a,b)=>a-b),p=q=>rounded(s[Math.ceil(s.length*q)-1]);
 return Object.freeze({samples:s.length,medianMs:p(.5),p95Ms:p(.95),worstMs:p(1)});
}
const valid=n=>Number.isFinite(n)&&n>=0;
export function createPerformanceCheck(duration=10000){
 let state='idle',frames=[],work=[],draw=[],full=[],motion=[],elapsed=0,profile='',range=null,result=null,skip=false,started=0;
 function reset(){frames=[];work=[];draw=[];full=[];motion=[];elapsed=0;range=null;}
 return {
  get state(){return state;},get result(){return result;},get progress(){return state==='complete'?100:Math.min(100,Math.floor(elapsed/duration*100));},
  start(quality,now=performance.now()){reset();state='running';profile=quality;result=null;skip=true;started=now;},
  interrupt(){if(state==='running'){state='interrupted';reset();}},
  roundTrip(kind,begin,end){if(state==='running'&&valid(begin)&&valid(end)&&begin>=started&&end>=begin&&end-begin<=30000){if(kind==='full')full.push(end-begin);else if(kind==='motion')motion.push(end-begin);}},
  add(ms,width,height,quality,details={}){
   if(state!=='running')return false;
   if(quality!==profile||!Number.isFinite(ms)||ms>5000||ms<=0||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1){this.interrupt();return false;}
   if(skip){skip=false;return false;}
   frames.push(ms);elapsed+=ms;
   if(valid(details.workMs))work.push(details.workMs);if(valid(details.drawMs))draw.push(details.drawMs);
   if(!range)range={minW:width,minH:height,maxW:width,maxH:height};else{range.minW=Math.min(range.minW,width);range.minH=Math.min(range.minH,height);range.maxW=Math.max(range.maxW,width);range.maxH=Math.max(range.maxH,height);}
   if(elapsed<duration)return false;
   const s=timing(frames);
   result=Object.freeze({profile,seconds:rounded(elapsed/1000),frames:frames.length,fps:rounded(frames.length*1000/elapsed),medianMs:s.medianMs,p95Ms:s.p95Ms,worstMs:s.worstMs,over50:frames.filter(v=>v>50).length,stalls:frames.filter(v=>v>=500).length,work:timing(work),draw:timing(draw),full:timing(full),motion:timing(motion),...range});
   state='complete';reset();return true;
  }
 };
}
export function formatPerformanceCheck(r){
 if(!r)return '';
 const res=r.minW===r.maxW&&r.minH===r.maxH?`${r.minW} × ${r.minH}`:`${r.minW} × ${r.minH} to ${r.maxW} × ${r.maxH}`;
 const line=(label,s)=>s?`${label}: ${s.medianMs} ms median · ${s.p95Ms} ms p95 · ${s.worstMs} ms worst (${s.samples} samples)`:`${label}: no samples`;
 return [`Garden device check | ${r.profile} | ${r.seconds}s | ${r.frames} frames | ${r.fps} FPS | rendering ${res}`,`Frame intervals: ${r.medianMs??r.p95Ms} ms median · ${r.p95Ms} ms p95 · ${r.worstMs??r.p95Ms} ms worst · ${r.over50??0} frames > 50 ms · ${r.stalls} stalls ≥ 500 ms`,line('Scene update CPU',r.work),line('Render submission CPU',r.draw),line('Lobby request round trip',r.full),line('Nearby movement round trip',r.motion),'CPU excludes GPU completion. Request round trips are not input delay. Nothing uploaded.'].join('\n');
}
