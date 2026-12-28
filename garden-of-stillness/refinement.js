// Small deterministic helpers. No analytics, network calls, or account data.
export function clearCameraDistance(x,z,yaw,desired,canOccupy){
 const sx=Math.sin(yaw),sz=Math.cos(yaw);let clear=0;for(let d=.25;d<=desired+.001;d+=.25){
   if(!canOccupy(x+sx*d,z+sz*d))break;
   clear=d;
 }
 return clear;
}
export function chooseDetailVisitors(visible,max=8){
 // Prefer the nearest visitors, retaining a modest hysteresis for already loaded actors.
 return visible.slice().sort((a,b)=>(a.d-(a.model?.group.visible?.65:0))-(b.d-(b.model?.group.visible?.65:0))).slice(0,max);
}
export function makeFrameMeter(max=120){
 let frames=[];return {add(ms){if(Number.isFinite(ms)&&ms>=10&&ms<=5000){frames.push(ms);if(frames.length>max)frames.shift();}},reset(){frames=[];},snapshot(){if(frames.length<10)return null;let sorted=frames.slice().sort((a,b)=>a-b),total=frames.reduce((s,v)=>s+v,0);return {frames:frames.length,fps:Math.round(1000*frames.length/total),p95Ms:Math.round(sorted[Math.min(sorted.length-1,Math.floor(sorted.length*.95))]),stalls:frames.filter(ms=>ms>=500).length};}};
}
export function makeRectIndex(rects,cell=4){
 const buckets=new Map();
 const k=(x,z)=>x+':'+z;
 for(const r of rects){
  const a=Math.floor(r.x1/cell),b=Math.floor(r.x2/cell),c=Math.floor(r.z1/cell),d=Math.floor(r.z2/cell);
  for(let x=a;x<=b;x++)for(let z=c;z<=d;z++){const key=k(x,z);let list=buckets.get(key);if(!list)buckets.set(key,list=[]);list.push(r);}
 }
 return {hit(x,z,rad=.23){
  for(let i=Math.floor((x-rad)/cell);i<=Math.floor((x+rad)/cell);i++)
   for(let j=Math.floor((z-rad)/cell);j<=Math.floor((z+rad)/cell);j++){
    const list=buckets.get(k(i,j));if(list?.some(s=>x>s.x1-rad&&x<s.x2+rad&&z>s.z1-rad&&z<s.z2+rad))return true;
   }return false;
 }};
}
// Convert only explicitly listed stationary opaque meshes, preserving exact matrices,
// materials, shadow flags, and all collision data outside the rendering graph.
export function batchOpaqueMeshes(T,scene,objects){
 scene.updateMatrixWorld(true);let groups=new Map();
 for(const o of objects){
  if(!o?.isMesh||o.isInstancedMesh||!o.parent||Array.isArray(o.material)||o.material?.transparent||!o.visible)continue;
  const k=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder].join(':');let g=groups.get(k);if(!g)groups.set(k,g=[]);g.push(o);
 }
 let before=0,after=0;const inv=new T.Matrix4().copy(scene.matrixWorld).invert(),matrix=new T.Matrix4();
 for(const list of groups.values()){before+=list.length;if(list.length===1){after++;continue;}const first=list[0],mesh=new T.InstancedMesh(first.geometry,first.material,list.length);mesh.name='Static architectural detail';mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;mesh.renderOrder=first.renderOrder;list.forEach((o,i)=>{mesh.setMatrixAt(i,matrix.multiplyMatrices(inv,o.matrixWorld));});mesh.computeBoundingSphere();scene.add(mesh);for(const o of list)o.removeFromParent();after++;}
 return {before,after};
}
export function movementDefaults(raw){const p=Number(raw?.pace),s=Number(raw?.sensitivity);return {pace:[.65,.8,1].includes(p)?p:1,sensitivity:Number.isFinite(s)&&s>=.5&&s<=2.2?s:1};}
// Cloud positions loop beyond both sides of the playable island.
export function wrapCloudX(x,t,edge=340){return ((x+t*.35+edge)%(2*edge)+2*edge)%(2*edge)-edge;}

// Preserve every instance and its transform. Only distant foliage geometry changes.
export function distantFoliageDetail(distance,quality,adaptive,wasSimplified=false,aerial=false){
 if(aerial||quality==='sharp'||(quality==='retro'&&adaptive>=.8))return false;
 const cutoff=quality==='battery'?32:44;
 return Number.isFinite(distance)&&distance>cutoff+(wasSimplified?-7:7);
}

