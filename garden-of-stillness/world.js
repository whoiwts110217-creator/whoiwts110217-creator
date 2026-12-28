import {createController} from './controller.js';
import {islandChart} from './art/map.js';
import {createGreatBible,restingBibles} from './art/bible.js';
import {ACTIVITIES,createActivitySelection} from './activity-guide.js';
import {createWorshipPreference} from './worship-preference.js';
import {createGardenAir,airMix} from './garden-air.js';
import {carePicture} from './picture-care.js';
import {LEVEL,DENSE} from './art/phone.js';
import {settle} from './art/engine.js';
import {beginPainting} from './art/hall.js';
import {hudText,hudHidden,hudDisabled,hudData,hudStyle} from './hud-writes.js';
import {poseRescuedVisitor} from './rescue-visitor.js';
import {createRockField,clearRockArrival} from './rock-contact.js';
import {groundActor,createContactShadows} from './contact-visuals.js';
import {createTerrainHeightSampler,terrainRibbon,footedTrunk,buildPathLamp} from './terrain-contact.js';
import {buildWisps,setCalm,isCalm,WISP_CALM} from './art/wisps.js';
import {buildDiscoveries,discoveryInspections,DISCOVERIES} from './discoveries.js';
import {followEligible,PICK_RANGE} from './social-follow.js';
import {createVisitorNavigator} from './visitor-route.js';
import {createLiveEventNotice,liveEventButtonState} from './live-event-notice.js';
import {createChatView} from './chat-view.js';
import {T,SH} from './art/engine.js';
import {prepareRenderer,sunRig,raiseIsland,createWildlife} from './art/island.js';
import {buildChurch,flames,candles,shafts} from './art/church.js';
import {layPlanting} from './art/planting.js';
import {OUTDOOR_STAGE} from './outdoor-stage.js';
import {GARDEN_ARCH} from './garden-arch.js';
import {LIBRARY_EXTRA_TABLE_Z,inLibraryBounds,libraryMapY} from './library-layout.js';
import {BASEMENT_Y,STAIR,BOOKS,COLLECTIONS,THEMES,bookShelfLocation,coverArtwork,inStair,stairHeight,nextLevel,buildLibrary} from './library.js';
import {makePresence} from './presence.js';
import {createCharacter,poseCharacter} from './characters.js';
import {buildStage,makeWorshipAudio} from './stage.js';
import {createGardenClearance,overlaps} from './garden-clearance.js';
import {createSteadyCamera} from './steady-camera.js';
import {roundedBedGeometry,bedEdgeSegments,bedFlowerOffset} from './garden-beds.js';
import {CHEF_COLLISION} from './pie-chef.js';
import {makeChairs} from './chairs.js';
import {createBookCopies,makeCopyMeshes} from './book-copy.js';
import {createSessionInventory,bookDropPosition} from './inventory.js';
import {PORCH,churchGroundOffset,GARDEN_BENCHES,benchBounds,benchClearance,SCRIPTURE_PLAQUE} from './grounds.js';
import {mountSeatingPanel} from './seating-panel.js';
import {PHRASES,PHRASE_GROUPS,EMOTES,EMOTE_BY_ID,CHAIR_SLOTS,SLOT_X,SLOT_Z} from './community-data.js';
import {standingGestures,gestureAllowed,worshipProximity,visitorWorshipProximity,createPanelAudioMode,chooseClearApproach,createChatMutes} from './continuity.js';
import {mountConcernReport} from './host-panel.js';
import {readOwnerVisitorPermission,mountOwnerVisitor,chairRows} from './owner-visitor.js';
import {makeFrameMeter,makeRectIndex,batchOpaqueMeshes,movementDefaults,wrapCloudX,applyFoliageDetail,applyMicroDetail,freezeStaticTransforms,createStaticBoxCull} from './refinement.js';
import {createTrail,GATES,autoJogStep,trailStartPosition,handleAutoTrailKey} from './trail.js';
import {searchBible,foundMarkup} from './scripture-search.js';
import {chapterNodes,pageNodes,mountScriptureSphere} from './scripture-sphere.js';
import {TROPHIES,earnedTrophies,dateKey,trophyIcon} from './trophies.js';
import {mountTrail} from './trail-view.js';
import {bindWorldPointers} from './input.js';
import {createCompanionTrail} from './companion-trail.js';
import {cloakReach,cloakVerses,CLOAK_PASSAGE} from './cloak.js';
import {createRescue,createRescueAngel,createRescueCamera,RESCUE_LANDING} from './shore-rescue.js';
import {buildGardenArch,GARDEN_ARCH_INSPECTIONS} from './garden-arch.js';
import {buildOutdoorStage,OUTDOOR_STAGE_INSPECTION} from './outdoor-stage.js';
import {buildIslandEdge,WATER_EDGE_RADIUS,WATER_LEVEL,isBeyondWaterEdge,syncHiddenLoreVisibility} from './island-edge.js';
import {createCanoe} from './canoe.js';
import {coastRadius,surfaceLevel,waterLevel} from './guide.js';
import {showFirstEntry} from './entry-intro.js';
import {GARDEN_REALM,worldRegionView} from './realm.js';
import {createPerformanceCheck} from './performance-check.js';
import {settingsMarkup} from './settings-panel.js';
import {buildBulletinBoard,createBulletinPanel} from './bulletin.js';
import {BULLETIN_POINT} from './bulletin-data.js';
import {buildAccountTerminal,accountTerminalMarkup,mountAccountTerminal,consumeAccountReturn,ACCOUNT_TERMINAL_INSPECTION} from './account-terminal.js';
import {captureProfileSnapshot,mergeProfileSnapshot} from './profile-snapshot.js';
import {flightStep,chooseFlightLanding,flightClearance,readFlightPermission,buildOwnerWings} from './owner-flight.js';
import {EVENT_CATEGORIES,MOVEMENT_MODES,findEventObjects,catalogStats} from './event-object-catalog.js';
import {createModalGuard,keepModalTab} from './modal.js';
import {validReadingPlace,createPanelEpoch,validScriptureLibrary,verseReadingPlace} from './reader-session.js';
const $=id=>document.getElementById(id), canvas=$('view'), load=$('load'), loadText=$('loadText');
let renderer;
try {renderer=new T.WebGLRenderer({canvas,antialias:LEVEL<2,alpha:false,powerPreference:'high-performance'});} catch(e){loadText.textContent='This browser could not start WebGL. Try opening this site in Safari or Chrome with hardware acceleration.';import('./plain-reader.js').then(r=>r.openPlainReader(load)).catch(()=>{});throw e;}
const scene=new T.Scene(); const airStub={near:80,far:240};
const cam=new T.PerspectiveCamera(66,1,.08,900);prepareRenderer(renderer);
// Deterministic landscape, no external dependencies or assets.
let seed=834731;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}const range=(a,b)=>a+(b-a)*rand(), pick=a=>a[Math.floor(rand()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const S=(a,b,v)=>{let f=clamp((v-a)/(b-a),0,1);return f*f*(3-2*f);};
const BASE=1.0, radius=coastRadius;
function ground(x,z){let r=Math.hypot(x,z),a=Math.atan2(z,x),n=r/radius(a);if(r<32)return BASE;let h=BASE+S(32,54,r)*(2.5+1.2*Math.sin(x*.13)*Math.cos(z*.11)+.65*Math.sin((x+z)*.22));return h*(1-S(.75,.97,n))-.95*S(.82,1.0,n);}
let terrainHeight=null,pathHeight=null;const H=(x,z)=>terrainHeight?terrainHeight(x,z):ground(x,z); const churchX=0,churchZ=0;
const rig=sunRig(scene,renderer),sun=rig.sun;
const tex=(kind)=>{let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d');const fill=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};if(kind==='stone'){fill('#7f7a6d',0,0,128,128);for(let y=0;y<8;y++){for(let i=-1;i<5;i++){let x=i*32+(y%2)*16;let v=Math.floor(range(155,205));fill(`rgb(${v+12},${v+8},${v-9})`,x+1,y*16+1,30,14);fill('#f0dcc055',x+1,y*16+1,29,1);for(let k=0;k<16;k++)fill('#463b2e22',x+range(2,29),y*16+range(2,14),range(1,5),1);}}}else if(kind==='roof'){fill('#344a56',0,0,128,128);for(let j=0;j<8;j++)for(let i=-1;i<9;i++){let x=i*16+(j%2)*8,v=range(45,75)|0;fill(`rgb(${v-6},${v+9},${v+20})`,x+1,j*16+1,14,14);fill('#9aabaf44',x+1,j*16+1,14,1);}}else if(kind==='wood'){fill('#725039',0,0,128,128);for(let i=0;i<8;i++){fill(pick(['#826044','#a27c50','#936a44','#785338']),i*16+1,0,14,128);for(let k=0;k<14;k++)fill('#30251830',i*16+range(2,13),range(0,120),1,range(4,24));}}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.NearestMipmapLinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;return t;};
const materials={};const mat=(color,opts={})=>{const {roughness,metalness,...rest}=opts;return new T.MeshLambertMaterial({color,flatShading:true,...rest});};
const m={stone:mat(0xffffff,{map:tex('stone')}),trim:mat(0xd2c6a6),darkstone:mat(0x897f67),roof:mat(0xffffff,{map:tex('roof')}),wood:mat(0xffffff,{map:tex('wood')}),darkwood:mat(0x50321f),gold:mat(0xb8954f,{metalness:.35,roughness:.56}),iron:mat(0x343b39),white:mat(0xffefd0),cloth:mat(0x7e2638),green:mat(0x3b8055),soil:mat(0x72533c),path:mat(0xd7c69a),rock:mat(0x8e8d79),grass:mat(0xffffff,{vertexColors:true}),water:new T.MeshBasicMaterial(),leaf:mat(0xffffff),bark:mat(0xffffff),flower:mat(0xffffff),stem:mat(0x438240),flame:new T.MeshBasicMaterial({color:0xffc566}),glass:mat(0xffffff),tile:mat(0xb2a78b),blue:mat(0x527fad),red:mat(0xa96058)};
const geo={box:new T.BoxGeometry(1,1,1),sphere:new T.IcosahedronGeometry(1,1),low:new T.IcosahedronGeometry(1,0),petal:new T.OctahedronGeometry(1,0),cyl:new T.CylinderGeometry(1,1,1,8),cone:new T.ConeGeometry(1,1,8),quad:new T.PlaneGeometry(1,1)};
const batches=new Map(), dummy=new T.Object3D();let batchZone='outside';const exteriorDetails=[],stationaryMeshes=[],foliageLod=[],microLod=[];
// The plan: where everything stands. art/ decides what it looks like.
const plan={trees:[],bushes:[],flowers:[],sprigs:[],beds:[],rocks:[],benches:[],lamps:[],solids:[]},pathGeos=[],pathLines=[];let bedNow=null;
const inst=()=>{};function oldInst(g,material,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,color=null,shadow=false){const cell=batchZone==='outside'?Math.floor(x/36)+','+Math.floor(z/36):'';const key=g.uuid+':'+material.uuid+':'+shadow+':'+batchZone+':'+cell;let b=batches.get(key);if(!b){b={g,material,shadow,zone:batchZone,rows:[]};batches.set(key,b);}b.rows.push([x,y,z,sx,sy,sz,ry,rx,rz,color]);}
function mesh(){return new T.Object3D();}
function B(x,y,z,w,h,d,ma=m.stone,ry=0,rx=0,rz=0){inst(geo.box,ma,x,BASE+y,z,w,h,d,ry,rx,rz,null,true);}
function detail(x,y,z,w,h,d,ma=m.trim,ry=0){inst(geo.box,ma,x,BASE+y,z,w,h,d,ry);}
function cyl(x,y,z,r,h,ma=m.trim){return mesh(geo.cyl,ma,x,BASE+y,z,r,h,r);}
const solids=[];function solid(x1,x2,z1,z2,cameraPassable=false){solids.push({x1,x2,z1,z2,cameraPassable});}
// Terrain: irregular radially sampled island with colored faceted grass, sand and rocky coast.
const terrainP=[], terrainC=[], color=new T.Color();const seg=112,rings=44;
function landPoint(i,j){let a=i/seg*Math.PI*2,r=j/rings*radius(a);let x=r*Math.cos(a),z=r*Math.sin(a);return [x,H(x,z),z];}
function terrainTri(a,b,c,n){let avg=(a[1]+b[1]+c[1])/3;let v=range(.92,1.10),co=n>.92?0xcab68b:n>.84?0x9aab65:n>.59?0x699a4d:0x83b85c;if(avg<-.2)co=0xe6d1a0;color.set(co).multiplyScalar(v);
 // Clip only the small stair opening out of terrain, without removing the surrounding island.
 const x1=STAIR.x1-.045,x2=STAIR.x2+.045,z1=STAIR.z1-.045,z2=STAIR.z2+.045;
 const poly=[a,b,c],minX=Math.min(...poly.map(p=>p[0])),maxX=Math.max(...poly.map(p=>p[0])),minZ=Math.min(...poly.map(p=>p[2])),maxZ=Math.max(...poly.map(p=>p[2]));
 function clip(arr,axis,edge,greater){let out=[];for(let i=0;i<arr.length;i++){let p=arr[i],q=arr[(i+1)%arr.length],ip=greater?p[axis]>=edge:p[axis]<=edge,iq=greater?q[axis]>=edge:q[axis]<=edge;if(ip)out.push(p);if(ip!==iq){let t=(edge-p[axis])/(q[axis]-p[axis]);out.push(p.map((v,k)=>v+(q[k]-v)*t));}}return out;}
 function emit(arr){for(let i=1;i<arr.length-1;i++)for(let p of [arr[0],arr[i],arr[i+1]]){terrainP.push(...p);terrainC.push(color.r,color.g,color.b);}}
 if(maxX<=x1||minX>=x2||maxZ<=z1||minZ>=z2){emit(poly);return;}
 emit(clip(poly,0,x1,false));emit(clip(poly,0,x2,true));const mid=clip(clip(poly,0,x1,true),0,x2,false);emit(clip(mid,2,z1,false));emit(clip(mid,2,z2,true));
}
for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){let a=landPoint(i,j),b=landPoint(i+1,j),c=landPoint(i+1,j+1),d=landPoint(i,j+1);terrainTri(a,b,d,(j+.5)/rings);terrainTri(b,c,d,(j+.5)/rings);}
let landGeo=new T.BufferGeometry();landGeo.setAttribute('position',new T.Float32BufferAttribute(terrainP,3));landGeo.setAttribute('color',new T.Float32BufferAttribute(terrainC,3));landGeo.computeVertexNormals();terrainHeight=createTerrainHeightSampler(landGeo.attributes.position.array,ground);
// Ocean has animated stylized wave lines and bright teal near the island.
const pathTriangles=[];let pathLayer=0;
const walkTriangles=[];function strip(points,width,ma=m.path,drawn=points){const lift=.065+pathLayer++*.003;for(const y of terrainRibbon(points,width,H,{lift}).triangles)pathTriangles.push(y);if(!drawn)return;const ribbon=terrainRibbon(drawn,width,H,{lift});points=drawn;for(const y of ribbon.triangles)walkTriangles.push(y);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ribbon.positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(ribbon.uv,2));g.setIndex(ribbon.indices);g.computeVertexNormals();pathGeos.push([g,width]);pathLines.push({pts:points,w:width});}
const line=(x1,z1,x2,z2,n=30)=>Array.from({length:n+1},(_,i)=>[x1+(x2-x1)*i/n,z1+(z2-z1)*i/n]);
const arc=(r,start=0,end=Math.PI*2,n=100)=>Array.from({length:n+1},(_,i)=>{let a=start+(end-start)*i/n;return [r*Math.cos(a),r*Math.sin(a)];});
strip(line(0,13,0,75),3.8);strip(line(0,-14,0,-29),2.8,m.path,line(0,-14,0,-25));strip(line(-30,0,30,0),2.6,m.path,line(-25,0,25,0));strip(arc(25),2.2);strip(arc(56),1.5,mat(0xaa946f));
for(let q=0;q<4;q++){const a=q*Math.PI/2;const spur=Array.from({length:26},(_,i)=>{let r=25+i*1.2,k=a+Math.sin(i*.18)*.1;return [r*Math.cos(k),r*Math.sin(k)];});strip(spur,1.55,mat(0xbba481),q===1?null:spur);}
pathHeight=createTerrainHeightSampler(walkTriangles,()=>null);canvas.dataset.pathTriangles=String(pathTriangles.length/9);
const rockRows=[];
function coastRock(g,x,y,z,sx,sy,sz,yaw){inst(g,m.rock,x,y,z,sx,sy,sz,yaw);rockRows.push({vertices:g.attributes.position.array,x,y,z,sx,sy,sz,yaw});}
for(let i=0;i<180;i++){let a=range(0,Math.PI*2),r=radius(a)*range(.84,.99),x=Math.cos(a)*r,z=Math.sin(a)*r,sz=range(.3,1.5);coastRock(geo.low,x,H(x,z)-.09,z,sz,sz*range(.3,.85),sz*1.3,range(0,6));}
// Exterior and interior architecture, an English-inspired stone parish church.
batchZone='church';
function cutFloor(w,d,y,h,ma){let x1=-w/2,x2=w/2,z1=-d/2,z2=d/2;const F=(a,b,c,e)=>{if(b>a&&e>c)B((a+b)/2,y,(c+e)/2,b-a,h,e-c,ma);};F(x1,STAIR.x1,z1,z2);F(STAIR.x2,x2,z1,z2);F(STAIR.x1,STAIR.x2,z1,STAIR.z1);F(STAIR.x1,STAIR.x2,STAIR.z2,z2);}
cutFloor(14.3,28.2,.09,.18,m.darkstone);cutFloor(13.15,26.35,.19,.2,m.tile);
const floorY=.30;
for(let i=0;i<14;i++)for(let j=0;j<27;j++){let x=(i-6.5)*.91,z=(j-13)*.94;if(x+.46>STAIR.x1&&x-.46<STAIR.x2&&z+.48>STAIR.z1&&z-.48<STAIR.z2)continue;detail(x,.305,z,.885,.035,.915,((i+j)%2===0?m.tile:m.trim));}
for(const [i,p] of PORCH.entries())B(p.x,p.top-p.h/2,p.z,p.w,p.h,p.d,i?m.darkstone:m.trim);
const wall=6.52;
// The building itself is raised by gothic-church.js. Collisions stay exactly as they were.
for(let s of [-1,1]){const x=s*wall;solid(x-.55,x+.55,-13,13);for(let z of [-12,-6,0,6,12])solid(s*7.03-.65,s*7.03+.65,z-.65,z+.65);}
solid(-6.9,-1.7,12.65,13.45);solid(1.7,6.9,12.65,13.45);solid(-6.9,6.9,-13.45,-12.65);
const church=buildChurch(scene,{stair:STAIR,porch:PORCH,px:innerWidth*devicePixelRatio>1000?420:340});flames(church.root,candles);restingBibles(church.root);church.shafts=shafts(church.root);
// Open front entrance with stone arch surround and two hinged-looking oak doors.
function frontArch(){
 // Layered Romanesque stone surround, sculpted capitals and paneled oak leaves.
 // Every lower jamb remains outside the existing 3.4m clear opening.
 for(const side of [-1,1]){
  // The original open leaves retain their alignment, decorative raised rails
  // and punched iron straps; no newly closed door or gameplay obstruction.
  const x=side*1.72;
  B(x,1.94,12.44,.14,3.24,1.48,m.darkwood);
  for(let z of [11.98,12.44,12.90])B(x-side*.082,1.93,z,.045,2.94,.13,m.wood);
  for(let h of [.66,1.94,3.18]){B(x-side*.09,h,12.44,.065,.18,1.34,m.wood);B(x-side*.13,h,12.68,.045,.075,.80,m.iron);}
  B(x-side*.08,1.73,12.04,.12,.13,.20,m.gold);
 }
}
frontArch();
// Chancel, altar, communion railing, lectern, pulpit, baptismal font and pews.
B(0,.42,-9,12,.26,7.5,m.darkstone);B(0,.58,-9.8,11.6,.1,5.6,m.trim);B(0,.44,-5,5.5,.18,.75,m.trim);B(0,.6,-5.9,5.0,.2,.72,m.trim);
B(0,1.38,-10.15,3.85,1.28,1.65,m.wood);solid(-2.1,2.1,-11.14,-9.18);B(0,2.06,-10.15,4.12,.20,1.91,m.trim);B(0,1.86,-9.2,3.8,.32,.04,m.white);
B(0,3.0,-12.42,.20,2.67,.20,m.darkwood);B(0,3.45,-12.42,1.65,.19,.21,m.darkwood);solid(-.1,.1,-12.52,-12.32);
B(0,2.55,-9.95,.11,.85,.11,m.gold);B(0,2.69,-9.95,.64,.11,.11,m.gold);
function candle(x,y,z){cyl(x,y,z,.10,.09,m.gold);cyl(x,y+.25,z,.059,.44,m.white);mesh(geo.sphere,m.flame,x,BASE+y+.52,z,.047,.10,.047,0,0,0,false);}
for(let s of [-1,1]){candle(s*1.42,2.20,-10.05);candle(s*.97,2.20,-10.05);}
function book(x,y,z,w=.55){B(x,y,z,w,.08,.40,m.darkwood);B(x,y+.055,z-.01,w*.95,.065,.36,m.white);B(x,y+.09,z,w*.48,.02,.38,m.trim,0,0,.10);B(x+w*.25,y+.09,z,w*.48,.02,.38,m.white,0,0,-.10);}
book(0,2.22,-9.49,.72);
for(let s of [-1,1]){B(s*4.1,1.07,-5.2,3.2,.16,.16,m.wood);for(let k=0;k<7;k++)B(s*(2.7+k*.45),.76,-5.2,.08,.62,.08,m.darkwood);}

B(-4.5,1.34,-6.8,1.18,1.34,1.0,m.darkwood);B(-4.5,2.06,-6.8,1.35,.14,1.12,m.wood,0,.20);book(-4.5,2.18,-6.8,.52);solid(-5.16,-3.82,-7.4,-6.2);
B(4.2,1.36,-7,.55,1.56,.55,m.darkwood);B(4.2,2.16,-7,1.16,.10,.62,m.wood,0,.23);book(4.2,2.25,-7,.56);solid(3.6,4.8,-7.4,-6.6);
// Stone baptismal font and water basin.
cyl(-4.72,.48,10.3,.50,.32,m.darkstone);cyl(-4.72,.92,10.3,.30,.67,m.trim);cyl(-4.72,1.4,10.3,.62,.28,m.trim);mesh(geo.cyl,mat(0x659fa2,{roughness:.3}),-4.72,BASE+1.56,10.3,.48,.027,.48,0,0,0,false);solid(-5.4,-4.04,9.62,10.98);
// Pipe organ against rear side wall, with bench and keyboard.
B(4.63,1.4,-10.5,2.28,1.6,2.02,m.darkwood);for(let i=0;i<13;i++){let x=3.65+i*.155,ht=1.12+1.95*(1-Math.abs(i-6)/6);cyl(x,2.2+ht/2,-11.2,.075,ht,m.gold);}B(4.63,1.6,-9.38,1.8,.10,.43,m.white);for(let i=0;i<13;i++){detail(3.84+i*.128,1.66,-9.27,.06,.04,.20,m.darkwood);}B(4.63,.92,-8.76,1.35,.11,.50,m.wood);for(let s of [-1,1])B(4.63+s*.55,.63,-8.76,.12,.55,.46,m.darkwood);solid(3.42,5.84,-11.62,-8.4);
B(0,.326,1,1.6,.026,19.4,m.cloth);for(let s of [-1,1])for(let i=0;i<20;i++)detail(s*.73,.352,10.3-i, .06,.01,.6,m.gold);
// Text plaques as physical objects; real verses supplied in the inspection panel.
function plaque(){}
plaque(0,4.06,13.30,2.9,.36,['✝  CHURCH','OF THE GARDEN']);plaque(-5.9,2.25,10.85,1.2,.6,['BAPTISM','Matthew 28:19'],Math.PI/2);
plaque(SCRIPTURE_PLAQUE.x,SCRIPTURE_PLAQUE.y,SCRIPTURE_PLAQUE.z,SCRIPTURE_PLAQUE.w,SCRIPTURE_PLAQUE.h,['HOLY SCRIPTURE','John 14:27']);plaque(5.9,2.3,4.95,1.0,.48,['BE STILL','Psalm 46:10'],-Math.PI/2);
// Garden: long natural drifts of planting (art/planting.js). The old bordered beds and clipped rows are only counted
// through, so that every tree, rock and cloud after them keeps its place; none of them is drawn.
batchZone='outside';
const pathClearance=createGardenClearance(pathTriangles);
const bedPlots=[],bedKeepouts=[
 ...GARDEN_BENCHES.flatMap(b=>[{x:b.x,z:b.z,rx:1.3,rz:1.3},{x:b.approachX,z:b.approachZ,rx:.65,rz:.65}]),
 ...DISCOVERIES.map(d=>({x:d.x,z:d.z,rx:.65,rz:.65})),
 ...[-1,1].flatMap(s=>[15,23,31].map(z=>({x:s*3.25,z,rx:.40,rz:.40}))),
 ...[-1,1].map(s=>({x:s*2.24,z:26.5,rx:.40,rz:.85})),
 {x:0,z:0,rx:8,rz:14},
 {x:-5.75,z:-21,rx:2.7,rz:1.3}
];
function reservePlant(x,z,rx,rz,{beds=true,allowed=()=>true}={}){
 return pathClearance.place(x,z,rx,rz,(xx,zz)=>{
 const inner=Math.hypot(Math.max(0,Math.abs(xx)-rx),Math.max(0,Math.abs(zz)-rz)),outer=Math.hypot(Math.abs(xx)+rx,Math.abs(zz)+rz);
 return (outer<23.1||inner>26.9)&&allowed(xx,zz)&&!bedKeepouts.some(q=>overlaps(xx,zz,rx,rz,q))&&(!beds||!bedPlots.some(q=>overlaps(xx,zz,rx,rz,q)));});
}
const JEWEL=['#ff5c94','#ffcf3a','#fff4e2','#8d62ff','#ff6a3a','#6fa8ff','#d8123a'];const floraPalette=[0xe79ab9,0xf5d86d,0xf4f0cc,0x9b8ac8,0xf18464,0xa8c5ec,0xc74a68],greenPalette=[0x386f3d,0x538c48,0x649f48,0x397c58,0x85a950],shadowM=mat(0x486f39,{transparent:true,opacity:.24,depthWrite:false});
function flower(x,z,size=1,col=pick(floraPalette),render=true){const plant=()=>{};let y=H(x,z);let h=size*range(.18,.40);if(render)plan.flowers.push({x,z,h,c:JEWEL[floraPalette.indexOf(col)]??col,bed:!!bedNow,variant:bedNow?.variant??0});plant(geo.cyl,m.stem,x,y+h/2,z,.022*size,h,.022*size);let ry=range(0,6.28);for(let i=0;i<2;i++)plant(geo.low,m.leaf,x+(i?-.055:.055)*size,y+h*.45,z,.10*size,.025*size,.045*size,ry,0,i?-.4:.4,pick(greenPalette));for(let i=0;i<5;i++){let a=i*2*Math.PI/5+ry;plant(geo.petal,m.flower,x+Math.cos(a)*.065*size,y+h+.02,z+Math.sin(a)*.065*size,.062*size,.043*size,.062*size,0,0,0,col);}plant(geo.low,m.flower,x,y+h+.056*size,z,.045*size,.042*size,.045*size,0,0,0,0xe7b94f);}
function bush(x,z,s=1,flowered=false){const p=reservePlant(x,z,.90*s+.06,.90*s+.06);let render=!!p;if(p)[x,z]=p;if(render)plan.bushes.push({x,z,s,fl:flowered,trim:Math.hypot(x,z)<29});let y=H(x,z);const plant=()=>{};for(let i=0;i<4;i++){let a=i*1.57,h=range(.45,.70)*s;plant(geo.sphere,m.leaf,x+Math.cos(a)*.34*s,y+h*.65,z+Math.sin(a)*.34*s,.52*s,h,.56*s,range(0,6),0,0,pick(greenPalette));}if(flowered)for(let i=0;i<10;i++){let a=range(0,6),r=range(.15,.57)*s;plant(geo.low,m.flower,x+Math.cos(a)*r,y+range(.45,.90)*s,z+Math.sin(a)*r,.11*s,.08*s,.11*s,0,0,0,pick(floraPalette));}}
const roundedSoil=roundedBedGeometry(T);
function bed(x,z,w,d,variant){
 const rx=w/2+.14,rz=d/2+.14,p=reservePlant(x,z,rx,rz,{allowed:(xx,zz)=>Math.hypot(xx,zz)<24.5});
 if(!p)throw new Error('No safe garden bed position');
 [x,z]=p;bedPlots.push({x,z,rx,rz});bedNow={x,z,w,d,variant};plan.beds.push(bedNow);
 inst(roundedSoil,m.soil,x,H(x,z)+.07,z,w,1,d);
 for(const [i,b] of bedEdgeSegments(w,d).entries())inst(geo.box,m.trim,x+b.x,H(x+b.x,z+b.z)+.065,z+b.z,b.len+.012,.14,.19,b.yaw,0,0,[0x9b907b,0xb2a38d,0xbdb19b,0xa49883][(i+variant)%4]);
 for(let i=0;i<w*d*3.0;i++){
  // Identical four PRNG calls as before; no subsequent cloud/tree RNG changes.
  const nx=range(-1,1),nz=range(-1,1),[xx,zz]=bedFlowerOffset(nx,nz,w,d),size=range(.8,1.5),col=floraPalette[(variant+Math.floor(range(0,3)))%floraPalette.length];
  flower(x+xx,z+zz,size,col);
 }
 bedNow=null;
}

for(let s of [-1,1]){for(let z of [-9,-3,4,11]){bed(s*11.2,z,3.2,4.4,Math.floor(z+10)%7);bed(s*17.2,z,4.0,4.4,(Math.floor(z+18))%7);}for(let z of [17.8,22.0])bed(s*6.4,z,6.0,2.3,2);for(let x of [10.5,16.6])bed(s*x,-17.5,4.8,3,4);}
for(let i=0;i<45;i++){let a=i/45*2*Math.PI,r=27.4,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(Math.sin(a)*Math.cos(a))<.10)continue;if(benchClearance(x,z)){const a=Math.atan2(z,x);x+=Math.cos(a)*-2.4;z+=Math.sin(a)*-2.4;}bush(x,z,.8,i%3===0);}
for(let s of [-1,1])for(let z=-19;z<20;z+=2.25){if(Math.abs(z)>1.5)bush(s*21,z,.6,z%3<1);}
plan.flowers.length=plan.bushes.length=plan.beds.length=bedPlots.length=0;
plan.planting=layPlanting({pathClearance,bedKeepouts});
function gardenBench(x,z,ry){let y=H(x,z);function b(dx,h,dz,w,hh,d,ma){let X=x+Math.cos(ry)*dx+Math.sin(ry)*dz,Z=z-Math.sin(ry)*dx+Math.cos(ry)*dz;inst(geo.box,ma,X,y+h,Z,w,hh,d,ry);}b(0,.55,0,1.8,.10,.54,m.wood);for(let k=0;k<3;k++)b(0,.83+k*.13,.24,1.8,.09,.09,m.wood);for(let s of [-1,1]){b(s*.70,.29,0,.11,.54,.43,m.iron);b(s*.7,.84,.24,.075,.65,.09,m.iron);}const bounds=benchBounds({x,z,yaw:ry});solid(bounds.x1,bounds.x2,bounds.z1,bounds.z2,true);}
for(const b of GARDEN_BENCHES){gardenBench(b.x,b.z,b.yaw);plan.benches.push(b);}
for(let s of [-1,1])for(let z of [15,23,31]){buildPathLamp({x:s*3.25,z,ground:H,inst,geo,materials:m,solid});plan.lamps.push({x:s*3.25,z});}
function tree(x,z,h,type,render=true){if(render)plan.trees.push({x,z,h,type});const plant=()=>{};let y=H(x,z),tr=range(.15,.24)*h/5,foot=footedTrunk({x,z,height:h,radius:tr,ground:H});plant(geo.cyl,m.bark,x,foot.y,z,tr,foot.height,tr,range(0,6),0,0,pick([0x76563c,0x8a694e,0x9c8266]));if(type===0){for(let i=0;i<3;i++)plant(geo.cone,m.leaf,x,y+h*(.48+.18*i),z,h*(.27-.048*i),h*.53,h*(.27-.048*i),range(0,6),0,0,pick([0x245d48,0x356f52,0x407d51,0x55945a]));}else{let co=pick([0x5e9045,0x406f3f,0x84a34e,0x6a9f55,0xb1a557]);for(let i=0;i<5;i++){let a=i*Math.PI*2/5;let r=h*range(.10,.19);plant(geo.sphere,m.leaf,x+Math.cos(a)*r,y+h*range(.59,.82),z+Math.sin(a)*r,h*range(.19,.27),h*range(.18,.27),h*.24,range(0,6),0,0,co);}plant(geo.sphere,m.leaf,x,y+h*.84,z,h*.21,h*.23,h*.22,range(0,6),0,0,co);}const rr=tr+.12;if(render)solid(x-rr,x+rr,z-rr,z+rr);}
let treePositions=[];for(let i=0;i<1900&&treePositions.length<355;i++){let a=range(0,Math.PI*2),r=range(33,75);let x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(r-56)<2||Math.min(Math.abs(x),Math.abs(z))<2.4||(z>30&&z<50&&Math.abs(x)<5.5)||treePositions.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.8))continue;treePositions.push([x,z]);const h=range(4.2,10.3),type=rand()<.43?0:1;const p=reservePlant(x,z,h*.24/5+.17,h*.24/5+.17,{allowed:(xx,zz)=>Math.hypot(xx,zz)>=32&&Math.hypot(xx,zz)<=76});tree(...(p||[x,z]),h,type,!!p);}
for(let i=0;i<300;i++){let a=range(0,6.28),r=range(33,74),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(r-56)<1.3||Math.min(Math.abs(x),Math.abs(z))<2)continue;bush(x,z,range(.38,.95),rand()<.24);}
for(let i=0;i<1000;i++){let a=range(0,6.28),r=range(29,78),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(r-56)<1.2||Math.min(Math.abs(x),Math.abs(z))<2.0)continue;let sz=range(.12,.35),ry=range(0,6),rz=range(-.48,.48),col=pick(greenPalette),p=reservePlant(x,z,.28,.28);if(p){[x,z]=p;plan.sprigs.push({x,z,sz});}if(i%5===0)flower(x,z,range(.6,1.25),undefined,!!p);}
for(let i=0;i<50;i++){let a=range(0,6.28),r=range(70,82),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<3)continue;coastRock(geo.sphere,x,H(x,z)+.1,z,range(.25,.9),range(.15,.45),range(.25,.8),range(0,6));}
for(const t of plan.planting.trees){plan.trees.push(t);solid(t.x-.2,t.x+.2,t.z-.2,t.z+.2);}
plan.bushes.push(...plan.planting.shrubs);for(const q of plan.planting.stones)plan.rocks.push({...q,y:H(q.x,q.z)+q.sy*.15});
const shoreRocks=createRockField(rockRows,H);canvas.dataset.rockContact=rockRows.length+':'+shoreRocks.rocks.length;
// Clouds sit high above the coastline. Low-poly geometry, soft cream palette.
const cloudMat=new T.MeshStandardMaterial({color:0xffe9d8,roughness:1,emissive:0x5a3a66,emissiveIntensity:.5}),cloudRows=[],clouds=[];
for(let i=0;i<13;i++){let a=range(0,6.28),r=range(115,260),x=Math.cos(a)*r,z=Math.sin(a)*r,y=range(35,68);for(let k=0;k<7;k++)cloudRows.push([x,y,z,(k-3)*range(4,7),range(-2,2),range(-4,4),range(8,15),range(3,5),range(5,10)]);}
// Additional close-up details: exterior quoins, arch masonry, sanctuary furniture and garden paving.
batchZone='church';
for (let s of [-1,1]) {
  for(let z of [-7.58,-1.58,1.58,7.58]) {
    let x=s*5.9;
    B(x,3.30,z,.12,.15,.16,m.iron);
    candle(x,3.44,z);
  }
}
for(let z of [-7,1,9]){
  cyl(0,4.94,z,.035,2.22,m.iron);
  mesh(new T.TorusGeometry(.73,.055,6,24),m.gold,0,BASE+3.88,z,1,1,1,0,Math.PI/2,0,false);
  for(let k=0;k<6;k++){let a=k*Math.PI/3;candle(Math.cos(a)*.73,3.89,z+Math.sin(a)*.73);}
}
batchZone='outside';
for(let k=0;k<70;k++){let z=15+k*.78;for(let s of [-1,1]){
  let x=s*1.83;inst(geo.box,m.darkstone,x,H(x,z)+.08,z,.19,.13,.73,0,0,0,pick([0xaaa79a,0xc8c0aa,0xb6ab94]));
}}
for(let i=0;i<870;i++){
  let z=range(16,72),x=range(-1.56,1.56),w=range(.07,.26);
  inst(geo.low,m.flower,x,Math.max(H(x,z),pathHeight?.(x,z)??H(x,z))+.015,z,w,.009,w*range(.55,1.3),range(0,6),0,0,pick([0xd4c7a1,0xc5b68f,0xe1d2ad]));
}
// Same gulls and butterflies, batched animated transforms.
const wildlife=createWildlife(scene,{range,rand,pick,ground:H});
canvas.dataset.wildlifeDraws=wildlife.drawsBefore+':'+wildlife.drawsAfter;
buildGardenArch({ground:H,inst,geo,materials:m,solid,plaque,base:BASE});
buildOutdoorStage({ground:H,inst,geo,materials:m,solid,plaque,base:BASE});
buildDiscoveries({ground:H,inst,geo,materials:m,solid,plaque,base:BASE});
// Detail batches amortize thousands of plants, stone blocks, and small furnishings into few draws.
let instanceCount=0;
for(let b of batches.values()){let o=new T.InstancedMesh(b.g,b.material,b.rows.length);for(let i=0;i<b.rows.length;i++){let [x,y,z,sx,sy,sz,ry,rx,rz,c]=b.rows[i];dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);if(c!==null)o.setColorAt(i,new T.Color(c));}o.castShadow=b.shadow;o.receiveShadow=true;o.computeBoundingSphere();scene.add(o);if(b.zone==='outside'){exteriorDetails.push(o);if(b.g===geo.sphere&&b.material===m.leaf)foliageLod.push(o);
  if(b.rows.every(r=>Math.max(r[3],r[4],r[5])<.65)&&(b.material===m.flower||b.material===m.stem||b.material===m.leaf&&(b.g===geo.low||b.g===geo.cone)))microLod.push({mesh:o,count:b.rows.length});}instanceCount+=b.rows.length;}
