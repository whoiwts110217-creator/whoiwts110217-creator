// Reserve the existing rendered paths, not an approximate straight/round path.
// Planar AABBs conservatively cover low foliage, raised bed borders and trunks.
// The small deterministic translation search never consumes landscape PRNG.
export function createGardenClearance(triangles,cell=3){
 const cells=new Map();
 const key=(x,z)=>x+','+z;
 const visit=(x1,x2,z1,z2,fn)=>{
  for(let x=Math.floor(x1/cell);x<=Math.floor(x2/cell);x++)
   for(let z=Math.floor(z1/cell);z<=Math.floor(z2/cell);z++)if(fn(key(x,z)))return true;
  return false;
 };
 for(let i=0;i+8<triangles.length;i+=9){
  const x=[triangles[i],triangles[i+3],triangles[i+6]],z=[triangles[i+2],triangles[i+5],triangles[i+8]];
  const axes=x.map((v,j)=>[z[(j+1)%3]-z[j],v-x[(j+1)%3]]);
  const row={axes:axes.map(([a,b])=>{const p=x.map((v,j)=>a*v+b*z[j]);return [a,b,Math.min(...p),Math.max(...p)];}),x1:Math.min(...x),x2:Math.max(...x),z1:Math.min(...z),z2:Math.max(...z)};
  visit(row.x1,row.x2,row.z1,row.z2,k=>{const list=cells.get(k)||[];list.push(row);cells.set(k,list);});
 }
 function intersects(x,z,rx,rz){
  return visit(x-rx,x+rx,z-rz,z+rz,k=>(cells.get(k)||[]).some(t=>
   x+rx>=t.x1&&x-rx<=t.x2&&z+rz>=t.z1&&z-rz<=t.z2&&t.axes.every(([a,b,lo,hi])=>{
    const p=a*x+b*z,r=Math.abs(a)*rx+Math.abs(b)*rz;return p+r>=lo&&p-r<=hi;
   })));
 }
 function place(x,z,rx,rz,allowed=()=>true){
  const ok=(xx,zz)=>!intersects(xx,zz,rx,rz)&&allowed(xx,zz,rx,rz);
  if(ok(x,z))return [x,z];
  // Nearest legal position, in quarter-meter annuli; deterministic ties.
  for(let i=1;i<=40;i++){const r=i*.25,n=Math.max(12,Math.ceil(2*Math.PI*r/.25));for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n,xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;if(ok(xx,zz))return [xx,zz];
  }}
  return null;
 }
 return {intersects,place};
}
export const overlaps=(x,z,rx,rz,q)=>x+rx>q.x-q.rx&&x-rx<q.x+q.rx&&z+rz>q.z-q.rz&&z-rz<q.z+q.rz;
