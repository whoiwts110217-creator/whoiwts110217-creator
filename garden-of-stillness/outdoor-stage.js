// A compact, open-air dark-wood worship pavilion. The rear garden's existing
// central path, flower beds and 25m circular walk remain untouched.
export const OUTDOOR_STAGE={x:-5.75,z:-21,width:5.2,depth:2.3,deckTop:.06};
export const OUTDOOR_STAGE_INSPECTION={name:'Outdoor worship stage',kind:'stage',x:-5.75,z:-22.37,r:3};
export const OUTDOOR_STAGE_COLLISIONS=[
 // Rear timber screen; open stage front remains traversable.
 {x1:-8.23,x2:-3.27,z1:-20.22,z2:-19.85},
 // Separate front support posts, away from the center aisle.
 {x1:-8.30,x2:-7.99,z1:-22.10,z2:-21.79},
 {x1:-3.51,x2:-3.20,z1:-22.10,z2:-21.79},
 // Lectern and acoustic instruments at the edges, not in the middle.
 {x1:-8.03,x2:-7.39,z1:-21.35,z2:-20.61},
 {x1:-4.12,x2:-3.52,z1:-21.25,z2:-20.61}
];
export function buildOutdoorStage({ground,inst,geo,materials:m,solid,plaque,base=1}){
 const {x,z,width:w,depth:d}=OUTDOOR_STAGE,y=ground(x,z);
 let count=0;
 const add=(g,ma,xx,yy,zz,sx,sy,sz,ry=0,rx=0,rz=0,col=null,shadow=false)=>{inst(g,ma,x+xx,y+yy,z+zz,sx,sy,sz,ry,rx,rz,col,shadow);count++;};
 const box=(xx,yy,zz,sx,sy,sz,ma=m.darkwood,ry=0,rx=0,rz=0,col=null,shadow=true)=>add(geo.box,ma,xx,yy,zz,sx,sy,sz,ry,rx,rz,col,shadow);
 const cyl=(xx,yy,zz,r,h,ma=m.iron)=>add(geo.cyl,ma,xx,yy,zz,r,h,r,0,0,0,null,false);
 // Ground-hugging deck, beveled lip and individually textured planks. Its
 // upper surface is only 6cm above flat terrain, no jump or height patch needed.
 box(0,.012,0,w,.096,d,m.darkwood);
 for(let j=0;j<18;j++)box(-w/2+(j+.5)*w/18,.052,0,w/18-.012,.018,d-.035,m.wood,0,0,0,j%3===0?0x88745e:0x6c5948,false);
 box(0,.035,-d/2+.035,w,.065,.07,m.wood,0,0,0,0x725b42);
 // Four posts, capped at their feet and under a timber-frame pergola.
 for(let s of [-1,1])for(let t of [-1,1]){
  const xx=s*2.39,zz=t*.98;box(xx,1.50,zz,.235,2.94,.235);
  box(xx,.16,zz,.34,.18,.34,m.darkstone);box(xx,2.87,zz,.30,.13,.30,m.wood);
  box(xx-s*.16,2.55,zz,.12,.68,.16,m.wood,0,0,s*.66,0x7c674e);
 }
 for(let t of [-1,1])box(0,3.01,t*.98,w,.19,.21,m.wood,0,0,0,0x624b38);
 for(let s of [-1,1])box(s*2.39,3.01,0,.21,.19,d,m.darkwood);
 for(let j=0;j<12;j++)box(-2.45+j*(4.90/11),3.18,0,.13,.15,d,m.wood,0,0,0,0x705940);
 // Screen gives a handsome warm backing while gaps admit daylight and views.
 for(let j=0;j<20;j++)box(-2.38+j*.25,1.04,.98,.12,1.91,.12,m.darkwood,0,0,0,null,false);
 for(let h of [.27,1.88])box(0,h,.98,5.04,.12,.17,m.wood,0,0,0,0x786149);
 // Large simple wooden cross picked out in mellow brass; front faces woodland.
 box(0,2.12,.795,.16,1.32,.18,m.gold);box(0,2.31,.795,.85,.16,.18,m.gold);
 // Low lectern on one flank, an upright acoustic guitar stand on the other.
 box(-1.94,.47,.02,.52,.82,.44,m.wood,0,0,0,0x644c38);box(-1.94,.96,.02,.68,.13,.52,m.darkwood,0,-.18);
 box(-1.94,1.055,.015,.37,.035,.26,m.white,0,-.18,0,null,false);box(-1.94,1.083,.015,.018,.010,.24,m.gold,0,-.18,0,null,false);
 function guitar(xx,zz){
  add(geo.sphere,m.wood,xx,.56,zz,.20,.28,.08,0,0,0,0xc6a06a,true);
  add(geo.sphere,m.wood,xx,.78,zz,.16,.20,.07,0,0,0,0xc6a06a,true);
  add(geo.low,m.darkwood,xx,.75,zz-.079,.064,.064,.014);
  box(xx,1.05,zz,.07,.47,.06,m.darkwood);box(xx,1.28,zz,.11,.13,.06,m.wood);
  box(xx,.51,zz-.08,.16,.035,.025,m.darkwood);box(xx,.29,zz,.065,.45,.065,m.iron);
  for(let s of [-1,1])box(xx+s*.12,.10,zz,.25,.055,.12,m.iron,0,0,s*.14,null,false);
 }
 guitar(1.92,.12);
 // Two unlit decorative lantern housings and a compact microphone stand,
 // no sound, motor, media, or new scripts.
 for(let s of [-1,1]){box(s*2.08,2.82,.98,.23,.12,.23,m.iron);box(s*2.08,2.66,.98,.15,.24,.15,m.white);box(s*2.08,2.50,.98,.22,.08,.22,m.iron);}
 cyl(0,.54,.44,.022,.95);add(geo.sphere,m.iron,0,1.055,.38,.058,.10,.067,0,-.40,0);
 box(0,.065,.44,.36,.04,.22,m.iron,0,0,0,null,false);
 for(const r of OUTDOOR_STAGE_COLLISIONS)solid(r.x1,r.x2,r.z1,r.z2);
 // Microphone has a slender shaft, but the base should not trip visitors.
 solid(x-.20,x+.20,z+.29,z+.59);
 plaque(x,y-base+2.78,z-.999,1.52,.37,['GARDEN PRAISE','Psalm 100:2'],Math.PI);
 return {instanceCount:count,inspection:OUTDOOR_STAGE_INSPECTION};
}
