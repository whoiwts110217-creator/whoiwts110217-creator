import * as T from './vendor/three.module.min.js';
import {createSessionInventory} from './inventory.js';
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
 const geo=new T.BoxGeometry(1,1,1),pages=new T.MeshLambertMaterial({color:0xe9d8ba}),spine=new T.MeshLambertMaterial({color:0x78583e}),foil=new T.MeshLambertMaterial({color:0xc6a36b}),coverM=new T.MeshLambertMaterial({color:0x426b58});
 function model(parent){let g=new T.Group();parent.add(g);const cover=coverM.clone();for(const [x,y,z,w,h,d,m] of [[0,0,0,.28,.037,.38,pages],[0,.027,0,.30,.015,.40,cover],[0,-.027,0,.30,.015,.40,cover],[-.14,0,0,.035,.067,.4,spine],[0,.036,-.015,.019,.004,.11,foil],[0,.036,-.045,.074,.004,.016,foil],[-.14,.036,-.14,.022,.005,.015,foil],[-.14,.036,.14,.022,.005,.015,foil]]){const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);g.add(mesh);}g.userData.cover=cover;g.visible=false;return g;}
 const wrist=model(actor.wrists[0]);wrist.position.set(0,-.02,-.14);wrist.rotation.x=-.3;
 const first=model(camera);first.position.set(.37,-.38,-.85);first.scale.setScalar(.72);first.rotation.set(.25,-.18,.16);
 scene.add(camera);const pool=[model(scene)];
 // Ground copies are slightly larger than hand copies. A restrained book-shaped
 // marker is visible in normal eye-level view and never renders through walls.
 const marker=new T.Group();marker.name='Temporary reading-copy locator';scene.add(marker);
 const gold=new T.MeshBasicMaterial({color:0xecd19a,transparent:true,opacity:.72,depthWrite:false});
 const beacon=new T.Mesh(new T.OctahedronGeometry(.095),gold);beacon.scale.y=1.45;beacon.position.y=1;marker.add(beacon);
 const ring=new T.Mesh(new T.RingGeometry(.29,.32,24),new T.MeshBasicMaterial({color:0xf1d69b,transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;marker.add(ring);marker.visible=false;
 pool[0].scale.setScalar(1.5);pool[0].name='Dropped reading copy';
 function tint(g,book){const c=collections.find(c=>book>=c.start&&book<c.start+c.count);g.userData.cover.color.set(c?.color||0x426b58);}
 function frame(copies,player,mode){const held=copies.held;first.visible=!!held&&mode==='walk'&&!player.emote;wrist.visible=!!held&&mode==='third'&&!player.emote;
 if(held){tint(first,held.book);tint(wrist,held.book);}
 const all=copies.dropped;for(let i=0;i<pool.length;i++){const g=pool[i],b=all[i];g.visible=!!b&&b.level===player.level&&mode!=='aerial';if(g.visible){g.position.set(b.x,b.y+.09,b.z);g.rotation.y=b.yaw;tint(g,b.book);}}
 marker.visible=pool[0].visible;if(marker.visible){const b=all[0];marker.position.set(b.x,b.y,b.z);beacon.rotation.y=(b.expires-Date.now())*.0015;}
 }
 return {frame};
}