let lastLod=-1;function updateFoliageDetail(now){
 if(now-lastLod<250)return;lastLod=now;const {simplified,total}=applyFoliageDetail(foliageLod,geo.sphere,geo.low,cam.position,quality,adaptive,mode==='aerial');
 hudData(canvas,'foliageDetail',simplified+':'+total);const micro=applyMicroDetail(microLod,cam.position,quality,adaptive,mode==='aerial');hudData(canvas,'microDetail',micro.hidden+':'+micro.total);
}
const steadyCamera=createSteadyCamera();
// All geometry built to here has a fixed object transform. Cloud/bird instances
// still animate through their independent buffers. The sky's star group tracks
// the camera, and lights, characters, chairs and props are not frozen.
plan.solids=solids.slice();
const island3=raiseIsland(scene,renderer,{land:landGeo,radius,H,plan,paths:pathLines,pathGeos,arch:GARDEN_ARCH,stage:OUTDOOR_STAGE,stones:DISCOVERIES,boardAt:BULLETIN_POINT,low:innerWidth*innerHeight*devicePixelRatio>9e6});
buildWisps({scene,lore:island3.sea.lore,stones:DISCOVERIES,ground:H});try{const c=localStorage.getItem(WISP_CALM);setCalm(c?c==='on':matchMedia('(prefers-reduced-motion: reduce)').matches);}catch{}const island=island3.island,heavens=island3.heaven;exteriorDetails.push(...island3.outdoors);
const fieldMeshes=new Set(island3.garden.fields.flatMap(f=>f.v.flat(2)));
const chairs=makeChairs(scene,BASE);let chairCollisions=chairs.collisions();
const worship=buildStage({scene,ground:H,base:BASE});solids.push(...worship.collisionRects,CHEF_COLLISION);const accountDesk=buildAccountTerminal(T,scene);solids.push(accountDesk.collision);const board=buildBulletinBoard(T,scene,H);solids.push(board.collision);const cameraSolids=solids.filter(r=>!r.cameraPassable);const worshipAudio=makeWorshipAudio({onState:status=>{const el=$('musicStatus');if(el)el.textContent=status;}});
const surfaceObjects=scene.children.filter(o=>!o.isLight&&o!==heavens.dome&&o!==heavens.heavens&&o!==sun.target&&!fieldMeshes.has(o));
const library=buildLibrary({scene,materials:m,geometries:geo,stoneMap:m.stone.map,woodMap:m.wood.map});
canvas.dataset.bookCoverDraws=library.count+':'+library.coverDrawCount;
const inspections=[
 ...GARDEN_ARCH_INSPECTIONS,...discoveryInspections(),OUTDOOR_STAGE_INSPECTION,ACCOUNT_TERMINAL_INSPECTION,{name:'Fellowship board',kind:'bulletin',...BULLETIN_POINT},
 {name:'Worship stage',kind:'stage',x:-3.3,z:-8.5,r:2.5},
 {name:'Fellowship pie table',kind:'pie',x:7.2,z:15.15,r:2.8},
 {name:'Library stairway',x:5.42,z:12.25,r:2.0,description:'Walk down the stone staircase at the right-hand side of the entrance to discover ten collections containing the 66 books of the Bible.',quote:'Thy word is a lamp unto my feet, and a light unto my path.',ref:'Psalm 119:105 (KJV)'},
 {name:'Church entrance',x:0,z:13.9,r:2.9,description:'The nave is the main body of a church. It leads toward the chancel, where the altar and lectern stand. The open oak doors welcome visitors.',quote:'Enter into his gates with thanksgiving, and into his courts with praise: be thankful unto him, and bless his name.',ref:'Psalm 100:4 (KJV)'},
 {name:'Baptismal font',x:-4.6,z:10.3,r:2.1,description:'The font holds water for Christian baptism. Fonts have appeared in churches for centuries; here it is placed near the entrance, a traditional location. Christian communities practice baptism in different ways.',quote:'Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost:',ref:'Matthew 28:19 (KJV)'},
 {name:'Folding chairs',kind:'chairs',x:3.4,z:4.1,r:2.3,description:'Folding chairs are shared and can be moved to marked spaces. The center aisle, church doors, altar and stairway stay clear.',quote:'For where two or three are gathered together in my name, there am I in the midst of them.',ref:'Matthew 18:20 (KJV)'},
 {name:'Pulpit',x:-4.5,z:-6.8,r:2.3,description:'The pulpit is the raised place from which a sermon is delivered. A Bible rests on its reading surface.',quote:'Thy word is a lamp unto my feet, and a light unto my path.',ref:'Psalm 119:105 (KJV)'},
 {name:'Lectern',x:4.2,z:-7,r:2.3,description:'The lectern supports a Bible during public readings. It is separate from the pulpit, which is used for preaching.',quote:'Till I come, give attendance to reading, to exhortation, to doctrine.',ref:'1 Timothy 4:13 (KJV)'},
 {name:'Altar and cross',x:0,z:-8.5,r:2.4,description:'The altar or communion table stands in the chancel. Candles, a cross and an open Bible occupy its surface. The cross above is the central Christian symbol of Christ’s crucifixion.',quote:'Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you.',ref:'John 14:27 (KJV), excerpt'},
 {name:'Pipe organ',x:4.6,z:-9.4,r:2.1,description:'A pipe organ uses wind passing through pipes of varying lengths to create musical tones. This modeled organ is a visual furnishing, not an audio instrument.',quote:'Praise him with the sound of the trumpet: praise him with the psaltery and harp.',ref:'Psalm 150:3 (KJV)'},
 {name:'Stained glass',x:5.7,z:8.5,r:2.0,description:'Colored glass and leaded divisions form the window. Each of these original windows tells a Bible story in jewel coloured glass, with its own words from Scripture set beneath it: eight along the nave, John 3:16 above the altar, and the vine and the lamp beside the door.',quote:'The heavens declare the glory of God; and the firmament sheweth his handywork.',ref:'Psalm 19:1 (KJV)'},
 {name:'Garden of peace',x:10.5,z:18,r:2.5,description:'Walk the paths and pause among the flower beds. The garden surrounds the church rather than competing with it.',quote:'Be still, and know that I am God:',ref:'Psalm 46:10 (KJV), excerpt'}
];
// Walking, touch controls, map, and camera modes.
const player={x:0,z:42,yaw:0,pitch:.10,speed:3.6,level:'upper',seated:false,emote:'',emoteUntil:0,followTarget:''};const meter=makeFrameMeter(),deviceCheck=createPerformanceCheck();let preferredCamera='third';try{if(localStorage.getItem('garden-camera-preference')==='walk')preferredCamera='walk';}catch{}
let mode=preferredCamera,cameraView='walk',quality='retro',time=0,near=null,paused=false,running=false,joy={x:0,y:0},keys=new Set(),last=performance.now(),renderedAt=0,adaptive=1,slow=0,fast=0,uiCache={};
function isInside(x,z){return Math.abs(x)<6.2&&z>-12.7&&z<12.7;}
function positionY(x,z,level){if(level==='water')return WATER_LEVEL-.20;if(level==='swim')return WATER_LEVEL-1.20;if(level==='stairs')return stairHeight(z);if(level==='lower')return BASEMENT_Y+.065;const soil=H(x,z),path=pathHeight?.(x,z);return Math.max(soil+churchGroundOffset(x,z),Number.isFinite(path)?path:soil);}
const grassShare=(x,z)=>Math.hypot(x,z)/radius(Math.atan2(z,x));
function feet(x,z){return player.level==='flight'?player.flightY:positionY(x,z,player.level);}
const rectIndices=new WeakMap();
function hit(list,x,z,rad=.23){let entry=rectIndices.get(list);if(!entry||entry.length!==list.length){entry={length:list.length,index:makeRectIndex(list)};rectIndices.set(list,entry);}return entry.index.hit(x,z,rad);}
let boatLookYaw=0;const rescue=createRescue(),rescueCamera=createRescueCamera(),canoe=createCanoe({scene,shoreRadius:radius,edgeRadius:WATER_EDGE_RADIUS,waterY:WATER_LEVEL,ground:H,canLandAt:(x,z)=>!hit(solids,x,z)&&!shoreRocks.blocked(x,z)});
function pass(x,z){
 const sx=x>STAIR.x1+.18&&x<STAIR.x2-.18;
 if(player.level==='stairs')return sx&&z>=STAIR.z1-.25&&z<=STAIR.z2+.35;
 if(player.level==='lower'){
  if(sx&&z>STAIR.z1-.20&&z<STAIR.z1+.32)return true;
  return inLibraryBounds(x,z)&&!hit(library.collisions,x,z);
 }
 if(z>STAIR.z1-.18&&z<STAIR.z2&&x>STAIR.x1-.23&&x<STAIR.x2+.23){if(!(sx&&player.z>=STAIR.z2-.28))return false;}
 let a=Math.atan2(z,x);if(Math.hypot(x,z)>WATER_EDGE_RADIUS+.25)return false;return !hit(solids,x,z)&&!hit(chairCollisions,x,z)&&shoreRocks.canStep(player,x,z);
}
// Visual trail uses the same current collision geometry, without changing the guide or player.
function companionWalkable(p){
 const {x,z,level}=p,sx=x>STAIR.x1+.18&&x<STAIR.x2-.18;
 if(level==='stairs')return sx&&z>=STAIR.z1-.25&&z<=STAIR.z2+.35;
 if(level==='lower'){if(sx&&z>STAIR.z1-.20&&z<STAIR.z1+.32)return true;return inLibraryBounds(x,z)&&!hit(library.collisions,x,z);}
 if(level!=='upper')return false;
 if(z>STAIR.z1-.18&&z<STAIR.z2&&x>STAIR.x1-.23&&x<STAIR.x2+.23&&!sx)return false;
 if(sx&&z<STAIR.z2&&z>STAIR.z1)return false;
 const a=Math.atan2(z,x);return Math.hypot(x,z)<=radius(a)*.945&&!hit(solids,x,z)&&!hit(chairCollisions,x,z)&&!shoreRocks.blocked(x,z);
}
let showCompanionTrail=true;try{showCompanionTrail=localStorage.getItem('garden-companion-trail')!=='off';}catch{}
const companionTrail=createCompanionTrail(T,scene,companionWalkable,positionY);
const activitySelection=createActivitySelection(),activityTrail=createCompanionTrail(T,scene,companionWalkable,positionY,{color:0x74e2f0,scale:.073,height:.105,name:'Personal blue activity trail',routeOptions:{nearDistance:.85,requireClearDestination:true},pointOptions:{spacing:.72,maxDistance:12,lead:.85,finish:.45}});
function clearActivityGuide(){activitySelection.clear();hudHidden($('activityGuideStop'),true);}
function showActivities(){
 const selected=activitySelection.selected;
 showPanel('Explore & activities','<p>Choose a destination to follow small blue glints. The companion’s original gold trail remains separate. You choose where to walk; no teleport or requirement.</p>'+ (selected?'<button id="cancelActivityGuide">Clear blue trail</button>':'')+'<div class="activity-list">'+ACTIVITIES.map(a=>'<button data-activity="'+a.id+'"><strong>'+esc(a.name)+'</strong><small>'+esc(a.detail)+'</small><span>Guide me · blue glints</span></button>').join('')+'</div><div class="grid"><button id="activityGather">Gather activities</button><button id="activityMap">Map</button></div>');
 document.querySelectorAll('[data-activity]').forEach(b=>b.onclick=()=>{const a=activitySelection.choose(b.dataset.activity);if(!a)return;closePanel();$('hint').textContent='Blue glints · '+a.name+' · walk freely or clear the trail.';hudHidden($('activityGuideStop'),false);});
 if($('cancelActivityGuide'))$('cancelActivityGuide').onclick=()=>{clearActivityGuide();closePanel();};
 $('activityGather').onclick=()=>showGather('actions');$('activityMap').onclick=showMap;
}

