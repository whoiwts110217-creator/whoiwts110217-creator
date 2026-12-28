import {LIVE_EVENT_PRESETS,isLiveEventPreset} from './live-event-presets.js';
// Relative server time, not local wall clock, drives event expiry.
export function createLiveEventNotice(clock=Date.now){
 let current=null,revision=-1,deadline=0,dismissed=-1;
 function update(value,serverTime){
  if(!value||!Number.isSafeInteger(value.revision)||value.revision<revision||!Number.isFinite(serverTime))return false;
  const e=value.event;
  if(e!==null&&(!e||!isLiveEventPreset(e.preset)||!Number.isSafeInteger(e.startedAt)||!Number.isSafeInteger(e.endsAt)||e.startedAt>serverTime||e.endsAt<=serverTime||e.endsAt-e.startedAt!==LIVE_EVENT_PRESETS[e.preset].duration*1000))return false;
  revision=value.revision;current=e?{...e}:null;deadline=e?clock()+e.endsAt-serverTime:0;return true;
 }
 function get(){if(!current||clock()>=deadline||dismissed===revision)return null;return {...current,revision,...LIVE_EVENT_PRESETS[current.preset],remaining:Math.ceil((deadline-clock())/1000)};}
 function dismiss(expectedRevision=revision){if(expectedRevision!==revision||!get())return false;dismissed=revision;return true;}
 function clear(){current=null;deadline=0;}
 return {update,get,dismiss,clear};
}

// Live invitations cannot open over a safety-critical rescue animation.
// The notice continues aging normally and reappears immediately on landing
// only if its current revision is still active and not locally dismissed.
export function liveEventButtonState(notice,rescuing=false){
 const event=notice.get();return {visible:!!event&&!rescuing,disabled:!!rescuing,label:event?'Live: '+event.title:''};
}
