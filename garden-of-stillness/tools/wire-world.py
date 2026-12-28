# rebuild world.js from the live copy, swapping only what draws the island
import re,sys
L='/tmp/claude-0/s/354652514005/scratchpad/g/base/world.js';O='/home/user/whoiwts110217-creator/garden-of-stillness/world.js'
s=open(L).read()
def R(a,b,n=1):
    global s
    c=s.count(a)
    if c<1: print('MISSING',a[:90]);return
    if n and c!=n: print('COUNT',c,a[:80])
    s=s.replace(a,b)
def cut(a,b,new,inc=False):
    global s
    i=s.find(a); j=s.find(b,i+len(a)) if i>=0 else -1
    if i<0 or j<0: print('CUT?',a[:60],'|',b[:60],i,j);return
    s=s[:i]+new+s[j+(len(b) if inc else 0):]
R("import * as T from './vendor/three.module.min.js';","import {T,SH} from './art/engine.js';\nimport {prepareRenderer,sunRig,raiseIsland,createWildlife} from './art/island.js';\nimport {buildChurch,flames,candles,shafts} from './art/church.js';\nimport {layPlanting} from './art/planting.js';\nimport {OUTDOOR_STAGE} from './outdoor-stage.js';\nimport {GARDEN_ARCH} from './garden-arch.js';")
for m in ["import {raiseGothicChurch} from './gothic-church.js';\n","import {createMeadowGrass} from './meadow-grass.js';\n","import {createRicherLook} from './richer-look.js';\n","import {buildCelestialSky} from './celestial.js';\n","import {createWildlife} from './wildlife.js';\n"]: R(m,'')
R("antialias:false,alpha:false","antialias:true,alpha:false")
cut("scene.background=new T.Color(GARDEN_REALM","const cam=","const airStub={near:80,far:240};\n")
R("cam=new T.PerspectiveCamera(66,1,.12,650); renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;\nrenderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;","cam=new T.PerspectiveCamera(66,1,.08,900);prepareRenderer(renderer);")
R("scene.fog.","airStub.",0)
cut("const hemi=new T.Hemi","const tex=(kind)","const rig=sunRig(scene,renderer),sun=rig.sun;\n")
R("function inst(g,material,x,y,z","// The plan: where everything stands. art/ decides what it looks like.\nconst plan={trees:[],bushes:[],flowers:[],sprigs:[],beds:[],rocks:[],benches:[],lamps:[],solids:[]},pathGeos=[],pathLines=[];let bedNow=null;\nconst inst=()=>{};function oldInst(g,material,x,y,z")
cut("function mesh(g,material","function B(","function mesh(){return new T.Object3D();}\n")
cut("m.grass.side=T.DoubleSide;let island","terrainHeight=create","")
cut("let ocean=new T.Mesh","const pathTriangles","")
R("for(const y of ribbon.triangles)pathTriangles.push(y);const a=new T.Mesh(g,ma);a.material.side=T.DoubleSide;a.receiveShadow=true;scene.add(a);}","for(const y of ribbon.triangles)pathTriangles.push(y);pathGeos.push([g,width]);pathLines.push({pts:points,w:width});}")
cut("raiseGothicChurch(T,{","// Open front entrance","const church=buildChurch(scene,{stair:STAIR,porch:PORCH,px:innerWidth*devicePixelRatio>1000?420:340});flames(church.root,candles);church.shafts=shafts(church.root);\n")
cut("const warm=new T.PointLight","// Text plaques","")
cut("function signTexture(lines)","plaque(0,4.06","function plaque(){}\n")
R("function flower(x,z,size=1,col=pick(floraPalette),render=true){const plant=(...args)=>{if(render)inst(...args);};let y=H(x,z);let h=size*range(.18,.40);","function flower(x,z,size=1,col=pick(floraPalette),render=true){const plant=()=>{};let y=H(x,z);let h=size*range(.18,.40);if(render)plan.flowers.push({x,z,h,c:JEWEL[floraPalette.indexOf(col)]??col,bed:!!bedNow,variant:bedNow?.variant??0});")
R("const floraPalette=","const JEWEL=['#ff5c94','#ffcf3a','#fff4e2','#8d62ff','#ff6a3a','#6fa8ff','#d8123a'];const floraPalette=")
R("let render=!!p;if(p)[x,z]=p;let y=H(x,z);const plant=(...args)=>{if(render)inst(...args);};","let render=!!p;if(p)[x,z]=p;if(render)plan.bushes.push({x,z,s,fl:flowered,trim:Math.hypot(x,z)<29});let y=H(x,z);const plant=()=>{};")
R("bedPlots.push({x,z,rx,rz});","bedPlots.push({x,z,rx,rz});bedNow={x,z,w,d,variant};plan.beds.push(bedNow);")
R("  flower(x+xx,z+zz,size,col);\n }\n}","  flower(x+xx,z+zz,size,col);\n }\n bedNow=null;\n}")
R("for(const b of GARDEN_BENCHES)gardenBench(b.x,b.z,b.yaw);","for(const b of GARDEN_BENCHES){gardenBench(b.x,b.z,b.yaw);plan.benches.push(b);}")
R("buildPathLamp({x:s*3.25,z,ground:H,inst,geo,materials:m,solid});","{buildPathLamp({x:s*3.25,z,ground:H,inst,geo,materials:m,solid});plan.lamps.push({x:s*3.25,z});}")
cut("// Garden: symmetrical beds,","batchZone='outside';","// Garden: long natural drifts of planting (art/planting.js). The old bordered beds and clipped rows are only counted\n// through, so that every tree, rock and cloud after them keeps its place; none of them is drawn.\n")
R("function gardenBench(x,z,ry){","plan.flowers.length=plan.bushes.length=plan.beds.length=bedPlots.length=0;\nplan.planting=layPlanting({pathClearance,bedKeepouts});\nfunction gardenBench(x,z,ry){")
R("const shoreRocks=createRockField(","for(const t of plan.planting.trees){plan.trees.push(t);solid(t.x-.2,t.x+.2,t.z-.2,t.z+.2);}\nplan.bushes.push(...plan.planting.shrubs);for(const q of plan.planting.stones)plan.rocks.push({...q,y:H(q.x,q.z)+q.sy*.15});\nconst shoreRocks=createRockField(")
R("function tree(x,z,h,type,render=true){const plant=(...args)=>{if(render)inst(...args);};","function tree(x,z,h,type,render=true){if(render)plan.trees.push({x,z,h,type});const plant=()=>{};")
R("if(p){[x,z]=p;inst(geo.cone,m.leaf,x,H(x,z)+sz*.52,z,sz*.38,sz*1.2,sz*.38,ry,0,rz,col);}","if(p){[x,z]=p;plan.sprigs.push({x,z,sz});}")
cut("const cloudMat=mat(","\nfor(let i=0;i<13;i++)","const cloudMat=new T.MeshStandardMaterial({color:0xffe9d8,roughness:1,emissive:0x5a3a66,emissiveIntensity:.5}),cloudRows=[],clouds=[];",False)
cut("let lastCloud=-1;","// Additional close-up","")
R("createWildlife(T,scene,{geo,mat,range,rand,pick,ground:H})","createWildlife(scene,{range,rand,pick,ground:H})")
cut("const staticGardenCull=","let lastLod","")
R("const architectureBatch=batchOpaqueMeshes(T,scene,stationaryMeshes);canvas.dataset.architectureBatch=architectureBatch.before+':'+architectureBatch.after;\n","")
cut("const fixedScenery=","const chairs=","plan.solids=solids.slice();\nconst island3=raiseIsland(scene,renderer,{land:landGeo,radius,H,plan,paths:pathLines,pathGeos,arch:GARDEN_ARCH,stage:OUTDOOR_STAGE,stones:DISCOVERIES,boardAt:BULLETIN_POINT,low:innerWidth*innerHeight*devicePixelRatio>9e6});\nconst island=island3.island,heavens=island3.heaven;exteriorDetails.push(...island3.outdoors);\nconst fieldMeshes=new Set(island3.garden.fields.flatMap(f=>f.v.flat(2)));\n")
R("scene.children.filter(o=>!o.isLight&&o!==sky&&o!==sun.target)","scene.children.filter(o=>!o.isLight&&o!==heavens.dome&&o!==heavens.heavens&&o!==sun.target&&!fieldMeshes.has(o))")
cut("canvas.dataset.staticTransforms=","const inspections=[","")
cut("const grass=createMeadowGrass(","function feet(","")
R("libraryLamp.visible=layer!=='upper';","")
R("canoe=createCanoe({scene,","canoe=createCanoe({scene,")
R("seaUniform.t.value=time;","")
R("if(cloudMesh.visible)updateClouds(time);","")
R("const seaUniform={t:{value:0}};\n","")
R("richerLook.focus();","")
R("if(v.third)richerLook.focus(player.x,y+1.15,player.z);","")
R("for(let o of clouds)o.visible=showOutdoor;","island3.garden.visible=showOutdoor;")
R("if(showOutdoor){updateFoliageDetail(now);staticGardenCull.update(cam);}celestial.position.copy(cam.position);grass.mesh.visible=showOutdoor&&mode!=='aerial'&&quality!=='battery';grass.update(player.x,player.z,time);","frameIsland(now,showOutdoor,layer);")
cut("const richerLook=createRicherLook","load.hidden=true;","""let gardenAt=-1,gardenKey='';
const camAt=new T.Vector3();
function frameIsland(now,out,layer){
 SH.uT.value=time;const air=cameraView==='aerial';SH.uFogK.value=air?.0004:player.level==='flight'?.0026:.0042;
 heavens.update(cam,renderer.getPixelRatio());{const c=cam.position,within=Math.abs(c.x)<6.7&&Math.abs(c.z)<13.1&&c.y<16;church.zones.in.visible=within||layer!=='upper'||c.z>11&&c.z<64&&Math.abs(c.x)<4+(c.z-11)*.75;church.zones.out.visible=out||!within;furnishChurch(church.zones.in.visible,within||layer!=='upper'||isInside(player.x,player.z),layer);}const f=air?{x:0,y:1,z:0}:{x:player.x,y:feet(player.x,player.z),z:player.z};
 rig.frame(f.x,f.y,f.z,now,layer!=='lower',quality==='battery'?260:quality==='sharp'?60:100);
 for(const g of island3.grass){g.visible=out&&!air;g.geometry.instanceCount=Math.round(g.userData.full*(quality==='sharp'?1:quality==='battery'?.4:.45+.45*adaptive));}
 if(out){const e=cam.matrixWorld.elements,key=(e[8]*9|0)+','+(e[10]*9|0)+','+(cam.position.x/1.5|0)+','+(cam.position.z/1.5|0)+quality;if(key!==gardenKey&&now-gardenAt>90||now-gardenAt>900){gardenAt=now;gardenKey=key;cam.updateMatrixWorld();island3.garden.update(cam,quality==='battery'?.5:quality==='sharp'?1.35:.72+.28*adaptive);}}
}
""")
R("if(now-renderedAt<30)return;","if(now-renderedAt<pace)return;if(pace<20&&now>4000){paceSum+=now-renderedAt;if(++paceN>=90){if(paceSum/paceN>21)pace=29;paceSum=paceN=0;}}")
R("let hintLast='',hintSince=0;","let hintLast='',hintSince=0,pace=12,paceSum=0,paceN=0;")
# --- wording and behaviour the owner asked for
R("These original windows use traditional geometric patterns and Christian cross motifs rather than copying an existing church window.","Each of these original windows tells a Bible story in jewel coloured glass, with its own words from Scripture set beneath it: eight along the nave, John 3:16 above the altar, and the vine and the lamp beside the door.")
R("Your reflection (stored only on this device)","Your reflection")
R("""$('pieSlice').onclick=()=>activateEmote('eat');""","""$('pieSlice').onclick=()=>{closePanel();if(worship.chef.serve(player,near=>{if(rescue.active||paused||player.emote&&player.emote!=='eat')return;if(near)activateEmote('eat');else $('hint').textContent='Your slice is keeping warm at the pie table.';}))$('hint').textContent='The chef is cutting you a slice…';};""")
R("SH.uT.value=time;const air=cameraView==='aerial';","SH.uT.value=time;const air=cameraView==='aerial';syncHiddenLoreVisibility(island3.sea.lore,player,{flightAuthorized:flightAllowed,winged:player.level==='flight'&&flightAllowed,cameraView,rescuing:rescue.active,shoreRadius:radius});")
s=s.replace("isBeyondWaterEdge} from './island-edge.js'","isBeyondWaterEdge,syncHiddenLoreVisibility} from './island-edge.js'")
# --- the Great Bible
s="import {createGreatBible,restingBibles} from './art/bible.js';\n"+s
R("flames(church.root,candles);","flames(church.root,candles);restingBibles(church.root);")

