// Opt-in device motion. Permission may complete asynchronously after a person
// has pressed Off; an older permission result must never restart measurement.
export function createMotionControl({device=()=>globalThis.DeviceMotionEvent,start=()=>{},stop=()=>{}}={}){
 let revision=0,active=false,pending=null;
 async function enable(){
  if(active)return 'Already enabled for this session';
  if(pending)return pending.promise;
  const api=device();if(!api)return 'Motion sensing is unavailable in this browser.';
  const token=++revision;
  const attempt={token,promise:null};pending=attempt;
  attempt.promise=(async()=>{
   try{
    const granted=typeof api.requestPermission!=='function'||await api.requestPermission()==='granted';
    if(token!==revision)return null;
    if(!granted)return 'Motion permission was not granted.';
    start();active=true;
    return 'Motion enabled; waiting for sensor movement. Steps are estimates and count only while this page is visible.';
   }catch{
    if(token!==revision)return null;
    active=false;stop();return 'Motion permission is unavailable. No steps collected.';
   }finally{if(pending===attempt)pending=null;}
  })();
  return attempt.promise;
 }
 function disable(){revision++;pending=null;active=false;stop();}
 return {enable,disable,get active(){return active;},get pending(){return pending!==null;}};
}
