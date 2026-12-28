// In-memory, local-session inventory. IDs identify item instances, not people.
// Types are registered by the owning feature. No storage, network, or payment.
export function createSessionInventory(){
 const items=new Map(),types=new Set();
 function register(kind){if(typeof kind!=='string'||!kind)return false;types.add(kind);return true;}
 function add(item){if(!item||typeof item.id!=='string'||!item.id||!types.has(item.kind)||items.has(item.id))return false;items.set(item.id,{...item});return true;}
 function get(id){const item=items.get(id);return item?{...item}:null;}
 function remove(id){return items.delete(id);}
 function replace(item){if(!items.has(item?.id)||!types.has(item.kind)||items.get(item.id).kind!==item.kind)return false;items.set(item.id,{...item});return true;}
 return {register,add,get,remove,replace,list:()=>Array.from(items.values(),item=>({...item})),get size(){return items.size;}};
}
// Try a visible clear spot directly ahead, then progressively closer. Reject drops
// when no safe visible location is available; do not leave books under the player.
export function bookDropPosition(player,pass,ground){
 if(!player||!['upper','lower'].includes(player.level))return null;
 // Place diagonally ahead when possible so the third-person avatar does not
 // obscure the copy. Keep it inside immediate pickup reach.
 for(const dist of [2.2,1.85,1.5,.95])for(const side of [.86,-.86,0]){
  const dx=-Math.sin(player.yaw)*dist+Math.cos(player.yaw)*side,dz=-Math.cos(player.yaw)*dist-Math.sin(player.yaw)*side;
  const x=player.x+dx,z=player.z+dz,len=Math.hypot(dx,dz);
  let clear=true;for(let step=.20;step<len;step+=.20){const t=step/len;if(!pass(player.x+dx*t,player.z+dz*t)){clear=false;break;}}
  if(clear&&pass(x,z)){const y=ground(x,z,player.level);if(Number.isFinite(y))return {x,z,y,level:player.level,yaw:player.yaw};}
 }
 return null;
}
