import * as T from './vendor/three.module.min.js';
import {LIBRARY_ROOM,LIBRARY_EXTRA_TABLE_Z} from './library-layout.js';
import {createCoverAtlas} from './book-atlas.js';
export const BASEMENT_Y=-7.2, TOP_Y=1.31, STAIR={x1:4.64,x2:6.20,z1:.30,z2:11.8};
export const BOOKS='Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|');
export const COLLECTIONS=[
 {name:'The Law',desc:'Creation, covenant, deliverance and instruction',start:0,count:5,side:-1,z:-3.6,color:'#785338',symbol:'I'},
 {name:'History',desc:'People, kingdoms, exile and return',start:5,count:12,side:-1,z:-9.7,color:'#2e6250',symbol:'II'},
 {name:'Poetry & Wisdom',desc:'Prayer, suffering, song and wise living',start:17,count:5,side:-1,z:-15.8,color:'#866c36',symbol:'III'},
 {name:'Major Prophets',desc:'Warning, justice, consolation and hope',start:22,count:5,side:-1,z:-21.9,color:'#62567f',symbol:'IV'},
 {name:'Minor Prophets',desc:'Twelve shorter prophetic books',start:27,count:12,side:-1,z:-28,color:'#8a4c49',symbol:'V'},
 {name:'The Gospels',desc:'The life, teaching, death and resurrection of Jesus',start:39,count:4,side:1,z:-3.6,color:'#934b37',symbol:'VI'},
 {name:'Acts',desc:'The beginnings of the Christian church',start:43,count:1,side:1,z:-9.7,color:'#52768e',symbol:'VII'},
 {name:'Paul’s Letters',desc:'Thirteen letters attributed to Paul',start:44,count:13,side:1,z:-15.8,color:'#3b6d70',symbol:'VIII'},
 {name:'Other Letters',desc:'Hebrews and the seven general epistles',start:57,count:8,side:1,z:-21.9,color:'#71618e',symbol:'IX'},
 {name:'Revelation',desc:'Visions, perseverance and the new creation',start:65,count:1,side:1,z:-28,color:'#977438',symbol:'X'}
];
export function coverArtwork(name,i,collection){
   let c=document.createElement('canvas');c.width=256;c.height=320;let g=c.getContext('2d');g.fillStyle=collection.color;g.fillRect(0,0,256,320);g.strokeStyle='#ddc58b';g.lineWidth=5;g.strokeRect(12,12,232,296);g.lineWidth=2;g.strokeRect(20,20,216,280);g.fillStyle='#eddaa6';g.textAlign='center';g.font='17px Georgia';g.fillText('HOLY SCRIPTURE',128,43);
   // Original, distinct ornamental emblem for each volume.
   g.save();g.translate(128,145);g.strokeStyle='#e7cb8b';g.lineWidth=3;const n=3+i%6;for(let k=0;k<n;k++){g.rotate(2*Math.PI/n);g.beginPath();g.ellipse(0,-22,12,28,0,0,Math.PI*2);g.stroke();}g.beginPath();g.arc(0,0,18,0,2*Math.PI);g.stroke();g.restore();
   g.font='bold 32px Georgia';let words=name.split(' '),lines=[],line='';for(let w of words){if(g.measureText((line+' '+w).trim()).width>210&&line){lines.push(line);line=w;}else line=(line+' '+w).trim();}lines.push(line);lines.forEach((l,k)=>g.fillText(l,128,214+k*31,214));g.font='16px Georgia';g.fillText('KJV · '+String(i+1).padStart(2,'0')+'/66',128,289);
   return c;
 }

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
export function buildLibrary({scene,materials,geometries,stoneMap,woodMap}){
 const room=new T.Group(),stairs=new T.Group();room.name='Underground scripture library';stairs.name='Church library stairway';scene.add(room,stairs);
 const floor=BASEMENT_Y, box=geometries.box, cylinder=geometries.cyl;
 const M=(c,opts={})=>new T.MeshLambertMaterial({color:c,flatShading:true,...opts});
 const paint={slabA:M(0xc9b797),slabB:M(0xbeb095),slabC:M(0xb6a58b),wall:M(0xc9c1a7,{map:stoneMap}),dark:M(0x716d60,{map:stoneMap}),trim:M(0xbba77c),oak:M(0xb79266,{map:woodMap}),darkoak:M(0x5c3c26,{map:woodMap}),gold:M(0xc29a52),iron:M(0x44423c),ivory:M(0xf2e5bc),black:M(0x393b35),rug:M(0x705145),light:new T.MeshBasicMaterial({color:0xffe5a0})};
 const pools=new Map(),tmp=new T.Object3D(),collisions=[],bookMeshes=[],coverEntries=[],stations=[];
 const coverHitGeometry=new T.PlaneGeometry(.49,.65),coverHitMaterial=new T.MeshBasicMaterial({side:T.FrontSide});
 function batch(group,g,m,x,y,z,w,h,d,ry=0,rx=0,rz=0){let key=group.uuid+g.uuid+m.uuid;if(!pools.has(key))pools.set(key,{group,g,m,rows:[]});pools.get(key).rows.push([x,y,z,w,h,d,ry,rx,rz]);}
 function B(x,h,z,w,y,d,m=paint.wall,ry=0,rx=0,rz=0,group=room){batch(group,box,m,x,floor+h,z,w,y,d,ry,rx,rz);}
 function C(x,h,z,r,hh,m=paint.trim,group=room){batch(group,cylinder,m,x,floor+h,z,r,hh,r);}
 function absolute(group,x,y,z,w,h,d,m,ry=0,rx=0,rz=0){batch(group,box,m,x,y,z,w,h,d,ry,rx,rz);}
 function panelTexture(lines,bg='#473827',fg='#e8cf8f'){const c=document.createElement('canvas');c.width=512;c.height=256;let g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,256);g.strokeStyle=fg;g.lineWidth=4;g.strokeRect(12,12,488,232);g.textAlign='center';g.fillStyle=fg;let sizes=lines.length===2?[42,26]:[34,25,22];lines.forEach((l,i)=>{g.font=(i===0?'bold ':'')+sizes[i]+'px Georgia';g.fillText(l,256,61+i*52,470);});let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;return t;}
 function plaque(group,x,y,z,w,h,ry,lines,bg,fg){let obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:panelTexture(lines,bg,fg),side:T.FrontSide}));obj.position.set(x,y,z);obj.rotation.y=ry;group.add(obj);return obj;}
 // An ordinary walkable stone stair, physically opening into the church's rear right aisle.
 for(const tread of stairTreads()){const {z,top,depth,thickness,width,center}=tread;absolute(stairs,5.42,center,z,width,thickness,depth,paint.trim);absolute(stairs,5.42,top-.02,z+(depth-.012)*.40,1.57,.035,.065,paint.dark);}
 for(let side of [-1,1]){let x=5.42+side*.91;absolute(stairs,x,(TOP_Y+BASEMENT_Y)/2,6.05,.21,TOP_Y-BASEMENT_Y+.1,11.5,paint.wall);for(let i=0;i<=6;i++){let z=STAIR.z1+i*(STAIR.z2-STAIR.z1)/6;absolute(stairs,x,stairHeight(z)+.46,z,.12,.88,.12,paint.darkoak);}let a=Math.atan2(TOP_Y-BASEMENT_Y,STAIR.z2-STAIR.z1);absolute(stairs,x,(TOP_Y+BASEMENT_Y)/2+.88,6.05,.14,.14,Math.hypot(TOP_Y-BASEMENT_Y,STAIR.z2-STAIR.z1),paint.darkoak,0,-a);}
 // Upper guard rails, stair sign and entry detail.
 for(let i=0;i<7;i++){let z=1.2+i*1.55;absolute(stairs,4.48,1.70,z,.10,.78,.10,paint.darkoak);}absolute(stairs,4.48,2.04,6.1,.16,.13,11.15,paint.darkoak);absolute(stairs,5.42,3.83,11.88,1.76,.12,.15,paint.darkoak);plaque(stairs,5.42,3.90,11.96,1.85,.70,0,['LIBRARY','66 BOOKS BELOW'],'#3c4638');
 // Floor, capped stone walls and ceiling; an open southern entry aligns with bottom of stair.
 const {width,depth,centerZ,backZ,ceiling}=LIBRARY_ROOM;
 B(0,-.15,centerZ,width,.3,depth,paint.dark);B(0,ceiling,centerZ,width,.26,depth,paint.dark);
 B(-16.9,ceiling/2,centerZ,.42,ceiling+.14,depth,paint.wall);B(16.9,ceiling/2,centerZ,.42,ceiling+.14,depth,paint.wall);B(0,ceiling/2,backZ,width,ceiling+.14,.42,paint.wall);
 const entry=libraryEntryPanels();B(entry.left.x,ceiling/2,1.6,entry.left.w,ceiling+.1,.4,paint.wall);B(entry.right.x,ceiling/2,1.6,entry.right.w,ceiling+.1,.4,paint.wall);
 B(entry.header.x,(entry.header.bottom+entry.header.top)/2-floor,1.6,entry.header.w,entry.header.top-entry.header.bottom,.4,paint.wall);
 // Foundation fascia seals the opening through to the upper floor.
 absolute(stairs,entry.closure.x,(entry.closure.bottom+entry.closure.top)/2,1.6,entry.closure.w,entry.closure.top-entry.closure.bottom,.4,paint.wall);
 for(let x=-16;x<=16;x+=1.02)for(let z=-41;z<1.6;z+=1.02)B(x,.019,z,1.0,.04,1.0,[paint.slabA,paint.slabB,paint.slabC][Math.abs(Math.floor(x)*7+Math.floor(z)*11)%3]);
 for(let z=-41.5;z<=1.2;z+=.9){B(-1.48,.052,z,.10,.025,.72,paint.gold);B(1.48,.052,z,.10,.025,.72,paint.gold);}
 B(0,.05,-20,2.8,.04,41.5,paint.rug);
 // A taller structural nave: carved masonry piers, ribbed arches and gold-accented lanterns.
 const archGeo=new T.TorusGeometry(1,.045,7,40,Math.PI);
 for(let z of [-2,-8,-14,-20,-26,-31,-37,-41]){
   for(let side of [-1,1]){let x=side*10.1;C(x,.22,z,.50,.44,paint.dark);C(x,2.6,z,.31,4.45,paint.trim);C(x,4.9,z,.49,.27,paint.dark);B(x,5.06,z,1.02,.20,1.02,paint.trim);B(x,3.15,z,.72,.12,.70,paint.gold);collisions.push({x1:x-.52,x2:x+.52,z1:z-.52,z2:z+.52});}
   batch(room,archGeo,paint.trim,0,floor+5.02,z,10.05,1.60,.65);
   batch(room,archGeo,paint.trim,-13.5,floor+5.02,z,3.45,1.02,.65);
   batch(room,archGeo,paint.trim,13.5,floor+5.02,z,3.45,1.02,.65);
   B(0,6.72,z,33.0,.20,.31,paint.dark);
 }
 // Decorative ceiling coffers and gilded longitudinal ribs preserve the long nave sightline.
 for(const x of [-10.1,0,10.1])B(x,6.67,centerZ,.17,.14,depth-.3,paint.gold);
 for(let i=0;i<7;i++){let z=-3-i*6.0;C(0,5.65,z,.05,1.65,paint.iron);let ring=new T.TorusGeometry(.76,.055,6,24);batch(room,ring,paint.gold,0,floor+4.85,z,1,1,1,0,Math.PI/2);for(let q=0;q<6;q++){let a=q*Math.PI/3,x=Math.cos(a)*.76,zz=z+Math.sin(a)*.76;C(x,4.98,zz,.065,.27,paint.ivory);batch(room,geometries.low,paint.light,x,floor+5.16,zz,.045,.09,.045);}}
 for(let side of [-1,1])for(let z=-39;z<2;z+=3.05){
   B(side*16.6,3.23,z,.23,.1,.42,paint.iron);
   B(side*16.47,3.5,z,.25,.37,.36,paint.light);B(side*16.47,3.72,z,.37,.11,.45,paint.iron);
 }
 // Carved open portal facing the library. Its stone surrounds remain outside the walking aperture.
 const doorwayX=entry.sign.x;
 for(const side of [-1,1]){
   B(doorwayX+side*.98,.17,1.32,.36,.34,.28,paint.dark);
   B(doorwayX+side*.98,1.51,1.32,.19,2.5,.24,paint.trim);
   B(doorwayX+side*.98,2.83,1.32,.35,.18,.28,paint.gold);
 }
 // Double relief arches above standing clearance; genuine open doorway, no opaque door panel.
 for(const [r,ma] of [[.94,paint.trim],[1.14,paint.dark]])for(let i=0;i<18;i++){
   const a=(i+.5)*Math.PI/18;B(doorwayX+Math.cos(a)*r,3.16+Math.sin(a)*r,1.32,Math.PI*r/18+.018,.16,.25,ma,0,0,a+Math.PI/2);
 }
 // Each collection has its own architectural bay, display ledges, individually modeled jackets and book IDs.
 for(let [ci,col] of COLLECTIONS.entries()){
   let s=col.side,z=col.z,x=s*15.8,ry=s<0?Math.PI/2:-Math.PI/2;
   B(x,1.74,z,1.24,3.4,5.52,paint.darkoak);
   B(s*15.08,.19,z,1.55,.38,5.68,paint.trim);B(s*15.12,3.38,z,1.48,.25,5.75,paint.trim);
   for(let end of [-1,1]){B(s*15.08,1.70,z+end*2.77,1.40,3.40,.20,paint.trim);B(s*14.34,1.70,z+end*2.77,.20,3.40,.28,paint.gold);for(let q=0;q<10;q++)B(s*14.24,.35+q*.29,z+end*2.77,.09,.09,.25,paint.darkoak);}
   let sign=plaque(room,s*15.10,floor+3.68,z,4.6,.73,ry,[col.name,col.symbol+' · '+col.count+' '+(col.count===1?'book':'books')],col.color);
   const two=col.count>7,upper=two?Math.ceil(col.count/2):col.count;
   const shelves=two?[1.86,.91]:[1.19];
   for(let y of shelves){B(s*14.99,y,z,1.22,.13,5.35,paint.oak);B(s*14.36,y-.03,z,.14,.12,5.38,paint.gold);}
   for(let j=0;j<col.count;j++){
     const i=col.start+j,loc=bookShelfLocation(i),zz=loc.z;
     const by=loc.y,xx=loc.x;const pageMaterial=paint.ivory;
     B(xx,by,zz,.26,.60,.43,pageMaterial);
     B(xx+s*.14,by,zz,.035,.65,.49,paint.darkoak);
     B(xx-s*.14,by,zz,.035,.65,.49,paint.darkoak);
     const cover=new T.Mesh(coverHitGeometry,coverHitMaterial);cover.visible=false;
     cover.position.set(xx-s*.163,floor+by,zz);cover.rotation.y=ry;cover.userData={bookIndex:i,collection:ci};room.add(cover);bookMeshes.push(cover);coverEntries.push({proxy:cover,name:BOOKS[i],i,collection:col,color:col.color});
     B(xx,by-.34,zz,.35,.045,.50,paint.gold);for(let j=0;j<5;j++)B(xx,by-.23+j*.10,zz+.219,.24,.008,.006,paint.darkoak);
   }
   collisions.push({x1:s<0?-16.75:14.18,x2:s<0?-14.18:16.75,z1:z-2.84,z2:z+2.84});
   stations.push({kind:'collection',index:ci,x:s*13.0,z,r:3.25,name:col.name});
 }
 // The central nave of the library is wide, with quiet reading tables and small life-theme lecterns.
 for(let [i,t] of THEMES.entries()){
   let s=t.x<0?-1:1,x=t.x,z=t.z;B(x,.56,z,.65,1.04,.62,paint.darkoak);B(x,1.10,z,1.02,.14,.76,paint.oak,0,0,s<0?-.18:.18);B(x,.10,z,1.0,.18,.99,paint.trim);
   const plaqueX=x-s*.40;plaque(room,plaqueX,floor+1.43,z,1.15,.67,s<0?Math.PI/2:-Math.PI/2,[t.name,t.ref],'#4b4330');
   collisions.push({x1:x-.55,x2:x+.55,z1:z-.55,z2:z+.55});stations.push({kind:'theme',index:i,x:x-s*.65,z,r:2.0,name:t.name});
 }
 for(let x of [-3.8,3.8])for(let z of [-7.5,-20.7,LIBRARY_EXTRA_TABLE_Z]){
   B(x,.86,z,2.8,.15,1.20,paint.oak);for(let s of [-1,1])for(let k of [-1,1])B(x+s*1.22,.44,z+k*.45,.15,.78,.15,paint.darkoak);
   B(x,.95,z,.46,.08,.35,paint.ivory);B(x+.24,.96,z,.04,.10,.34,paint.darkoak);
   collisions.push({x1:x-1.40,x2:x+1.40,z1:z-.67,z2:z+.67});
   for(let k of [-1,1]){B(x,.49,z+k*1.13,.80,.12,.62,paint.darkoak);B(x,.84,z+k*1.40,.80,.61,.11,paint.darkoak);for(let s of [-1,1])B(x+s*.32,.23,z+k*1.13,.10,.41,.52,paint.darkoak);collisions.push({x1:x-.43,x2:x+.43,z1:z+k*1.13-.39,z2:z+k*1.13+.39});}
 }
 B(0,.75,-30.75,2.9,1.38,1.2,paint.darkoak);
 // The original library index now stands independently in front of the expanded hall.
 for(const side of [-1,1])B(side*1.25,2.35,-31.27,.16,2.02,.18,paint.darkoak);
 B(0,3.35,-31.73,5.65,1.22,.17,paint.darkoak);
 B(0,1.49,-30.75,3.14,.15,1.45,paint.trim);plaque(room,0,floor+3.35,-31.63,5.5,1.1,0,['THE LIBRARY','66 books · 1,189 chapters','Read, reflect, return'],'#4b4230');
 collisions.push({x1:-1.6,x2:1.6,z1:-31.5,z2:-29.9});stations.push({kind:'index',x:0,z:-29,r:3,name:'Library index'});
 plaque(room,entry.sign.x,entry.sign.y,entry.sign.z,entry.sign.w,entry.sign.h,Math.PI,['STAIRS','Return to the church'],'#3c4638');
 // Anchored reading wing: a simple carved cross and framed greenery ornament,
 // not an additional doctrine or a shrine to a game character.
 B(0,3.45,backZ+.28,.30,3.0,.14,paint.darkoak);B(0,4.15,backZ+.28,1.65,.29,.14,paint.darkoak);
 plaque(room,0,floor+1.8,backZ+.36,5.2,.85,0,['READING HALL','Take time to read and reflect'],'#4b4230');
 // Directional banners use the actual shelf arrangement, above walking height.
 plaque(room,-5.0,floor+3.55,-1.4,4.25,.82,0,['OLD TESTAMENT','WEST · I–V · 39 BOOKS'],'#4e6247');
 plaque(room,5.0,floor+3.55,-1.4,4.25,.82,0,['NEW TESTAMENT','EAST · VI–X · 27 BOOKS'],'#775642');
 // Floors have separate subtle color strips, leaving the central route uncluttered.
 for(let col of COLLECTIONS){let colmat=M(col.color);for(let j=0;j<10;j++)B(col.side*12.6,.053,col.z+(j-4.5)*.42,.25,.025,.36,colmat);for(let j=0;j<15;j++){let z=col.z+(j-7)*.30;B(col.side*13.8,.047,z,.22,.023,.25,colmat);B(col.side*13.55,.05,z,.085,.025,.25,paint.gold);}}
 for(let batchData of pools.values()){let o=new T.InstancedMesh(batchData.g,batchData.m,batchData.rows.length);for(let i=0;i<batchData.rows.length;i++){let [x,y,z,w,h,d,ry,rx,rz]=batchData.rows[i];tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix);}o.computeBoundingSphere();batchData.group.add(o);}
 const covers=createCoverAtlas(T,room,coverEntries,e=>coverArtwork(e.name,e.i,e.collection));
 room.visible=false;
 return {room,stairs,collisions,bookMeshes,stations,count:bookMeshes.length,coverDrawCount:covers.draws.length,detailCount:[...pools.values()].reduce((a,b)=>a+b.rows.length,0)};
}
