import * as T from './vendor/three.module.min.js';
import {LIBRARY_ROOM,LIBRARY_EXTRA_TABLE_Z} from './library-layout.js';
import {createCoverAtlas} from './book-atlas.js';
import {drawCover} from './art/covers.js';
import {buildHall,later} from './art/hall.js';
export const BASEMENT_Y=-7.2, TOP_Y=1.31, STAIR={x1:4.64,x2:6.20,z1:.30,z2:11.8};
export const BOOKS='Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|');
export const COLLECTIONS=[
 {name:'The Law',desc:'Creation, covenant, deliverance and instruction',start:0,count:5,side:-1,z:-3.6,color:'#6e1622',symbol:'I'},
 {name:'History',desc:'People, kingdoms, exile and return',start:5,count:12,side:-1,z:-9.7,color:'#0f4a3c',symbol:'II'},
 {name:'Poetry & Wisdom',desc:'Prayer, suffering, song and wise living',start:17,count:5,side:-1,z:-15.8,color:'#7a4a0e',symbol:'III'},
 {name:'Major Prophets',desc:'Warning, justice, consolation and hope',start:22,count:5,side:-1,z:-21.9,color:'#3a1c78',symbol:'IV'},
 {name:'Minor Prophets',desc:'Twelve shorter prophetic books',start:27,count:12,side:-1,z:-28,color:'#6a1440',symbol:'V'},
 {name:'The Gospels',desc:'The life, teaching, death and resurrection of Jesus',start:39,count:4,side:1,z:-3.6,color:'#8a1420',symbol:'VI'},
 {name:'Acts',desc:'The beginnings of the Christian church',start:43,count:1,side:1,z:-9.7,color:'#0e3c7c',symbol:'VII'},
 {name:'Paul’s Letters',desc:'Thirteen letters attributed to Paul',start:44,count:13,side:1,z:-15.8,color:'#0c4a5e',symbol:'VIII'},
 {name:'Other Letters',desc:'Hebrews and the seven general epistles',start:57,count:8,side:1,z:-21.9,color:'#4a1a6e',symbol:'IX'},
 {name:'Revelation',desc:'Visions, perseverance and the new creation',start:65,count:1,side:1,z:-28,color:'#1a1c5c',symbol:'X'}
];
export const coverArtwork=(name,i,collection)=>drawCover(i,name,COLLECTIONS.indexOf(collection),collection.color);


