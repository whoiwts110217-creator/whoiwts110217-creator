// Ground presentation only: no changes to pathfinding, multiplayer state,
// animation timing, guide decisions, camera, seating or water physics.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const groundLevels=new Set(['upper','lower','stairs']);
const nonstanding=new Set(['pray','prayer','kneel','rest','playkeys','playdrums']);
export function soleSupport(sole,level,positionY){
 // An ellipsoid support point against a locally sampled terrain tangent.
 // Works for tilted jog steps and preserves the original foot proportions.
 sole.updateWorldMatrix(true,false);
 const m=sole.matrixWorld.elements,x=m[12],y=m[13],z=m[14],d=.08;
 const sx=(positionY(x+d,z,level)-positionY(x-d,z,level))/(d*2),sz=(positionY(x,z+d,level)-positionY(x,z-d,level))/(d*2);
 const nx=-clamp(sx,-1.2,1.2),nz=-clamp(sz,-1.2,1.2);
 const q0=nx*m[0]+m[1]+nz*m[2],q1=nx*m[4]+m[5]+nz*m[6],q2=nx*m[8]+m[9]+nz*m[10],len=Math.hypot(q0,q1,q2)||1;
 return {x:x-(m[0]*q0+m[4]*q1+m[8]*q2)/len,y:y-(m[1]*q0+m[5]*q1+m[9]*q2)/len,z:z-(m[2]*q0+m[6]*q1+m[10]*q2)/len};
}
export function groundActor(actor,level,positionY,{visible=true,seated=false,rescue=false,emote=''}={}){
 actor.body.position.y=0;
 if(!visible||seated||rescue||!groundLevels.has(level)||nonstanding.has(emote)||!actor.soleMeshes?.length)return 0;
 let correction=-Infinity;
 for(const sole of actor.soleMeshes){
  const p=soleSupport(sole,level,positionY),ground=positionY(p.x,p.z,level);
  if(Number.isFinite(ground))correction=Math.max(correction,ground-p.y);
 }
 if(!Number.isFinite(correction))return 0;
 // Limit the vertical correction near stairs and discontinuities; preserve the
 // distinctive gait, upper body gestures, and fixed seated/musician alignment.
 const offset=clamp(correction,-.14,.18);actor.body.position.y=offset;return offset;
}
// A small terrain-conforming soft contact shadow for nearby standing actors.
// One reusable dynamic draw, no lights, no timers or shadow-map refresh.
export function createContactShadows(T,scene,positionY,maxActors=10){
 const sides=12,vertsPer=1+sides*2,indicesPer=sides*9;
 const positions=new Float32Array(maxActors*vertsPer*3),opacity=new Float32Array(maxActors*vertsPer),indices=new Uint16Array(maxActors*indicesPer);
 for(let a=0;a<maxActors;a++){let p=a*vertsPer,k=a*indicesPer;
  for(let j=0;j<sides;j++){const n=(j+1)%sides,b=p+1+j,c=p+1+n,d=p+1+sides+j,e=p+1+sides+n;indices.set([p,c,b,b,c,d,c,e,d],k);k+=9;}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
 g.setAttribute('shadowOpacity',new T.BufferAttribute(opacity,1).setUsage(T.DynamicDrawUsage));g.setIndex(new T.BufferAttribute(indices,1));g.setDrawRange(0,0);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,vertexShader:'attribute float shadowOpacity; varying float a; void main(){a=shadowOpacity; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a; void main(){gl_FragColor=vec4(0.12,0.15,0.12,a);}'});
 const mesh=new T.Mesh(g,mat);mesh.name='Soft visitor contact shadows';mesh.frustumCulled=false;mesh.renderOrder=1;mesh.visible=false;scene.add(mesh);
 let previous='',drawn=0;
 const valid=p=>p&&['upper','lower'].includes(p.level)&&!p.seated&&!p.rescue&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 function update(input){
  const sources=input.filter(valid).slice(0,maxActors);
  const key=sources.map(p=>[p.level,Math.round(p.x*40),Math.round(p.z*40)].join(':')).join('|');
  if(key===previous)return drawn;previous=key;drawn=0;
  for(const p of sources){
   const y=positionY(p.x,p.z,p.level);if(!Number.isFinite(y))continue;
   const r=.43,points=[{x:p.x,z:p.z,y,alpha:.24}];let min=y,max=y;
   for(let ring=0;ring<2;ring++)for(let j=0;j<sides;j++){
    const theta=j*Math.PI*2/sides,scale=ring?1:.53,x=p.x+Math.cos(theta)*r*scale,z=p.z+Math.sin(theta)*r*.85*scale,h=positionY(x,z,p.level);
    min=Math.min(min,h);max=Math.max(max,h);points.push({x,z,y:h,alpha:ring?0:.14});
   }
   // Don't draw across a porch riser or stair opening. A missing shadow is
   // better than an unnatural shadow wall on a vertical boundary.
   if(max-min>.18||!Number.isFinite(min)||!Number.isFinite(max))continue;
   const offset=drawn*vertsPer;
   points.forEach((v,i)=>{let k=offset+i;positions.set([v.x,v.y+.018,v.z],k*3);opacity[k]=v.alpha;});drawn++;
  }
  g.setDrawRange(0,drawn*indicesPer);mesh.visible=drawn>0;
  g.attributes.position.needsUpdate=true;g.attributes.shadowOpacity.needsUpdate=true;return drawn;
 }
 return {mesh,update,get count(){return drawn;}};
}
