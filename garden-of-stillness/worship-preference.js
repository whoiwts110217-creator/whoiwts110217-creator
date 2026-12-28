// Each visitor controls only their own browser's original score. No sync or
// server writes. Default music is on, but never try audible autoplay without
// a real user gesture. Explicit Stop survives reload and later interactions.
const ENABLED_KEY='garden-worship-enabled',VOLUME_KEY='garden-worship-volume';
export function createWorshipPreference({storage,audio,refresh=()=>{}}){
 let enabled=true,volume=.36;
 try{
  enabled=storage?.getItem(ENABLED_KEY)!=='off';
  const stored=storage?.getItem(VOLUME_KEY);if(stored!==null&&stored!==undefined&&stored!==''&&Number.isFinite(+stored))volume=Math.max(0,Math.min(1,+stored));
 }catch{}
 audio.setVolume(volume);
 function remember(value){enabled=value===true;try{storage?.setItem(ENABLED_KEY,enabled?'on':'off');}catch{}if(!enabled)audio.stop();}
 function start(){remember(true);refresh();return audio.start();}
 function stop(){remember(false);}
 function gesture({trusted=false,hidden=false,intro=false,stopTarget=false}={}){
  if(!trusted||hidden||intro||stopTarget||!enabled||!audio.needsGesture)return false;
  refresh();audio.start();return true;
 }
 function setVolume(value){volume=Math.max(0,Math.min(1,Number(value)||0));audio.setVolume(volume);try{storage?.setItem(VOLUME_KEY,String(volume));}catch{}}
 return {remember,start,stop,gesture,setVolume,get enabled(){return enabled;},get volume(){return volume;}};
}