function movePlayer(dx,dz){
 let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));for(let i=0;i<n;i++){
 if(pass(player.x+dx/n,player.z)&&(!surfaceLevel(player.level)||canoe.canPass(player,player.x+dx/n,player.z)))player.x+=dx/n;
 if(pass(player.x,player.z+dz/n)&&(!surfaceLevel(player.level)||canoe.canPass(player,player.x,player.z+dz/n)))player.z+=dz/n;
 if(surfaceLevel(player.level)){
  const wet=Math.hypot(player.x,player.z)>radius(Math.atan2(player.z,player.x));
  const next=wet?'swim':'upper';
  if(player.level!==next){player.level=next;if(wet){trail.stop();stopEmote();$('hint').textContent='Swimming · return to the shore or explore the water.';}}
  if(wet&&isBeyondWaterEdge(player.x,player.z)){beginShoreRescue();break;}
  if(!wet)player.level=nextLevel('upper',player.x,player.z);
 }else player.level=nextLevel(player.level,player.x,player.z);
 }
}

// Resume the exact in-world location on reload, except seated players resume beside the seat.
const resumeKey='garden-of-stillness-position-v1';let lastSaved=0;
function restorePosition(){
 try{let saved=JSON.parse(sessionStorage.getItem(resumeKey)||'null');if(!saved||!['upper','stairs','lower'].includes(saved.level)||![saved.x,saved.z,saved.yaw,saved.pitch].every(Number.isFinite))return;
 let original={...player};player.level=saved.level;player.x=saved.x;player.z=saved.z;
 if(player.level==='upper'&&Math.hypot(player.x,player.z)>radius(Math.atan2(player.z,player.x))){Object.assign(player,original);return;}
 if(player.level==='upper'&&shoreRocks.blocked(saved.x,saved.z)){const q=clearRockArrival(saved.x,saved.z,(x,z)=>shoreRocks.blocked(x,z)||hit(solids,x,z)||hit(chairCollisions,x,z),(x,z)=>Math.hypot(x,z)<radius(Math.atan2(z,x)));if(q){player.x=q.x;player.z=q.z;}else{Object.assign(player,original);return;}}
 if(!pass(player.x,player.z)){Object.assign(player,original);return;}
 player.yaw=saved.yaw;player.pitch=clamp(saved.pitch,-1.18,1.08);
 }catch{}
}
restorePosition();
function savePosition(){try{
 let x=player.seated&&seat?seat.approachX:player.x,z=player.seated&&seat?seat.approachZ:player.z,level=player.level;
 if(player.level==='flight'){const safe=chooseFlightLanding(player,flightLandable,RESCUE_LANDING);x=safe.x;z=safe.z;level='upper';}
 else if(rescue.active){x=RESCUE_LANDING.x;z=RESCUE_LANDING.z;level='upper';}
 else if(waterLevel(level)){const angle=Math.atan2(z,x),r=radius(angle)*.94;x=Math.cos(angle)*r;z=Math.sin(angle)*r;level='upper';}
 sessionStorage.setItem(resumeKey,JSON.stringify({x,z,level,yaw:player.yaw,pitch:player.pitch}));}catch{}}

addEventListener('pagehide',savePosition);const pictureCare=carePicture(canvas,{save:savePosition,load,text:loadText,plain:()=>import('./plain-reader.js').then(r=>r.openPlainReader(load)).catch(()=>{})});
let trailRaw=null;try{trailRaw=JSON.parse(localStorage.getItem('garden-trail-v1')||'null');}catch{}
const trail=createTrail(trailRaw);
const trailView=mountTrail({scene,ground:H,trail,onSave:saveTrail,onRead:readTrailPassage});
function readTrailPassage(n){const m=/^(.+?) (\d+):(\d+)/.exec(n.ref);if(!m)return;const b=Number.isInteger(n.book)?n.book:BOOKS.findIndex(x=>x===(m[1]==='Psalm'?'Psalms':m[1]));if(b>=0)openBible(b,+m[2],Math.floor((+m[3]-1)/12),false,+m[3]);}
function saveTrail(p=trail.state.progress){try{localStorage.setItem('garden-trail-v1',JSON.stringify(p));return true;}catch{return false;}}
$('trailStop').onclick=()=>{trail.stop();$('trailHud').hidden=true;canvas.focus();};
const selfActor=createCharacter(0x536957,false),figure=selfActor.group;scene.add(figure);let ownWings=null;const contactShadows=createContactShadows(T,scene,positionY);
const guardian=createRescueAngel(T,scene,createCharacter,{geometry:geo.sphere,material:cloudMat,rows:cloudRows});
const rescueButtons=['liveEventBtn','mapBtn','viewBtn','helpBtn','gatherBtn','run','turn','sitBtn','interact','boatBtn','cloakBtn','borrowedBtn','pickupCopy'];let rescueFrame=null;
function setRescueControls(disabled){syncFlightControls();for(const id of rescueButtons)$(id).disabled=disabled;refreshLiveNotice();}
function beginShoreRescue(){stopFollowing(false);if(!rescue.begin(player,RESCUE_LANDING,(x,z)=>positionY(x,z,'upper')))return;presence.heartbeat();stopEmote();trail.stop();clearInput();rescueCamera.reset();setRescueControls(true);$('hint').textContent='A gentle rescue · drag or use arrow keys to look around.';savePosition();}
function finishShoreRescue(frame){canoe.reset();boatLookYaw=0;player.x=frame.player.x;player.z=frame.player.z;player.level='upper';player.yaw=0;player.pitch=.08;rescueFrame=null;guardian.frame(null,time);rescueCamera.reset();clearInput();setRescueControls(false);$('hint').textContent='Back safely in the church gardens · explore at your own pace.';savePosition();presence.notifyRescue();}
const inventory=createSessionInventory(),copies=createBookCopies(inventory),copyMeshes=makeCopyMeshes(scene,cam,selfActor,COLLECTIONS);
function applyChairs(rows,rev){if(chairs.apply(rows,rev)){chairCollisions=chairs.collisions();if(player.seated&&seat?.chairId!==undefined){const c=chairs.positions().find(c=>c.id===seat.chairId);if(!c||Math.hypot(c.x-player.x,c.z-player.z)>.2)standUp();}if(player.level==='upper'&&!player.seated&&!pass(player.x,player.z)){const obstacle=chairs.positions().find(c=>Math.abs(c.x-player.x)<.51&&Math.abs(c.z-player.z)<.51);const clear=obstacle&&chooseClearApproach(player,obstacle,pass);if(clear){player.x=clear[0];player.z=clear[1];}}}}
let seatingPanel=null;
const liveEventNotice=createLiveEventNotice();let liveNoticeChecked=0;
function refreshLiveNotice(){liveNoticeChecked=performance.now();const state=liveEventButtonState(liveEventNotice,rescue.active),btn=$('liveEventBtn');if(btn.hidden===state.visible)btn.hidden=!state.visible;if(btn.disabled!==state.disabled)btn.disabled=state.disabled;if(state.label&&btn.textContent!==state.label)btn.textContent=state.label;}
const presence=makePresence({scene,player,ground:H,positionY,cloudStyle:{geometry:geo.sphere,material:cloudMat,rows:cloudRows},statusElement:$('presenceStatus'),onRoundTrip:(kind,begin,end)=>deviceCheck.roundTrip(kind,begin,end),onChairs:applyChairs,onSnapshot:()=>seatingPanel?.update(),onLiveEvent:(value,serverTime)=>{if(value)liveEventNotice.update(value,serverTime);else liveEventNotice.clear();refreshLiveNotice();},getChairVersion:()=>chairs.version,onFlightDenied:()=>{flightAllowed=false;if(player.level==='flight')landFlight('Owner authorization expired · returned safely');syncFlightControls();},onSeatDenied:()=>{standUp();$('hint').textContent='That seat is already taken. Choose another.';}});
try{const q=localStorage.getItem('garden-render-quality');if(['retro','sharp','battery'].includes(q))quality=q;}catch{}
const viewport=$('world');let viewportW=0,viewportH=0;
function resize(){const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight);viewportW=w;viewportH=h;const cap=quality==='sharp'?Math.min(devicePixelRatio,1.70):quality==='battery'?Math.min(.95,800/Math.max(w,h))*adaptive:Math.min(Math.max(1.55,devicePixelRatio),DENSE,1760/Math.max(w,h))*adaptive;renderer.setPixelRatio(cap);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
// Dynamic viewport or safe-area changes can resize the CSS play surface
// independently of the browser's window resize event (e.g. mobile chrome).
if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>{if(viewport.clientWidth!==viewportW||viewport.clientHeight!==viewportH)resize();});observer.observe(viewport);}
let focusBeforePanel=null,chatTimer=null,gatherTab='actions',chatMuted=false;const chatView=createChatView();
const modalGuard=createModalGuard($('world'),$('panel')),panelEpoch=createPanelEpoch();
const panelAudio=createPanelAudioMode();
let silenceQuiet=false;try{silenceQuiet=localStorage.getItem('garden-quiet-worship')==='silent';}catch{}
function refreshWorship(){const quiet=paused&&panelAudio.quiet;const proximity=visitorWorshipProximity(player,{hidden:document.hidden,quiet,silenceQuiet});worshipAudio.setProximity(proximity);hudData(canvas,'worshipProximity',proximity);gardenAir.place(airMix(player,{inside:isInside(player.x,player.z),hidden:document.hidden,quiet,silenceQuiet,shore:radius(Math.atan2(player.z,player.x))}));}
let worshipStorage;try{worshipStorage=localStorage;}catch{}
const worshipPreference=createWorshipPreference({storage:worshipStorage,audio:worshipAudio,refresh:refreshWorship});
const gardenAir=createGardenAir({storage:worshipStorage,musicWanted:worshipPreference.enabled});
function unlockWorship(e){if(e.isTrusted&&!document.hidden&&!$('entryIntro')&&gardenAir.waiting){refreshWorship();gardenAir.start();}worshipPreference.gesture({trusted:e.isTrusted,hidden:document.hidden,intro:!!$('entryIntro'),stopTarget:!!e.target?.closest?.('#stopWorship')});}
for(const type of ['pointerup','touchend','click','keydown'])document.addEventListener(type,unlockWorship,{capture:true,passive:true});
let accountReturnPending=consumeAccountReturn();
function openReturnedAccount(){if(accountReturnPending){accountReturnPending=false;showAccountTerminal();}}
function beginEntry(force=false){return showFirstEntry({force,musicEnabled:worshipPreference.enabled,onMusicChoice:v=>{worshipPreference.remember(v);if(!v)gardenAir.setVolume(0);else if(gardenAir.volume===0)gardenAir.setVolume(.3);},onEnter:e=>{clearInput();canvas.focus({preventScroll:true});if(e?.isTrusted)unlockWorship(e);openReturnedAccount();}});}


