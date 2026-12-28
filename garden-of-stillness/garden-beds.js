// Rounded, naturally scalloped beds, within the exact earlier rectangular
// footprints. Their area and flower count remain stable; no new random draws.
const SAMPLES=48;
export function bedOutline(a){
 const c=Math.cos(a),s=Math.sin(a),n=3.2;
 const r=(Math.abs(c)**n+Math.abs(s)**n)**(-1/n);
 // Very restrained natural variation, entirely inside original bounds.
 const wave=.974+.024*Math.sin(3*a+.6)*Math.sin(5*a-.35);
 return [c*r*wave,s*r*wave];
}
export function bedFlowerOffset(u,v,w,d){
 const a=Math.atan2(v,u),p=bedOutline(a),f=Math.max(Math.abs(u),Math.abs(v));
 return [p[0]*f*(w/2-.15),p[1]*f*(d/2-.15)];
}
export function roundedBedGeometry(T){
 const p=[0,0,0],ix=[];
 for(let i=0;i<SAMPLES;i++){const [x,z]=bedOutline(i*Math.PI*2/SAMPLES);p.push(x/2,0,z/2);}
 for(let i=0;i<SAMPLES;i++)ix.push(0,1+(i+1)%SAMPLES,i+1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 return g;
}
export function bedEdgeSegments(w,d){
 const n=Math.max(18,Math.ceil(Math.PI*Math.sqrt((w*w+d*d)/2)/.41)),out=[];
 for(let i=0;i<n;i++){
  const a=bedOutline(i*Math.PI*2/n),b=bedOutline((i+1)*Math.PI*2/n),dx=(b[0]-a[0])*w/2,dz=(b[1]-a[1])*d/2;
  out.push({x:(a[0]+b[0])*w/4,z:(a[1]+b[1])*d/4,len:Math.hypot(dx,dz),yaw:Math.atan2(-dz,dx)});
 }
 return out;
}
