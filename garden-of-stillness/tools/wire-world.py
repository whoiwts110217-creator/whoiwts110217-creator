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
R("import * as T from './vendor/three.module.min.js';","import {T,SH} from './art/engine.js';\nimport {prepareRenderer,sunRig,raiseIsland,createWildlife} from './art/island.js';\nimport {buildChurch,flames,candles,shafts} from './art/church.js';\nimport {OUTDOOR_STAGE} from './outdoor-stage.js';\nimport {GARDEN_ARCH} from './garden-arch.js';")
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
R("function coastRock(g,x,y,z,sx,sy,sz,yaw){inst(g,m.rock,x,y,z,sx,sy,sz,yaw);","function coastRock(g,x,y,z,sx,sy,sz,yaw){plan.rocks.push({x,y,z,sx,sy,sz,yaw});")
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
R("function tree(x,z,h,type,render=true){const plant=(...args)=>{if(render)inst(...args);};","function tree(x,z,h,type,render=true){if(render)plan.trees.push({x,z,h,type});const plant=()=>{};")
R("if(p){[x,z]=p;inst(geo.cone,m.leaf,x,H(x,z)+sz*.52,z,sz*.38,sz*1.2,sz*.38,ry,0,rz,col);}","if(p){[x,z]=p;plan.sprigs.push({x,z,sz});}")
cut("const cloudMat=mat(","\nfor(let i=0;i<13;i++)","const cloudMat=new T.MeshStandardMaterial({color:0xffe9d8,roughness:1,emissive:0x5a3a66,emissiveIntensity:.5}),cloudRows=[],clouds=[];",False)
cut("let lastCloud=-1;","// Additional close-up","")
R("createWildlife(T,scene,{geo,mat,range,rand,pick,ground:H})","createWildlife(scene,{range,rand,pick,ground:H})")
cut("const staticGardenCull=","let lastLod","")
R("const architectureBatch=batchOpaqueMeshes(T,scene,stationaryMeshes);canvas.dataset.architectureBatch=architectureBatch.before+':'+architectureBatch.after;\n","")
cut("const fixedScenery=","const chairs=","plan.solids=solids.slice();\nconst island3=raiseIsland(scene,renderer,{land:landGeo,radius,H,plan,paths:pathLines,pathGeos,bedEdge:bedEdgeSegments,bedShape:()=>roundedBedGeometry(T),arch:GARDEN_ARCH,stage:OUTDOOR_STAGE,stones:DISCOVERIES,boardAt:BULLETIN_POINT,low:innerWidth*innerHeight*devicePixelRatio>9e6});\nconst island=island3.island,heavens=island3.heaven;exteriorDetails.push(...island3.outdoors);\nconst fieldMeshes=new Set(island3.garden.fields.flatMap(f=>f.v.flat(2)));\n")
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
 SH.uT.value=time;const air=cameraView==='aerial';SH.uFogK.value=air?.0011:player.level==='flight'?.0026:.0042;
 heavens.update(cam,renderer.getPixelRatio());{const c=cam.position,within=Math.abs(c.x)<6.7&&Math.abs(c.z)<13.1&&c.y<16;church.zones.in.visible=within||layer!=='upper'||c.z>11&&c.z<64&&Math.abs(c.x)<4+(c.z-11)*.75;church.zones.out.visible=out||!within;}const f=air?{x:0,y:1,z:0}:{x:player.x,y:feet(player.x,player.z),z:player.z};
 rig.frame(f.x,f.y,f.z,now,layer!=='lower',quality==='battery'?260:quality==='sharp'?60:100);
 for(const g of island3.grass){g.visible=out&&!air&&quality!=='battery';g.geometry.instanceCount=Math.round(g.userData.full*(quality==='sharp'?1:.45+.45*adaptive));}
 if(out){const e=cam.matrixWorld.elements,key=(e[8]*9|0)+','+(e[10]*9|0)+','+(cam.position.x/1.5|0)+','+(cam.position.z/1.5|0)+quality;if(key!==gardenKey&&now-gardenAt>90||now-gardenAt>900){gardenAt=now;gardenKey=key;cam.updateMatrixWorld();island3.garden.update(cam,quality==='battery'?.5:quality==='sharp'?1.35:.72+.28*adaptive);}}
}
""")
R("if(now-renderedAt<30)return;","if(now-renderedAt<pace)return;if(pace<20&&now>4000){paceSum+=now-renderedAt;if(++paceN>=90){if(paceSum/paceN>21)pace=29;paceSum=paceN=0;}}")
R("let hintLast='',hintSince=0;","let hintLast='',hintSince=0,pace=12,paceSum=0,paceN=0;")
import os
if os.environ.get('TIMING'):
    s=s.replace("prepareRenderer(renderer);","const T0=performance.now(),lap=n=>console.log('THREE lap',n,Math.round(performance.now()-T0));prepareRenderer(renderer);lap('tex');").replace("const church=buildChurch(","lap('terrain');const church=buildChurch(").replace("plan.solids=solids.slice();","lap('church');plan.solids=solids.slice();").replace("const island=island3.island","lap('island');const island=island3.island").replace("load.hidden=true;","lap('all');window.__scene=scene;load.hidden=true;")
open(O,'w').write(s)