function stopChatPoll(){chatView.close();if(chatTimer!==null){clearInterval(chatTimer);chatTimer=null;}}
function stopSeating(){seatingPanel?.close();seatingPanel=null;}
let activeScriptureSphere=null;
function clearScriptureSphere(){activeScriptureSphere?.stop();activeScriptureSphere=null;}
function closePanel(){clearScriptureSphere();panelEpoch.close();panelAudio.close();stopSeating();stopChatPoll();paused=false;$('panel').classList.remove('reader-open','atlas-open');$('panel').hidden=true;modalGuard.close();refreshWorship();keys.clear();last=performance.now();if(focusBeforePanel&&focusBeforePanel.isConnected&&!focusBeforePanel.hidden)focusBeforePanel.focus({preventScroll:true});else canvas.focus({preventScroll:true});focusBeforePanel=null;}
function showPanel(title,body){clearScriptureSphere();stopFollowing(false);const token=panelEpoch.open();panelAudio.open(title);deviceCheck.interrupt();stopSeating();stopChatPoll();if(!paused)focusBeforePanel=document.activeElement;clearInput();paused=true;$('panel').classList.remove('reader-open','atlas-open');$('panelTitle').textContent=title;$('panelBody').innerHTML=body;$('panel').hidden=false;modalGuard.open();$('panel').scrollTop=0;refreshWorship();$('close').focus({preventScroll:true});return token;}
$('close').onclick=closePanel;
const bulletin=createBulletinPanel({showPanel,current:token=>panelEpoch.current(token),community:(a,p)=>presence.community(a,p),closePanel});
let bibleData=null,biblePromise=null,bibleSelection={book:42,chapter:14},readingPage=0;
let librarySave={bookmarks:{},opened:{},notes:{},lastRead:null};
try{const saved=JSON.parse(localStorage.getItem('stillness-library-v2')||'null');if(saved&&typeof saved==='object'){librarySave.lastRead=validReadingPlace(saved.lastRead);for(let i=0;i<66;i++){let b=saved.bookmarks?.[i];if(b&&Number.isInteger(b.chapter)&&b.chapter>0&&Number.isInteger(b.page)&&b.page>=0){librarySave.bookmarks[i]={chapter:b.chapter,page:b.page};if(Number.isInteger(b.verse)&&b.verse>0&&Math.floor((b.verse-1)/12)===b.page)librarySave.bookmarks[i].verse=b.verse;}if(saved.opened?.[i]===true)librarySave.opened[i]=true;}for(let i=0;i<THEMES.length;i++)if(typeof saved.notes?.[i]==='string')librarySave.notes[i]=saved.notes[i].slice(0,20000);}}catch{}
function persistLibrary(){try{localStorage.setItem('stillness-library-v2',JSON.stringify(librarySave));return true;}catch{return false;}}
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
async function getBible(){if(bibleData)return bibleData;if(!biblePromise)biblePromise=fetch(document.documentElement.dataset.scripture||'scripture.json').then(r=>{if(!r.ok)throw Error('Scripture unavailable');return r.json();}).then(d=>{if(!validScriptureLibrary(d,BOOKS))throw Error('Incomplete scripture library');bibleData=d;return d;}).catch(e=>{biblePromise=null;throw e;});return biblePromise;}
function openBorrowed(){
 copies.expire(Date.now());const b=copies.held;
 if(!b){showPanel('Inventory','<p class="library-kicker">SESSION INVENTORY · EMPTY</p><div class="inventory-empty">Nothing carried yet.</div><p>Borrow a reading copy from the library to take with you. Your belongings are temporary for this visit.</p><div class="grid"><button id="inventoryLibrary">Browse library</button><button id="carryCopy">Back to garden</button></div>');$('inventoryLibrary').onclick=showLibraryIndex;$('carryCopy').onclick=closePanel;return;}
 const col=COLLECTIONS.find(c=>b.book>=c.start&&b.book<c.start+c.count);
 showPanel('Inventory','<p class="library-kicker">SESSION INVENTORY · 1 ITEM</p><div class="inventory-item" style="--cover:'+col.color+'"><span class="inventory-book" aria-hidden="true">✝</span><div><strong>'+esc(BOOKS[b.book])+'</strong><small>Reading copy · KJV · Chapter '+b.chapter+', page '+(b.page+1)+'</small></div></div><p>Original volumes stay in the library. A copy placed down remains for five seconds.</p><div class="grid"><button id="readCopy">Read copy</button><button id="putCopy">Put down copy</button><button id="carryCopy">Keep carrying</button></div><p id="inventoryStatus" role="status"></p>');
 $('readCopy').onclick=()=>openBible(b.book,b.chapter,b.page);$('carryCopy').onclick=closePanel;
 $('putCopy').disabled=player.seated||player.level==='stairs'||waterLevel(player.level)||mode==='aerial'||rescue.active;
 $('putCopy').onclick=()=>{const p=bookDropPosition(player,pass,positionY);if(!p){$('inventoryStatus').textContent='Choose a clear place to put the copy down.';return;}if(copies.drop(p,Date.now())){closePanel();$('hint').textContent='Copy placed ahead · pick it up within five seconds.';updateCopies();}};
}
$('borrowedBtn').onclick=openBorrowed;
$('pickupCopy').onclick=()=>{const b=copies.near(player,Date.now());if(b&&copies.pick(player,b.id,Date.now())){$('hint').textContent='Picked up '+BOOKS[b.book]+' · in inventory.';updateCopies();}};
function updateCopies(){const now=Date.now();copies.expire(now);const b=copies.held,d=mode==='aerial'||rescue.active?null:copies.near(player,now);hudHidden($('borrowedBtn'),mode==='aerial');const label=b?'Inventory · 1':'Inventory';if($('borrowedBtn').textContent!==label)$('borrowedBtn').textContent=label;hudData($('borrowedBtn'),'held',b?1:0);hudHidden($('pickupCopy'),!d);if(d){const label='Pick up '+BOOKS[d.book]+' · '+Math.ceil((d.expires-now)/1000)+'s';if($('pickupCopy').textContent!==label)$('pickupCopy').textContent=label;}copyMeshes.frame(copies,player,cameraView);}
function paintCovers(){const next=$('panelBody').querySelector('canvas[data-cover]:not([data-done])');if(!next)return;next.dataset.done='1';const i=+next.dataset.cover,g=next.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(coverArtwork(BOOKS[i],i,COLLECTIONS.find(c=>i>=c.start&&i<c.start+c.count)),0,0,224,297);setTimeout(paintCovers,0);}
new MutationObserver(paintCovers).observe($('panelBody'),{childList:true,subtree:true});
function bookButton(i){let col=COLLECTIONS.find(c=>i>=c.start&&i<c.start+c.count);return `<button class="volume-card" data-book="${i}" style="--cover:${col.color}" aria-label="${esc(BOOKS[i])}, book ${i+1} of 66${librarySave.bookmarks[i]?', bookmark saved':''}"><canvas data-cover="${i}" width="224" height="297" aria-hidden="true"></canvas>${librarySave.bookmarks[i]?'<small>Bookmarked</small>':''}</button>`;}
function bindBooks(){document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>openBookSphere(+b.dataset.book));}
function openCollection(index){const c=COLLECTIONS[index];if(!c)return;showPanel(c.name,`<p class="library-kicker">COLLECTION ${c.symbol} · ${c.count} ${c.count===1?'VOLUME':'VOLUMES'}</p><p>${esc(c.desc)}. Select any individual book to open its chapter sphere.</p><div class="volumes">${Array.from({length:c.count},(_,i)=>bookButton(c.start+i)).join('')}</div><div class="grid"><button id="libIndex">All 66 books</button><button id="backWorld">Back to the library</button></div>`);bindBooks();$('libIndex').onclick=showLibraryIndex;$('backWorld').onclick=closePanel;}
function showLibraryIndex(){
 const opened=Object.keys(librarySave.opened).length,marks=Object.keys(librarySave.bookmarks).length,lastRead=librarySave.lastRead;
 showPanel('Scripture library',`<p class="library-kicker">66 BOOKS · 1,189 CHAPTERS · 31,102 VERSES</p>${sphereMarkup("66 illustrated volumes")}<div class="grid"><button id="openGreat">Open the Great Bible</button><button id="findVerse">Search scripture</button><button id="reflections">Life & reflection</button><button id="findShelf">Find a physical book</button>${lastRead?'<button id="resumeRead">Continue '+esc(BOOKS[lastRead.book])+' '+lastRead.chapter+'</button>':''}</div><p>${opened} opened · ${marks} bookmarked on this device. Every volume is free and requires no login. This library follows the traditional 66-book Protestant KJV collection; other Christian traditions include additional books or use different translations.</p><details class="sphere-list"><summary>Browse ten collections</summary><div class="library-collections">${COLLECTIONS.map((c,i)=>`<button data-coll="${i}" style="--cover:${c.color}"><strong>${esc(c.name)}</strong><span>${c.count} ${c.count===1?'book':'books'} · ${c.symbol}</span></button>`).join('')}</div></details><details class="sphere-list"><summary>All 66 books · list view</summary><div class="volumes">${BOOKS.map((_,i)=>bookButton(i)).join('')}</div></details>`);
 bindBooks();const entries=BOOKS.map((label,i)=>({label,detail:'KJV · Book '+(i+1),index:i}));bindSphere(entries,e=>openBookSphere(e.index),e=>coverArtwork(e.label,e.index,COLLECTIONS.find(c=>e.index>=c.start&&e.index<c.start+c.count)));document.querySelectorAll('[data-coll]').forEach(b=>b.onclick=()=>openCollection(+b.dataset.coll));$('openGreat').onclick=()=>openGreat();$('findVerse').onclick=searchScripture;$('reflections').onclick=showThemes;$('findShelf').onclick=()=>showBookLocator();if($('resumeRead'))$('resumeRead').onclick=()=>openBible(lastRead.book,lastRead.chapter,lastRead.page);
}
function sphereMarkup(label){return `<section class="scripture-sphere" aria-label="${esc(label)}"><div class="sphere-caption"><span>VISUAL SCRIPTURE ATLAS</span><strong>${esc(label)}</strong></div><canvas id="scriptureSphere" tabindex="0" aria-label="Rotating sphere. Drag or use arrow keys; use the selection menu for direct navigation."></canvas><p id="sphereDescription" class="sphere-description"></p><div class="grid sphere-actions"><button id="spherePause" type="button">Pause rotation</button><button id="sphereOpen" type="button">Open selected</button></div><label for="sphereSelect" class="sphere-select">Direct selection<select id="sphereSelect"></select></label></section>`;}
function bindSphere(entries,select,cover=null){
 $('panel').classList.add('atlas-open');
 const picker=$('sphereSelect');for(const [i,entry] of entries.entries()){const o=document.createElement('option');o.value=String(i);o.textContent=entry.label+' · '+entry.detail;picker.append(o);}
 $('sphereOpen').onclick=()=>select(entries[Number(picker.value)]);
 activeScriptureSphere=mountScriptureSphere($('scriptureSphere'),entries,{onSelect:select,cover,pauseButton:$('spherePause'),description:$('sphereDescription')});
 picker.onchange=()=>activeScriptureSphere?.focus(Number(picker.value));
}
async function openBookSphere(book,mode='chapters',chapter=null){
 if(!Number.isInteger(book)||book<0||book>=BOOKS.length)return;
 const token=showPanel('Holy Bible · KJV','<p>Opening the book atlas…</p>');
 try{const data=await getBible();if(!panelEpoch.current(token))return;
  const b=data[book],col=COLLECTIONS.find(c=>book>=c.start&&book<c.start+c.count),mark=librarySave.bookmarks[book];
  const chapters=chapterNodes(b),allPages=pageNodes(b),entries=mode==='chapters'?chapters:mode==='chapter-pages'?pageNodes(b,chapter):allPages;
  const label=mode==='chapters'?chapters.length+' chapters':mode==='chapter-pages'?'Chapter '+chapter+' · '+entries.length+' pages':allPages.length+' pages across '+chapters.length+' chapters';
  $('panelTitle').textContent=b.n+' · Scripture atlas';
  $('panelBody').innerHTML=`<div class="book-banner" style="--cover:${col.color}"><canvas data-cover="${book}" width="224" height="297" aria-hidden="true"></canvas><span>${col.symbol} · BOOK ${book+1} OF 66</span><strong>${esc(b.n)}</strong><small>${esc(col.name)} · King James Version</small></div><p class="library-kicker">${chapters.length} CHAPTERS · ${allPages.length} READING PAGES · ${b.c.reduce((n,ch)=>n+ch.length,0)} VERSES</p><div class="grid sphere-mode"><button id="sphereChapters" aria-pressed="${mode==='chapters'}">Chapters</button><button id="spherePages" aria-pressed="${mode==='pages'}">All pages</button></div>${sphereMarkup(label)}<div class="grid"><button id="sphereRead">${mark?'Read saved page':'Read from beginning'}</button><button id="sphereShelf">Find this book on its shelf</button><button id="sphereBooks">All 66 books</button><button id="sphereSearch">Search scripture</button></div>`;
  bindSphere(entries,e=>mode==='chapters'?openBookSphere(book,'chapter-pages',e.chapter):openBible(book,e.chapter,e.page));
  $('sphereChapters').onclick=()=>openBookSphere(book);$('spherePages').onclick=()=>openBookSphere(book,'pages');$('sphereRead').onclick=()=>openBible(book);$('sphereShelf').onclick=()=>showBookLocator(book);$('sphereBooks').onclick=showLibraryIndex;$('sphereSearch').onclick=searchScripture;
 }catch{if(panelEpoch.current(token))$('panelBody').textContent='The scripture file could not be opened. Close and try again.';}
}
function showThemes(){showPanel('Life & reflection',`<p>These twelve subjects are invitations to read, reflect and draw your own conclusions. They are not tests or requirements.</p><div class="library-collections">${THEMES.map((t,i)=>`<button data-theme="${i}"><strong>${esc(t.name)}</strong><span>${esc(t.ref)}</span></button>`).join('')}</div><button id="backLibrary">All books</button>`);document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>openTheme(+b.dataset.theme));$('backLibrary').onclick=showLibraryIndex;}
async function openTheme(index){let t=THEMES[index];if(!t)return;const token=showPanel(t.name,'<p>Opening the passage…</p>');try{let d=await getBible();if(!panelEpoch.current(token))return;let verse=d[t.book].c[t.chapter-1][t.verse-1];$('panelBody').innerHTML=`<p>${esc(t.desc)}</p><blockquote>${esc(verse)}</blockquote><p><small>${esc(t.ref)} · KJV</small></p><label for="privateNote">Your reflection</label><textarea id="privateNote" rows="4" placeholder="What does this passage mean to you?"></textarea><div class="grid"><button id="saveNote">Save reflection</button><button id="readContext">Read full chapter</button><button id="themeList">All themes</button><button id="themeClose">Return to world</button></div><p id="noteStatus" role="status"></p>`;$('privateNote').value=librarySave.notes[index]||'';$('saveNote').onclick=()=>{librarySave.notes[index]=$('privateNote').value.slice(0,20000);$('noteStatus').textContent=persistLibrary()?'Reflection saved on this device.':'Saved for this session only; browser storage is unavailable.';};$('readContext').onclick=()=>openBible(t.book,t.chapter,Math.floor((t.verse-1)/12),false,t.verse);$('themeList').onclick=showThemes;$('themeClose').onclick=closePanel;}catch{if(panelEpoch.current(token))$('panelBody').textContent='Scripture could not be loaded. Please try again.';}}
let searchState={query:'',book:-1,whole:false,page:0,matches:[],kind:'empty'},queryEpoch=0;
async function searchScripture(){
 showPanel('Search scripture',`<p>Search all 31,102 KJV verses on this device, or enter a passage such as <b>John 3:16</b> or <b>Psalm 23</b>. Common abbreviations like <b>1 Cor 13:4</b> work too. A reference opens the named book regardless of the search filter.</p><form id="searchForm" class="search-form"><input id="searchText" type="search" maxlength="160" placeholder="Word, phrase, or reference" aria-label="Search the Bible" required><button>Search</button></form><div class="setting"><label for="searchBook">Search within</label><select id="searchBook"><option value="-1">All 66 books</option>${BOOKS.map((n,i)=>`<option value="${i}">${esc(n)}</option>`).join('')}</select></div><label class="setting" for="wholeWord">Whole word or phrase <input id="wholeWord" type="checkbox"></label><div id="searchResults" aria-live="polite"></div><div class="grid"><button id="searchPrev" hidden>Previous results</button><button id="searchNext" hidden>Next results</button></div><button id="backLibrary">Back to library</button>`);
 $('searchText').value=searchState.query;$('searchBook').value=String(searchState.book);$('wholeWord').checked=searchState.whole;$('backLibrary').onclick=showLibraryIndex;
 function render(){if(!$('searchResults'))return;const state=searchState,total=state.matches.length,size=25,maxPage=Math.max(0,Math.ceil(total/size)-1);state.page=clamp(state.page,0,maxPage);const offset=state.page*size;
 if(state.kind==='invalid')$('searchResults').innerHTML='<p>That chapter or verse is not in the selected book. Check the reference and try again.</p>';
 else if(state.kind==='empty')$('searchResults').textContent='';else $('searchResults').innerHTML=`<p>${total} ${state.kind==='reference'?(total===1?'verse in the passage':'verses in the passage'):(total===1?'matching verse':'matching verses')}${total?' · '+(offset+1)+'–'+Math.min(total,offset+size):''}</p>`+state.matches.slice(offset,offset+size).map(r=>`<button class="search-result" data-match="${r.b},${r.c},${r.v}"><strong>${esc(BOOKS[r.b])} ${r.c}:${r.v}</strong><span>${state.kind==='text'?foundMarkup(r.text,state.query,state.whole):esc(r.text)}</span></button>`).join('');
 $('searchPrev').hidden=state.page===0;$('searchNext').hidden=state.page>=maxPage;document.querySelectorAll('[data-match]').forEach(b=>b.onclick=()=>{const [bi,ci,vi]=b.dataset.match.split(',').map(Number);openBible(bi,ci,Math.floor((vi-1)/12),true,vi);});
 }
 $('searchPrev').onclick=()=>{searchState.page--;render();};$('searchNext').onclick=()=>{searchState.page++;render();$('searchResults').scrollIntoView({block:'nearest'});};
 $('searchForm').onsubmit=async e=>{e.preventDefault();const query=$('searchText').value.trim(),book=+$('searchBook').value,whole=$('wholeWord').checked,epoch=++queryEpoch,container=$('searchResults');if(!query)return;container.textContent='Searching…';try{let d=await getBible();if(epoch!==queryEpoch||$('searchResults')!==container)return;const found=searchBible(d,query,{book,whole});searchState={query,book,whole,page:0,...found};render();}catch{if($('searchResults')===container)container.textContent='Unable to load scripture. Please try again.';}};
 render();
}
let readerSize=18;try{const v=Number(localStorage.getItem('garden-reader-size'));if([18,22,26].includes(v))readerSize=v;}catch{}
async function openBible(book,chapter,page=0,fromSearch=false,focusVerse=null){
  // Each physical book is its own entry; recall that volume's saved page.
  if(Number.isInteger(book)&&book>=0&&book<66){let mark=librarySave.bookmarks[book];bibleSelection={book,chapter:chapter||mark?.chapter||1};readingPage=chapter?page:mark?.page||0;if(!chapter&&mark?.verse)focusVerse=mark.verse;}
  else readingPage=0;
  const title='Holy Bible · KJV',token=showPanel(title,'<p>Opening the book…</p>');
  try{await getBible();if(!panelEpoch.current(token))return;
  const render=()=>{
    const b=bibleData[bibleSelection.book];$('panel').classList.add('reader-open');bibleSelection.chapter=Math.min(Math.max(1,Number.isInteger(bibleSelection.chapter)?bibleSelection.chapter:1),b.c.length);let chapter=bibleSelection.chapter,verses=b.c[chapter-1],pages=Math.ceil(verses.length/12);readingPage=Math.max(0,Math.min(pages-1,Number.isInteger(readingPage)?readingPage:0));$('panelTitle').textContent=b.n+' '+chapter+' · KJV';librarySave.opened[bibleSelection.book]=true;librarySave.lastRead=validReadingPlace({book:bibleSelection.book,chapter,page:readingPage});persistLibrary();copies.readPage({book:bibleSelection.book,chapter,page:readingPage});
    const col=COLLECTIONS.find(c=>bibleSelection.book>=c.start&&bibleSelection.book<c.start+c.count);
    copies.expire(Date.now());$('panelBody').innerHTML=`<div class="book-banner" style="--cover:${col.color}"><canvas data-cover="${bibleSelection.book}" width="224" height="297" aria-hidden="true"></canvas><span>${col.symbol} · BOOK ${bibleSelection.book+1} OF 66</span><strong>${esc(b.n)}</strong><small>${esc(col.name)} · King James Version</small></div><div class="setting"><label for="bookSelect">Book</label><select id="bookSelect">${bibleData.map((b,i)=>`<option value="${i}">${esc(b.n)}</option>`).join('')}</select></div><div class="reader-location"><label>Chapter<select id="chapterSelect">${b.c.map((_,i)=>`<option value="${i+1}">${i+1}</option>`).join('')}</select></label><label>Jump to verse<select id="verseSelect"><option value="">Choose verse</option>${verses.map((_,i)=>`<option value="${i+1}">${i+1}</option>`).join('')}</select></label></div><div class="setting"><label for="readerSize">Text size</label><select id="readerSize"><option value="18">Standard</option><option value="22">Large</option><option value="26">Extra large</option></select></div><nav class="reader-nav" aria-label="Reading pages"><button id="prevPage">Previous page</button><span>${readingPage+1} / ${pages}</span><button id="nextPage">Next page</button></nav><div class="book-page" style="--reader-size:${readerSize}px"><div class="page-head" id="readingHeading" tabindex="-1"><strong>${esc(b.n)} ${chapter}</strong><span>Page ${readingPage+1} of ${pages}</span></div><div id="scripture"></div></div><div class="grid page-controls"><button id="bookmarkPage">Bookmark page</button><button id="borrowCopy" ${copies.held?'disabled':''}>Borrow a copy</button><button id="readerAtlas">Visual chapter atlas</button><button id="backBooks">All books</button><button id="bookShelf">Find this book on its shelf</button>${fromSearch?'<button id="returnSearch">Back to search results</button>':''}</div><p id="bookmarkStatus" role="status"></p>`;
    const scripture=$('scripture');verses.slice(readingPage*12,(readingPage+1)*12).forEach((v,i)=>{let p=document.createElement('p');let n=document.createElement('strong');n.textContent=(readingPage*12+i+1)+' ';p.append(n,document.createTextNode(v));if(focusVerse===readingPage*12+i+1){p.className='target-verse';p.tabIndex=-1;}scripture.append(p);});
    $('readerSize').value=String(readerSize);$('readerSize').onchange=e=>{readerSize=+e.target.value;try{localStorage.setItem('garden-reader-size',String(readerSize));}catch{}$('scripture').closest('.book-page').style.setProperty('--reader-size',readerSize+'px');};if($('returnSearch'))$('returnSearch').onclick=searchScripture;$('bookSelect').value=bibleSelection.book;$('chapterSelect').value=chapter;$('bookSelect').onchange=e=>{focusVerse=null;bibleSelection.book=+e.target.value;let bk=librarySave.bookmarks[bibleSelection.book];bibleSelection.chapter=bk?.chapter||1;readingPage=bk?.page||0;render();$('panel').scrollTop=0;$('bookSelect').focus({preventScroll:true});};$('chapterSelect').onchange=e=>{focusVerse=null;bibleSelection.chapter=+e.target.value;readingPage=0;render();$('panel').scrollTop=0;$('chapterSelect').focus({preventScroll:true});};
    const focusTarget=()=>{const p=scripture.querySelector('.target-verse');if(p){p.focus({preventScroll:true});p.scrollIntoView({block:'center'});}};
    if($('verseSelect')){$('verseSelect').value=focusVerse?String(focusVerse):'';$('verseSelect').onchange=e=>{const q=verseReadingPlace(bibleData,bibleSelection.book,chapter,Number(e.target.value));if(!q)return;readingPage=q.page;focusVerse=q.verse;render();};}
    $('prevPage').disabled=readingPage===0&&chapter===1;$('nextPage').disabled=readingPage===pages-1&&chapter===b.c.length;
    $('prevPage').onclick=()=>{focusVerse=null;if(readingPage>0)readingPage--;else if(chapter>1){bibleSelection.chapter--;readingPage=Math.ceil(b.c[chapter-2].length/12)-1;}render();$('readingHeading').focus({preventScroll:true});$('readingHeading').scrollIntoView({block:'start'});};
    $('nextPage').onclick=()=>{focusVerse=null;if(readingPage<pages-1)readingPage++;else if(chapter<b.c.length){bibleSelection.chapter++;readingPage=0;}render();$('readingHeading').focus({preventScroll:true});$('readingHeading').scrollIntoView({block:'start'});};
    $('bookmarkPage').onclick=()=>{librarySave.bookmarks[bibleSelection.book]={chapter:bibleSelection.chapter,page:readingPage,...(focusVerse?{verse:focusVerse}:{})};let stored=persistLibrary();$('bookmarkStatus').textContent=(stored?'Saved: ':'Session only (storage unavailable): ')+b.n+' '+chapter+(focusVerse?':'+focusVerse:', page '+(readingPage+1))+'.';};
    $('readerAtlas').onclick=()=>openBookSphere(bibleSelection.book);$('backBooks').onclick=showLibraryIndex;$('bookShelf').onclick=()=>showBookLocator(bibleSelection.book);$('borrowCopy').onclick=()=>{if(copies.borrow({book:bibleSelection.book,chapter:bibleSelection.chapter,page:readingPage})){closePanel();$('hint').textContent='Borrowed '+BOOKS[bibleSelection.book]+' · in inventory.';updateCopies();}else $('bookmarkStatus').textContent='Pick up the previous copy or wait for it to disappear before borrowing again.';};
    if(focusVerse)focusTarget();
  };render();}catch{if(panelEpoch.current(token))$('panelBody').textContent='The scripture file could not be opened. Close and try again.';}
}
const bookRay=new T.Raycaster();function pointerRay(e){let r=canvas.getBoundingClientRect();let ndc=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);bookRay.setFromCamera(ndc,cam);return bookRay;}
function pickBook(e){pointerRay(e);let hit=bookRay.intersectObjects(library.bookMeshes,false)[0];if(hit&&hit.distance<5.5)openBookSphere(hit.object.userData.bookIndex);}
let shelfTarget=null;
function showBookLocator(initial=shelfTarget??librarySave.lastRead?.book??0){
 const mapBack=()=>surfaceLevel(player.level)?showLibraryIndex():showLibraryMap();
 showPanel('Find a Bible volume',`<p>Each original volume has its own place in the underground library. Choose a book to see its exact shelf and approach.</p><div class="setting"><label for="locatedBook">Book</label><select id="locatedBook">${BOOKS.map((b,i)=>'<option value="'+i+'">'+esc(b)+'</option>').join('')}</select></div><div id="shelfLocation"></div><div class="grid"><button id="goLocated">Go to shelf</button><button id="readLocated">Read this book</button><button id="locatorBack">Back</button></div><p class="library-kicker">All 66 volumes remain free to read or borrow as temporary copies.</p>`);
 const select=$('locatedBook');select.value=String(bookShelfLocation(initial)?.index??0);
 function render(){
  const loc=bookShelfLocation(+select.value),col=COLLECTIONS[loc.collectionIndex],px=160+loc.x*8.5,py=libraryMapY(loc.z);
  $('shelfLocation').innerHTML=`<div class="book-banner" style="--cover:${col.color}"><canvas data-cover="${loc.index}" width="224" height="297" aria-hidden="true"></canvas><span>${esc(loc.wing)}</span><strong>${esc(loc.name)}</strong><small>Bay ${loc.symbol} · ${esc(loc.collection)} · ${esc(loc.row)} · Volume ${loc.position} of ${loc.rowCount} in row</small></div><svg class="map library-map" viewBox="0 0 320 330" role="img" aria-label="Map marked with ${esc(loc.name)} on its exact shelf"><rect x="12" y="15" width="296" height="300" rx="14" fill="#6b4a2c"/><rect x="25" y="27" width="270" height="276" rx="6" fill="#1a1140"/><path d="M160 32V298" stroke="#8a0c24" stroke-width="22"/><text x="160" y="54" text-anchor="middle" font-size="13" font-weight="600" fill="#fff5dd">Reading hall</text><text x="73" y="24" text-anchor="middle" font-size="13" font-weight="600" fill="#302a22">OLD TESTAMENT</text><text x="247" y="24" text-anchor="middle" font-size="13" font-weight="600" fill="#302a22">NEW TESTAMENT</text>${COLLECTIONS.map((c,i)=>{const y=libraryMapY(c.z),x=c.side<0?27:241;return '<rect x="'+x+'" y="'+(y-19)+'" width="52" height="38" rx="3" fill="'+c.color+'" stroke="'+(i===loc.collectionIndex?'#fff1aa':'#f0dda4')+'" stroke-width="'+(i===loc.collectionIndex?'3':'1')+'"/><text x="'+(x+26)+'" y="'+(y+4)+'" text-anchor="middle" fill="#fff7db" font-size="12">'+c.symbol+'</text>';}).join('')}<circle cx="${px}" cy="${py}" r="5" fill="#fff0bc" stroke="#291d3a" stroke-width="2"/><path d="M${160+loc.approachX*8.5} ${py}H${px}" stroke="#fff0bc" stroke-width="2" stroke-dasharray="2 3"/><text x="160" y="314" text-anchor="middle" fill="#fff5dd" font-size="13" font-weight="600">Stairs at south entrance</text></svg>`;
  $('goLocated').textContent=player.level==='lower'?'Go to this shelf':'Go to library stairs';
 }
 select.onchange=()=>{shelfTarget=+select.value;render();};
 $('readLocated').onclick=()=>openBible(+select.value);
 $('goLocated').onclick=()=>{const loc=bookShelfLocation(+select.value);shelfTarget=loc.index;if(player.level!=='lower'){const i=destinations.findIndex(d=>d[0]==='Library stairs');if(i>=0)go(i);return;}stopEmote();standUp();player.x=loc.approachX;player.z=loc.approachZ;player.yaw=loc.yaw;player.pitch=Math.atan2(loc.y-1.64,Math.abs(loc.x-loc.approachX));mode=preferredCamera;$('hint').textContent=loc.name+' · '+loc.row+' · tap the cover to read';closePanel();};
 $('locatorBack').onclick=mapBack;render();
}
function showLibraryMap(){
 const posX=160+player.x*8.5,posY=libraryMapY(player.z);
 showPanel('Underground library',`<svg class="map library-map" viewBox="0 0 320 330" role="img" aria-label="Basement map with ten collection bays and stairs"><rect x="12" y="15" width="296" height="300" rx="14" fill="#6b4a2c"/><rect x="25" y="27" width="270" height="276" rx="6" fill="#1a1140"/><path d="M160 32V298" stroke="#8a0c24" stroke-width="22"/><text x="160" y="54" text-anchor="middle" font-size="13" font-weight="600" fill="#fff5dd">Reading hall</text><rect x="197" y="297" width="14" height="22" fill="#dfc58c"/><text x="218" y="314" font-size="13" font-weight="600" fill="white">Stairs</text>${COLLECTIONS.map((c,i)=>{let y=libraryMapY(c.z),x=c.side<0?27:241;return `<rect x="${x}" y="${y-19}" width="52" height="38" rx="3" fill="${c.color}" stroke="#f0dda4"/><text x="${x+26}" y="${y+4}" text-anchor="middle" fill="#fff7db" font-size="12">${c.symbol}</text>`;}).join('')}${THEMES.map(t=>`<circle cx="${160+t.x*8.5}" cy="${libraryMapY(t.z)}" r="5" fill="#dfbd75"/>`).join('')}<circle cx="${Math.max(25,Math.min(295,posX))}" cy="${Math.max(27,Math.min(315,posY))}" r="5" fill="white" stroke="#261837" stroke-width="2"/></svg><p>Explore on foot or use these shortcuts. Gold markers offer life-themed passages; the white dot is your position.</p><div class="grid"><button id="indexBooks">All 66 books</button><button id="indexThemes">Life & reflection</button><button id="mapLocateBook">Find a physical book</button><button id="returnStairs">Find the stairs</button><button id="keepWalking">Resume walking</button><button id="libraryActivities">Explore &amp; activities</button></div><div class="library-collections">${COLLECTIONS.map((c,i)=>`<button data-dest="${i}" style="--cover:${c.color}"><strong>${esc(c.name)}</strong><span>Go to ${c.symbol}</span></button>`).join('')}</div>`);$('indexBooks').onclick=showLibraryIndex;$('indexThemes').onclick=showThemes;$('mapLocateBook').onclick=()=>showBookLocator();$('keepWalking').onclick=closePanel;$('libraryActivities').onclick=showActivities;$('returnStairs').onclick=()=>{stopEmote();standUp();player.x=5.42;player.z=-.5;player.level='lower';player.yaw=Math.PI;player.pitch=.04;mode=preferredCamera;closePanel();};document.querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>{let c=COLLECTIONS[+b.dataset.dest];stopEmote();standUp();player.level='lower';player.x=c.side*12.35;player.z=c.z;player.yaw=c.side<0?Math.PI/2:-Math.PI/2;player.pitch=-.04;mode=preferredCamera;closePanel();});}
