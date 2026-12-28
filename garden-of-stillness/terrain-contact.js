// Ground contact follows the actual rendered terrain triangles, not a separate
// idealized continuous surface. Only world contact sampling changes; the island
// geometry, seed, coastline, water and colors stay exactly as authored.
export function createTerrainHeightSampler(vertices,fallback=()=>null,cell=4){
 const grid=new Map(),rows=[];
 for(let i=0;i+8<vertices.length;i+=9){
  const ax=vertices[i],ay=vertices[i+1],az=vertices[i+2],bx=vertices[i+3],by=vertices[i+4],bz=vertices[i+5],cx=vertices[i+6],cy=vertices[i+7],cz=vertices[i+8];
  const ux=bx-ax,uz=bz-az,vx=cx-ax,vz=cz-az,det=ux*vz-uz*vx;if(Math.abs(det)<1e-9)continue;
  const row={ax,ay,az,ux,uz,vx,vz,dy1:by-ay,dy2:cy-ay,inv:1/det},id=rows.push(row)-1;
  for(let gx=Math.floor(Math.min(ax,bx,cx)/cell);gx<=Math.floor(Math.max(ax,bx,cx)/cell);gx++)for(let gz=Math.floor(Math.min(az,bz,cz)/cell);gz<=Math.floor(Math.max(az,bz,cz)/cell);gz++){
   const key=gx+','+gz;let list=grid.get(key);if(!list){list=[];grid.set(key,list);}list.push(id);
  }
 }
 return (x,z)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z))return fallback(x,z);
  let found=null;
  for(const id of grid.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[]){
   const r=rows[id],dx=x-r.ax,dz=z-r.az,u=(dx*r.vz-dz*r.vx)*r.inv,v=(r.ux*dz-r.uz*dx)*r.inv;
   if(u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7){const y=r.ay+u*r.dy1+v*r.dy2;if(found===null||y>found)found=y;}
  }
  return found===null?fallback(x,z):found;
 };
}
// Densify the existing ribbon outline rather than replacing or widening paths.
// Small triangles hug the real faceted land; the material and UV direction remain.
export function terrainRibbon(points,width,height,{lift=.065,spacing=.62}={}){
 const edges=points.map((p,i)=>{
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1,ox=-dz/len*width/2,oz=dx/len*width/2;
  return [[p[0]-ox,p[1]-oz],[p[0]+ox,p[1]+oz]];
 });
 const rows=[],cols=Math.max(1,Math.ceil(width/spacing)),positions=[],uv=[],indices=[],triangles=[];
 for(let i=0;i<edges.length-1;i++){
  const a=edges[i],b=edges[i+1],n=Math.max(1,Math.ceil(Math.max(Math.hypot(b[0][0]-a[0][0],b[0][1]-a[0][1]),Math.hypot(b[1][0]-a[1][0],b[1][1]-a[1][1]))/spacing));
  for(let k=0;k<n;k++){const t=k/n;rows.push({l:[a[0][0]+(b[0][0]-a[0][0])*t,a[0][1]+(b[0][1]-a[0][1])*t],r:[a[1][0]+(b[1][0]-a[1][0])*t,a[1][1]+(b[1][1]-a[1][1])*t],v:(i+t)*.3});}
 }
 const end=edges.at(-1);if(end)rows.push({l:end[0],r:end[1],v:(edges.length-1)*.3});
 for(const row of rows)for(let j=0;j<=cols;j++){let t=j/cols,x=row.l[0]+(row.r[0]-row.l[0])*t,z=row.l[1]+(row.r[1]-row.l[1])*t;positions.push(x,height(x,z)+lift,z);uv.push(t,row.v);}
 for(let i=1;i<rows.length;i++)for(let j=0;j<cols;j++){
  let a=(i-1)*(cols+1)+j,b=i*(cols+1)+j;indices.push(a,b,a+1,a+1,b,b+1);
 }
 // Important to use the actual path's triangulated height for player feet.
 for(const j of indices)triangles.push(positions[j*3],positions[j*3+1],positions[j*3+2]);
 return {positions,uv,indices,triangles,rows:rows.length,cols};
}
export function lampFootprint(x,z){return {x1:x-.31,x2:x+.31,z1:z-.31,z2:z+.31};}
export function footedTrunk({x,z,height,radius,ground}){
 const top=ground(x,z)+height*.64;
 let bottom=ground(x,z);
 for(let i=0;i<8;i++){let a=i*Math.PI/4;bottom=Math.min(bottom,ground(x+Math.cos(a)*radius,z+Math.sin(a)*radius));}
 bottom-=.055;return {y:(top+bottom)/2,height:top-bottom};
}
// All components share the original instanced palette; no new light sources,
// postprocessing, sound, or heavy effects. Six lanterns gain readable metalwork.
export function buildPathLamp({x,z,ground,inst,geo,materials:m,solid}){
 const y=ground(x,z),add=(g,ma,dx,dy,dz,sx,sy,sz,ry=0,col=null)=>inst(g,ma,x+dx,y+dy,z+dz,sx,sy,sz,ry,0,0,col,false);
 add(geo.cyl,m.darkstone,0,.13,0,.31,.29,.31);
 add(geo.cyl,m.trim,0,.285,0,.255,.075,.255);
 add(geo.cyl,m.iron,0,1.28,0,.052,1.96,.052);
 add(geo.cyl,m.iron,0,.39,0,.105,.19,.105);
 add(geo.cyl,m.gold,0,.51,0,.078,.055,.078);
 add(geo.cyl,m.gold,0,2.20,0,.09,.06,.09);
 add(geo.box,m.iron,0,2.27,0,.37,.12,.37);
 add(geo.box,m.white,0,2.48,0,.24,.37,.24,0,0xffdf9a);
 for(const dx of [-.136,.136])for(const dz of [-.136,.136])add(geo.box,m.iron,dx,2.48,dz,.032,.35,.032);
 add(geo.box,m.iron,0,2.61,0,.32,.026,.32);
 add(geo.cone,m.iron,0,2.77,0,.32,.26,.32,Math.PI/4);
 add(geo.cyl,m.gold,0,2.93,0,.035,.07,.035);
 add(geo.sphere,m.gold,0,2.99,0,.046,.050,.046);
 const b=lampFootprint(x,z);solid(b.x1,b.x2,b.z1,b.z2);
}
