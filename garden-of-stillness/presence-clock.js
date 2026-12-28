// Project server-timed visual events with a monotonic browser clock.
// Slower packet delivery must not jump an angel or visitor backward.
export function createPresenceClock(clock=()=>performance.now()){
 let server=null,local=0;
 return {
  sync(serverTime){
   if(!Number.isFinite(serverTime))return;
   const now=clock(),estimate=server===null?serverTime:server+Math.max(0,now-local);
   server=Math.max(serverTime,estimate);local=now;
  },
  now(){return server===null?0:server+Math.max(0,clock()-local);},
  reset(){server=null;local=0;}
 };
}