// Optional, authenticated owner-only flight. The landing and guest controls
// remain on the original path; the worker rechecks activation on every flight pose.
let flightAllowed=false,flightPending=false,flightView='third',flightHeld={up:null,down:null},permissionEpoch=0;
function flightLandable(x,z){return !isInside(x,z)&&Math.hypot(x,z)<radius(Math.atan2(z,x))*.94&&companionWalkable({x,z,level:'upper'})&&!presence.spaceOccupied({x,z});}
function canFlyAt(x,y,z){return flightClearance(x,y,z,{shoreRadius:radius,terrainAt:(x,z)=>positionY(x,z,'upper'),blocked:(x,z)=>hit(solids,x,z,.40)||shoreRocks.blocked(x,z),edgeRadius:WATER_EDGE_RADIUS,waterY:WATER_LEVEL});}
function syncFlightControls(){
 const flying=player.level==='flight';hudHidden($('flightStart'),!flightAllowed||flying||rescue.active);hudHidden($('flightTools'),!flying);
 document.body.classList.toggle('owner-flying',flying);const keyboard=document.querySelector('.keyboard');if(keyboard)hudText(keyboard,flying?'WASD / arrows · Q climb · Z descend · Shift boost · View camera':'WASD / arrows · drag to look · E inspect · M map · V view');
}
async function refreshFlightPermission(){
 const epoch=++permissionEpoch,allowed=await readFlightPermission();
 if(epoch!==permissionEpoch)return false;flightAllowed=allowed;
 if(!allowed&&player.level==='flight')landFlight('Owner authorization unavailable · returned safely');
 syncFlightControls();return allowed;
}
async function takeFlight(){
 if(flightPending||!flightAllowed||rescue.active||paused)return;
 if(player.level!=='upper'||!flightLandable(player.x,player.z)){ $('hint').textContent='Step outside to an open garden path before taking flight.';return; }
 flightPending=true;const allowed=await refreshFlightPermission();flightPending=false;
 if(!allowed||paused||rescue.active||player.level!=='upper'||!flightLandable(player.x,player.z))return;
 standUp();stopFollowing(false);stopEmote();trail.stop();clearActivityGuide();clearInput();
 player.flightY=positionY(player.x,player.z,'upper')+1.6;player.level='flight';player.pitch=-.02;flightView='third';mode='third';
 if(!ownWings)ownWings=buildOwnerWings(T,figure);
 $('hint').textContent='Owner flight · Q / Z climb and descend · Shift boosts. Land to walk again.';syncFlightControls();presence.heartbeat();savePosition();
}
function landFlight(note='Landed safely · explore at your own pace'){
 if(player.level!=='flight')return false;
 const safe=chooseFlightLanding(player,flightLandable,RESCUE_LANDING);
 player.x=safe.x;player.z=safe.z;player.level='upper';delete player.flightY;player.pitch=.08;mode=preferredCamera;ownWings?.frame(time,false);
 clearInput();syncFlightControls();$('hint').textContent=note;presence.heartbeat();savePosition();return true;
}
function bindFlightHold(id,key){
 const el=$(id);el.addEventListener('pointerdown',e=>{if(player.level!=='flight'||paused||e.button!==0||flightHeld[key]!==null)return;try{el.setPointerCapture(e.pointerId);}catch{return;}flightHeld[key]=e.pointerId;e.preventDefault();});
 const release=e=>{if(flightHeld[key]===e.pointerId)flightHeld[key]=null;};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,release);
}
$('flightStart').onclick=takeFlight;$('flightLand').onclick=()=>landFlight();bindFlightHold('flightUp','up');bindFlightHold('flightDown','down');
function showAccountTerminal(){const token=showPanel('Visitor welcome desk & player account',accountTerminalMarkup());mountAccountTerminal($('panelBody').querySelector('[data-account-terminal]'),{onContinue:closePanel,isCurrent:()=>panelEpoch.current(token),onAccountState:state=>{if(state==='owner')refreshFlightPermission();refreshOwnerVisitorPermission();},getSnapshot:()=>captureProfileSnapshot(librarySave,trail.state.progress),applySnapshot:incoming=>{if(trail.state.active)return false;const merged=mergeProfileSnapshot(librarySave,trail.state.progress,incoming);if(!merged||!trail.restoreProgress(merged.progress))return false;librarySave=merged.library;const readingStored=persistLibrary(),trailStored=saveTrail();return readingStored&&trailStored?'stored':'session';}});}
function inspect(){if(!near){if(cloakAvailable())touchCloak();return;}let o=near;if(o.kind==='discovery'){showDiscovery(o);return;}if(o.kind==='bulletin'){bulletin.open();return;}if(o.kind==='account'){showAccountTerminal();return;}if(o.kind==='stage'){showGather('stage');return;}if(o.kind==='chairs'){showGather('chairs');return;}if(o.kind==='pie'){showPanel('Fellowship pie table','<p>A fictional volunteer chef welcomes you to enjoy a virtual slice with friends. No purchases, hunger bar, or score.</p><div class="grid"><button id="pieSlice">Enjoy pie</button><button id="pieShare">Send a pie invitation</button></div>');$('pieSlice').onclick=()=>{closePanel();if(worship.chef.serve(player,near=>{if(rescue.active||paused||player.emote&&player.emote!=='eat')return;if(near)activateEmote('eat');else $('hint').textContent='Your slice is keeping warm at the pie table.';}))$('hint').textContent='The chef is cutting you a slice…';};$('pieShare').onclick=()=>showGather('chat',6);return;}if(o.kind==='collection'){openCollection(o.index);return;}if(o.kind==='theme'){openTheme(o.index);return;}if(o.kind==='index'){showLibraryIndex();return;}showPanel(o.name,`<p>${o.description}</p><blockquote>${o.quote}</blockquote><p><small>${o.ref}</small></p><div class="grid">${BIBLE_STANDS.has(o.name)?'<button id="readGreat">Open the Great Bible</button>':''}<button id="readFixture">Read passage in context</button><button id="readBible">Open the complete Bible</button></div>`);if($('readGreat'))$('readGreat').onclick=()=>openGreat();$('readFixture').onclick=()=>readTrailPassage({ref:o.ref});$('readBible').onclick=showLibraryIndex;}

$('interact').onclick=inspect;
// The Great Bible stands on the altar, the pulpit and the lectern. It adds to the sixty-six volumes; it replaces nothing.
const BIBLE_STANDS=new Set(['Altar and cross','Pulpit','Lectern']);
const great=createGreatBible({renderer,world:scene,camera:cam,names:BOOKS,collections:COLLECTIONS,getBible,search:searchBible,library:librarySave,persist:persistLibrary,altarLit:church.altarLit,
 size:{get:()=>readerSize,set:v=>{readerSize=v;try{localStorage.setItem('garden-reader-size',String(v));}catch{}}},
 links:{atlas:b=>b===null?showLibraryIndex():openBookSphere(b),plain:(b,c,v)=>openBible(b,c,Math.floor((v-1)/12),false,v),shelf:b=>showBookLocator(b),borrow:(b,c,v)=>{if(copies.borrow({book:b,chapter:c,page:Math.floor((v-1)/12)})){$('hint').textContent='Borrowed '+BOOKS[b]+' · in inventory.';updateCopies();}else $('hint').textContent='You already have a copy with you. Set it down before borrowing another.';}},
 onOpen:()=>{clearInput();stopFollowing(false);deviceCheck.interrupt();paused=true;modalGuard.open();refreshWorship();},
 onClose:()=>{paused=false;modalGuard.close();refreshWorship();keys.clear();last=performance.now();canvas.focus({preventScroll:true});}});
function openGreat(at){if(!$('panel').hidden)closePanel();great.open(at);}
$('greatBtn').onclick=()=>openGreat();
const seats=GARDEN_BENCHES.map(b=>({...b}));

