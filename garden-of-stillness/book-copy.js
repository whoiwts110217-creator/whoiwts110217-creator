import * as T from './vendor/three.module.min.js';
import {createSessionInventory} from './inventory.js';
import {Kit,G,C,TAU,at,mats,surface,canvas,canvasTex} from './art/engine.js';
import {drawCover} from './art/covers.js';
import {BOOKS} from './library.js';
// Session-only copies. The library catalogue, original meshes, text and bookmarks
// are independent. Only one carried copy per visitor; abandoned copies expire.
export function createBookCopies(inventory=createSessionInventory()){
 inventory.register('reading-copy');let dropped=[],sequence=0;
 const itemId='reading-copy';
 const valid=b=>Number.isInteger(b?.book)&&b.book>=0&&b.book<66&&Number.isInteger(b.chapter)&&b.chapter>=1&&Number.isInteger(b.page)&&b.page>=0;
 function held(){const b=inventory.get(itemId);return b&&{book:b.book,chapter:b.chapter,page:b.page};}
 function expire(now){dropped=dropped.filter(b=>b.expires>now);}
 function borrow(b,now=Date.now()){expire(now);if(held()||dropped.length||!valid(b))return false;return inventory.add({id:itemId,kind:'reading-copy',book:b.book,chapter:b.chapter,page:b.page});}
 function readPage(b){const h=held();if(h&&b.book===h.book&&valid(b))inventory.replace({id:itemId,kind:'reading-copy',...h,chapter:b.chapter,page:b.page});}
 function drop(p,now){expire(now);const h=held();if(!h||!p||!['upper','lower'].includes(p.level)||![p.x,p.y,p.z,p.yaw].every(Number.isFinite)||dropped.length)return false;dropped.push({...h,...p,id:++sequence,expires:now+5000});inventory.remove(itemId);return true;}
 function near(p,now){expire(now);if(held()||!p)return null;return dropped.find(b=>b.level===p.level&&Math.hypot(b.x-p.x,b.z-p.z)<2.45)||null;}
 function pick(p,id,now){const b=near(p,now);if(!b||b.id!==id)return false;if(!inventory.add({id:itemId,kind:'reading-copy',book:b.book,chapter:b.chapter,page:b.page}))return false;dropped=[];return true;}
 return {inventory,borrow,readPage,drop,near,pick,expire,get held(){return held();},get dropped(){return dropped.map(b=>({...b}));}};
}
export function makeCopyMeshes(scene,camera,actor,collections){
 // One bound volume: leather boards, a rounded spine with raised gilt bands, gilt-edged leaves, corners and a ribbon.
 // Its front carries the very cover of the book that was borrowed.
 const [art,ink]=canvas(320,424),coverMap=canvasTex(art);let shown=-1;
 const leather=surface(new T.MeshStandardMaterial({color:'#426b58',roughness:.55}),{gp:false,key:'heldleather',bump:.002,code:'vec4 a=nz(vWP*9.),b=nz(vWP*31.);diffuseColor.rgb*=.72+.36*a.g+.16*b.r;gh=b.r*.7+a.g*.3;'}),face=new T.MeshStandardMaterial({map:coverMap,roughness:.42,emissive:'#ffffff',emissiveMap:coverMap,emissiveIntensity:.16}),leaves=surface(new T.MeshStandardMaterial({color:'#f0dcae',roughness:.7}),{gp:false,key:'heldleaves',bump:0,code:'float l=nz(vec3(vWP.x*3.,vWP.y*160.,vWP.z*3.)).r;diffuseColor.rgb*=.70+.42*l;'});
 const parts=(()=>{const k=new Kit(5),w=.30,d=.40;for(const y of [-.031,.031])k.add('leather',G.rbox(w,.009,d,.004),'#ffffff',at(0,y,0));k.add('leaves',G.rbox(w-.022,.054,d-.022,.004),'#ffffff',at(.003,0,0));
  const back=new T.CylinderGeometry(.0355,.0355,d,20,1,true,Math.PI,Math.PI);k.add('leather',back,'#ffffff',at(-w/2+.004,0,0,Math.PI/2,0,0,.62,1,1));for(const z of [-.13,-.045,.045,.13])k.add('metal',G.ring(.10,24,6,Math.PI),C.gold,at(-w/2+.004,0,z,0,0,Math.PI/2,.036,.023,.036));
  for(const x of [-1,1])for(const z of [-1,1])for(const y of [-1,1])k.add('metal',G.rbox(.034,.0035,.034,.001),C.gold,at(x*(w/2-.016),y*.0365,z*(d/2-.016)));k.add('velvet',G.rbox(.012,.0014,.075,.0005),'#c0142f',at(.05,-.004,d/2+.020,.12,0,0));
  return k.build({leather,leaves,metal:mats.metal,velvet:mats.velvet});})(),frontGeo=new T.PlaneGeometry(.272,.360).rotateX(-Math.PI/2).translate(.008,.0362,0);
 function model(parent){const g=parts.clone(true);const front=new T.Mesh(frontGeo,face);g.add(front);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});parent.add(g);g.visible=false;return g;}
 const wrist=model(actor.wrists[0]);wrist.position.set(0,-.02,-.14);wrist.rotation.x=-.3;
 const first=model(camera);first.position.set(.36,-.37,-.85);first.scale.setScalar(.78);first.rotation.set(.72,-.16,.10);
 scene.add(camera);const pool=[model(scene)];
 // Ground copies are slightly larger than hand copies. A restrained book-shaped
 // marker is visible in normal eye-level view and never renders through walls.
 const marker=new T.Group();marker.name='Temporary reading-copy locator';scene.add(marker);
 const gold=new T.MeshBasicMaterial({color:0xecd19a,transparent:true,opacity:.72,depthWrite:false});
 const beacon=new T.Mesh(new T.OctahedronGeometry(.095),gold);beacon.scale.y=1.45;beacon.position.y=1;marker.add(beacon);
 const ring=new T.Mesh(new T.RingGeometry(.29,.32,24),new T.MeshBasicMaterial({color:0xf1d69b,transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;marker.add(ring);marker.visible=false;
 pool[0].scale.setScalar(1.5);pool[0].name='Dropped reading copy';
 function tint(book){if(book===shown)return;shown=book;const ci=collections.findIndex(c=>book>=c.start&&book<c.start+c.count),color=collections[ci]?.color||'#426b58';leather.color.set(color);ink.clearRect(0,0,320,424);ink.drawImage(drawCover(book,BOOKS[book],Math.max(0,ci),color),0,0,320,424);coverMap.needsUpdate=true;}
 function frame(copies,player,mode){const held=copies.held;first.visible=!!held&&mode==='walk'&&!player.emote;wrist.visible=!!held&&mode==='third'&&!player.emote;
 if(held)tint(held.book);
 const all=copies.dropped;for(let i=0;i<pool.length;i++){const g=pool[i],b=all[i];g.visible=!!b&&b.level===player.level&&mode!=='aerial';if(g.visible){g.position.set(b.x,b.y+.09,b.z);g.rotation.y=b.yaw;tint(b.book);}}
 marker.visible=pool[0].visible;if(marker.visible){const b=all[0];marker.position.set(b.x,b.y,b.z);beacon.rotation.y=(b.expires-Date.now())*.0015;}
 }
 return {frame};
}
