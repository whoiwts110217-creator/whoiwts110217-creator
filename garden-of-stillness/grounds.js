// The actual entrance step surfaces are shared by the meshes and the
// character-height sampler. Horizontal guide positions/decisions never change.
export const PORCH=[
 {x:0,z:15.2,w:5.6,d:1,top:.19,h:.18},
 {x:0,z:14,w:5,d:2.8,top:.34,h:.22}
];
export function entranceHeight(x,z){
 let top=0;for(const s of PORCH)if(Math.abs(x-s.x)<=s.w/2&&Math.abs(z-s.z)<=s.d/2)top=Math.max(top,s.top);return top;
}
export function churchGroundOffset(x,z){
 const inside=Math.abs(x)<6.2&&z>-12.7&&z<12.7;
 return Math.max(entranceHeight(x,z),inside?(z<-5.8?.62:.31):0);
}
// Face into the garden and place the approach directly in front of the
// bench, on clear turf instead of the flower bed. All six benches remain.
export const GARDEN_BENCHES=[
 {x:-10.5,z:18,yaw:Math.PI/2,name:'Garden bench'},
 {x:10.5,z:18,yaw:-Math.PI/2,name:'Garden bench'},
 {x:16.6,z:-14.5,yaw:Math.PI,name:'Quiet garden bench'},
 {x:-16.6,z:-14.5,yaw:Math.PI,name:'Quiet garden bench'},
 {x:27,z:8,yaw:-Math.PI/2,name:'Woodland bench'},
 {x:-27,z:-8,yaw:Math.PI/2,name:'Woodland bench'}
].map(b=>({...b,level:'upper',approachX:b.x-Math.sin(b.yaw)*.9,approachZ:b.z-Math.cos(b.yaw)*.9}));
export function benchBounds(b){
 const w=Math.abs(Math.cos(b.yaw))*.94+Math.abs(Math.sin(b.yaw))*.35,d=Math.abs(Math.sin(b.yaw))*.94+Math.abs(Math.cos(b.yaw))*.35;
 return {x1:b.x-w,x2:b.x+w,z1:b.z-d,z2:b.z+d};
}
export function benchClearance(x,z){
 return GARDEN_BENCHES.some(b=>{const r=benchBounds(b);return x>r.x1-.7&&x<r.x2+.7&&z>r.z1-.7&&z<r.z2+.7||Math.hypot(x-b.approachX,z-b.approachZ)<.9;});
}
// The verse plaque is next to, not directly behind, the sanctuary cross.
export const SCRIPTURE_PLAQUE={x:-2.9,y:3.85,z:-12.55,w:1.95,h:.65};