export function applyFoliageDetail(meshes,full,low,position,quality,adaptive,aerial){
 let simplified=0,total=0;
 for(const o of meshes){
  const b=o.boundingSphere;
  const distance=Math.max(0,position.distanceTo(b.center)-b.radius);
  const simplify=distantFoliageDetail(distance,quality,adaptive,o.geometry===low,aerial);
  const g=simplify?low:full;if(o.geometry!==g)o.geometry=g;
  if(simplify)simplified+=o.count;total+=o.count;
 }
 return {simplified,total};
}

// Tiny outdoor geometry can be less than a pixel from afar. Omit only its
// draw, retaining all spatial data, and restore precisely when approached.
export function distantMicroHidden(distance,quality,adaptive,wasHidden=false,aerial=false){
 if(aerial||quality==='sharp'||(quality==='retro'&&adaptive>=.72))return false;
 const cutoff=quality==='battery'?29:42;
 return Number.isFinite(distance)&&distance>cutoff+(wasHidden?-5:5);
}
export function applyMicroDetail(meshes,position,quality,adaptive,aerial){
 let hidden=0,total=0;
 for(const {mesh,count} of meshes){const b=mesh.boundingSphere,d=Math.max(0,position.distanceTo(b.center)-b.radius);
  const omit=distantMicroHidden(d,quality,adaptive,mesh.count===0,aerial);
  mesh.count=omit?0:count;if(omit)hidden+=count;total+=count;
 }
 return {hidden,total};
}

// Orbit height follows look direction (down = higher, up = lower). Sample the
// terrain along the existing wall-safe horizontal camera path and stay above
// it, including on raised entrances, slopes and benches.
export function thirdPersonView({x,z,y,yaw,pitch,inside,canOccupy,groundAt}){
 const back=clearCameraDistance(x,z,yaw,inside?2.8:4.7,canOccupy);
 if(back<=.8)return {third:false,back,x,z,y:y+1.64};
 const sx=Math.sin(yaw),sz=Math.cos(yaw),cx=x+sx*back,cz=z+sz*back;
 let floor=groundAt(cx,cz);
 for(let d=.25;d<back;d+=.25)floor=Math.max(floor,groundAt(x+sx*d,z+sz*d));
 const altitude=Math.max(floor+1.45,y+(inside?2.15:2.65)-pitch*(inside?.9:2));
 const fx=-sx*Math.cos(pitch),fz=-sz*Math.cos(pitch),tx=x+fx*2,tz=z+fz*2;
 return {third:true,back,x:cx,y:altitude,z:cz,targetX:tx,targetY:Math.max(groundAt(tx,tz)+.17,y+1.23+Math.sin(pitch)*2),targetZ:tz};
}

// Lock only explicitly stationary subtrees, after their final positioning.
// Instance buffers and shader uniforms remain independently animatable. A
// frozen node must never be reparented or moved at runtime.
export function freezeStaticTransforms(scene,roots){
 scene.updateMatrixWorld(true);
 const unique=new Set();
 for(const root of roots)root.traverse(o=>unique.add(o));
 for(const o of unique){o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;o.matrixWorldNeedsUpdate=false;}
 return unique.size;
}

// The built-in bounding-sphere test is conservative but catches many false
// positives for flat garden beds/paving. Add a tighter world-space AABB test
// only for sufficiently large, non-shadow-casting, immutable scenery batches.
// The original sphere test is still enabled; no geometry, quality, colors,
// interaction data, shadows or small-batch visibility rules are changed.
export function createStaticBoxCull(T,meshes,minCount=64){
 const items=[];
 for(const mesh of meshes){
  if(!mesh?.isInstancedMesh||mesh.castShadow||mesh.count<minCount)continue;
  mesh.computeBoundingBox();if(!mesh.boundingBox||mesh.boundingBox.isEmpty())continue;
  mesh.updateWorldMatrix(true,false);
  items.push({mesh,box:mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld)});
 }
 const frustum=new T.Frustum(),projection=new T.Matrix4();
 return {count:items.length,update(camera){
  camera.updateWorldMatrix(true,false);
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  let hidden=0;
  for(const {mesh,box} of items){const visible=frustum.intersectsBox(box);if(!visible)hidden++;if(mesh.visible!==visible)mesh.visible=visible;}
  return hidden;
 }};
}
