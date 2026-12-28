// Adapted from the timestamped playback principle in Poho: use the actual
// accepted pose cadence instead of letting identical polls restart an infinite
// easing tail. Never predict outside acknowledged endpoints or cross floors.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function shortAngularDelta(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}
export const poseStamp=(p,serverTime)=>Number.isFinite(serverTime)&&Number.isFinite(p?.poseAgeMs)&&p.poseAgeMs>=0&&p.poseAgeMs<=15000?serverTime-p.poseAgeMs:null;
const pose=p=>({x:p.x,z:p.z,yaw:p.yaw,level:p.level,seated:!!p.seated,...(p.level==='flight'&&Number.isFinite(p.flightY)?{flightY:p.flightY}:{})});
const motionDistance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.level==='flight'&&b.level==='flight'?(a.flightY??0)-(b.flightY??0):0));
export function createRemoteMotionTrack(initial,initialStamp){
 let stamp=initialStamp,from=pose(initial),to=pose(initial),shown=pose(initial),span=0,elapsed=0;
 return {
  accept(next,t){
   if(!Number.isFinite(t)||t<stamp)return false;
   if(t===stamp)return true;
   const gap=t-stamp;stamp=t;const target=pose(next),dist=motionDistance(target,to),angle=Math.abs(shortAngularDelta(to.yaw,target.yaw));
   if(target.level!==to.level||target.seated!==to.seated||motionDistance(target,shown)>(target.level==='flight'?26:10)){from=to=shown=target;span=elapsed=0;return true;}
   if(dist<1e-7&&angle<1e-7)return true; // repeated snapshots do not restart motion
   from={...shown};to=target;elapsed=0;
   span=clamp(gap*.001*.92,.12,.75);
   return true;
  },
  advance(dt,metadata={}){
   elapsed=Math.min(span,elapsed+Math.max(0,Number.isFinite(dt)?dt:0));
   const f=span>0?elapsed/span:1,remaining=motionDistance(to,shown);
   shown={...to,x:from.x+(to.x-from.x)*f,z:from.z+(to.z-from.z)*f,yaw:from.yaw+shortAngularDelta(from.yaw,to.yaw)*f,...(to.level==='flight'?{flightY:(from.flightY??to.flightY)+((to.flightY??0)-(from.flightY??to.flightY))*f}:{})};
   if(f>=1)shown={...to};
   return {...metadata,...shown,walking:!shown.seated&&f<1&&remaining>.06};
  },
  reset(next,t){stamp=t;from=to=shown=pose(next);span=elapsed=0;},
  get stamp(){return stamp;}
 };
}
// Modestly reduce nearby idle polling only in small gatherings; the 64-seat
// ceiling and server-side request throttle remain unchanged.
export function presencePollDelay(near,state,count){return near?(count<=8?340:420):state==='restricted'?10000:state==='closed'?5000:1800;}
