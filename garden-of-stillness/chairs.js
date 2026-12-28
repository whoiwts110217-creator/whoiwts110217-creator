import * as T from './vendor/three.module.min.js';
import {chairParts} from './art/fixtures.js';
import {mats} from './art/engine.js';
import {DEFAULT_CHAIRS,CHAIR_SLOTS,chairAt} from './community-data.js';
// Oak chapel chairs with ruby cushions; positions, ids and collisions are the game's own.
export function makeChairs(scene,base=1){
 const group=new T.Group();group.name='Flexible worship seating';scene.add(group);
 let list=DEFAULT_CHAIRS.map(c=>({...c})),version=0,cachedPositions=list.map(chairAt);
 const plots=chairParts().map(d=>{const i=new T.InstancedMesh(d.g,mats[d.m],48);i.castShadow=i.receiveShadow=true;group.add(i);return i;});
 const tmp=new T.Object3D();
 function render(){
  for(const mesh of plots){for(let i=0;i<list.length;i++){const c=cachedPositions[i];tmp.position.set(c.x,base+.31,c.z);tmp.rotation.set(0,c.yaw,0);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);}mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}
 }
 render();
 function apply(rows,rev){if(!Number.isSafeInteger(rev)||rev<=version||!Array.isArray(rows)||rows.length!==48||new Set(rows.map(c=>c.id)).size!==48||new Set(rows.map(c=>c.slot)).size!==48||rows.some(c=>!chairAt(c)))return false;list=rows.map(c=>({...c})).sort((a,b)=>a.id-b.id);version=Number(rev)||0;cachedPositions=list.map(chairAt);render();return true;}
 function positions(){return cachedPositions.map(c=>({...c}));}
 function nearbyCandidates(p,radius){if(p.level!=='upper')return [];const result=[];for(const c of cachedPositions){if(Math.hypot(p.x-c.x,p.z-c.z)<=radius)result.push({...c});}return result;}
 function collisions(){return positions().map(c=>({x1:c.x-.28,x2:c.x+.28,z1:c.z-.28,z2:c.z+.28}));}
 function nearby(p){if(p.level!=='upper')return null;let best=null,d=2.1;for(let c of nearbyCandidates(p,d)){let k=Math.hypot(p.x-c.x,p.z-c.z);if(k<d){d=k;best=c;}}return best;}
 return {group,apply,positions,collisions,nearby,nearbyCandidates,get version(){return version;},get rows(){return list.map(c=>({...c}));}};
}
