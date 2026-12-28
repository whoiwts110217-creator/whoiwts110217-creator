// Original church-garden arbor. Existing scene's instanced materials/geometry,
// existing plaque reader and no changes to random scenery generation.
export const GARDEN_ARCH={x:0,z:26.5,halfWidth:2.24,depth:1.12,spring:2.65,rise:1.55};
export const GARDEN_ARCH_INSPECTIONS=[
 {name:'The Garden Arbor',x:0,z:27.85,r:1.55,description:'An open garden arch, with flowering vines woven through its timber lattice, welcomes visitors on the approach to the church.',quote:'I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit: for without me ye can do nothing.',ref:'John 15:5 (KJV)'},
 {name:'The enduring word',x:-1.28,z:25.6,r:1.15,description:'The garden blooms and seasons change. This small reflection plaque recalls Isaiah’s words about the enduring word of God.',quote:'The grass withereth, the flower fadeth: but the word of our God shall stand for ever.',ref:'Isaiah 40:8 (KJV)'},
 {name:'A tree by the waters',x:1.28,z:25.6,r:1.15,description:'A quiet plaque near the garden leaves recalls the image of a flourishing tree in the opening Psalm.',quote:'And he shall be like a tree planted by the rivers of water, that bringeth forth his fruit in his season; his leaf also shall not wither; and whatsoever he doeth shall prosper.',ref:'Psalm 1:3 (KJV)'}
];
export function buildGardenArch({ground,inst,geo,materials:m,solid,plaque,base=1}){
 const {x,z,halfWidth:w,depth,spring,rise}=GARDEN_ARCH,y=ground(x,z),D=depth/2;
 let count=0;
 const add=(g,ma,xx,yy,zz,sx,sy,sz,ry=0,rx=0,rz=0,col=null,shadow=false)=>{inst(g,ma,x+xx,y+yy,z+zz,sx,sy,sz,ry,rx,rz,col,shadow);count++;};
 const block=(xx,yy,zz,sx,sy,sz,ma=m.wood,rz=0,shadow=true)=>add(geo.box,ma,xx,yy,zz,sx,sy,sz,0,0,rz,null,shadow);
 // Two modest stone plinths and four timber legs. Only the post footprints are solid.
 for(let s of [-1,1]){
  block(s*w,.15,0,.47,.30,depth+.30,m.darkstone);
  for(let side of [-1,1]){
   block(s*w,1.48,side*D,.22,2.78,.22);
   block(s*w,.43,side*D,.31,.16,.31,m.darkwood);
   block(s*w,2.58,side*D,.28,.14,.28,m.darkwood);
  }
  // The slatted sides support climbing vines without filling the walkway.
  for(let t=.78;t<2.6;t+=.37)block(s*w,t,0,.055,.055,depth+.12,m.darkwood,0,false);
  for(let f of [-1,0,1])block(s*w,1.57,f*D*.58,.045,2.06,.045,m.darkwood,0,false);
  solid(x+s*w-.24,x+s*w+.24,z-D-.15,z+D+.15);
 }
 const pt=a=>[w*Math.cos(a),spring+rise*Math.sin(a)];
 // Smoothly segmented timber arch, with a second matching rib and crosspieces.
 for(let i=0;i<16;i++){
  let a=i*Math.PI/16,b=(i+1)*Math.PI/16,[ax,ay]=pt(a),[bx,by]=pt(b);
  let dx=bx-ax,dy=by-ay,xx=(ax+bx)/2,yy=(ay+by)/2,angle=Math.atan2(-dx,dy),len=Math.hypot(dx,dy);
  for(let side of [-1,1])block(xx,yy,side*D,.16,len+.028,.20,m.wood,angle);
  if(i%2===0)block(xx,yy,0,.11,.11,depth+.20,m.darkwood,0,false);
 }
 // Winding dark green branches on the outside of the timber. Tiny colored
 // instances preserve the existing floral style; no randomized geometry.
 const greens=[0x386f3d,0x538c48,0x649f48,0x397c58,0x85a950],flowers=[0xe79ab9,0xf5d86d,0xf4f0cc,0xc74a68];
 let leaf=(xx,yy,zz,i)=>add(geo.low,m.leaf,xx,yy,zz,.12,.055,.08,.7*i,0,Math.sin(i)*.7,greens[i%greens.length]);
 function bloom(xx,yy,zz,i){for(let k=0;k<5;k++){const a=k*Math.PI*2/5;add(geo.petal,m.flower,xx+Math.cos(a)*.073,yy+Math.sin(a)*.073,zz,.075,.075,.052,0,0,a,flowers[i%flowers.length]);}add(geo.low,m.flower,xx,yy,zz+.035,.045,.045,.04,0,0,0,0xe7b94f);}
 for(let s of [-1,1])for(let j=0;j<22;j++){
  const h=.42+j*.104,xx=s*(w+.14+Math.sin(j*.83)*.11),zz=D+.04*Math.sin(j);
  leaf(xx, h,zz,j);leaf(xx+s*.13,h+.06,zz-.11, j+2);
  if(j%5===1)bloom(xx+s*.08,h+.06,zz+.07,j);
 }
 for(let j=0;j<33;j++){const a=j*Math.PI/32,[xx,yy]=pt(a),side=Math.sin(j*1.17)*.08;
  leaf(xx,yy+.13, D+.05+side,j);leaf(xx,yy+.19,-D-.05-side,j+1);
  if(j%4===1){bloom(xx+.03,yy+.15,D+.11,j);bloom(xx-.05,yy+.14,-D-.10,j+1);}
 }
 // Plaques use the existing world texture and inspection system; their
 // exact verses are surfaced in the reader, not baked into new tiny artwork.
 for(let s of [-1,1])block(s*.40,3.98,D+.05,.035,.41,.035,m.iron,0,false);
 plaque(x,y-base+3.58,z+D+.13,1.14,.38,['THE VINE','John 15:5']);
 plaque(x-w,y-base+1.35,z-D-.16,.58,.43,['THE WORD','Isaiah 40:8'],Math.PI);
 plaque(x+w,y-base+1.35,z-D-.16,.58,.43,['THE TREE','Psalm 1:3'],Math.PI);
 return {instanceCount:count,inspections:GARDEN_ARCH_INSPECTIONS};
}