R("const seats=GARDEN_BENCHES.map","""// The Great Bible stands on the altar, the pulpit and the lectern. It adds to the sixty-six volumes; it replaces nothing.
const BIBLE_STANDS=new Set(['Altar and cross','Pulpit','Lectern']);
const great=createGreatBible({renderer,world:scene,camera:cam,names:BOOKS,collections:COLLECTIONS,getBible,search:searchBible,library:librarySave,persist:persistLibrary,altarLit:church.altarLit,
 size:{get:()=>readerSize,set:v=>{readerSize=v;try{localStorage.setItem('garden-reader-size',String(v));}catch{}}},
 links:{atlas:b=>b===null?showLibraryIndex():openBookSphere(b),plain:(b,c,v)=>openBible(b,c,Math.floor((v-1)/12),false,v),shelf:b=>showBookLocator(b),borrow:(b,c,v)=>{if(copies.borrow({book:b,chapter:c,page:Math.floor((v-1)/12)})){$('hint').textContent='Borrowed '+BOOKS[b]+' · in inventory.';updateCopies();}else $('hint').textContent='You already have a copy with you. Set it down before borrowing another.';}},
 onOpen:()=>{clearInput();stopFollowing(false);deviceCheck.interrupt();paused=true;modalGuard.open();refreshWorship();},
 onClose:()=>{paused=false;modalGuard.close();refreshWorship();keys.clear();last=performance.now();canvas.focus({preventScroll:true});}});
function openGreat(at){if(!$('panel').hidden)closePanel();great.open(at);}
$('greatBtn').onclick=()=>openGreat();
const seats=GARDEN_BENCHES.map""")
R("""<div class="grid"><button id="readFixture">Read passage in context</button><button id="readBible">Open the complete Bible</button></div>`);""","""<div class="grid">${BIBLE_STANDS.has(o.name)?'<button id="readGreat">Open the Great Bible</button>':''}<button id="readFixture">Read passage in context</button><button id="readBible">Open the complete Bible</button></div>`);if($('readGreat'))$('readGreat').onclick=()=>openGreat();""")
R("function tick(now){requestAnimationFrame(tick);","function tick(now){requestAnimationFrame(tick);if(great.active){great.frame(now);last=now;return;}")
R("hudHidden($('interact'),!near||paused||rescue.active);","hudHidden($('interact'),!near||paused||rescue.active);hudHidden($('greatBtn'),!near||paused||rescue.active||!BIBLE_STANDS.has(near.name));")
R("""<div class="grid"><button id="findVerse">Search scripture</button>""","""<div class="grid"><button id="openGreat">Open the Great Bible</button><button id="findVerse">Search scripture</button>""")
R("$('findVerse').onclick=searchScripture;$('reflections')","$('openGreat').onclick=()=>openGreat();$('findVerse').onclick=searchScripture;$('reflections')")
# --- maps and small interface things
import sys; sys.path.insert(0,'/tmp/claude-0/s/354652514005/scratchpad/g')
from recolour import recolour as _rc
for _k in ('showLibraryMap','showRealmMap','showBookLocator'):
    _i=s.index('function '+_k+'('); _j=s.index('\n}',_i); s=s[:_i]+_rc(s[_i:_j]).replace('font-size="10"','font-size="13" font-weight="600"').replace('font-size="11"','font-size="13" font-weight="600"').replace('#c2ab83','#6b4a2c').replace('#756344','#1a1140').replace('#a98e68','#8a0c24')+s[_j:]