for(let x of [-3.8,3.8])for(let z of [-7.5,-20.7,LIBRARY_EXTRA_TABLE_Z])for(let k of [-1,1])seats.push({x,z:z+k*1.13,yaw:k===1?0:Math.PI,level:'lower',approachX:x+1,approachZ:z+k*1.13,name:'Reading chair'});
let seat=null,nearSeat=null;
function updateBoatButton(){
 const b=$('boatBtn'),runButton=$('run'),runLabel=player.level==='flight'?'Boost':canoe.aboard?'Paddle':'Run';if(runButton.textContent!==runLabel){runButton.textContent=runLabel;runButton.setAttribute('aria-label',player.level==='flight'?'Hold to fly faster':canoe.aboard?'Hold to paddle forward':'Hold to walk faster');}const r=radius(Math.PI/2),nearHome=player.level==='upper'&&Math.hypot(player.x,player.z-r*.96)<3.6;
 const board=canoe.nearBoard(player),show=!paused&&!rescue.active&&mode!=='aerial'&&(canoe.aboard?canoe.canLand():board||nearHome);
 hudHidden(b,!show);if(!show)return;
 const label=canoe.aboard?(canoe.canLand()?'Land canoe':'Land near shore'):board?'Board canoe':'Call canoe';
 hudDisabled(b,canoe.aboard&&!canoe.canLand());if(b.textContent!==label)b.textContent=label;
}
$('boatBtn').onclick=()=>{
 if(paused||rescue.active)return;
 if(canoe.aboard){const land=canoe.disembark();if(!land)return;Object.assign(player,land);boatLookYaw=0;player.pitch=.04;mode=preferredCamera;$('hint').textContent='Canoe moored · walk freely.';}
 else if(canoe.nearBoard(player)){const board=canoe.board(player);if(!board)return;stopEmote();trail.stop();Object.assign(player,board);boatLookYaw=0;player.pitch=.02;mode='third';$('hint').textContent='Paddle forward or back · steer left/right · drag to look.';}
 else {const r=radius(Math.PI/2);if(player.level==='upper'&&Math.hypot(player.x,player.z-r*.96)<3.6){canoe.reset();$('hint').textContent='Your canoe is ready at the landing.';}}
 clearInput();presence.heartbeat();savePosition();updateBoatButton();canvas.focus();
};
function dynamicSeats(){let arr=[];if(player.level!=='upper')return arr;for(let c of chairs.nearbyCandidates(player,2.4)){let choice=chooseClearApproach(player,c,pass);if(choice&&!presence.chairOccupied(c))arr.push({x:c.x,z:c.z,yaw:c.yaw,level:'upper',approachX:choice[0],approachZ:choice[1],chairId:c.id,chairSlot:c.slot,chairRev:c.rev,name:'Folding chair'});}return arr;}
function standUp(){if(seat){let a=pass(seat.approachX,seat.approachZ)?[seat.approachX,seat.approachZ]:chooseClearApproach(player,seat,pass);if(a){player.x=a[0];player.z=a[1];}seat=null;}player.seated=false;player.seatClaim=null;}
function sitOrStand(){stopFollowing(false);if(player.seated){standUp();presence.heartbeat();return;}if(!nearSeat)return;stopEmote();seat=nearSeat;player.x=seat.x;player.z=seat.z;player.yaw=seat.yaw;player.pitch=0;player.seated=true;player.seatClaim=seat.chairId===undefined?null:{id:seat.chairId,slot:seat.chairSlot,rev:seat.chairRev};if(mode==='aerial')mode=preferredCamera;presence.heartbeat();}
function updateSeatButton(){nearSeat=null;let d=1.22;if(mode!=='aerial'&&!player.seated){for(let o of [...seats,...dynamicSeats()]){if(o.level!==player.level||presence.chairOccupied(o))continue;let k=Math.hypot(player.x-o.approachX,player.z-o.approachZ);if(k<d){nearSeat=o;d=k;}}}const show=player.seated||!!nearSeat,label=player.seated?'Stand up':nearSeat?'Sit · '+nearSeat.name:'Sit';if($('sitBtn').hidden===show)$('sitBtn').hidden=!show;if($('sitBtn').textContent!==label)$('sitBtn').textContent=label;}
$('sitBtn').onclick=sitOrStand;
function stopEmote(notify=true){if(player.emote){player.emote='';player.emoteUntil=0;if($('hint').textContent.includes('move to stop'))$('hint').textContent='Explore · inspect nearby fixtures.';if(notify)presence.community('emote',{emote:''});}}
function activateEmote(id){if(!EMOTE_BY_ID[id])return;stopFollowing(false);if(!gestureAllowed(player.level,id)){showPanel('Find a quiet landing','<p>Return to dry land before using a gesture.</p>');return;}if(player.seated&&standingGestures.has(id))standUp();player.emote=id;player.emoteUntil=Date.now()+EMOTE_BY_ID[id].seconds*1000;presence.community('emote',{emote:id});$('hint').textContent=EMOTE_BY_ID[id].name+' · move to stop';closePanel();}
const gatherNav=()=>'<nav class="gather-tabs" aria-label="Gather tabs">'+[['actions','Actions'],['chat','Chat'],['stage','Worship'],['chairs','Seating']].map(([id,name])=>'<button data-gather="'+id+'" aria-pressed="'+(id===gatherTab)+'">'+name+'</button>').join('')+'</nav>';
function showLiveEvent(){
 if(rescue.active){refreshLiveNotice();return;}
 const event=liveEventNotice.get();if(!event){refreshLiveNotice();return;}
 showPanel(event.title,'<p class="library-kicker">OPTIONAL LIVE GATHERING</p><p>'+esc(event.description)+'</p><p>Suggested place: '+esc(event.place)+'.</p><p>About '+Math.ceil(event.remaining/60)+' minutes remain. Joining opens the activity options; no movement, music, prayer, chat or reward is imposed.</p><div class="grid"><button id="eventJoin">'+esc(event.join)+'</button><button id="eventIgnore">Hide this invitation</button><button id="eventKeepExploring">Keep exploring</button></div>');
 $('eventKeepExploring').onclick=closePanel;$('eventIgnore').onclick=()=>{liveEventNotice.dismiss(event.revision);refreshLiveNotice();closePanel();};
 $('eventJoin').onclick=()=>{
  const current=liveEventNotice.get();if(!current||current.revision!==event.revision){closePanel();refreshLiveNotice();return;}
  if(current.preset==='quiet-reflection')showPrivatePrayer();
  else if(current.preset==='scripture-jogging')showTrailMenu();
  else if(current.preset==='fellowship-pie'){
   showPanel('Fellowship pie','<p>Enjoy optional virtual pie or find the garden table. You can also open Gather and greet visitors using preset phrases.</p><div class="grid"><button id="eventPie">Enjoy a slice</button><button id="eventTable">Find fellowship table</button><button id="eventGather">Open Gather</button></div>');
   $('eventPie').onclick=()=>activateEmote('eat');$('eventTable').onclick=()=>go(4);$('eventGather').onclick=()=>showGather('chat',6);
  }
 };
}
$('liveEventBtn').onclick=showLiveEvent;
function bindGather(){document.querySelectorAll('[data-gather]').forEach(b=>b.onclick=()=>showGather(b.dataset.gather));}
let chatGroup=0,lastChat=[],muteRaw=null;try{muteRaw=JSON.parse(sessionStorage.getItem('garden-muted-visitors-v1')||'null');}catch{}
const chatMutes=createChatMutes(muteRaw);
function storeMutes(){try{sessionStorage.setItem('garden-muted-visitors-v1',JSON.stringify(chatMutes.aliases));}catch{}}
async function refreshChat(){if(chatMuted||$('panel').hidden||gatherTab!=='chat'||!$('chatLog'))return;const ticket=chatView.begin();if(!ticket)return;let d=await presence.community('chat');if(!chatView.accept(ticket)||!$('chatLog')||gatherTab!=='chat'||chatMuted)return;if(d.error){$('chatLog').textContent=d.error;return;}renderChat(d.messages);}
function renderChat(messages){
 const box=$('chatLog');if(!box||chatMuted)return;lastChat=Array.isArray(messages)?messages:[];
 const visible=lastChat.filter(m=>!chatMutes.has(m.sender)),ids=new Set(visible.map(m=>String(m.id))),stick=box.scrollTop+box.clientHeight>=box.scrollHeight-40;
 // Preserve existing rows and open concern forms across background polling.
 for(const row of Array.from(box.children))if(!row.dataset.messageId||!ids.has(row.dataset.messageId))row.remove();
 if(!visible.length){box.textContent=lastChat.length?'Messages are hidden on this device.':'No messages yet. You can greet someone or enjoy the quiet.';}
 else{
  for(const node of Array.from(box.childNodes))if(node.nodeType===3)node.remove();
  const existing=new Map([...box.children].map(x=>[x.dataset.messageId,x]));let cursor=box.firstElementChild;
  for(const m of visible){let p=existing.get(String(m.id));if(p){if(p!==cursor)box.insertBefore(p,cursor);cursor=p.nextElementSibling;continue;}
   p=document.createElement('p');let b=document.createElement('b');p.dataset.messageId=String(m.id);b.textContent=m.sender+': ';p.append(b,document.createTextNode(PHRASES[m.phrase]||''));mountConcernReport(p,m,(action,params)=>presence.community(action,params));
   if(/^Visitor [A-F0-9]{8}$/.test(m.sender)){const hide=document.createElement('button');hide.type='button';hide.textContent='Hide this visitor';hide.onclick=()=>{chatMutes.add(m.sender);storeMutes();renderChat(lastChat);};p.append(hide);}
   box.insertBefore(p,cursor);
  }
 }
 if($('hiddenCount'))$('hiddenCount').textContent=chatMutes.aliases.length+' visitor session'+(chatMutes.aliases.length===1?'':'s')+' hidden here';
 if(stick)box.scrollTop=box.scrollHeight;
}
function cloakAvailable(){
 const g=presence.cloakTarget();
 return !paused&&cloakReach(player,g.guide,{visible:g.visible,aerial:mode==='aerial',rescue:rescue.active,trail:trail.state.active,walkable:companionWalkable});
}
async function touchCloak(){
 if(!cloakAvailable())return false;
 // A tap on the actual rendered cloak, or the nearby accessible action, begins a
 // quiet reflection. No shared guide command, reward, cure or recorded prayer.
 const title='A moment of faith',token=showPanel(title,'<p>Opening the passage…</p>');
 try{
  const data=await getBible();if(!panelEpoch.current(token))return true;
  const verses=cloakVerses(data),p=CLOAK_PASSAGE;
  $('panelBody').innerHTML='<p class="library-kicker">THE CLOAK · A SCRIPTURE REFLECTION</p><p>Remember the woman who reached for Jesus’ garment in faith. Take a moment here to pray, give thanks, or simply be still.</p><blockquote>'+verses.map((v,i)=>'<small>'+ (p.firstVerse+i) +'</small> '+esc(v)).join('<br>')+'</blockquote><p><small>'+esc(p.reference)+' · KJV</small></p><div class="grid"><button id="cloakPrayer">Pray privately</button><button id="cloakKneel">Kneel in prayer</button><button id="cloakHeart">Hand over heart</button><button id="cloakContext">Read full chapter</button></div><button id="cloakClose">Continue walking</button>';
  $('cloakPrayer').onclick=showPrivatePrayer;$('cloakKneel').onclick=()=>activateEmote('kneel');$('cloakHeart').onclick=()=>activateEmote('heart');$('cloakContext').onclick=()=>openBible(p.book,p.chapter,Math.floor((p.firstVerse-1)/12));$('cloakClose').onclick=closePanel;
 }catch{if(panelEpoch.current(token))$('panelBody').textContent='Scripture could not be loaded. Close and try again.';}
 return true;
}
$('cloakBtn').onclick=touchCloak;
async function showPrivatePrayer(){const token=showPanel('Quiet prayer','<p>Opening scripture…</p>');try{let data=await getBible();if(!panelEpoch.current(token))return;let verses=data[39].c[5].slice(8,13);$('panelBody').innerHTML='<p>Pray, reflect, or simply be still. Nothing you think or write here is sent to other visitors.</p><h3>The Lord’s Prayer · Matthew 6:9–13 (KJV)</h3><blockquote>'+verses.map(esc).join('<br>')+'</blockquote><div class="grid"><button id="prayGesture">Pray quietly</button><button id="prayContext">Read the chapter</button><button id="prayBack">Return to activities</button></div>';$('prayGesture').onclick=()=>activateEmote('pray');$('prayContext').onclick=()=>openBible(39,6,0);$('prayBack').onclick=()=>showGather('actions');}catch{if(panelEpoch.current(token))$('panelBody').textContent='Scripture could not be loaded.';}}
function showTrailMenu(){
 const s=trail.state,p=s.progress;const token=showPanel('Scripture jogging trail',`<p>Choose auto-jog to follow the garden trail and tap Left or Right during each countdown (keyboard ← or →); tap Straight, press ↑, or leave it unanswered to skip. WASD or the movement stick switches to manual. Manual mode keeps the original physical answer lanes. You can stop and explore freely at any time.</p><div class="worship-card"><strong>${s.skill.title} · Level ${s.skill.level}</strong><p>${s.skill.points} points · ${p.correct} correct · ${p.attempts} attempts · ${p.laps} laps · +${Math.round((s.skill.boost-1)*100)}% outdoor jogging speed. Walking, prayer and scripture access never depend on points.</p></div><div class="setting"><label for="trailRunStyle">Movement</label><select id="trailRunStyle"><option value="auto">Auto-jog · tap answers</option><option value="manual">Manual · steer into lanes</option></select></div><div class="setting"><label for="trailTiming">Practice timer</label><select id="trailTiming"><option value="5">5 seconds (original)</option><option value="10">10 seconds (relaxed)</option></select></div><div class="grid"><button id="startTrail">${s.active?'Restart trail':'Start trail'}</button><button id="freeJog">Explore freely</button><button id="bookTrail">66-book journey</button><button id="dailyTrail">Daily trail event</button><button id="trophyShelf">Trophy shelf</button></div><p>Book journey: ${p.books.length}/66 books identified. Today’s daily event: ${p.daily[dateKey()]===8?"Gold medal":p.daily[dateKey()]?"Silver medal":"Not yet earned"} (UTC date).</p><h3>Optional body activity</h3><p>No location or health-account access. While this page is visible, phone motion can estimate steps; every 20 estimated steps grants one local activity point. Not a medical or Health app measurement. No need to watch the screen while moving.</p><div class="grid"><button id="motionOn">Enable motion</button><button id="motionOff">Turn off motion</button></div><p id="motionStatus" role="status">${p.steps} estimated steps · ${Math.floor(p.steps/20)} activity points · ${trailView.motion?'Motion on':trailView.motionPending?'Waiting for permission':'Motion off'}</p><button id="trailBack">Back to Gather</button>`);
 function beginTrail(kind){if(canoe.aboard)canoe.reset();const seconds=Number($('trailTiming').value),auto=$('trailRunStyle').value==='auto';stopEmote();standUp();trail.start(kind,undefined,kind==='daily'?5:seconds,auto);const start=trailStartPosition();player.level='upper';player.x=start.x;player.z=start.z;player.yaw=start.yaw;player.pitch=.02;mode=preferredCamera;closePanel();}
 $('startTrail').onclick=()=>beginTrail('classic');$('bookTrail').onclick=()=>beginTrail('books');$('dailyTrail').onclick=()=>beginTrail('daily');$('trophyShelf').onclick=showTrophies;
 $('freeJog').onclick=()=>{trail.stop();closePanel();};$('trailBack').onclick=()=>showGather('actions');
 async function showMotionResult(){let message=await trailView.enableMotion();if(message!==null&&panelEpoch.current(token)&&$('motionStatus'))$('motionStatus').textContent=message;}
 $('motionOn').onclick=()=>{$('motionStatus').textContent='Checking motion permission…';showMotionResult();};if(trailView.motionPending)showMotionResult();$('motionOff').onclick=()=>{trailView.disableMotion();$('motionStatus').textContent='Motion off · '+trail.state.progress.steps+' estimated steps retained';};
}
async function showDiscovery(o){
 const token=showPanel('Life & reflection','<p>Opening the passage…</p>');
 try{
  const data=await getBible();if(!panelEpoch.current(token))return;const verse=data[o.book]?.c[o.chapter-1]?.[o.verse-1];if(!verse)throw Error('Missing passage');
  const already=trail.state.progress.discoveries.includes(o.id);const awards=trail.discover(o.id);if(!already)saveTrail();
  const titles=awards.map(id=>TROPHIES.find(t=>t[0]===id)?.[1]).filter(Boolean);
  $('panelBody').innerHTML='<p class="library-kicker">SCRIPTURE DISCOVERY · '+trail.state.progress.discoveries.length+' / '+DISCOVERIES.length+'</p><h3>'+esc(o.name)+'</h3><p>'+esc(o.description)+'</p><blockquote>'+esc(verse)+'</blockquote><p><small>'+esc(o.ref)+' · KJV</small></p>'+(titles.length?'<p class="worship-card">'+titles.map(esc).join(' · ')+'</p>':'')+'<p><small>Found in the garden · personal exploration only.</small></p><div class="grid"><button id="discoveryContext">Read full chapter</button><button id="discoveryClose">Continue exploring</button></div>';
  $('discoveryContext').onclick=()=>openBible(o.book,o.chapter,Math.floor((o.verse-1)/12),false,o.verse);$('discoveryClose').onclick=closePanel;
 }catch{if(panelEpoch.current(token))$('panelBody').textContent='This passage could not be loaded. Try again when connected.';}
}
function showTrophies(){const p=trail.state.progress,earned=earnedTrophies(p),today=dateKey(),days=Object.entries(p.daily).sort().reverse().slice(0,12);
 showPanel('Trophy shelf',`<p class="library-kicker">${earned.length} / ${TROPHIES.length} TROPHIES · ${p.books.length}/66 BOOKS DISCOVERED</p><p>Personal celebration of learning and exploration. No leaderboard or grades for worship, prayer or belief. These records stay on this device.</p><div class="trophy-grid">${TROPHIES.map(([id,name,desc,symbol,metal])=>`<article class="trophy-card ${earned.includes(id)?'earned':'locked'}">${trophyIcon(symbol,metal)}<strong>${esc(name)}</strong><small>${earned.includes(id)?'Earned':'Not yet earned'}</small><span>${esc(desc)}</span></article>`).join('')}</div><h3>Scripture discoveries · ${p.discoveries.length}/${DISCOVERIES.length}</h3><p>Eight quiet stones are tucked along the paths. Find them as you explore; each opens a real verse in context.</p><ul class="medal-list">${DISCOVERIES.map(d=>'<li>'+esc(p.discoveries.includes(d.id)?'✓ '+d.name:d.clue+' · not yet found')+'</li>').join('')}</ul><h3>Daily event medals</h3><p>Six or seven correct: silver. Eight correct: gold. Replay to improve a medal; one medal record per UTC day.</p>${days.length?'<ul class="medal-list">'+days.map(([d,n])=>'<li>'+esc(d)+' · '+(n===8?'Gold':'Silver')+' · '+n+'/8</li>').join('')+'</ul>':'<p>Your first daily medal awaits.</p>'}<button id="shelfBack">Back to trail</button> <button id="shelfClose">Explore</button>`);
 $('shelfBack').onclick=showTrailMenu;$('shelfClose').onclick=closePanel;}
