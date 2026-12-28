import {NAV_NODES,pathTo} from './guide.js';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const lerp=(a,b,t)=>a+(b-a)*t;
const samePoint=(a,b)=>a.level===b.level&&distance(a,b)<.015;
// The immutable navigation graph has the same path for a given node pair.
// Cache only node IDs, not moving visitor/guide points or collision decisions.
const routeCache=new Map(),MAX_CACHED_PATHS=256;
function cachedPath(a,b){
 const key=a*1024+b;
 let path=routeCache.get(key);
 if(path){routeCache.delete(key);routeCache.set(key,path);return path;}
 path=pathTo(a,b);routeCache.set(key,path);
 if(routeCache.size>MAX_CACHED_PATHS)routeCache.delete(routeCache.keys().next().value);
 return path;
}
function sampleLevel(a,b,z){
 if(a.level===b.level)return a.level;
 if(a.level==='stairs'||b.level==='stairs')return z>11.8?'upper':z<.30?'lower':'stairs';
 return a.level;
}
function at(a,b,t){const z=lerp(a.z,b.z,t);return {x:lerp(a.x,b.x,t),z,level:sampleLevel(a,b,z)};}
function clearSegment(a,b,walkable){
 if(a.level!==b.level&&a.level!=='stairs'&&b.level!=='stairs')return false;
 const n=Math.max(1,Math.ceil(distance(a,b)/.2));
 for(let i=1;i<=n;i++)if(!walkable(at(a,b,i/n)))return false;
 return true;
}
// A personal visual suggestion only. Read the same smoothed guide that the
// visitor sees, never move it, publish route data, or change a shared goal.
export function companionRoute(player,guide,walkable,{nearDistance=2.75,requireClearDestination=false}={}){
 if(!guide||!Number.isFinite(guide.x)||!Number.isFinite(guide.z)||player.seated)return [];
 if(player.level===guide.level&&distance(player,guide)<nearDistance)return [];
 if(player.level===guide.level&&clearSegment(player,guide,walkable))return [player,guide];
 const near=(p)=>NAV_NODES.filter(n=>n.level===p.level).map(n=>({n,d:distance(n,p)})).sort((a,b)=>a.d-b.d).slice(0,12);
 const starts=near(player).filter(({n})=>clearSegment(player,n,walkable)).slice(0,3);
 const destinations=(requireClearDestination?near(guide).filter(({n})=>clearSegment(n,guide,walkable)):near(guide)).slice(0,2);
 let best=[],cost=Infinity;
 for(const a of starts)for(const b of destinations){
  const ids=cachedPath(a.n.id,b.n.id);if(ids.at(-1)!==b.n.id)continue;
  const route=[player,...ids.map(id=>NAV_NODES[id]),guide].filter((v,i,list)=>!i||!samePoint(v,list[i-1]));
  let d=0;for(let i=1;i<route.length;i++)d+=distance(route[i-1],route[i]);
  if(d<cost){cost=d;best=route;}
 }
 return best;
}
// Do not mark a blocked passage, cross a wall, or place markers on a hidden floor.
// The near end starts away from the visitor's feet and stops short of the guide.
export function trailPoints(route,walkable,{spacing=.94,maxDistance=13.5,lead=1.65,finish=1.7}={}){
 if(route.length<2)return [];
 let out=[],total=0,next=lead,whole=0;
 for(let i=1;i<route.length;i++)whole+=distance(route[i-1],route[i]);
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],len=distance(a,b);if(len<.001)continue;
  if(a.level!==b.level&&a.level!=='stairs'&&b.level!=='stairs')break;
  const n=Math.max(1,Math.ceil(len/.16));let limit=1,blocked=false;
  // Only the visible 13.5-metre segment can emit a marker. Retain the
  // original exact sample spacing, including the first sample beyond the limit.
  const required=Math.min(n,1+Math.ceil(Math.max(0,Math.min(maxDistance,whole-finish)-total)*n/len));
  for(let k=1;k<=required;k++){if(!walkable(at(a,b,k/n))){limit=(k-1)/n;blocked=true;break;}}
  if(required<n)limit=Math.min(limit,required/n);
  while(next<=total+len*limit&&next<=Math.min(maxDistance,whole-finish)){
   const p=at(a,b,(next-total)/len);if(p.level===route[0].level&&walkable(p))out.push(p);
   next+=spacing;
  }
  if(blocked||next>maxDistance)break;total+=len;
 }
 return out;
}
// Match only nearby, same-floor points. Otherwise fade old out/new in, never
// slide a particle across a wall or snap it to a completely different route.
export function reconcileTrail(markers,points){
 for(const m of markers)m.target=null;
 for(const p of points){
  let match=null,best=.73;
  // The old stable sort chose the first of any equally close markers.
  for(const m of markers){if(m.target||m.level!==p.level)continue;const d=distance(m,p);if(d<best){best=d;match=m;}}
  if(match)match.target=p;
  else markers.push({...p,alpha:0,target:p});
 }
 // Bounded even during repeated teleports; prioritize current route points.
 return markers.sort((a,b)=>(!!b.target-!!a.target)||b.alpha-a.alpha).slice(0,32);
}
export function animateTrail(markers,dt,walkable){
 const speed=3.8*dt;
 return markers.filter(m=>{
  if(m.target){
   const f=1-Math.exp(-dt*5.5),p={x:lerp(m.x,m.target.x,f),z:lerp(m.z,m.target.z,f),level:m.level};
   if(walkable(p)){m.x=p.x;m.z=p.z;}else m.target=null;
  }
  m.alpha=Math.max(0,Math.min(1,m.alpha+(m.target?speed*.7:-speed)));
  return m.alpha>0||m.target;
 });
}
// A small faceted eight-pointed star, the same star that is painted on the church vault.
function starGeometry(T){
 const p=[],n=16;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,r=k=>k%2?.36:k%4?.68:1.15,A=[Math.cos(a)*r(i),0,Math.sin(a)*r(i)],B=[Math.cos(b)*r(i+1),0,Math.sin(b)*r(i+1)];p.push(0,.42,0,...B,...A,0,-.42,0,...A,...B);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;
}
export function createCompanionTrail(T,scene,walkable,positionY,{color=0xffd257,scale=.128,height=.16,name='Personal golden companion trail',routeOptions={},pointOptions={}}={}){
 const geometry=starGeometry(T),material=new T.MeshBasicMaterial({color,transparent:true,opacity:.86,depthWrite:false});
 const mesh=new T.InstancedMesh(geometry,material,32);mesh.count=0;mesh.visible=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.name=name;scene.add(mesh);
 const dummy=new T.Object3D();let markers=[],elapsed=1,lastPlayerLevel=null;
 return {frame({player,guide,dt,time,visible}){
  if(!visible||player.seated){markers=[];mesh.count=0;mesh.visible=false;elapsed=1;lastPlayerLevel=player.level;return 0;}
  if(lastPlayerLevel!==player.level){markers=[];elapsed=1;lastPlayerLevel=player.level;}
  elapsed+=dt;if(elapsed>=.42){elapsed=0;markers=reconcileTrail(markers,trailPoints(companionRoute(player,guide,walkable,routeOptions),walkable,pointOptions));}
  markers=animateTrail(markers,dt,walkable);let i=0;
  for(const p of markers){if(p.alpha<.035||!walkable(p)||p.level!==player.level)continue;const twinkle=.75+.25*Math.sin(time*2.1+p.x*.37+p.z*.29),r=scale*twinkle*p.alpha;
   dummy.position.set(p.x,positionY(p.x,p.z,p.level)+height,p.z);dummy.rotation.y=time*.18+ p.x*.13;dummy.scale.set(r,r*.55,r);dummy.updateMatrix();mesh.setMatrixAt(i++,dummy.matrix);
  }
  mesh.count=i;mesh.visible=i>0;if(i)mesh.instanceMatrix.needsUpdate=true;return i;
 }};
}
