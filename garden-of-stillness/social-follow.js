// Shared visitor-follow rules. Never move another player's client or follow across floors/water.
export const FOLLOW_RANGE=12, PICK_RANGE=7, FOLLOW_GAP=1.85;
export function followEligible(a,b,range=FOLLOW_RANGE){
 return !!a&&!!b&&['upper','lower'].includes(a.level)&&a.level===b.level&&!a.seated&&!b.seated&&b.followAllowed!==false&&Math.hypot(a.x-b.x,a.z-b.z)<=range;
}
export function followSnapshot(rows){
 const known=new Map(rows.map(p=>[p.id,p]));
 return rows.map(p=>{
  const target=known.get(p.follow_target),allowed=!!p.follow_allowed;
  const peer=target&&{...target,followAllowed:!!target.follow_allowed};
  const following=allowed&&target?.id!==p.id&&followEligible(p,peer)?target.id:'';
  const mutual=!!following&&target.follow_target===p.id&&Math.hypot(p.x-target.x,p.z-target.z)<=3.1;
  const {follow_target,follow_allowed,public_alias,...rest}=p;
  return {...rest,alias:/^Visitor [A-F0-9]{8}$/.test(public_alias||'')?public_alias:'Visitor',followAllowed:allowed,following,mutualDance:mutual};
 });
}
export function followStep(a,b,dt,{mutual=false,pairSign=1,clear=()=>true}={}){
 if(!followEligible(a,b))return null;
 const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z);
 if(d<.25){const dx=mutual&&clear(a.x+pairSign*.55*dt,a.z)?pairSign*.55*dt:0;return {dx,dz:0,yaw:pairSign*Math.PI/2,dance:mutual};}
 const ux=x/d,uz=z/d,yaw=Math.atan2(-x,-z);
 if(mutual&&d<=3.1){
  // Take tiny sidesteps in the same orbit direction, correcting the gap.
  const radial=Math.max(-.55,Math.min(.7,(d-FOLLOW_GAP)*.75)),tangent=.48;
  const dx=(ux*radial-uz*tangent)*dt,dz=(uz*radial+ux*tangent)*dt;
  return {dx:clear(a.x+dx,a.z+dz)?dx:0,dz:clear(a.x+dx,a.z+dz)?dz:0,yaw,dance:true};
 }
 const step=Math.min(Math.max(0,d-FOLLOW_GAP),2.6*dt);
 if(step&& !clear(a.x+ux*step,a.z+uz*step))return null;
 return {dx:ux*step,dz:uz*step,yaw,dance:false};
}