_i=s.index('<circle cx="160" cy="160" r="138.24"'); _j=s.index('${trail.state.active?GATES.map',_i)
s=s[:_i]+'<image href="${islandChart({radius,trees:plan.trees,paths:pathLines,pie:{x:7.2,z:15.15},stage:OUTDOOR_STAGE})}" width="320" height="320"/>'+s[_j:]
R('<circle cx="${locX}" cy="${locY}" r="4.5" fill="#fff" stroke="#273f35" stroke-width="1.5"/>','<g transform="translate(${locX} ${locY}) rotate(${-player.yaw*180/Math.PI})"><circle r="9" fill="#ffd67e" opacity=".35"/><path d="M0-9 5.5 6 0 3-5.5 6Z" fill="#fff" stroke="#a3122f" stroke-width="1.6" stroke-linejoin="round"/></g>')
R('White marker: your position. ','The white arrow is you, facing the way you look. ')
R("""if($('borrowedBtn').textContent!==label)$('borrowedBtn').textContent=label;""","""if($('borrowedBtn').textContent!==label)$('borrowedBtn').textContent=label;hudData($('borrowedBtn'),'held',b?1:0);""")
s="import {islandChart} from './art/map.js';\n"+s
# --- the library below, the evening light, hints that fit the place
R("library.room.visible=layer!=='upper'||isInside(player.x,player.z);","library.room.visible=layer!=='upper'||isInside(player.x,player.z)&&player.x>4&&player.z>9.6;")
R("if(inside&&!player.emote&&$('hint').textContent==='Explore the path to the church.')$('hint').textContent='Explore the church · inspect nearby fixtures.';","if(!player.emote&&PLACE_HINTS.has($('hint').textContent)){const h=player.level==='lower'?LIBRARY_HINT:player.level==='stairs'?STAIR_HINT:inside?CHURCH_HINT:'';if(h)$('hint').textContent=h;}")
R("function setPreferredCamera(value){","const CHURCH_HINT='Explore the church · inspect nearby fixtures.',LIBRARY_HINT='Walk up to any shelf or reading stand.',STAIR_HINT='The library is below, the church above.',PLACE_HINTS=new Set(['Explore the path to the church.',CHURCH_HINT,LIBRARY_HINT,STAIR_HINT]);\nfunction setPreferredCamera(value){")
R("$('quality').value=quality;","$('skyLight').value=skyLight;$('skyLight').onchange=e=>setSkyLight(e.target.value);$('quality').value=quality;")
R("function help(){","let skyLight='day';function setSkyLight(value,save=true){skyLight=value==='evening'?'evening':'day';rig.hour(skyLight==='day');heavens.relight();if(save)try{localStorage.setItem('garden-sky',skyLight);}catch{}}\ntry{if(localStorage.getItem('garden-sky')==='evening')setSkyLight('evening',false);}catch{}\nfunction help(){")
# --- the real bindings wherever a book is offered
R("""return `<button class="volume-card" data-book="${i}" style="--cover:${col.color}"><span class="volume-emblem">${col.symbol} · ${String(i+1).padStart(2,'0')}</span><strong>${esc(BOOKS[i])}</strong><small>${librarySave.bookmarks[i]?'Bookmark saved':'KJV'}</small></button>`;""","""return `<button class="volume-card" data-book="${i}" style="--cover:${col.color}" aria-label="${esc(BOOKS[i])}, book ${i+1} of 66${librarySave.bookmarks[i]?', bookmark saved':''}"><canvas data-cover="${i}" width="224" height="297" aria-hidden="true"></canvas>${librarySave.bookmarks[i]?'<small>Bookmarked</small>':''}</button>`;""")
s=s.replace('<div class="book-banner" style="--cover:${col.color}"><span>${col.symbol} · BOOK ${book+1}','<div class="book-banner" style="--cover:${col.color}"><canvas data-cover="${book}" width="224" height="297" aria-hidden="true"></canvas><span>${col.symbol} · BOOK ${book+1}').replace('<div class="book-banner" style="--cover:${col.color}"><span>${col.symbol} · BOOK ${bibleSelection.book+1}','<div class="book-banner" style="--cover:${col.color}"><canvas data-cover="${bibleSelection.book}" width="224" height="297" aria-hidden="true"></canvas><span>${col.symbol} · BOOK ${bibleSelection.book+1}').replace('<div class="book-banner" style="--cover:${col.color}"><span>${esc(loc.wing)}','<div class="book-banner" style="--cover:${col.color}"><canvas data-cover="${loc.index}" width="224" height="297" aria-hidden="true"></canvas><span>${esc(loc.wing)}')
assert s.count('data-cover=')==4,s.count('data-cover=')
R("function bookButton(i){","function paintCovers(){const next=$('panelBody').querySelector('canvas[data-cover]:not([data-done])');if(!next)return;next.dataset.done='1';const i=+next.dataset.cover,g=next.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(coverArtwork(BOOKS[i],i,COLLECTIONS.find(c=>i>=c.start&&i<c.start+c.count)),0,0,224,297);setTimeout(paintCovers,0);}\nnew MutationObserver(paintCovers).observe($('panelBody'),{childList:true,subtree:true});\nfunction bookButton(i){")
R("loc=lower?'Basement · Scripture library':","loc=lower?'Scripture library':")
import re as _re
_m=_re.search(r"\$\{[^}]*\} books opened · \$\{[^}]*\} bookmarks on this device\.",s); assert _m,'opened'
s=s.replace(_m[0],_m[0].replace(" books opened ·"," opened ·").replace("} bookmarks on","} bookmarked on"))
R("librarySave.bookmarks[i]={chapter:b.chapter,page:b.page};if(saved","{librarySave.bookmarks[i]={chapter:b.chapter,page:b.page};if(Number.isInteger(b.verse)&&b.verse>0&&Math.floor((b.verse-1)/12)===b.page)librarySave.bookmarks[i].verse=b.verse;}if(saved")
PH="h=player.level==='lower'?LIBRARY_HINT:player.level==='stairs'?STAIR_HINT:inside?CHURCH_HINT:'';if(h)$('hint').textContent=h;"
R(PH,"h=player.level==='lower'?LIBRARY_HINT:player.level==='stairs'?STAIR_HINT:inside?CHURCH_HINT:'Explore the path to the church.';if($('hint').textContent!==h)$('hint').textContent=h;")
R("dt=Math.min(.24,elapsed/1000)","dt=Math.max(0,Math.min(.24,elapsed/1000))")
s=s.replace("🏆 ","")
R("let skyLight='day';","// What stands inside is drawn only when it can be seen, and shades itself only while someone is in there.\nlet indoorSets=null,indoorShade=null;function furnishChurch(seen,shade,layer){if(!indoorSets){indoorSets=[church.zones.in,...['Flexible worship seating','Church library stairway','Worship instruments'].map(n=>scene.getObjectByName(n)).filter(Boolean)];}for(let i=1;i<indoorSets.length;i++)indoorSets[i].visible=seen&&(layer!=='lower'||indoorSets[i].name==='Church library stairway');if(shade===indoorShade)return;indoorShade=shade;for(const g of indoorSets)g.traverse(o=>{if(!o.isMesh)return;if(o.userData.shades===undefined)o.userData.shades=o.castShadow;o.castShadow=shade&&o.userData.shades;});}\nlet skyLight='day';")
R("""Nearby visitors</button></div><button id="activityDirectory">Explore &amp; activities</button><button id="gatherTrophies">Trophy shelf</button><div class="gather-actions">""","""Nearby visitors</button><button id="activityDirectory">Explore &amp; activities</button><button id="trailMenu">Scripture jogging trail</button><button id="gatherTrophies">Trophy shelf</button></div><div class="gather-actions">""")
R("""'</div><button id="trailMenu">Scripture jogging trail</button><button id="quietPrayer">Read a prayer privately</button><button id="endEmote">Stop current gesture</button>');""","""'</div><div class="grid"><button id="quietPrayer">Read a prayer privately</button><button id="endEmote">Stop current gesture</button></div>');""")
import re as _r2
s,_n=_r2.subn(r'of local churches, including <a href="[^"]*" target="_blank" rel="noopener">[^<]*</a>\. This independent virtual world is not affiliated with the church\.','of local churches. This independent virtual world is not affiliated with any church.',s);assert _n==1
# --- playing with a game controller
s="import {createController} from './controller.js';\n"+s
R("canTap:()=>!rescue.active&&player.level!=='flight',\n onLook:(dx,dy)=>{","canTap:()=>!rescue.active&&player.level!=='flight',\n onLook:lookBy=(dx,dy)=>{")
R("},\n onTap:e=>{if(mode!=='aerial'&&!rescue.active){","},\n onTap:tapWorld=e=>{if(mode!=='aerial'&&!rescue.active){")
R("const pointers=bindWorldPointers({","let lookBy,tapWorld;const padMove={x:0,y:0,rise:0};\nconst pointers=bindWorldPointers({")
R(" f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)+joy.y;\n s=(keys.has('d')?1:0)-(keys.has('a')?1:0)+joy.x;"," f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)+joy.y+padMove.y;\n s=(keys.has('d')?1:0)-(keys.has('a')?1:0)+joy.x+padMove.x;")
R("{f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)+joy.y;s=(keys.has('d')?1:0)-(keys.has('a')?1:0)+joy.x;","{f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)+joy.y+padMove.y;s=(keys.has('d')?1:0)-(keys.has('a')?1:0)+joy.x+padMove.x;")
R("const vertical=(keys.has('q')||flightHeld.up!==null?1:0)-(keys.has('z')||flightHeld.down!==null?1:0);","const vertical=clamp((keys.has('q')||flightHeld.up!==null?1:0)-(keys.has('z')||flightHeld.down!==null?1:0)+padMove.rise,-1,1);")
R("function clearInput(){pointers.clear();","function clearInput(){pointers.clear();padMove.x=padMove.y=padMove.rise=0;")
R("let hintLast='',hintSince=0,","""// A controller looks and acts through the same paths as a finger, so nothing behaves differently for the person beside you.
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
let hintLast='',hintSince=0,""")
R("followAllowed:presence.followAllowed}));$('startDeviceCheck')","followAllowed:presence.followAllowed,controller:pad.markup()}));pad.bind($('panelBody'));$('startDeviceCheck')")
R(""":""}<g transform="translate(${locX} ${locY})""",""":""}${destinations.map((d,i)=>`<g class="map-pin" data-pin="${i}" transform="translate(${160+d[1]*scale} ${160+d[2]*scale})"><circle r="11"/><path d="M0 2C-5-5-6-8-6-11a6 6 0 0 1 12 0C6-8 5-5 0 2z"/><circle class="eye" cy="-11" r="2.3"/></g>`).join('')}<g transform="translate(${locX} ${locY})""")
R("document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(Number(b.dataset.go)));$('realmMap')","document.querySelectorAll('[data-go]').forEach(b=>{b.onclick=()=>go(Number(b.dataset.go));const pin=$('panelBody').querySelector(`[data-pin=\"${b.dataset.go}\"]`),light=v=>pin?.classList.toggle('on',v);b.addEventListener('focus',()=>light(true));b.addEventListener('blur',()=>light(false));b.addEventListener('pointerenter',()=>light(true));b.addEventListener('pointerleave',()=>light(document.activeElement===b));});$('realmMap')")
# found by the 1,000-point audit
R("import {searchBible} from './scripture-search.js';","import {searchBible,foundMarkup} from './scripture-search.js';")
R("<span>${esc(r.text)}</span></button>`).join('');","<span>${state.kind==='text'?foundMarkup(r.text,state.query,state.whole):esc(r.text)}</span></button>`).join('');")
R("librarySave.bookmarks[bibleSelection.book]={chapter:bibleSelection.chapter,page:readingPage};let stored=persistLibrary();$('bookmarkStatus').textContent=(stored?'Saved: ':'Session only (storage unavailable): ')+b.n+' '+chapter+', page '+(readingPage+1)+'.';","librarySave.bookmarks[bibleSelection.book]={chapter:bibleSelection.chapter,page:readingPage,...(focusVerse?{verse:focusVerse}:{})};let stored=persistLibrary();$('bookmarkStatus').textContent=(stored?'Saved: ':'Session only (storage unavailable): ')+b.n+' '+chapter+(focusVerse?':'+focusVerse:', page '+(readingPage+1))+'.';")
R("bibleSelection={book,chapter:chapter||mark?.chapter||1};readingPage=chapter?page:mark?.page||0;","bibleSelection={book,chapter:chapter||mark?.chapter||1};readingPage=chapter?page:mark?.page||0;if(!chapter&&mark?.verse)focusVerse=mark.verse;")
R("import {createWorshipPreference} from './worship-preference.js';","import {createWorshipPreference} from './worship-preference.js';\nimport {createGardenAir,airMix} from './garden-air.js';")
R("worshipAudio.setProximity(proximity);hudData(canvas,'worshipProximity',proximity);}","worshipAudio.setProximity(proximity);hudData(canvas,'worshipProximity',proximity);gardenAir.place(airMix(player,{inside:isInside(player.x,player.z),hidden:document.hidden,quiet,silenceQuiet,shore:radius(Math.atan2(player.z,player.x))}));}")
R("function unlockWorship(e){","const gardenAir=createGardenAir({storage:worshipStorage,musicWanted:worshipPreference.enabled});\nfunction unlockWorship(e){if(e.isTrusted&&!document.hidden&&!$('entryIntro')&&gardenAir.waiting){refreshWorship();gardenAir.start();}")
R("onMusicChoice:v=>worshipPreference.remember(v)","onMusicChoice:v=>{worshipPreference.remember(v);if(!v)gardenAir.setVolume(0);else if(gardenAir.volume===0)gardenAir.setVolume(.3);}")
R("""<button id="eventChairs">Arrange a nearby folding chair</button>""","""<div class="worship-card"><strong>Garden sounds</strong><p>Soft wind, birdsong and water near the shore, made on your own device. Separate from the church music, and quiet in the library.</p><div class="setting"><label for="airVolume">Garden volume</label><input id="airVolume" type="range" min="0" max="100" value="'+Math.round(gardenAir.volume*100)+'"></div></div><button id="eventChairs">Arrange a nearby folding chair</button>""")
R("$('quietWorship').onchange=e=>{","$('airVolume').oninput=e=>{gardenAir.setVolume(+e.target.value/100);refreshWorship();gardenAir.start();};$('quietWorship').onchange=e=>{")
# Once the visitor has settled in, fetch the Bible quietly so it still opens if the connection drops.
R("load.hidden=true;requestAni","load.hidden=true;if(!navigator.connection?.saveData)setTimeout(()=>{const idle=window.requestIdleCallback||(f=>setTimeout(f,600));idle(()=>{if(!document.hidden)getBible().catch(()=>{});});},9000);requestAni")
R("const island=island3.island","buildWisps({scene,lore:island3.sea.lore,stones:DISCOVERIES,ground:H});try{const c=localStorage.getItem(WISP_CALM);setCalm(c?c==='on':matchMedia('(prefers-reduced-motion: reduce)').matches);}catch{}const island=island3.island")
R("import {buildDiscoveries,","import {buildWisps,setCalm,isCalm,WISP_CALM} from './art/wisps.js';\nimport {buildDiscoveries,")
R("$('skyLight').value=skyLight;","$('calmEffects').checked=isCalm();$('calmEffects').onchange=e=>{setCalm(e.target.checked);try{localStorage.setItem(WISP_CALM,e.target.checked?'on':'off');}catch{}};$('skyLight').value=skyLight;")
s=s.replace("player.level==='flight'?.0026:.0042;","player.level==='flight'?.0014:.0030;");assert '.0030;' in s
R("with hardware acceleration.';throw e;}","with hardware acceleration.';import('./plain-reader.js').then(r=>r.openPlainReader(load)).catch(()=>{});throw e;}")
R("addEventListener('pagehide',savePosition);","addEventListener('pagehide',savePosition);carePicture(canvas,{save:savePosition,load,text:loadText,plain:()=>import('./plain-reader.js').then(r=>r.openPlainReader(load)).catch(()=>{})});")
R("import {createGardenAir,airMix} from './garden-air.js';","import {createGardenAir,airMix} from './garden-air.js';\nimport {carePicture} from './picture-care.js';")
# overhead the paths ran on past the ring in blunt stubs, and one loop doubled the main path: draw and stand on tidy ones; planting still keeps clear of the old
R("function strip(points,width,ma=m.path){const ribbon=terrainRibbon(points,width,H,{lift:.065+pathLayer++*.003});","const walkTriangles=[];function strip(points,width,ma=m.path,drawn=points){const lift=.065+pathLayer++*.003;for(const y of terrainRibbon(points,width,H,{lift}).triangles)pathTriangles.push(y);if(!drawn)return;const ribbon=terrainRibbon(drawn,width,H,{lift});points=drawn;for(const y of ribbon.triangles)walkTriangles.push(y);")
R("g.computeVertexNormals();for(const y of ribbon.triangles)pathTriangles.push(y);pathGeos","g.computeVertexNormals();pathGeos")
R("strip(line(0,-14,0,-29),2.8);strip(line(-30,0,30,0),2.6);","strip(line(0,-14,0,-29),2.8,m.path,line(0,-14,0,-25));strip(line(-30,0,30,0),2.6,m.path,line(-25,0,25,0));")
R("strip(Array.from({length:26},(_,i)=>{let r=25+i*1.2,k=a+Math.sin(i*.18)*.1;return [r*Math.cos(k),r*Math.sin(k)];}),1.55,mat(0xbba481));}","const spur=Array.from({length:26},(_,i)=>{let r=25+i*1.2,k=a+Math.sin(i*.18)*.1;return [r*Math.cos(k),r*Math.sin(k)];});strip(spur,1.55,mat(0xbba481),q===1?null:spur);}")
R("pathHeight=createTerrainHeightSampler(pathTriangles,()=>null);","pathHeight=createTerrainHeightSampler(walkTriangles,()=>null);")
# The library and the boat are out of sight at first: have their materials made ready quietly, so no first step into a room stutters.
R("load.hidden=true;if(!navigator","load.hidden=true;setTimeout(()=>{try{renderer.compileAsync(scene,cam).catch(()=>{});}catch{}},400);if(!navigator")
# the verified owner can put every folding chair back in its row, where the server offers it
R("import {readOwnerVisitorPermission,mountOwnerVisitor} from './owner-visitor.js';","import {readOwnerVisitorPermission,mountOwnerVisitor,chairRows} from './owner-visitor.js';")
R("refresh:$('chairRefresh'),chairs,player,presence});","refresh:$('chairRefresh'),chairs,player,presence,ownerRows:ownerVisitorAllowed?chairRows:null});")
# phones: lighter pictures, no second copies, and the library painted only once someone is on the way to it
R("renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,","renderer=new T.WebGLRenderer({canvas,antialias:LEVEL<2,alpha:false,")
R("import {carePicture} from './picture-care.js';","import {carePicture} from './picture-care.js';\nimport {LEVEL,DENSE} from './art/phone.js';\nimport {settle} from './art/engine.js';\nimport {beginPainting} from './art/hall.js';")
R("Math.min(Math.max(1.55,devicePixelRatio),2,1760/Math.max(w,h))*adaptive","Math.min(Math.max(1.55,devicePixelRatio),DENSE,1760/Math.max(w,h))*adaptive")
R("addEventListener('pagehide',savePosition);carePicture(","addEventListener('pagehide',savePosition);const pictureCare=carePicture(")
R("requestAnimationFrame(tick);if(great.active)","requestAnimationFrame(tick);if(pictureCare.lost)return;if(great.active)")
R("load.hidden=true;setTimeout(()=>{try{renderer.compileAsync(scene,cam).catch(()=>{});}catch{}},400);","settle(scene);const warm=async list=>{for(const o of list){if(pictureCare.lost)return;try{await renderer.compileAsync(o,cam,scene);}catch{}await new Promise(r=>setTimeout(r,LEVEL?40:0));}},seenFirst=scene.children.filter(o=>o.visible),seenLater=scene.children.filter(o=>!o.visible);\n// a phone makes its surfaces ready one at a time before the curtain lifts, instead of all at once in the first picture\nif(LEVEL){loadText.textContent='Lighting the lamps…';await Promise.race([warm(seenFirst),new Promise(r=>setTimeout(r,12000))]);}load.hidden=true;setTimeout(()=>warm(LEVEL?seenLater:[...seenFirst,...seenLater]),400);")
R("library.room.visible=player.level!=='flight'","if(inside||!surfaceLevel(player.level))beginPainting();library.room.visible=player.level!=='flight'")
import os
O=os.environ.get('OUT',O)
if os.environ.get('TIMING'):
    s=s.replace('settle(scene);const warm','window.__keep||settle(scene);const warm') # the measuring tools need the shapes
    s=s.replace("prepareRenderer(renderer);","const T0=performance.now(),lap=n=>console.log('THREE lap',n,Math.round(performance.now()-T0));prepareRenderer(renderer);lap('tex');").replace("const church=buildChurch(","lap('terrain');const church=buildChurch(").replace("plan.solids=solids.slice();","lap('church');plan.solids=solids.slice();").replace("const island=island3.island","lap('island');const island=island3.island").replace("load.hidden=true;","lap('all');window.__scene=scene;window.__g={player,great,cam,renderer,SH,rig,heavens,church,island3,THREE:T,get mode(){return mode},set mode(v){mode=v},get rescue(){return rescue},inspect,closePanel,activateEmote,worship,copies,presence,chef:worship.chef,cloudRows,set flight(v){flightAllowed=v},pad,trail,canoe,padMove,joy,get running(){return running},get lookYaw(){return boatLookYaw}};load.hidden=true;")
open(O,'w').write(s)
