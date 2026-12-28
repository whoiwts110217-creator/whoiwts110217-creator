// One-draw people: welds a finished character into a single skinned mesh that bends at the same joints.
// Same shapes, colours, poses and joint objects, so poseCharacter, groundActor, rescue poses, held
// props and cloak taps keep working untouched. A visitor goes from 51 draw calls to 1, the guide 61 to 3.
// `rigid` holds pieces that must stay separate (pie and book, which appear and vanish).
// `movers` holds pieces the game itself scales or measures (eyes that blink, soles that find the ground).
const shapes=new Map();
const signature=m=>[m.emissive.getHex(),m.emissiveIntensity,m.side].join(':');

export function weldCharacter(T,actor,{rigid=[],movers=[],shapeKey=null}={}){
 const {group}=actor,moving=new Set(movers),apart=new Set(rigid);
 const separate=o=>{for(let q=o;q&&q!==group;q=q.parent)if(apart.has(q))return true;return false;};
 const parts=actor.parts.filter(o=>!separate(o)&&o.geometry?.attributes.position&&o.geometry.attributes.normal);
 if(!parts.length||parts.some(o=>!o.material.isMeshLambertMaterial||o.material.map||o.material.transparent||o.material.vertexColors))return actor;
 // Each piece follows one joint: its parent, or itself when the game moves that piece directly.
 const bones=[],boneIndex=new Map(),indexOf=o=>{if(!boneIndex.has(o)){boneIndex.set(o,bones.length);bones.push(o);}return boneIndex.get(o);};
 const looks=new Map();
 for(const o of parts){o.updateMatrix();const k=signature(o.material);if(!looks.has(k))looks.set(k,[]);looks.get(k).push({o,bone:indexOf(moving.has(o)?o:o.parent)});}
 group.updateMatrixWorld(true);
 const home=group.matrixWorld.clone().invert(),v=new T.Vector3(),toGroup=bones.map(b=>new T.Matrix4().multiplyMatrices(home,b.matrixWorld)),inverses=toGroup.map(m=>m.clone().invert());
 const skeleton=new T.Skeleton(bones,inverses),welded=[],materials=[];
 for(const [look,list] of looks){
  // Positions, normals and joints are the same for everyone of a build; only colours differ.
  const key=shapeKey===null?null:shapeKey+'|'+look;let shape=key&&shapes.get(key);
  if(!shape){
   let verts=0,count=0;for(const {o} of list){const g=o.geometry;verts+=g.attributes.position.count;count+=g.index?g.index.count:g.attributes.position.count;}
   const position=new Float32Array(verts*3),normal=new Float32Array(verts*3),skin=new Uint8Array(verts*4),weight=new Uint8Array(verts*4),index=verts>65535?new Uint32Array(count):new Uint16Array(count),nm=new T.Matrix3(),full=new T.Matrix4();
   let p=0,q=0;
   for(const {o,bone} of list){
    const g=o.geometry,n=g.attributes.position.count;
    full.copy(toGroup[bone]);if(!moving.has(o))full.multiply(o.matrix);nm.getNormalMatrix(full);const flip=full.determinant()<0;
    for(let i=0;i<n;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(full).toArray(position,(p+i)*3);v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize().toArray(normal,(p+i)*3);skin[(p+i)*4]=bone;weight[(p+i)*4]=255;}
    const c=g.index?g.index.count:n,at=i=>p+(g.index?g.index.getX(i):i);
    for(let i=0;i<c;i+=3){index[q++]=at(i);index[q++]=at(i+(flip?2:1));index[q++]=at(i+(flip?1:2));}
    p+=n;
   }
   shape={position:new T.BufferAttribute(position,3),normal:new T.BufferAttribute(normal,3),skinIndex:new T.BufferAttribute(skin,4),skinWeight:new T.BufferAttribute(weight,4,true),index:new T.BufferAttribute(index,1),verts};
   if(key)shapes.set(key,shape);
  }
  const color=new Float32Array(shape.verts*3);let c=0;
  for(const {o} of list)for(let i=0;i<o.geometry.attributes.position.count;i++)o.material.color.toArray(color,3*c++);
  const g=new T.BufferGeometry();for(const a of ['position','normal','skinIndex','skinWeight'])g.setAttribute(a,shape[a]);g.setIndex(shape.index);g.setAttribute('color',new T.BufferAttribute(color,3));
  const first=list[0].o.material,mat=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,emissive:first.emissive.clone(),emissiveIntensity:first.emissiveIntensity,side:first.side});
  const mesh=new T.SkinnedMesh(g,mat);mesh.name='Whole figure';mesh.bind(skeleton,new T.Matrix4());
  // Room for raised arms, kneeling, swimming and dancing, so nobody blinks out at the edge of the screen.
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.85,0),1.7);mesh.boundingBox=null;
  mesh.castShadow=list[0].o.castShadow;mesh.receiveShadow=list[0].o.receiveShadow;
  group.add(mesh);welded.push(mesh);materials.push(mat);
 }
 // Guide keeps hidden reference geometry for contact and scalp checks; other actors retain only measured parts.
 // The visible result is still the welded mesh; hidden guide parts never draw.
 for(const o of parts){if(actor.guide||moving.has(o)||o===actor.cloak)o.visible=false;else o.removeFromParent();}
 return Object.assign(actor,{welded,skeleton,dispose(){
  // Shapes are shared between people of the same build, so let go of them before freeing this person's own colours.
  for(const m of welded){m.removeFromParent();for(const a of ['position','normal','skinIndex','skinWeight'])m.geometry.deleteAttribute(a);m.geometry.setIndex(null);m.geometry.dispose();}
  for(const m of materials)m.dispose();for(const m of new Set(actor.parts.map(o=>o.material)))m.dispose();skeleton.dispose();}});
}