// One canonical shelf layout powers the displayed covers, the map and lookup.
export function bookShelfLocation(index){
 if(!Number.isInteger(index)||index<0||index>=BOOKS.length)return null;
 const collectionIndex=COLLECTIONS.findIndex(c=>index>=c.start&&index<c.start+c.count),c=COLLECTIONS[collectionIndex],j=index-c.start,two=c.count>7,upper=two?Math.ceil(c.count/2):c.count;
 const row=two&&j>=upper?1:0,k=row?j-upper:j,total=row?c.count-upper:upper,gap=Math.min(.73,4.8/Math.max(1,total)),z=c.z+c.side*(k-(total-1)/2)*gap;
 return {index,collectionIndex,name:BOOKS[index],collection:c.name,symbol:c.symbol,side:c.side,wing:c.side<0?'West · Old Testament':'East · New Testament',row:two?(row?'Lower shelf':'Upper shelf'):'Single shelf',shelfRow:row,position:k+1,rowCount:total,x:c.side*14.75,z,y:(two?(row?.91:1.86):1.19)+.34,approachX:c.side*12.35,approachZ:z,yaw:c.side<0?Math.PI/2:-Math.PI/2};
}
export const THEMES=[
 {name:'Wisdom',ref:'Proverbs 4:7',book:19,chapter:4,verse:7,x:-7,z:-4.5,desc:'Seek wisdom and understanding, not simply information.'},
 {name:'Love',ref:'1 Corinthians 13:13',book:45,chapter:13,verse:13,x:7,z:-4.5,desc:'Consider love alongside faith and hope.'},
 {name:'Mercy',ref:'Micah 6:8',book:32,chapter:6,verse:8,x:-7,z:-9,desc:'A call to justice, mercy and humility.'},
 {name:'Forgiveness',ref:'Ephesians 4:32',book:48,chapter:4,verse:32,x:7,z:-9,desc:'A passage about kindness and forgiveness; reflect without pressure.'},
 {name:'Peace',ref:'John 14:27',book:42,chapter:14,verse:27,x:-7,z:-13.5,desc:'Peace amid uncertainty.'},
 {name:'Courage',ref:'Joshua 1:9',book:5,chapter:1,verse:9,x:7,z:-13.5,desc:'Strength and courage in an uncertain journey.'},
 {name:'Stewardship',ref:'Genesis 2:15',book:0,chapter:2,verse:15,x:-7,z:-18,desc:'Care for the garden and what has been entrusted to us.'},
 {name:'Work',ref:'Colossians 3:23',book:50,chapter:3,verse:23,x:7,z:-18,desc:'Consider the spirit in which work is done.'},
 {name:'Rest',ref:'Matthew 11:28',book:39,chapter:11,verse:28,x:-7,z:-22.5,desc:'An invitation to those who are weary.'},
 {name:'Truth',ref:'John 8:32',book:42,chapter:8,verse:32,x:7,z:-22.5,desc:'A passage about truth and freedom.'},
 {name:'Hope',ref:'Romans 15:13',book:44,chapter:15,verse:13,x:-7,z:-27,desc:'Joy, peace, and hope.'},
 {name:'Gratitude',ref:'Psalm 100:4',book:18,chapter:100,verse:4,x:7,z:-27,desc:'Enter with thanksgiving.'}
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const inStair=(x,z)=>x>=STAIR.x1&&x<=STAIR.x2&&z>=STAIR.z1&&z<=STAIR.z2;
export function stairHeight(z){return BASEMENT_Y+(TOP_Y-BASEMENT_Y)*clamp((z-STAIR.z1)/(STAIR.z2-STAIR.z1),0,1);}
// The three southern wall panels meet flush at the true stair opening.
// No coplanar overlapping header/jamb faces, no sign hanging in the doorway.
// Solid treads share the existing walkable slope. Each adjacent pair now
// overlaps slightly across both elevation and side-wall contact, preventing
// sunlight/sky from showing through when looking up from the basement.
export function stairTreads(){
 const n=32,run=(STAIR.z2-STAIR.z1)/n,rise=(TOP_Y-BASEMENT_Y)/n,depth=run+.012,thickness=rise+.065,width=STAIR.x2-STAIR.x1+.080;
 return Array.from({length:n},(_,i)=>{const z=STAIR.z1+(i+.5)*run,top=stairHeight(z);return {z,top,depth,thickness,width,center:top-thickness/2};});
}
export function libraryEntryPanels(){
 const left=-16.92,right=16.94,mid=(a,b)=>(a+b)/2;
 return {left:{x:mid(left,STAIR.x1),w:STAIR.x1-left},right:{x:mid(STAIR.x2,right),w:right-STAIR.x2},header:{x:mid(STAIR.x1,STAIR.x2),w:STAIR.x2-STAIR.x1,bottom:BASEMENT_Y+4.2,top:BASEMENT_Y+LIBRARY_ROOM.ceiling},closure:{x:mid(STAIR.x1,STAIR.x2),w:STAIR.x2-STAIR.x1,bottom:BASEMENT_Y+LIBRARY_ROOM.ceiling,top:TOP_Y-.13},sign:{x:mid(STAIR.x1,STAIR.x2),y:BASEMENT_Y+4.75,w:1.42,h:.54,z:1.37}};
}

export function nextLevel(level,x,z){if(level==='upper'&&x>STAIR.x1+.16&&x<STAIR.x2-.16&&z<STAIR.z2-.04&&z>STAIR.z1)return 'stairs';if(level==='stairs'&&z<=STAIR.z1+.02)return 'lower';if(level==='stairs'&&z>=STAIR.z2+.02)return 'upper';if(level==='lower'&&x>STAIR.x1+.16&&x<STAIR.x2-.16&&z>=STAIR.z1+.03)return 'stairs';return level;}
export function buildLibrary({scene}){
 const room=new T.Group(),stairs=new T.Group();room.name='Underground scripture library';stairs.name='Church library stairway';scene.add(room,stairs);
 const floor=BASEMENT_Y,collisions=[],bookMeshes=[],coverEntries=[],stations=[],tables=[];
 const coverHitGeometry=new T.PlaneGeometry(.49,.65),coverHitMaterial=new T.MeshBasicMaterial({side:T.FrontSide});
 // The piers stand between the cases, so every shelf can be walked straight up to.
 for(const z of [-.55,-6.65,-12.75,-18.85,-24.95,-31.05,-36.5])for(const x of [-10.1,10.1])collisions.push({x1:x-.52,x2:x+.52,z1:z-.52,z2:z+.52});
 for(const [ci,col] of COLLECTIONS.entries()){
  const s=col.side,z=col.z,ry=s<0?Math.PI/2:-Math.PI/2;
  for(let j=0;j<col.count;j++){
   const i=col.start+j,loc=bookShelfLocation(i),cover=new T.Mesh(coverHitGeometry,coverHitMaterial);cover.visible=false;
   cover.position.set(loc.x-s*.163,floor+loc.y,loc.z);cover.rotation.y=ry;cover.userData={bookIndex:i,collection:ci};room.add(cover);bookMeshes.push(cover);coverEntries.push({proxy:cover,name:BOOKS[i],i,collection:col,color:col.color});
  }
  collisions.push({x1:s<0?-16.75:14.18,x2:s<0?-14.18:16.75,z1:z-2.84,z2:z+2.84});
  stations.push({kind:'collection',index:ci,x:s*13.0,z,r:3.25,name:col.name});
 }
 for(const [i,t] of THEMES.entries()){const s=t.x<0?-1:1;collisions.push({x1:t.x-.55,x2:t.x+.55,z1:t.z-.55,z2:t.z+.55});stations.push({kind:'theme',index:i,x:t.x-s*.65,z:t.z,r:2.0,name:t.name});}
 for(const x of [-3.8,3.8])for(const z of [-7.5,-20.7,LIBRARY_EXTRA_TABLE_Z]){tables.push([x,z]);collisions.push({x1:x-1.40,x2:x+1.40,z1:z-.67,z2:z+.67});for(const k of [-1,1])collisions.push({x1:x-.43,x2:x+.43,z1:z+k*1.13-.39,z2:z+k*1.13+.39});}
 collisions.push({x1:-1.6,x2:1.6,z1:-31.5,z2:-29.9});stations.push({kind:'index',x:0,z:-29,r:3,name:'Library index'});
 for(const s of [-1,1])collisions.push({x1:s*1.98-.17,x2:s*1.98+.17,z1:-31.93,z2:-31.53});
 for(const z of [-33.8,-39.2])for(const s of [-1,1])collisions.push({x1:s<0?-16.75:15.98,x2:s<0?-15.98:16.75,z1:z-1.5,z2:z+1.5});
 // The end wall carries a deep window and a sign; a visitor stops in front of them, not inside them.
 collisions.push({x1:-17,x2:17,z1:-42.4,z2:-41.3});
 const made=buildHall({room,stairs,floor,top:TOP_Y,stair:STAIR,treads:stairTreads(),stairHeight,collections:COLLECTIONS,shelf:bookShelfLocation,themes:THEMES,tables,count:BOOKS.length,entry:libraryEntryPanels(),collisions,names:BOOKS});
 const covers=createCoverAtlas(T,room,coverEntries,e=>coverArtwork(e.name,e.i,e.collection),later);
 room.visible=false;
 return {room,stairs,collisions,bookMeshes,stations,count:bookMeshes.length,coverDrawCount:covers.draws.length,detailCount:made.flames};
}
