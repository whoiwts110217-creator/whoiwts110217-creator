// A bounded local detour for a visitor who explicitly chose to follow.
// This is independent of the guide. It never crosses floors or starts a follow.
import {followEligible,followStep,FOLLOW_GAP} from './social-follow.js';
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const STEP=.40, SAMPLE=.12, LIMIT=950, EXTRA=4.2;
function line(a,b,clear){
 const n=Math.max(1,Math.ceil(hypot(a,b)/SAMPLE));
 for(let i=1;i<=n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
 return true;
}
export function shortVisitorRoute(a,b,clear){
 if(!followEligible(a,b)||!clear(b.x,b.z))return null;
 if(line(a,b,clear))return [b];
 const direct=hypot(a,b),max=direct+EXTRA;
 const point=(i,j)=>({x:a.x+i*STEP,z:a.z+j*STEP,i,j});
 const key=(i,j)=>i+','+j,origin={...point(0,0),g:0,f:direct,parent:null};
 const open=[origin],best=new Map([[key(0,0),0]]);
 let expanded=0;
 while(open.length&&expanded++<LIMIT){
  open.sort((x,y)=>y.f-x.f);const p=open.pop();
  if(p.g>best.get(key(p.i,p.j))+1e-7)continue;
  // Finish at a normal social distance; target must be visible from this point.
  if(hypot(p,b)<=FOLLOW_GAP&&line(p,b,clear)){
   const route=[];for(let q=p;q.parent;q=q.parent)route.unshift({x:q.x,z:q.z});
   route.push(b);
   // Straighten the grid corners only where the entire swept segment is free.
   const smooth=[];let start=a;
   for(let i=0;i<route.length;){let j=route.length-1;while(j>i&&!line(start,route[j],clear))j--;smooth.push(route[j]);start=route[j];i=j+1;}
   return smooth;
  }
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const q=point(p.i+di,p.j+dj),g=p.g+STEP*Math.hypot(di,dj),f=g+hypot(q,b),k=key(q.i,q.j);
   if(f>max||g>=(best.get(k)??Infinity)||!line(p,q,clear))continue;
   best.set(k,g);open.push({...q,g,f,parent:p});
  }
 }
 return null;
}
export function createVisitorNavigator(){
 let route=null,goal=null,elapsed=1,level=null;
 return {
  reset(){route=null;goal=null;elapsed=1;level=null;},
  step(a,b,dt,{mutual=false,pairSign=1,clear=()=>true}={}){
   if(!followEligible(a,b)||!clear(b.x,b.z)){this.reset();return null;}
   if(level!==a.level){this.reset();level=a.level;}
   elapsed+=dt;
   if(line(a,b,clear)){
    route=null;goal=null;elapsed=1;
    const q=followStep(a,b,dt,{mutual,pairSign,clear:(x,z)=>line(a,{x,z},clear)});
    return q;
   }
   if(!route||elapsed>=.45&&(hypot(goal,b)>.65||elapsed>=1.1)){
    route=shortVisitorRoute(a,b,clear);goal={x:b.x,z:b.z};elapsed=0;
   }
   if(!route)return null;
   while(route.length>1&&hypot(a,route[0])<.11)route.shift();
   // A chair can move between route calculations. Never trust an old segment.
   if(!line(a,route[0],clear)){route=shortVisitorRoute(a,b,clear);goal={x:b.x,z:b.z};elapsed=0;if(!route)return null;}
   const p=route[0],d=hypot(a,p);
   if(d<.01)return {dx:0,dz:0,yaw:a.yaw,dance:false};
   const step=Math.min(d,2.6*dt),dx=(p.x-a.x)/d*step,dz=(p.z-a.z)/d*step;
   if(!line(a,{x:a.x+dx,z:a.z+dz},clear))return null;
   return {dx,dz,yaw:Math.atan2(-dx,-dz),dance:false,detour:true};
  }
 };
}