function showEventIndex(){
 const stats=catalogStats(chairs.rows);let page=0;
 showPanel('Event object index',`<p class="library-kicker">${stats.total} INDEXED OBJECTS · ${stats.movable} SHARED MOVABLE CHAIRS</p><p>Identify church furnishings and instruments for event planning. Folding chairs can already be arranged; Scripture originals stay on their shelves. Catalog-only props are not movable yet.</p><label for="objectSearch">Search objects</label><input type="search" id="objectSearch" placeholder="Keyboard, chair, pie…"><div class="setting"><label for="objectCategory">Category</label><select id="objectCategory"><option value="">All categories</option>${EVENT_CATEGORIES.map(c=>'<option value="'+c+'">'+c+'</option>').join('')}</select></div><div class="setting"><label for="objectMovement">Availability</label><select id="objectMovement"><option value="">All objects</option><option value="${MOVEMENT_MODES.SHARED}">Shared movable</option><option value="${MOVEMENT_MODES.COPY}">Reading copies</option><option value="${MOVEMENT_MODES.INDEX}">Catalog only</option><option value="${MOVEMENT_MODES.FIXED}">Fixed fixtures</option></select></div><p id="objectCount" role="status"></p><div id="objectRows"></div><div class="grid"><button id="objectPrev">Previous</button><button id="objectNext">Next</button><button id="objectChairs">Arrange folding chairs</button><button id="objectClose">Return to world</button></div>`);
 const labels={[MOVEMENT_MODES.SHARED]:'Movable · shared chair',[MOVEMENT_MODES.COPY]:'Borrow local copy',[MOVEMENT_MODES.INDEX]:'Indexed · not movable yet',[MOVEMENT_MODES.FIXED]:'Fixed fixture'};
 function render(){
  const rows=findEventObjects($('objectSearch').value,{category:$('objectCategory').value,movement:$('objectMovement').value,chairs:chairs.rows}),max=Math.max(0,Math.ceil(rows.length/20)-1);page=Math.min(max,Math.max(0,page));
  $('objectCount').textContent=rows.length+' results'+(rows.length?' · Page '+(page+1)+' of '+(max+1):'');
  $('objectRows').innerHTML=rows.slice(page*20,page*20+20).map(o=>'<article class="object-row"><strong>'+esc(o.name)+'</strong><span>'+esc(o.zone)+' · '+esc(labels[o.movement])+'</span><small>'+esc(o.id)+'</small></article>').join('');
  $('objectPrev').disabled=page===0;$('objectNext').disabled=page===max;
 }
 for(const id of ['objectSearch','objectCategory','objectMovement'])$(id).oninput=()=>{page=0;render();};
 $('objectPrev').onclick=()=>{page--;render();};$('objectNext').onclick=()=>{page++;render();};
 $('objectChairs').onclick=()=>showGather('chairs');$('objectClose').onclick=closePanel;render();
}
let socialDance=false;const visitorNavigator=createVisitorNavigator();
function stopFollowing(notice=true){
 if(!player.followTarget)return;
 player.followTarget='';socialDance=false;visitorNavigator.reset();$('followStop').hidden=true;
 if(notice)$('hint').textContent='Following stopped · explore freely.';
 presence.heartbeat();
}
function clearVisitorLine(p){
 if(p.level!==player.level||!['upper','lower'].includes(player.level))return false;
 const dx=p.x-player.x,dz=p.z-player.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.35));
 for(let i=1;i<n;i++)if(!companionWalkable({level:player.level,x:player.x+dx*i/n,z:player.z+dz*i/n}))return false;
 return true;
}
function startFollowing(pid){
 const p=presence.visitorTarget(pid);
 if(!presence.followAllowed||!followEligible(player,p,PICK_RANGE)||!clearVisitorLine(p)){
  showNearbyVisitors('That visitor is no longer available nearby.');return;
 }
 stopEmote();trail.stop();visitorNavigator.reset();player.followTarget=pid;socialDance=false;$('followStop').hidden=false;
 $('followStop').textContent='Stop following';$('hint').textContent='Following '+(p.alias||'visitor')+' · steer to stop.';
 closePanel();presence.heartbeat();
}
function showNearbyVisitors(message=''){
 const nearby=presence.nearbyVisitors().filter(clearVisitorLine);
 showPanel('Nearby visitors','<p>Tap a nearby character in the world, or select one here. Following is voluntary and only works nearby.</p><p id="visitorFeedback" role="status"></p><div id="visitorOptions" class="grid"></div><button id="visitorsBack">Back to Gather</button>');
 $('visitorFeedback').textContent=message||(nearby.length?'':'No visitors nearby.');
 for(const p of nearby){const b=document.createElement('button');b.textContent=(p.alias||'Visitor')+(p.following===presence.id?' · following you':'');b.onclick=()=>showVisitorInteraction(p.id);$('visitorOptions').append(b);}
 $('visitorsBack').onclick=()=>showGather('actions');
}
let ownerVisitorAllowed=false,ownerVisitorPermissionEpoch=0;
async function refreshOwnerVisitorPermission(){const epoch=++ownerVisitorPermissionEpoch,allowed=await readOwnerVisitorPermission();if(epoch!==ownerVisitorPermissionEpoch)return false;ownerVisitorAllowed=allowed;return allowed;}
function showVisitorInteraction(pid){
 const p=presence.visitorTarget(pid);
 if(!p||!clearVisitorLine(p)||Math.hypot(p.x-player.x,p.z-player.z)>PICK_RANGE){showNearbyVisitors('That visitor has moved away.');return;}
 const token=showPanel(p.alias||'Visitor','<p id="socialIntro"></p><div class="grid"><button id="visitorFollow">Follow visitor</button><button id="visitorWave">Wave hello</button><button id="visitorNod">Nod</button><button id="visitorBow">Respectful bow</button><button id="visitorGroups">Gather together</button><button id="visitorHideChat">Hide their chat</button></div><section id="ownerVisitorActions" class="owner-visitor-actions" hidden></section><button id="visitorBack">Nearby visitors</button>');
 $('socialIntro').textContent=p.following===presence.id?'This visitor is following you. Follow them back to begin a playful mutual dance.':'Follow at a comfortable distance. If they follow you back, you will dance together.';
 $('visitorFollow').disabled=!presence.followAllowed||!followEligible(player,p,PICK_RANGE);
 if($('visitorFollow').disabled)$('visitorFollow').textContent='Following unavailable';
 $('visitorFollow').onclick=()=>startFollowing(pid);$('visitorWave').onclick=()=>activateEmote('wave');$('visitorNod').onclick=()=>activateEmote('nod');$('visitorBow').onclick=()=>activateEmote('bow');$('visitorGroups').onclick=bulletin.open;
 $('visitorHideChat').disabled=!/^Visitor [A-F0-9]{8}$/.test(p.alias||'');$('visitorHideChat').onclick=()=>{chatMutes.add(p.alias);storeMutes();$('visitorHideChat').disabled=true;$('visitorHideChat').textContent='Chat hidden';};$('visitorBack').onclick=()=>showNearbyVisitors();
 if(ownerVisitorAllowed)mountOwnerVisitor($('ownerVisitorActions'),{id:pid,alias:p.alias,isCurrent:()=>panelEpoch.current(token),onRemoved:()=>{presence.dismissRemovedVisitor(pid);presence.heartbeat();showNearbyVisitors('Session removed by you.');}});
}
$('followStop').onclick=()=>stopFollowing();$('activityGuideStop').onclick=()=>{clearActivityGuide();$('hint').textContent='Blue activity trail cleared · explore freely.';};
function showGather(tab='actions',group=chatGroup){gatherTab=tab;chatGroup=group;let nav=gatherNav();
 if(tab==='actions'){
  showPanel('Gather',nav+'<p>Choose a simple, voluntary gesture. Moving stops it. No objectives or rewards are tied to prayer.</p><div class="grid"><button id="gatherBoard">Fellowship board</button><button id="gatherHostNote">Message host privately</button><button id="gatherVisitors">Nearby visitors</button><button id="activityDirectory">Explore &amp; activities</button><button id="trailMenu">Scripture jogging trail</button><button id="gatherTrophies">Trophy shelf</button></div><div class="gather-actions">'+EMOTES.map(e=>'<button data-emote="'+e.id+'"><strong>'+esc(e.name)+'</strong><small>'+esc(e.group)+'</small></button>').join('')+'</div><div class="grid"><button id="quietPrayer">Read a prayer privately</button><button id="endEmote">Stop current gesture</button></div>');bindGather();document.querySelectorAll('[data-emote]').forEach(b=>b.onclick=()=>activateEmote(b.dataset.emote));$('endEmote').onclick=()=>{stopEmote();closePanel();};$('quietPrayer').onclick=showPrivatePrayer;$('trailMenu').onclick=showTrailMenu;$('gatherBoard').onclick=bulletin.open;$('gatherHostNote').onclick=bulletin.openHostNote;$('gatherVisitors').onclick=()=>showNearbyVisitors();$('activityDirectory').onclick=showActivities;$('gatherTrophies').onclick=showTrophies;
 }else if(tab==='chat'){
  const token=showPanel('Gather',nav+'<p>Public church chat uses 100 curated phrases. No free text, personal details or unsolicited messages.</p><div class="setting"><label for="chatMute">Mute chat on this device</label><input type="checkbox" id="chatMute" '+(chatMuted?'checked':'')+'></div><div class="chat-log" id="chatLog" role="log" aria-live="polite"></div><div class="setting"><small id="hiddenCount">0 visitor sessions hidden here</small><button id="clearMutes">Show hidden visitors</button></div><div class="setting"><label for="phraseGroup">Phrases</label><select id="phraseGroup">'+PHRASE_GROUPS.map((g,i)=>'<option value="'+i+'">'+esc(g.name)+'</option>').join('')+'</select></div><div id="phraseChoices" class="gather-actions"></div><p id="chatFeedback" role="status"></p>');
  chatView.start(chatMuted);lastChat=[];bindGather();$('phraseGroup').value=chatGroup;$('hiddenCount').textContent=chatMutes.aliases.length+' visitor sessions hidden here';$('clearMutes').onclick=()=>{chatMutes.clear();storeMutes();$('hiddenCount').textContent='0 visitor sessions hidden here';if(!chatMuted)renderChat(lastChat);};
  function phraseButtons(){const g=+($('phraseGroup').value);chatGroup=g;$('phraseChoices').innerHTML=PHRASE_GROUPS[g].lines.map((line,i)=>'<button data-say="'+(g*10+i)+'">'+esc(line)+'</button>').join('');document.querySelectorAll('[data-say]').forEach(b=>b.onclick=async()=>{b.disabled=true;const ticket=chatView.begin();let d=await presence.community('say',{phrase:+b.dataset.say});if(panelEpoch.current(token)&&$('chatFeedback'))$('chatFeedback').textContent=d.error||'Message sent.';if(!d.error&&!chatMuted&&chatView.accept(ticket))renderChat(d.messages);setTimeout(()=>{if(b.isConnected)b.disabled=false;},1000);});}
  $('phraseGroup').onchange=phraseButtons;phraseButtons();$('chatMute').onchange=e=>{chatMuted=e.target.checked;chatView.setMuted(chatMuted);lastChat=[];if(chatMuted){$('chatLog').textContent='Chat muted.';}else refreshChat();};if(chatMuted)$('chatLog').textContent='Chat muted.';else refreshChat();chatTimer=setInterval(refreshChat,4000);

 }else if(tab==='stage'){
  showPanel('Gather',nav+'<p>Original worship-style instrumental music, performed by a fictional band. Church music is on by default after your first interaction and plays only on your device. Start, stop or adjust it independently of everyone else. It fades as you leave the church or outdoor stage, continues through ordinary interactions and gently lowers during private prayer or Scripture reading. You can choose silence for those quiet moments. The music is quiet while your browser is in the background. No recordings or song assets from a real church are used.</p><div class="worship-card"><strong>Stillness · original instrumental</strong><p>Gentle keys and warm accompaniment for reading, gathering or resting.</p><div class="grid"><button id="startWorship">Start music</button><button id="stopWorship">Stop music</button></div><div class="setting"><label for="musicVolume">Volume</label><input id="musicVolume" type="range" min="0" max="100" value="'+Math.round(worshipAudio.volume*100)+'"></div><label class="setting" for="quietWorship">Silence during prayer and reading <input id="quietWorship" type="checkbox" '+(silenceQuiet?'checked':'')+'></label><p id="musicStatus" role="status">'+esc(worshipPreference.enabled&&worshipAudio.status==='Music is off.'?'Music is enabled. Tap Start if your browser is waiting for interaction.':worshipAudio.status)+'</p></div><div class="worship-card"><strong>Garden sounds</strong><p>Soft wind, birdsong and water near the shore, made on your own device. Separate from the church music, and quiet in the library.</p><div class="setting"><label for="airVolume">Garden volume</label><input id="airVolume" type="range" min="0" max="100" value="'+Math.round(gardenAir.volume*100)+'"></div></div><button id="eventChairs">Arrange a nearby folding chair</button><p><small>Inspired by the welcoming fellowship and worship practices of local churches. This independent virtual world is not affiliated with any church.</small></p>');bindGather();$('startWorship').onclick=()=>worshipPreference.start();$('stopWorship').onclick=()=>worshipPreference.stop();$('musicVolume').oninput=e=>worshipPreference.setVolume(+e.target.value/100);$('airVolume').oninput=e=>{gardenAir.setVolume(+e.target.value/100);refreshWorship();gardenAir.start();};$('quietWorship').onchange=e=>{silenceQuiet=e.target.checked;try{localStorage.setItem('garden-quiet-worship',silenceQuiet?'silent':'soft');}catch{}refreshWorship();};$('eventChairs').onclick=()=>showGather('chairs');
 }else{
  showPanel('Gather',nav+'<p>48 shared folding chairs. Move a nearby unoccupied chair to any open marked space, or rotate it. The central aisle, doors and library stairs stay clear.</p><p id="chairSummary"></p><p class="chair-legend"><span>▣ Chair</span> <span>● Seated visitor</span> <span>× Space in use</span> <span>· Open</span> <span>Gold = selected</span></p><div id="chairGrid"></div><div class="setting"><label for="chairDirection">Facing</label><select id="chairDirection"><option value="0">Stage</option><option value="1">West</option><option value="2">Entrance</option><option value="3">East</option></select></div><p id="chairFeedback" role="status"></p><button id="chairRefresh">Refresh seating map</button><button id="eventObjects">Event object index</button>');
  bindGather();$('eventObjects').onclick=showEventIndex;seatingPanel=mountSeatingPanel({grid:$('chairGrid'),direction:$('chairDirection'),summary:$('chairSummary'),feedback:$('chairFeedback'),refresh:$('chairRefresh'),chairs,player,presence,ownerRows:ownerVisitorAllowed?chairRows:null});presence.heartbeat();
 }
}
$('gatherBtn').onclick=()=>showGather('actions');
const destinations=[['Church path',0,42,0],['Church nave',0,9,0],['Library stairs',5.42,12.30,0],['Chancel',0,-8.1,0],['Fellowship table',7.2,16.6,0],['East garden',23,12,-Math.PI/2],['West garden',-23,12,Math.PI/2],['Woodland trail',0,-51,Math.PI],['Southern shore',0,73,Math.PI],['Outdoor worship stage',-5.75,-23.05,Math.PI],['Canoe landing',0,radius(Math.PI/2)*.96,Math.PI]];
function go(i){if(player.level==='flight')landFlight();stopFollowing(false);if(canoe.aboard)canoe.reset();trail.stop();let d=destinations[i];if(!d)return;stopEmote();standUp();player.level='upper';const arrival=clearRockArrival(d[1],d[2],shoreRocks.blocked,(x,z)=>Math.hypot(x,z)<radius(Math.atan2(z,x)));player.x=arrival?.x??d[1];player.z=arrival?.z??d[2];player.yaw=d[3];player.pitch=i===0?.10:d[0]==='Library stairs'?-.31:-.045;mode=preferredCamera;$('hint').textContent='Explore the island · inspect nearby fixtures.';closePanel();presence.heartbeat();}
function showMap(){if(player.level!=='flight'&&!surfaceLevel(player.level)){showLibraryMap();return;}
 const scale=1.08,locX=160+player.x*scale,locY=160+player.z*scale,coast=Array.from({length:96},(_,i)=>{const a=i*Math.PI*2/96,r=radius(a);return (160+Math.cos(a)*r*scale).toFixed(1)+','+(160+Math.sin(a)*r*scale).toFixed(1);}).join(' ');
 showPanel('Island map',`<svg class="map" viewBox="0 0 320 320" role="img" aria-label="Map including sea, waterfall and church island"><image href="${islandChart({radius,trees:plan.trees,paths:pathLines,pie:{x:7.2,z:15.15},stage:OUTDOOR_STAGE})}" width="320" height="320"/>${trail.state.active?GATES.map((g,i)=>`<circle cx="${160+g.x*scale}" cy="${160+g.z*scale}" r="${i===trail.state.index?4:2.3}" fill="${i===trail.state.index?"#ffdf87":"#806a3d"}" stroke="#273f35" stroke-width="1"/>`).join(""):""}${destinations.map((d,i)=>`<g class="map-pin" data-pin="${i}" transform="translate(${160+d[1]*scale} ${160+d[2]*scale})"><circle r="11"/><path d="M0 2C-5-5-6-8-6-11a6 6 0 0 1 12 0C6-8 5-5 0 2z"/><circle class="eye" cy="-11" r="2.3"/></g>`).join('')}<g transform="translate(${locX} ${locY}) rotate(${-player.yaw*180/Math.PI})"><circle r="9" fill="#ffd67e" opacity=".35"/><path d="M0-9 5.5 6 0 3-5.5 6Z" fill="#fff" stroke="#a3122f" stroke-width="1.6" stroke-linejoin="round"/></g></svg><p>The white arrow is you, facing the way you look. ${trail.state.active?"Gold marker: next scripture gate. Return to the trail by closing this map. A location shortcut exits the trail.":"Explore on foot or by canoe. Choose a location:"}</p><div class="grid">${destinations.map((d,i)=>`<button data-go="${i}">${d[0]}</button>`).join('')}</div><div class="grid"><button id="realmMap">World region</button><button id="mapActivities">Explore &amp; activities</button></div>`);
 document.querySelectorAll('[data-go]').forEach(b=>{b.onclick=()=>go(Number(b.dataset.go));const pin=$('panelBody').querySelector(`[data-pin="${b.dataset.go}"]`),light=v=>pin?.classList.toggle('on',v);b.addEventListener('focus',()=>light(true));b.addEventListener('blur',()=>light(false));b.addEventListener('pointerenter',()=>light(true));b.addEventListener('pointerleave',()=>light(document.activeElement===b));});$('realmMap').onclick=showRealmMap;$('mapActivities').onclick=showActivities;}

function showRealmMap(){
 const local={x:player.x,y:positionY(player.x,player.z,player.level),z:player.z},info=worldRegionView(local),p=info.world;
 showPanel('World region',`<p class="region-kicker">Skyfall setting · Garden of Stillness</p>
 <svg class="map region-map" viewBox="0 0 320 240" role="img" aria-label="Scale diagram: Garden 250 kilometers west of the Skyfall reference origin, much farther than the 50 kilometer marker">
 <defs><radialGradient id="realmHalo"><stop stop-color="#cec0de" stop-opacity=".55"/><stop offset="1" stop-color="#9e88b7" stop-opacity="0"/></radialGradient></defs>
 <rect width="320" height="240" rx="16" fill="#1c0e2e"/><g fill="#e0d9e7" opacity=".55"><circle cx="18" cy="29" r="1"/><circle cx="43" cy="55" r=".9"/><circle cx="121" cy="25" r="1.1"/><circle cx="169" cy="44" r=".7"/><circle cx="262" cy="22" r=".9"/><circle cx="288" cy="68" r="1.2"/><circle cx="112" cy="183" r="1"/><circle cx="238" cy="210" r="1.1"/><circle cx="24" cy="206" r=".7"/></g>
 <path d="M30 116H292" stroke="#796f8b" stroke-width="1.6" stroke-dasharray="3 5"/>
 <circle cx="30" cy="116" r="32" fill="url(#realmHalo)"/><circle cx="30" cy="116" r="7" fill="#fadb8b" stroke="#fff2c3"/>
 <circle cx="248.3" cy="116" r="5" fill="#a092af"/><circle cx="292" cy="116" r="3.5" fill="#c7c3cc"/>
 <path d="M30 104v-28M248.3 106V87M292 125v28" stroke="#ada6b6"/>
 <text x="30" y="65" fill="#f9e0a0" font-size="13" font-weight="600" text-anchor="start">Garden</text>
 <text x="30" y="80" fill="#e3dceb" font-size="13" font-weight="600" text-anchor="start">−250 km</text>
 <text x="248.3" y="65" fill="#dbd5e3" font-size="13" font-weight="600" text-anchor="middle">Reference</text>
 <text x="248.3" y="80" fill="#dbd5e3" font-size="13" font-weight="600" text-anchor="middle">0 km</text>
 <text x="292" y="168" fill="#dbd5e3" font-size="13" font-weight="600" text-anchor="end">+50 km</text>
 <path d="M30 151H248.3m-218.3-5v10m218.3-10v10" stroke="#e6c985" stroke-width="1.5"/>
 <text x="139" y="173" fill="#e6c985" font-size="12" text-anchor="middle">250 km</text>
 <text x="160" y="221" fill="#a89bb7" font-size="9" text-anchor="middle">Logical shared-setting scale · not a travel route</text></svg>
 <p><strong>Garden's origin:</strong> −250,000 m along the setting's common X-axis, opposite the 50 km reference direction.</p>
 <div class="worship-card"><strong>Your current world coordinates</strong><br>X ${p.x.toFixed(2)} · Y ${p.y.toFixed(2)} · Z ${p.z.toFixed(2)} m<br>Distance from reference: ${(info.distanceFromReference/1000).toFixed(3)} km<br>Local sky: daytime galaxy · ${Math.round(info.skyBlend*100)}%</div>
 <p>The local Garden uses its own precise origin and retains its original scenery and visits. Coordinates establish the distant region; traversing between separate live worlds is not yet available.</p><div class="grid"><button id="regionBack">Back to island map</button></div>`);
 $('regionBack').onclick=showMap;
}
$('mapBtn').onclick=showMap;
const CHURCH_HINT='Explore the church · inspect nearby fixtures.',LIBRARY_HINT='Walk up to any shelf or reading stand.',STAIR_HINT='The library is below, the church above.',PLACE_HINTS=new Set(['Explore the path to the church.',CHURCH_HINT,LIBRARY_HINT,STAIR_HINT]);
function setPreferredCamera(value){preferredCamera=value==='walk'?'walk':'third';mode=preferredCamera;try{localStorage.setItem('garden-camera-preference',preferredCamera);}catch{}}
function nextMode(){if(player.level==='flight'){flightView=flightView==='third'?'walk':'third';$('hint').textContent=flightView==='third'?'Owner flight · wings view':'Owner flight · first-person view';return;}stopFollowing(false);if(!surfaceLevel(player.level)){$('hint').textContent='Close camera in the library · your outdoor view is preserved';return;}if(mode==='walk')setPreferredCamera('third');else if(mode==='third')mode='aerial';else setPreferredCamera('walk');$('hint').textContent=mode==='aerial'?'Aerial view · drag to orbit · View to return':mode==='third'?'Third-person camera · walk and explore':'First-person camera · walk and explore';}
$('viewBtn').onclick=nextMode;
// What stands inside is drawn only when it can be seen, and shades itself only while someone is in there.
let indoorSets=null,indoorShade=null;function furnishChurch(seen,shade,layer){if(!indoorSets){indoorSets=[church.zones.in,...['Flexible worship seating','Church library stairway','Worship instruments'].map(n=>scene.getObjectByName(n)).filter(Boolean)];}for(let i=1;i<indoorSets.length;i++)indoorSets[i].visible=seen&&(layer!=='lower'||indoorSets[i].name==='Church library stairway');if(shade===indoorShade)return;indoorShade=shade;for(const g of indoorSets)g.traverse(o=>{if(!o.isMesh)return;if(o.userData.shades===undefined)o.userData.shades=o.castShadow;o.castShadow=shade&&o.userData.shades;});}
let skyLight='day';function setSkyLight(value,save=true){skyLight=value==='evening'?'evening':'day';rig.hour(skyLight==='day');heavens.relight();if(save)try{localStorage.setItem('garden-sky',skyLight);}catch{}}
try{if(localStorage.getItem('garden-sky')==='evening')setSkyLight('evening',false);}catch{}
function help(){const perf=meter.snapshot();deviceCheck.interrupt();const diagnostic=deviceCheck.result;showPanel('Controls & display',settingsMarkup({perf,width:canvas.width,height:canvas.height,diagnostic,diagnosticState:deviceCheck.state,preferredCamera,rememberGuest:presence.rememberGuest,showVisitors:presence.showVisitors,showCompanionTrail,sensitivity,alone:presence.alone,followAllowed:presence.followAllowed,controller:pad.markup()}));pad.bind($('panelBody'));$('startDeviceCheck').onclick=()=>{closePanel();deviceCheck.start(quality);$('hint').textContent='Device check running · keep exploring for 10 seconds.';};$('calmEffects').checked=isCalm();$('calmEffects').onchange=e=>{setCalm(e.target.checked);try{localStorage.setItem(WISP_CALM,e.target.checked?'on':'off');}catch{}};$('skyLight').value=skyLight;$('skyLight').onchange=e=>setSkyLight(e.target.value);$('quality').value=quality;$('quality').onchange=e=>{quality=e.target.value;adaptive=1;slow=fast=0;meter.reset();try{localStorage.setItem('garden-render-quality',quality);}catch{}resize();};$('rememberGuest').onchange=e=>presence.setRememberGuest(e.target.checked);$('showVisitors').onchange=e=>presence.setShowVisitors(e.target.checked);$('aloneMode').onchange=e=>{stopFollowing(false);presence.setAlone(e.target.checked);};$('allowFollowing').onchange=e=>{stopFollowing(false);presence.setFollowAllowed(e.target.checked);};$('companionTrail').onchange=e=>{showCompanionTrail=e.target.checked;try{localStorage.setItem('garden-companion-trail',showCompanionTrail?'on':'off');}catch{}};$('cameraStyle').value=preferredCamera;$('cameraStyle').onchange=e=>setPreferredCamera(e.target.value);$('walkPace').value=String(walkPace);$('walkPace').onchange=e=>{walkPace=+e.target.value;saveMovement();};$('sensitivity').oninput=e=>{sensitivity=+e.target.value;saveMovement();};$('resetPos').onclick=()=>go(0);$('accessibleLibrary').onclick=showLibraryIndex;$('accountDeskLink').onclick=showAccountTerminal;$('replayIntro').disabled=waterLevel(player.level)||rescue.active||trail.state.active;$('replayIntro').onclick=()=>{closePanel();clearInput();beginEntry(true);};$('resumeBtn').onclick=closePanel;}
$('helpBtn').onclick=help;let movementRaw=null;try{movementRaw=JSON.parse(localStorage.getItem('garden-movement-v1')||'null');}catch{}
let {sensitivity,pace:walkPace}=movementDefaults(movementRaw);
function saveMovement(){try{localStorage.setItem('garden-movement-v1',JSON.stringify({sensitivity,pace:walkPace}));}catch{}}
const stick=$('stick'),thumb=$('thumb');
function stickMove(e){if(!e){joy.x=joy.y=0;thumb.style.transform='';return;}let rect=stick.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2,l=Math.hypot(x,y),max=rect.width*.32;if(l>max){x*=max/l;y*=max/l;}joy.x=x/max;joy.y=-y/max;thumb.style.transform=`translate(${x}px,${y}px)`;}
let lookBy,tapWorld;const padMove={x:0,y:0,rise:0};
const pointers=bindWorldPointers({canvas,stick,run:$('run'),enabled:control=>!paused&&!document.hidden&&(!rescue.active||control==='look'),canTap:()=>!rescue.active&&player.level!=='flight',
 onLook:lookBy=(dx,dy)=>{if(rescue.active){rescueCamera.look(dx,dy,sensitivity);return;}if(canoe.aboard)boatLookYaw=(boatLookYaw-dx*.005*sensitivity)%(Math.PI*2);else player.yaw-=dx*.005*sensitivity;player.pitch=clamp(player.pitch-dy*.004*sensitivity,-1.18,1.08);},
 onTap:tapWorld=e=>{if(mode!=='aerial'&&!rescue.active){const visitor=presence.hitVisitor(pointerRay(e),clearVisitorLine);if(visitor){showVisitorInteraction(visitor.id);return;}}if(cloakAvailable()&&presence.hitCloak(pointerRay(e))){touchCloak();return;}if(player.level==='lower')pickBook(e);},onStick:stickMove,onRun:value=>running=value,
 onClear:()=>{keys.clear();stickMove(null);running=false;}});
function clearInput(){pointers.clear();padMove.x=padMove.y=padMove.rise=0;flightHeld.up=flightHeld.down=null;}
$('turn').onclick=()=>{if(canoe.aboard){if(mode==='aerial')boatLookYaw+=Math.PI;else{boatLookYaw=0;canoe.turnAround();$('hint').textContent='Turning the canoe · steer manually to cancel.';}}else player.yaw+=Math.PI;};
addEventListener('keydown',e=>{
 let k=e.key.toLowerCase();
 if(rescue.active){if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','shift','e','m','v'].includes(k))e.preventDefault();if(['arrowup','arrowdown','arrowleft','arrowright'].includes(k)&&!e.repeat)keys.add(k);return;}
 if(paused){
  if(k==='escape'){e.preventDefault();closePanel();return;}
  if(k==='tab')keepModalTab(e,$('panel'),document.activeElement);
  return; // Native typing, arrow scrolling and keyboard activation remain functional in reading panels.
 }
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.target.isContentEditable)return;if((k===' '||k==='enter')&&e.target.closest?.('button,a[href]'))return;
 if(player.level==='flight'&&['q','z'].includes(k)){e.preventDefault();keys.add(k);return;}
 if(mode!=='aerial'&&!canoe.aboard&&handleAutoTrailKey(trail,k,e.repeat)){e.preventDefault();keys.delete(k);return;}
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','shift','e','m','v','escape'].includes(k))e.preventDefault();
 if(e.repeat)return; // Do not resume movement after a menu, blur or background reset.
 if(k==='escape'){stopFollowing();return;}keys.add(k);if(k==='e'&&player.level!=='flight')inspect();if(k==='c'&&player.level!=='flight'&&cloakAvailable())touchCloak();if(k==='m')showMap();if(k==='v')nextMode();
});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();meter.reset();deviceCheck.interrupt();savePosition();}else {if(flightAllowed||player.level==='flight')refreshFlightPermission();refreshOwnerVisitorPermission();}refreshWorship();});
// A controller looks and acts through the same paths as a finger, so nothing behaves differently for the person beside you.
const centreOfView=()=>{const r=canvas.getBoundingClientRect();return {clientX:r.left+r.width/2,clientY:r.top+r.height/2};};
const bookAhead=()=>{if(player.level!=='lower'||mode==='aerial')return null;pointerRay(centreOfView());const hit=bookRay.intersectObjects(library.bookMeshes,false)[0];return hit&&hit.distance<5.5?hit.object.userData.bookIndex:null;};
const visitorAhead=()=>mode==='aerial'||rescue.active||player.level==='flight'?null:presence.hitVisitor(pointerRay(centreOfView()),clearVisitorLine);
const pad=createController({canvas,panel:$('panel'),great,world:{move:padMove,
 look:(dx,dy)=>lookBy(dx,dy),turnBy:a=>{if(canoe.aboard)boatLookYaw=(boatLookYaw+a)%(Math.PI*2);else player.yaw+=a;},setRun:v=>{running=v;},
 place:()=>rescue.active?'rescue':player.level==='flight'?'flight':mode==='aerial'?'aerial':canoe.aboard?'canoe':'walk',
 aim:()=>{if(paused||great.active)return '';const b=bookAhead();return b!==null?'Open '+BOOKS[b]:visitorAhead()?'Meet this visitor':'';},
 pressAim:()=>{if(bookAhead()===null&&!visitorAhead())return false;tapWorld(centreOfView());return true;},
 answering:()=>mode!=='aerial'&&!canoe.aboard&&trail.state.active&&trail.state.auto,answer:k=>mode!=='aerial'&&!canoe.aboard&&handleAutoTrailKey(trail,k,false),
 back:()=>stopFollowing(),closePanel,sphere:()=>activeScriptureSphere,heard:()=>unlockWorship({isTrusted:true,target:null})}});
