// The cloak interaction is local and optional. Never changes shared guide state.
export const CLOAK_PASSAGE=Object.freeze({book:40,chapter:5,firstVerse:27,lastVerse:34,reference:'Mark 5:27–34'});
export function cloakReach(player,guide,{visible=true,aerial=false,rescue=false,trail=false,walkable=()=>true,max=2.1}={}){
 if(!visible||aerial||rescue||trail||!player||!guide||player.seated||player.level==='stairs'||player.level!==guide.level)return false;
 const dx=guide.x-player.x,dz=guide.z-player.z,d=Math.hypot(dx,dz);
 if(!Number.isFinite(d)||d<.35||d>max)return false;
 // Don't reach across a wall, shelf, aisle obstacle or different floor.
 const n=Math.max(2,Math.ceil(d/.17));
 for(let i=1;i<n;i++)if(!walkable({x:player.x+dx*i/n,z:player.z+dz*i/n,level:player.level}))return false;
 return true;
}
export function cloakVerses(bible){const p=CLOAK_PASSAGE;return bible[p.book]?.c[p.chapter-1]?.slice(p.firstVerse-1,p.lastVerse)||[];}
