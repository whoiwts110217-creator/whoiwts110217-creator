// Build a collision footprint from the original rendered rock triangles.
// Small pebbles remain walkable; the solid portion starts above ankle height.
const STEP=.32, TALL=.48, CELL=4;
const cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
function hull(points){
 const sorted=points.sort((a,b)=>a.x-b.x||a.z-b.z).filter((p,i,s)=>!i||Math.hypot(p.x-s[i-1].x,p.z-s[i-1].z)>1e-7);
 if(sorted.length<3)return [];
 const half=ps=>{let out=[];for(const p of ps){while(out.length>1&&cross(out.at(-2),out.at(-1),p)<=1e-9)out.pop();out.push(p);}return out;};
 return half(sorted).slice(0,-1).concat(half([...sorted].reverse()).slice(0,-1));
}
export function rockFootprint(vertices,{x,y,z,sx,sy,sz,yaw},ground){
 const c=Math.cos(yaw),s=Math.sin(yaw),points=[];let max=-Infinity;
 for(let i=0;i+2<vertices.length;i+=3){
  const px=vertices[i]*sx,pz=vertices[i+2]*sz,X=x+c*px+s*pz,Z=z-s*px+c*pz,Y=y+vertices[i+1]*sy,
   h=Y-ground(X,Z);
  points.push({x:X,z:Z,h});max=Math.max(max,h);
 }
 if(max<TALL)return null;
 const poly=[];
 for(let i=0;i+2<points.length;i+=3){
  const tri=points.slice(i,i+3);
  for(let j=0;j<3;j++){const a=tri[j],b=tri[(j+1)%3];
   if(a.h>=STEP)poly.push(a);
   if((a.h>=STEP)!==(b.h>=STEP)){const t=(STEP-a.h)/(b.h-a.h);poly.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}
  }
 }
 const p=hull(poly);if(p.length<3)return null;
 return {points:p,x1:Math.min(...p.map(v=>v.x)),x2:Math.max(...p.map(v=>v.x)),z1:Math.min(...p.map(v=>v.z)),z2:Math.max(...p.map(v=>v.z)),height:max};
}
function distance(poly,x,z){
 let inside=true,best=Infinity;
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],dx=b.x-a.x,dz=b.z-a.z,px=x-a.x,pz=z-a.z,t=Math.max(0,Math.min(1,(px*dx+pz*dz)/(dx*dx+dz*dz||1)));
  if(dx*pz-dz*px<0)inside=false;
  best=Math.min(best,Math.hypot(px-t*dx,pz-t*dz));
 }
 return inside?-best:best;
}
export function createRockField(rows,ground){
 const rocks=rows.map(r=>rockFootprint(r.vertices,r,ground)).filter(Boolean),buckets=new Map();
 for(const r of rocks)for(let i=Math.floor(r.x1/CELL);i<=Math.floor(r.x2/CELL);i++)for(let j=Math.floor(r.z1/CELL);j<=Math.floor(r.z2/CELL);j++){const k=i+','+j;const a=buckets.get(k)||[];a.push(r);buckets.set(k,a);}
 function penetration(x,z,margin=.23){let depth=0;
  for(let i=Math.floor((x-margin)/CELL);i<=Math.floor((x+margin)/CELL);i++)for(let j=Math.floor((z-margin)/CELL);j<=Math.floor((z+margin)/CELL);j++)for(const r of buckets.get(i+','+j)||[]){
   if(x<r.x1-margin||x>r.x2+margin||z<r.z1-margin||z>r.z2+margin)continue;
   depth=Math.max(depth,margin-distance(r.points,x,z));
  }
  return depth;
 }
 return {rocks,blocked:(x,z)=>penetration(x,z)>1e-7,
  canStep(from,x,z){const next=penetration(x,z);if(next<=1e-7)return true;return !!from&&next<penetration(from.x,from.z)-1e-7;},
  penetration};
}
// Avoid relocating a visitor unless the exact existing shortcut position is blocked.
// A bounded radial search uses actual collision; no scenery changes or teleport to sea.
export function clearRockArrival(x,z,blocked,land,limit=2.5){
 if(!blocked(x,z)&&land(x,z))return {x,z};
 for(let r=.35;r<=limit;r+=.35)for(let i=0;i<24;i++){const a=2*Math.PI*i/24,X=x+r*Math.cos(a),Z=z+r*Math.sin(a);if(land(X,Z)&&!blocked(X,Z))return {x:X,z:Z};}
 return null;
}