let hintLast='',hintSince=0,pace=12,paceSum=0,paceN=0;
function tick(now){requestAnimationFrame(tick);if(pictureCare.lost)return;if(great.active){great.frame(now);last=now;return;}if(now-liveNoticeChecked>500)refreshLiveNotice();if(paused||document.hidden){last=now;return;}if(now-renderedAt<pace)return;if(pace<20&&now>4000){paceSum+=now-renderedAt;if(++paceN>=90){if(paceSum/paceN>21)pace=29;paceSum=paceN=0;}}let elapsed=now-last;meter.add(elapsed);const checkStart=deviceCheck.state==='running'?performance.now():null;let dt=Math.max(0,Math.min(.24,elapsed/1000));last=now;renderedAt=now;if(quality!=='sharp'){slow=elapsed>65?slow+1:0;fast=elapsed<44?fast+1:0;if(slow>7&&adaptive>.62){adaptive=Math.max(.62,adaptive-.10);slow=0;resize();}else if(fast>180&&adaptive<1){adaptive=Math.min(1,adaptive+.05);fast=0;resize();}}time+=dt;if(player.emote&&Date.now()>=player.emoteUntil)stopEmote(false);refreshWorship();worship.update(time,worshipAudio.playing,worshipAudio.performanceFrame);worship.chef.update(time);wildlife.update(time);
let f=0,s=0;if(player.level==='flight'){
 f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)+joy.y+padMove.y;
 s=(keys.has('d')?1:0)-(keys.has('a')?1:0)+joy.x+padMove.x;
 if(keys.has('arrowleft'))player.yaw+=dt*1.8;if(keys.has('arrowright'))player.yaw-=dt*1.8;
 const vertical=clamp((keys.has('q')||flightHeld.up!==null?1:0)-(keys.has('z')||flightHeld.down!==null?1:0)+padMove.rise,-1,1);
 Object.assign(player,flightStep(player,{forward:f,side:s,vertical,boost:keys.has('shift')||running},dt,canFlyAt));
 hudText($('flightAlt'),Math.round(player.flightY)+' m');
 }else if(rescue.active){rescueFrame=rescue.step(dt);if(rescueFrame?.done)finishShoreRescue(rescueFrame);}else if(!paused&&mode!=='aerial'){f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)+joy.y+padMove.y;s=(keys.has('d')?1:0)-(keys.has('a')?1:0)+joy.x+padMove.x;let l=Math.max(1,Math.hypot(f,s));f/=l;s/=l;if(canoe.aboard){
 const turn=-s+(keys.has('arrowleft')?1:0)-(keys.has('arrowright')?1:0),q=canoe.step(dt,{forward:running&&Math.abs(f)<.08?1:f,turn});Object.assign(player,{x:q.x,z:q.z,yaw:q.yaw,level:q.level});
 if(q.fell){beginShoreRescue();rescueFrame=rescue.step(0);}
 }else{if(keys.has('arrowleft'))player.yaw+=dt*1.8;if(keys.has('arrowright'))player.yaw-=dt*1.8;
if(Math.abs(f)+Math.abs(s)>.1||running){stopFollowing();stopEmote();if(trail.state.auto){trail.manual();$('hint').textContent='Manual trail · steer through the answer lanes.';}}if(player.seated&&(Math.abs(f)+Math.abs(s)>.1)){standUp();f=s=0;}let jog=keys.has('shift')||running;let boost=jog&&player.level==='upper'&&!isInside(player.x,player.z)?trail.state.skill.boost:1;let v=dt*player.speed*walkPace*(player.level==='swim'?.44:jog?1.9*boost:1);let dx=(-Math.sin(player.yaw)*f+Math.cos(player.yaw)*s)*v,dz=(-Math.cos(player.yaw)*f-Math.sin(player.yaw)*s)*v;socialDance=false;if(player.followTarget){
 const p=presence.visitorTarget(player.followTarget),q=followEligible(player,p)&&!trail.state.active?visitorNavigator.step(player,p,dt,{mutual:p.following===presence.id,pairSign:presence.id<p.id?-1:1,clear:(x,z)=>companionWalkable({level:player.level,x,z})&&(!surfaceLevel(player.level)||canoe.canPass(player,x,z))}):null;
 if(!q)stopFollowing();else{dx=q.dx;dz=q.dz;player.yaw=q.yaw;socialDance=q.dance;f=Math.hypot(dx,dz)>.001?1:0;hudText($('followStop'),q.dance?'Stop dance':'Stop following');}
 }let before={x:player.x,z:player.z};const automatic=autoJogStep(player,trail.state,dt);if(automatic&&!player.seated){dx=automatic.dx;dz=automatic.dz;player.yaw=automatic.yaw;f=1;}movePlayer(dx,dz);if(rescue.active&&!rescueFrame)rescueFrame=rescue.step(0);if(automatic&&Math.hypot(player.x-before.x,player.z-before.z)<dt*.2){trail.manual();$('hint').textContent='Auto-jog stopped at an obstacle. Continue manually or restart the trail.';}if(!rescue.active&&trail.update(before,player,dt,player.level==='upper'&&!player.seated&&!isInside(player.x,player.z)))saveTrail();}}
let lower=player.level==='lower',onStairs=player.level==='stairs',inside=player.level!=='flight'&&(!surfaceLevel(player.level)||player.level==='upper'&&isInside(player.x,player.z)),y=feet(player.x,player.z)-(player.seated?.43:0);const lowerEntry=lower&&Math.abs(player.x-(STAIR.x1+STAIR.x2)/2)<3.6&&player.z>-5.5;const layer=lower?(lowerEntry?'lowerEntry':'lower'):onStairs?(y<-.45?'lowerStair':'upperStair'):'upper';if(uiCache.layer!==layer){uiCache.layer=layer;let showSurface=layer!=='lower'; // The real church roof remains visible through its stair opening.
for(let o of surfaceObjects)o.visible=showSurface;library.room.visible=layer!=='upper'||isInside(player.x,player.z)&&player.x>4&&player.z>9.6;island.visible=layer==='upper'||layer==='upperStair';uiCache.out=null;}const viewYaw=player.yaw+(canoe.aboard?boatLookYaw:0);let forward=new T.Vector3(-Math.sin(viewYaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(viewYaw)*Math.cos(player.pitch));figure.position.set(player.x,feet(player.x,player.z),player.z);figure.rotation.y=player.yaw;figure.visible=mode==='third';ownWings?.frame(time,player.level==='flight',keys.has('shift')||running);poseCharacter(selfActor,{moving:player.level!=='flight'&&Math.hypot(f,s)>.1,time,swimming:player.level==='swim',seated:player.seated||canoe.aboard,emote:player.level==='flight'?'flight':socialDance&&player.followTarget?'dance':player.emote});groundActor(selfActor,player.level,positionY,{visible:figure.visible,seated:player.seated||canoe.aboard,rescue:rescue.active,emote:player.level==='flight'?'flight':socialDance&&player.followTarget?'dance':player.emote});canoe.frame(time,surfaceLevel(player.level)&&!rescue.active,rescueFrame?.elapsed??null);
if(player.level==='flight'){
 cameraView='flight';airStub.near=220;airStub.far=550;figure.visible=flightView==='third';
 const distance=6.3,back=Math.cos(player.pitch),cx=player.x+Math.sin(player.yaw)*distance*back,cy=player.flightY+2.4-Math.sin(player.pitch)*distance,cz=player.z+Math.cos(player.yaw)*distance*back;
 if(flightView==='third'&&canFlyAt(cx,cy,cz)){cam.position.set(cx,cy,cz);cam.lookAt(player.x,player.flightY+1.28,player.z);}
 else{figure.visible=false;cam.position.set(player.x,player.flightY+1.63,player.z);cam.lookAt(cam.position.clone().add(forward));}
 }else if(mode==='aerial'){cameraView='aerial';let a=viewYaw,scale=Math.max(1,1.05/cam.aspect);airStub.near=245*scale;airStub.far=530*scale;cam.position.set(Math.sin(a)*176*scale,(150+player.pitch*33)*scale,Math.cos(a)*176*scale);cam.lookAt(0,-4,0);}
else if(waterLevel(player.level)&&mode==='third'){cameraView='third';figure.visible=true;cam.position.set(player.x+Math.sin(viewYaw)*5,WATER_LEVEL+3.15-clamp(player.pitch,-.8,.8)*1.2,player.z+Math.cos(viewYaw)*5);cam.lookAt(player.x,WATER_LEVEL+.55,player.z);}
else if(mode==='third'&&player.level==='upper'){airStub.near=80;airStub.far=240;const v=steadyCamera.view({dt,x:player.x,z:player.z,y,yaw:player.yaw,pitch:player.pitch,inside,canOccupy:(x,z)=>!hit(cameraSolids,x,z,.17)&&Math.hypot(x,z)<radius(Math.atan2(z,x))*.98,groundAt:(x,z)=>positionY(x,z,'upper')});
 figure.visible=v.third;cameraView=v.third?'third':'walk';cam.position.set(v.x,v.y,v.z);if(v.third)cam.lookAt(v.targetX,v.targetY,v.targetZ);else cam.lookAt(cam.position.clone().add(forward));}
else{cameraView='walk';airStub.near=80;airStub.far=240;figure.visible=false;cam.position.set(player.x,player.level==='water'?canoe.cameraY:player.level==='swim'?WATER_LEVEL+.65:y+1.64,player.z);cam.lookAt(cam.position.clone().add(forward));}
if(rescueFrame){const p=rescueFrame.player;figure.position.set(p.x,p.y,p.z);figure.rotation.y=rescueFrame.yaw;figure.visible=true;cameraView='rescue';poseRescuedVisitor(selfActor,rescueFrame);guardian.frame(rescueFrame,time);
 rescueCamera.step(keys,dt,sensitivity);const v=rescueCamera.pose(rescueFrame);cam.position.set(v.x,v.y,v.z);cam.lookAt(v.targetX,v.targetY,v.targetZ);
}
if(inside||!surfaceLevel(player.level))beginPainting();library.room.visible=player.level!=='flight'&&(!surfaceLevel(player.level)||(isInside(player.x,player.z)&&Math.abs(player.x-5.42)<3&&player.z>7));const showOutdoor=surfaceLevel(player.level)&&(mode==='aerial'||!inside||forward.z>.30||player.z>10)||player.level==='flight';if(uiCache.out!==showOutdoor){uiCache.out=showOutdoor;for(let o of exteriorDetails)o.visible=showOutdoor;island3.garden.visible=showOutdoor;wildlife.setVisible(showOutdoor,time);}let r=Math.hypot(player.x,player.z),loc=lower?'Scripture library':onStairs?'Library stairway':inside?(player.z<-5?'Church · Chancel':'Church · Nave'):r<14?'Church exterior':r<45?'Church gardens':r<73?'Woodland trail':'Island shore';let locLabel=player.level==='flight'?'Owner flight · '+Math.round(player.flightY)+' m':rescue.active?'Returning to the garden':mode==='aerial'?'Island overview':player.level==='water'?'Canoe · sea':player.level==='swim'?'Swimming · sea':loc;if(uiCache.loc!==locLabel){uiCache.loc=locLabel;$('location').textContent=locLabel;if(!player.emote&&PLACE_HINTS.has($('hint').textContent)){const h=player.level==='lower'?LIBRARY_HINT:player.level==='stairs'?STAIR_HINT:inside?CHURCH_HINT:'Explore the path to the church.';if($('hint').textContent!==h)$('hint').textContent=h;}}let dir=((Math.round((-player.yaw)*180/Math.PI/45)%8)+8)%8;if(uiCache.dir!==dir){uiCache.dir=dir;$('compass').textContent=['N','NE','E','SE','S','SW','W','NW'][dir];}
document.body.classList.toggle('in-library',lower);const present=presence.frame(dt,time,cam.position);const shadowCount=contactShadows.update([...(figure.visible&&!rescue.active&&mode!=='aerial'&&player.level!=='flight'?[player]:[]),...present.shadows.filter(p=>mode!=='aerial'&&p.level===player.level&&Math.hypot(player.x-p.x,player.z-p.z)<18)]);hudData(canvas,'contactShadows',shadowCount);const trailCount=companionTrail.frame({player,guide:present.guide,dt,time,visible:player.level!=='flight'&&showCompanionTrail&&!rescue.active&&mode!=='aerial'&&!trail.state.active&&!player.emote});if(canvas.dataset.companionTrail!==String(trailCount))canvas.dataset.companionTrail=String(trailCount);const arrived=player.level==='flight'?false:activitySelection.arrive(player);if(arrived){$('hint').textContent='Arrived · '+arrived.name+'. Explore at your own pace.';}const activity=activitySelection.selected;hudHidden($('activityGuideStop'),!activity||rescue.active);const activityCount=activityTrail.frame({player,guide:activity?.target,dt,time,visible:player.level!=='flight'&&!!activity&&!rescue.active&&mode!=='aerial'&&!trail.state.active&&!player.followTarget&&!waterLevel(player.level)});hudData(canvas,'activityTrail',activityCount);updateCopies();if(now-lastSaved>3000){lastSaved=now;savePosition();}updateSeatButton();updateBoatButton();const cloakNear=cloakAvailable();hudHidden($('cloakBtn'),!cloakNear);if(canvas.dataset.cloakAvailable!==String(cloakNear))canvas.dataset.cloakAvailable=String(cloakNear);near=null;if(mode!=='aerial'){let best=Infinity,list=lower?library.stations:player.level==='upper'?inspections:[];for(let o of list){let d=Math.hypot(o.x-player.x,o.z-player.z);if(d<o.r&&d<best){near=o;best=d;}}}hudHidden($('interact'),!near||paused||rescue.active);hudHidden($('greatBtn'),!near||paused||rescue.active||!BIBLE_STANDS.has(near.name));if(rescue.active)hudHidden($('sitBtn'),true);hudHidden($('followStop'),!player.followTarget||rescue.active);if(near&&uiCache.near!==near.name){uiCache.near=near.name;$('interact').textContent=(near.kind==='collection'?'Browse ':near.kind==='theme'?'Reflect on ':near.kind==='index'?'Open ':near.kind==='discovery'?'Discover ':'Inspect ')+near.name;}
const ht=$('hint').textContent;if(ht!==hintLast){hintLast=ht;hintSince=now;$('hint').classList.remove('hint-faded');}else if(!player.emote&&now-hintSince>6500)$('hint').classList.add('hint-faded');hudStyle($('crosshair'),'opacity',cameraView==='walk'?'0.75':'0');trailView.frame(player,mode);frameIsland(now,showOutdoor,layer);const drawStart=checkStart===null?null:performance.now();renderer.render(scene,cam);if(checkStart!==null&&deviceCheck.add(elapsed,canvas.width,canvas.height,quality,{workMs:drawStart-checkStart,drawMs:performance.now()-drawStart}))$('hint').textContent='Device check complete · results in Controls & display.';if(Math.floor(time)%2===0){hudData(canvas,'render',renderer.info.render.calls+':'+renderer.info.render.triangles);hudData(canvas,'level',player.level);hudData(canvas,'rescue',rescueFrame?.stage||'idle');hudData(canvas,'canoe',canoe.aboard?'aboard':'ashore');hudData(canvas,'boatYaw',player.yaw.toFixed(3));hudData(canvas,'boatLook',boatLookYaw.toFixed(3));hudData(canvas,'position',[player.x.toFixed(2),player.z.toFixed(2),y.toFixed(2)].join(','));hudData(canvas,'books',library.count);hudData(canvas,'camera',[cameraView,cam.position.x.toFixed(2),cam.position.y.toFixed(2),cam.position.z.toFixed(2)].join(','));}}
let gardenAt=-1,gardenKey='';
const camAt=new T.Vector3();
function frameIsland(now,out,layer){
 SH.uT.value=time;const air=cameraView==='aerial';syncHiddenLoreVisibility(island3.sea.lore,player,{flightAuthorized:flightAllowed,winged:player.level==='flight'&&flightAllowed,cameraView,rescuing:rescue.active,shoreRadius:radius});SH.uFogK.value=air?.0004:player.level==='flight'?.0014:.0030;
 heavens.update(cam,renderer.getPixelRatio());{const c=cam.position,within=Math.abs(c.x)<6.7&&Math.abs(c.z)<13.1&&c.y<16;church.zones.in.visible=within||layer!=='upper'||c.z>11&&c.z<64&&Math.abs(c.x)<4+(c.z-11)*.75;church.zones.out.visible=out||!within;furnishChurch(church.zones.in.visible,within||layer!=='upper'||isInside(player.x,player.z),layer);}const f=air?{x:0,y:1,z:0}:{x:player.x,y:feet(player.x,player.z),z:player.z};
 rig.frame(f.x,f.y,f.z,now,layer!=='lower',quality==='battery'?260:quality==='sharp'?60:100);
 for(const g of island3.grass){g.visible=out&&!air;g.geometry.instanceCount=Math.round(g.userData.full*(quality==='sharp'?1:quality==='battery'?.4:.45+.45*adaptive));}
 if(out){const e=cam.matrixWorld.elements,key=(e[8]*9|0)+','+(e[10]*9|0)+','+(cam.position.x/1.5|0)+','+(cam.position.z/1.5|0)+quality;if(key!==gardenKey&&now-gardenAt>90||now-gardenAt>900){gardenAt=now;gardenKey=key;cam.updateMatrixWorld();island3.garden.update(cam,quality==='battery'?.5:quality==='sharp'?1.35:.72+.28*adaptive);}}
}
settle(scene);const warm=async list=>{for(const o of list){if(pictureCare.lost)return;try{await renderer.compileAsync(o,cam,scene);}catch{}await new Promise(r=>setTimeout(r,LEVEL?40:0));}},seenFirst=scene.children.filter(o=>o.visible),seenLater=scene.children.filter(o=>!o.visible);
// a phone makes its surfaces ready one at a time before the curtain lifts, instead of all at once in the first picture
if(LEVEL){loadText.textContent='Lighting the lamps…';await Promise.race([warm(seenFirst),new Promise(r=>setTimeout(r,12000))]);}load.hidden=true;setTimeout(()=>warm(LEVEL?seenLater:[...seenFirst,...seenLater]),400);if(!navigator.connection?.saveData)setTimeout(()=>{const idle=window.requestIdleCallback||(f=>setTimeout(f,600));idle(()=>{if(!document.hidden)getBible().catch(()=>{});});},9000);requestAnimationFrame(tick);
const firstEntryOverlay=beginEntry();if(!firstEntryOverlay)openReturnedAccount();
refreshFlightPermission();refreshOwnerVisitorPermission();setInterval(()=>{if(!document.hidden&&(flightAllowed||player.level==='flight'))refreshFlightPermission();},12000);
