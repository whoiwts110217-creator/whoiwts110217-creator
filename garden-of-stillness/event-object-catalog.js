import {DISCOVERIES} from './discoveries.js';
// Stable logical IDs, not transient Three.js UUIDs. The catalog is read-only:
// a listed prop is not automatically movable. Only explicitly supported,
// server-validated movement modes may be advertised as operational.
import {DEFAULT_CHAIRS,chairAt} from './community-data.js';
import {GARDEN_BENCHES,SCRIPTURE_PLAQUE} from './grounds.js';
import {LIBRARY_EXTRA_TABLE_Z} from './library-layout.js';
import {BOOKS,COLLECTIONS,THEMES} from './library.js';
import {GARDEN_ARCH,GARDEN_ARCH_INSPECTIONS} from './garden-arch.js';
import {OUTDOOR_STAGE} from './outdoor-stage.js';
export const EVENT_CATEGORIES=Object.freeze(['seating','furniture','instruments','worship','hospitality','scripture','lighting','architecture','garden']);
export const MOVEMENT_MODES=Object.freeze({SHARED:'shared-chair-slots',COPY:'visitor-copy',INDEX:'catalog-only',FIXED:'structural'});
const rows=[];
const add=(id,name,category,zone,x,z,opts={})=>rows.push(Object.freeze({id,name,category,zone,level:zone==='library'?'lower':'upper',x,z,movement:opts.movement||MOVEMENT_MODES.INDEX,...opts}));
const sign=n=>n<0?'west':'east';
const index=(n,width=2)=>String(n).padStart(width,'0');
const upper=(id,name,type,x,z,opts)=>add(id,name,type,'church',x,z,opts);
const outside=(id,name,type,x,z,opts)=>add(id,name,type,'garden',x,z,opts);
const lower=(id,name,type,x,z,opts)=>add(id,name,type,'library',x,z,opts);
// Church sanctuary and its assembled fixtures.
upper('church.altar','Communion table','worship',0,-10.15);
upper('church.sanctuary-cross','Sanctuary cross','worship',0,-12.42,{movement:MOVEMENT_MODES.FIXED});
upper('church.altar-cross','Altar cross','worship',0,-9.95);
upper('church.altar-bible','Altar Bible','scripture',0,-9.49);
for(const s of [-1,1])for(let i=0;i<2;i++)upper('church.altar-candle.'+sign(s)+'.'+index(i+1),'Altar candle','lighting',s*[.97,1.42][i],-10.05);
for(const s of [-1,1])upper('church.communion-rail.'+sign(s),'Communion rail','worship',s*4.1,-5.2,{movement:MOVEMENT_MODES.FIXED});
upper('church.pulpit','Pulpit','furniture',-4.5,-6.8);
upper('church.pulpit-bible','Pulpit Bible','scripture',-4.5,-6.8);
upper('church.lectern','Lectern','furniture',4.2,-7);
upper('church.lectern-bible','Lectern Bible','scripture',4.2,-7);
upper('church.welcome-desk','Visitor welcome desk','furniture',-2.82,11.48,{movement:MOVEMENT_MODES.FIXED});
upper('church.baptismal-font','Baptismal font','worship',-4.72,10.3);
upper('church.pipe-organ','Pipe organ','instruments',4.63,-10.5);
upper('church.organ-bench','Organ bench','seating',4.63,-8.76);
upper('church.aisle-runner','Nave aisle runner','furniture',0,1);
upper('church.drum-kit','Drum kit','instruments',-4.65,-11.15);
upper('church.drum-stool','Drum stool','seating',-4.65,-11.66);
for(let i=0;i<2;i++)upper('church.cymbal.'+index(i+1),'Cymbal and stand','instruments',-4.65+[-.62,.65][i],-11.15+[.22,.42][i]);
upper('church.keyboard','Electric keyboard and stand','instruments',-4.43,-8.15);
upper('church.keyboard-bench','Keyboard bench','seating',-4.43,-8.66);
upper('church.acoustic-guitar','Acoustic guitar and stand','instruments',2.72,-11.9);
upper('church.music-stand','Music stand and score','instruments',2.79,-8.85);
upper('church.tower-cross','Bell tower cross','architecture',0,8.8,{movement:MOVEMENT_MODES.FIXED});
for(const s of [-1,1])for(let i=0;i<4;i++){
 const z=[-8.5,-3,3,8.5][i];
 upper('church.stained-glass.'+sign(s)+'.'+index(i+1),'Stained-glass window','architecture',s*6.52,z,{movement:MOVEMENT_MODES.FIXED});
 upper('church.wall-candle.'+sign(s)+'.'+index(i+1),'Wall candle and sconce','lighting',s*5.9,[-7.58,-1.58,1.58,7.58][i]);
}
upper('church.stained-glass.rear','Rear stained-glass window','architecture',0,-13,{movement:MOVEMENT_MODES.FIXED});
upper('church.stained-glass.rose','Rose window','architecture',0,13.39,{movement:MOVEMENT_MODES.FIXED});
for(let i=0;i<3;i++)upper('church.chandelier.'+index(i+1),'Hanging chandelier','lighting',0,[-7,1,9][i],{movement:MOVEMENT_MODES.FIXED});
upper('church.plaque.entrance','Church entrance sign','scripture',0,13.38);
upper('church.plaque.baptism','Baptism Scripture plaque','scripture',-5.9,10.4);
upper('church.plaque.holy-scripture','Holy Scripture plaque','scripture',SCRIPTURE_PLAQUE.x,SCRIPTURE_PLAQUE.z);
upper('church.plaque.be-still','Be still Scripture plaque','scripture',5.9,5.5);
for(const s of [-1,1])upper('church.door.'+sign(s),'Oak door','architecture',s*1.67,12.44,{movement:MOVEMENT_MODES.FIXED});
upper('church.stairway','Library staircase','architecture',5.42,6.05,{movement:MOVEMENT_MODES.FIXED});
// Garden furniture and hospitality accessories are indexed individually.
GARDEN_BENCHES.forEach((b,i)=>outside('garden.bench.'+index(i+1),b.name,'seating',b.x,b.z,{yaw:b.yaw}));
for(const d of DISCOVERIES)outside('garden.discovery.'+d.id,d.name,'scripture',d.x,d.z,{movement:MOVEMENT_MODES.FIXED});
outside('garden.fellowship-board','Fellowship board','furniture',9.65,14.8,{movement:MOVEMENT_MODES.FIXED});
outside('garden.fellowship-table','Fellowship refreshments table','furniture',7.2,15.15);
outside('garden.fellowship-cloth','Fellowship table covering','hospitality',7.2,15.15);
for(let i=0;i<2;i++){
 const x=7.2+[-.62,-.03][i];outside('garden.pie.'+index(i+1),'Virtual pie','hospitality',x,15.15);
 outside('garden.pie-plate.'+index(i+1),'Pie serving plate','hospitality',x,15.15);
}
for(let i=0;i<4;i++)outside('garden.cup.'+index(i+1),'Refreshment cup','hospitality',7.58+i%2*.21,15.03+Math.floor(i/2)*.26);
outside('garden.pitcher','Water pitcher','hospitality',8.03,14.98);
for(const s of [-1,1])for(let i=0;i<3;i++)outside('garden.lamp.'+sign(s)+'.'+index(i+1),'Path lamp','lighting',s*3.25,[15,23,31][i],{movement:MOVEMENT_MODES.FIXED});
outside('garden.arbor','Flowering arbor','architecture',GARDEN_ARCH.x,GARDEN_ARCH.z,{movement:MOVEMENT_MODES.FIXED});
GARDEN_ARCH_INSPECTIONS.slice(1).forEach((a,i)=>outside('garden.arbor-plaque.'+index(i+1),a.name,'scripture',a.x,a.z));
outside('garden.outdoor-stage','Outdoor worship pavilion','architecture',OUTDOOR_STAGE.x,OUTDOOR_STAGE.z,{movement:MOVEMENT_MODES.FIXED});
outside('garden.outdoor-lectern','Outdoor lectern','furniture',OUTDOOR_STAGE.x-1.94,OUTDOOR_STAGE.z+.02);
outside('garden.outdoor-bible','Outdoor reading book','scripture',OUTDOOR_STAGE.x-1.94,OUTDOOR_STAGE.z+.015);
outside('garden.outdoor-guitar','Outdoor acoustic guitar and stand','instruments',OUTDOOR_STAGE.x+1.92,OUTDOOR_STAGE.z+.12);
outside('garden.outdoor-microphone','Outdoor microphone and stand','instruments',OUTDOOR_STAGE.x,OUTDOOR_STAGE.z+.44);
outside('garden.outdoor-cross','Outdoor pavilion cross','architecture',OUTDOOR_STAGE.x,OUTDOOR_STAGE.z+.795,{movement:MOVEMENT_MODES.FIXED});
for(const s of [-1,1])outside('garden.outdoor-lantern.'+sign(s),'Outdoor stage lantern','lighting',OUTDOOR_STAGE.x+s*2.08,OUTDOOR_STAGE.z+.98);
// Original volumes are protected; visitor-copy is local temporary object
// borrowing and not an event move of a displayed original.
for(let i=0;i<COLLECTIONS.length;i++){
 const c=COLLECTIONS[i],two=c.count>7,upperCount=two?Math.ceil(c.count/2):c.count;
 lower('library.shelf.'+index(i+1),c.name+' collection shelf','furniture',c.side*15.8,c.z,{movement:MOVEMENT_MODES.FIXED});
 for(let j=0;j<c.count;j++){
  const bookId=c.start+j,r=two?(j<upperCount?0:1):0,k=r?j-upperCount:j,total=r?c.count-upperCount:upperCount,zz=c.z+c.side*(k-(total-1)/2)*Math.min(.73,4.8/Math.max(1,total));
  lower('library.volume.'+index(bookId+1),BOOKS[bookId],'scripture',c.side*14.75,zz,{movement:MOVEMENT_MODES.COPY,bookIndex:bookId});
 }
}
THEMES.forEach((t,i)=>lower('library.reflection-stand.'+index(i+1),t.name+' reflection stand','scripture',t.x,t.z));
for(const x of [-3.8,3.8])for(let i=0;i<3;i++){
 const z=[-7.5,-20.7,LIBRARY_EXTRA_TABLE_Z][i],id=sign(x)+'.'+index(i+1);lower('library.reading-table.'+id,'Reading table','furniture',x,z);
 lower('library.table-book.'+id,'Reading table book','scripture',x,z);
 for(const k of [-1,1])lower('library.reading-chair.'+id+'.'+(k<0?'north':'south'),'Reading chair','seating',x,z+k*1.13);
}
for(let i=0;i<7;i++)lower('library.chandelier.'+index(i+1),'Library chandelier','lighting',0,-3-i*6.0,{movement:MOVEMENT_MODES.FIXED});
lower('library.index-desk','Library index desk','furniture',0,-30.75);
lower('library.index-plaque','Library index sign','scripture',0,-31.63);
lower('library.stair-plaque','Stair return sign','scripture',5.42,1.32);
export const STATIC_EVENT_OBJECTS=Object.freeze(rows);
const chairDefaults=new Map(DEFAULT_CHAIRS.map(c=>[c.id,c]));
function validChairSet(chairs){
 if(!Array.isArray(chairs)||chairs.length!==chairDefaults.size||new Set(chairs.map(c=>c?.id)).size!==chairDefaults.size||new Set(chairs.map(c=>c?.slot)).size!==chairDefaults.size||chairs.some(c=>!chairDefaults.has(c?.id)||!chairAt(c)))return DEFAULT_CHAIRS;
 return chairs;
}
export function listEventObjects(chairs=DEFAULT_CHAIRS){
 const live=validChairSet(chairs).map(chairAt).sort((a,b)=>a.id-b.id).map(c=>Object.freeze({id:'church.folding-chair.'+index(c.id+1),name:'Folding chair '+(c.id+1),category:'seating',zone:'church',level:'upper',x:c.x,z:c.z,yaw:c.yaw,chairId:c.id,slot:c.slot,rev:c.rev,movement:MOVEMENT_MODES.SHARED}));
 return Object.freeze([...live,...STATIC_EVENT_OBJECTS]);
}
export function findEventObjects(query='',{category,zone,movement,chairs}={}){
 const words=String(query).toLowerCase().trim().split(/\s+/).filter(Boolean);
 return listEventObjects(chairs).filter(o=>!category||o.category===category).filter(o=>!zone||o.zone===zone).filter(o=>!movement||o.movement===movement).filter(o=>words.every(w=>(o.name+' '+o.id+' '+o.category+' '+o.zone).toLowerCase().includes(w)));
}
export function catalogStats(chairs){
 const all=listEventObjects(chairs);return {total:all.length,movable:all.filter(o=>o.movement===MOVEMENT_MODES.SHARED).length,copyOnly:all.filter(o=>o.movement===MOVEMENT_MODES.COPY).length,catalogOnly:all.filter(o=>o.movement===MOVEMENT_MODES.INDEX).length,fixed:all.filter(o=>o.movement===MOVEMENT_MODES.FIXED).length};
}
