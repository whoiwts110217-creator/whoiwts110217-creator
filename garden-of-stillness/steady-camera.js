// Steady third-person camera. Same framing as thirdPersonView in refinement.js, with two repairs:
//  1. it finds the exact clear distance instead of 25 cm steps, and glides back out rather than popping;
//  2. it does not flicker between first and third person when you stand near a wall.
// Leaves are handled in richer-look.js, which opens a gap in them. Walls always win at once: the view never waits inside a wall for the glide to catch up.
export function createSteadyCamera({glide=4.5,nearest=.8,rejoin=1.2}={}){
 let shown=null,third=false,last=null;
 function wallDistance(x,z,sx,sz,desired,free){
  let clear=0;for(let d=.2;d<desired+.2;d+=.2){const e=Math.min(d,desired);
   if(!free(x+sx*e,z+sz*e)){let a=clear,b=e;for(let i=0;i<5;i++){const m=(a+b)/2;if(free(x+sx*m,z+sz*m))a=m;else b=m;}return a;}clear=e;}
  return clear;
 }
 function view({x,z,y,yaw,pitch,inside,canOccupy,groundAt,dt=1/30}){
  const sx=Math.sin(yaw),sz=Math.cos(yaw),wall=wallDistance(x,z,sx,sz,inside?2.8:4.7,canOccupy);
  const rise=y+(inside?2.15:2.65)-pitch*(inside?.9:2);
  const heightAt=back=>{let floor=groundAt(x+sx*back,z+sz*back);for(let d=.25;d<back;d+=.25)floor=Math.max(floor,groundAt(x+sx*d,z+sz*d));return Math.max(floor+1.45,rise);};
  const target=wall;
  const moved=last&&Math.hypot(x-last.x,z-last.z)>3;last={x,z};
  if(shown===null||moved)shown=target;
  else if(target>shown)shown+=(target-shown)*(1-Math.exp(-dt*glide));
  else shown=target;
  third=wall>(third?nearest:rejoin);
  if(!third){shown=wall;return {third:false,back:wall,x,z,y:y+1.64};}
  const back=Math.max(shown,Math.min(nearest,wall)),cx=x+sx*back,cz=z+sz*back,fx=-sx*Math.cos(pitch),fz=-sz*Math.cos(pitch),tx=x+fx*2,tz=z+fz*2;
  return {third:true,back,x:cx,y:heightAt(back),z:cz,targetX:tx,targetY:Math.max(groundAt(tx,tz)+.17,y+1.23+Math.sin(pitch)*2),targetZ:tz};
 }
 return {view,reset(){shown=null;last=null;third=false;}};
}
