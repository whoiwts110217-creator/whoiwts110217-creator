// Playing with a game controller: left stick walks, right stick looks, buttons act. No pointer.
// Everything a finger or a keyboard can do here has a button, and nothing here runs until a controller is used.
import {createPadReader,createRepeater,stickDirection,assignLetters,nextInDirection,isPadKey} from './pad-input.js';
import {visibleModalTargets} from './modal.js';
import {createPadSheets} from './pad-sheet.js';
import {glyph,controllerMarkup} from './controller-guide.js';

export const PAD_PREFS='garden-controller-v1';
const HOLD=500; // Edge on Xbox uses long presses of Menu and View for itself, so ours are short ones.
export const isXbox=(nav=navigator)=>/xbox/i.test(nav.userAgent||'')||/xbox/i.test(nav.userAgentData?.platform||'');
// Microsoft's documented way for a page to ask for real controller input. Browsers without it simply have no such setting.
try{if('gamepadInputEmulation' in navigator)navigator.gamepadInputEmulation='gamepad';}catch{}

// Buttons beside the path, and the letters each would like, most wanted first.
const ACTIONS=[['greatBtn','AY'],['flightLand','X'],['boatBtn','AYX'],['interact','AYX'],['pickupCopy','AYX'],['sitBtn','XYA'],['cloakBtn','YXA'],['trailRead','YXA'],['trailPause','XYA'],['liveEventBtn','YX'],['flightStart','YX'],['followStop','B'],['activityGuideStop','B'],['trailStop','B']];
const CORNERS=[['mapBtn','View'],['viewBtn','Right'],['helpBtn','Menu'],['gatherBtn','Down'],['borrowedBtn','Left']];
const BACKS=['regionBack','shelfBack','locatorBack','returnSearch','prayBack','trailBack','visitorBack','visitorsBack','hostNoteBack','backLibrary','backBooks','themeList'];
const FIRST=['#resumeBtn','#nextPage:not([disabled])','#searchText','.gather-tabs [aria-pressed=true]'];
const PAGES=[['prevPage','nextPage'],['searchPrev','searchNext']];
// Hints written for fingers and keys, said again for a controller.
const SAY=[[/^Paddle forward or back.*/,'Paddle with the left stick · look with the right.'],[/^Owner flight · Q.*/,'Owner flight · land to walk again.'],[/^Aerial view · drag.*/,'Aerial view · turn with the right stick · B to return.'],[/steer manually to cancel/,'steer to cancel'],[/drag or use arrow keys to look around/,'look around with the right stick']];
const TYPED=/^(text|search|email|password|tel|url|number)$/;

export function createController({canvas,panel,world,great,doc=document,win=window}){
 const html=doc.documentElement,$=id=>doc.getElementById(id),xbox=isXbox(win.navigator);
 let prefs={on:true,swap:false,invert:false};
 try{const p=JSON.parse(win.localStorage.getItem(PAD_PREFS)||'null');if(p)for(const k in prefs)if(typeof p[k]==='boolean')prefs[k]=p[k];}catch{}
 const reader=createPadReader({list:()=>win.navigator.getGamepads?.()||[]}),repeat=createRepeater(),sheets=createPadSheets(doc);
 const move=world.move,calm=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let raf=0,last=0,using=false,here=false,everUsed=false,lastUse=-1e9,ctx='',neutral=false,letters=new Map(),checked=0,ran=false,sprint=false,stillFor=0,swing=0,fast=0,aim='',lastFocus='',leaveAsked=-1e9,barText='',barSince=0,barFor='',pageTurn=0,usedB=-1e9;

 /* ---------- what is on screen ---------- */
 const bar=doc.createElement('div');bar.id='padBar';bar.setAttribute('aria-hidden','true');
 const aimer=doc.createElement('div');aimer.id='padAim';aimer.hidden=true;
 const note=doc.createElement('section');note.id='padNote';note.hidden=true;note.setAttribute('role','status');
 doc.body.append(bar,aimer,note);
 let noteTimer=0;
 function say(body,{ms=0,kind=''}={}){clearTimeout(noteTimer);note.innerHTML=body;note.dataset.kind=kind;note.hidden=false;if(ms)noteTimer=setTimeout(hush,ms);}
 function hush(kind){if(kind&&typeof kind==='string'&&note.dataset.kind!==kind)return;clearTimeout(noteTimer);note.hidden=true;note.innerHTML='';note.dataset.kind='';}
 note.addEventListener('click',e=>{if(e.target.closest('button')){pointerNoteClosed=true;hush();}});
 function show(items,{fade=0,key=''}={}){
  const t=items.filter(Boolean).map(([k,label])=>`<span>${k.split('+').map(glyph).join('')}${label}</span>`).join('');
  if(key!==barFor){barFor=key;barSince=last;}
  if(t!==barText){barText=t;bar.innerHTML=t;}
  bar.classList.toggle('faded',!!fade&&last-barSince>fade);
 }
 const seen=el=>!!el&&!el.disabled&&el.getClientRects().length>0&&!el.closest('[inert]');
 function dress(){
  const live=ACTIONS.filter(([id])=>seen($(id))).map(([id,likes])=>({id,likes}));letters=assignLetters(live);
  for(const [id] of ACTIONS){const el=$(id),k=letters.get(id)||'';if(el&&(el.dataset.pad||'')!==k){if(k)el.dataset.pad=k;else delete el.dataset.pad;}}
  for(const [id,k] of CORNERS){const el=$(id);if(el&&!el.querySelector('.pad-key'))el.insertAdjacentHTML('beforeend',glyph(k));}
  html.toggleAttribute('data-answering',!!world.answering());
  const hint=$('hint');for(const [was,now] of SAY)if(was.test(hint.textContent)){hint.textContent=hint.textContent.replace(was,now);break;}
  aim=world.aim()||'';const free=!Array.from(letters.values()).includes('A');
  const text=aim?glyph(free?'A':'LT')+'<b>'+aim.replace(/[<&]/g,'')+'</b>':'';if(aimer.dataset.t!==text){aimer.dataset.t=text;aimer.innerHTML=text;}aimer.hidden=!aim||ctx!=='world';
 }
 const holder=k=>{for(const [id,l] of letters)if(l===k)return $(id);return null;};

 /* ---------- taking over, and giving back ---------- */
 function arrive(){
  using=true;html.dataset.input='pad';hush('pointer');hush('focus');barFor='';dress();
  if(!everUsed){everUsed=true;guardBack();}
 }
 function release(){move.x=move.y=move.rise=0;if(ran){ran=false;world.setRun(false);}sprint=false;swing=0;repeat.stop();}
 function giveBack(kind='pointer'){
  if(!using)return;using=false;release();html.dataset.input=kind;aimer.hidden=true;sheets.close();ctx='';
  for(const el of doc.querySelectorAll('[data-pad-type]')){el.inputMode=el.dataset.padType;delete el.dataset.padType;}
 }
 function save(){try{win.localStorage.setItem(PAD_PREFS,JSON.stringify(prefs));}catch{}}
 function setOn(v){prefs.on=v;save();if(!v)giveBack();else reader.settle();}

 /* ---------- moving between buttons in any menu ---------- */
 const signature=el=>el?.id?'#'+CSS.escape(el.id):el?.dataset?Object.entries(el.dataset).filter(([k])=>!/^pad/.test(k)).slice(0,1).map(([k,v])=>`[data-${k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}="${CSS.escape(v)}"]`)[0]||'':'';
 const listIn=root=>visibleModalTargets(root).filter(e=>e.id!=='close'&&e.dataset.a!=='shut');
 function limits(scroller){const r=scroller.getBoundingClientRect(),head=scroller===panel?panel.querySelector('.panelHead')?.getBoundingClientRect():null;return {top:Math.max(r.top,head&&head.top<=r.top+24?head.bottom:r.top)+10,bottom:Math.min(r.bottom,win.innerHeight)-26,height:r.height};}
 function glide(scroller,dy){if(!scroller||Math.abs(dy)<1)return;scroller.scrollBy({top:dy,behavior:calm?'auto':'smooth'});}
 function focusOn(el,scroller){
  if(!el)return;if(el.matches('input,textarea')&&(el.tagName==='TEXTAREA'||TYPED.test(el.type))&&el.dataset.padType===undefined){el.dataset.padType=el.inputMode;el.inputMode='none';}
  el.focus({preventScroll:true});lastFocus=signature(el);
  if(scroller){const v=limits(scroller),r=el.getBoundingClientRect();if(r.top<v.top)glide(scroller,r.top-v.top-14);else if(r.bottom>v.bottom)glide(scroller,Math.min(r.bottom-v.bottom+14,r.top-v.top-14));}
 }
 function settleFocus(root,scroller){
  const now=doc.activeElement;if(now&&now!==doc.body&&now.id!=='close'&&now.dataset?.a!=='shut'&&root.contains(now)&&(now.tabIndex>=0))return true;
  const list=listIn(root);if(!list.length)return false;let again=null;if(lastFocus)try{again=root.querySelector(lastFocus);}catch{}
  const v=scroller&&limits(scroller),first=list.includes(again)?again:list.find(e=>e.getAttribute('aria-current')==='true')||(root===panel&&FIRST.map(q=>panel.querySelector(q)).find(e=>list.includes(e)))||list.find(e=>{const r=e.getBoundingClientRect();return !v||r.top>=v.top-8&&r.bottom<=v.bottom+20;});
  if(!first)return false;focusOn(first,first===again?null:scroller);return true;
 }
 function step(dir,root,scroller){
  const now=doc.activeElement,list=listIn(root),vertical=dir==='Up'||dir==='Down',v=scroller&&limits(scroller);
  if(!vertical&&now?.matches?.('input[type=range]')){const s=+now.step||1;now.value=String(+now.value+(dir==='Right'?s:-s));now.dispatchEvent(new Event('input',{bubbles:true}));now.dispatchEvent(new Event('change',{bubbles:true}));return;}
  if(!list.includes(now)){if(!settleFocus(root,scroller)&&vertical)glide(scroller,(dir==='Down'?.6:-.6)*(v?.height||0));return;}
  const from=now.getBoundingClientRect();
  if(v&&vertical&&(from.bottom<v.top||from.top>v.bottom)){ // The page was scrolled away from the last button: carry on from what can be seen.
   const inView=list.filter(e=>{const r=e.getBoundingClientRect();return r.top>=v.top-4&&r.bottom<=v.bottom+20;});if(inView.length){focusOn(dir==='Down'?inView[0]:inView.at(-1),scroller);return;}
   glide(scroller,(dir==='Down'?.6:-.6)*v.height);return;
  }
  const rects=list.map(e=>e===now?null:e.getBoundingClientRect()),i=nextInDirection(from,rects,dir);
  if(i<0){if(vertical)glide(scroller,(dir==='Down'?.6:-.6)*(v?.height||0));return;}
  if(v&&vertical&&(dir==='Down'?rects[i].top>v.bottom+v.height*.2:rects[i].bottom<v.top-v.height*.2)){glide(scroller,(dir==='Down'?.6:-.6)*v.height);return;} // Long reading in between: let it be read.
  focusOn(list[i],scroller);
 }
 function press(root,scroller){
  const el=doc.activeElement;if(!el||!root.contains(el)||el.id==='close'){settleFocus(root,scroller);return;}
  if(el.tagName==='SELECT'){sheets.choose(el);return;}
  if(el.tagName==='TEXTAREA'||el.tagName==='INPUT'&&TYPED.test(el.type)){sheets.type(el,ok=>{if(ok&&el.isConnected&&el.type==='search'&&el.form&&el.value.trim())el.form.requestSubmit();});return;}
  if(el.type==='range')return;
  el.click();
 }
 const direction=(p,t)=>{const s=stickDirection(p.left);if(!neutral){if(!p.left.m)neutral=true;}return repeat.step(['Up','Down','Left','Right'].find(k=>p.held.has(k))||(neutral?s:null),t);};

 /* ---------- each place ---------- */
 function inSheet(p,t){
  const typing=sheets.mode==='pad-letters',scroller=typing?null:sheets.root.querySelector('.pad-scroll'),d=direction(p,t);
  if(d)step(d,sheets.root,scroller);
  if(p.right.y&&scroller)scroller.scrollTop+=p.right.y*900*p.dt;
  if(typing){if(p.pressed.has('X')||p.heldFor('X')>450&&t-pageTurn>90){pageTurn=t;sheets.act.erase();}if(p.pressed.has('Y'))sheets.act.add(' ');if(p.pressed.has('LB')||p.pressed.has('RB'))sheets.act.shift();}
  if(p.pressed.has('A'))doc.activeElement?.click?.();
  if(p.pressed.has('B')||p.released.get('Menu')<HOLD)sheets.close(typing&&!p.pressed.has('B'));
  if(sheets.mode)show(typing?[['Cross','Move'],['A','Press'],['X','Delete'],['Y','Space'],['Menu','Done'],['B','Cancel']]:[['Cross','Move'],['A','Choose'],['B','Cancel']],{key:'sheet'+typing});
 }
 function inIntro(p){
  if(p.pressed.has('A'))$('entryEnter')?.click();else if(p.pressed.has('B'))$('entrySkip')?.click();else if(p.pressed.has('X'))$('entryMusic')?.click();
  show([['A','Enter the garden'],['B','Skip'],['X','Music']],{key:'intro'});
 }
 const pager=d=>{for(const pair of PAGES){const el=$(pair[d>0?1:0]);if(seen(el)&&panel.contains(el))return el;}const tabs=Array.from(panel.querySelectorAll('.gather-tabs button'));if(tabs.length){const i=tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true');return tabs[i+d]||null;}return null;};
 const backButton=()=>BACKS.map($).find(b=>seen(b)&&panel.contains(b));
 function inPanel(p,t){
  settleFocus(panel,panel);const globe=world.sphere(),d=direction(p,t);
  if(d)step(d,panel,panel);
  if(globe&&(p.right.x||p.right.y))globe.turn?.(p.right.x*2.6*p.dt,p.right.y*2.2*p.dt);else if(p.right.y)panel.scrollTop+=p.right.y*1150*p.dt;
  const page=p.pressed.has('RB')?1:p.pressed.has('LB')?-1:0;
  if(page){const b=pager(page);if(b){const tab=b.dataset.gather?`.gather-tabs [data-gather="${b.dataset.gather}"]`:'#'+b.id;b.click();const again=panel.querySelector(tab);if(seen(again))focusOn(again,null);}else glide(panel,page*panel.clientHeight*.85);}
  const far=p.pressed.has('RT')?1:p.pressed.has('LT')?-1:0;if(far)glide(panel,far*panel.clientHeight*.85);
  if(p.pressed.has('X')&&globe)globe.press?.();
  if(p.pressed.has('A'))press(panel,panel);
  else if(p.released.get('Menu')<HOLD||p.released.get('View')<HOLD)world.closePanel();
  else if(p.pressed.has('B')){const b=backButton();lastFocus='';if(b)b.click();else world.closePanel();}
  if(!panel.hidden)show([['A','Choose'],globe?['RS','Turn the globe']:['RS','Scroll'],globe&&['X','Open the one in front'],pager(1)||pager(-1)?['LB+RB',panel.querySelector('.gather-tabs')?'Tabs':'Pages']:null,backButton()?['B','Back']:['B','Close'],backButton()?['Menu','Close']:null],{key:'panel'});
 }
 function inBible(p,t){
  const g=great.pad,place=g.place;
  if(place==='sheet'||place==='verse'){
   const root=g.root,scroller=g.scroller;settleFocus(root,scroller);const d=direction(p,t);if(d)step(d,root,scroller);
   if(p.right.y&&scroller)scroller.scrollTop+=p.right.y*1150*p.dt;const far=p.pressed.has('RT')||p.pressed.has('RB')?1:p.pressed.has('LT')||p.pressed.has('LB')?-1:0;if(far)glide(scroller,far*(scroller?.clientHeight||0)*.85);
   if(p.pressed.has('A')){lastFocus='';press(root,scroller);}else if(p.pressed.has('B')){lastFocus='';g.back();}else if(p.released.get('Menu')<HOLD){lastFocus='';g.shut();}
   show([['A','Choose'],scroller&&['RS','Scroll'],['B','Back']],{key:'bible'+place});return;
  }
  const s=stickDirection(p.left),d=repeat.step(['Up','Down','Left','Right'].find(k=>p.held.has(k))||(neutral?s:null),t);if(!neutral&&!p.left.m)neutral=true;
  if(p.pressed.has('RB')||d==='Right')g.turn(1);else if(p.pressed.has('LB')||d==='Left')g.turn(-1);else if(d)g.verse(d==='Down'?1:-1);
  g.look(p.right.x,p.right.y,p.dt);const z=p.rt-p.lt;if(z)g.zoom(z*p.dt);
  if(p.pressed.has('R3'))g.level();
  if(p.pressed.has('A'))g.press();else if(p.pressed.has('X'))g.act('listen');else if(p.pressed.has('Y'))g.act('contents');else if(p.released.get('View')<HOLD)g.act('search');else if(p.released.get('Menu')<HOLD)g.act('more');else if(p.pressed.has('B'))g.back();
  show(place==='shut'?[['A','Open the book'],['B','Close']]:[['LB+RB','Turn the page'],['Cross','Verses'],g.label&&['A',g.label],['X',g.listening?'Stop':'Listen'],['Y','Books'],['LT+RT','Closer'],['Menu','More'],['B',g.deep?'Back':'Close']],{key:'bible'});
 }
 function inWorld(p,t){
  const place=world.place(),walk=prefs.swap?p.right:p.left,look=prefs.swap?p.left:p.right,flying=place==='flight',aerial=place==='aerial',rescued=place==='rescue';
  const go=!aerial&&!rescued;move.x=go?walk.x:0;move.y=go?-walk.y:0;move.rise=flying?p.rt-p.lt:0;
  if(p.pressed.has('L3'))sprint=!sprint;stillFor=walk.m?0:stillFor+p.dt;if(stillFor>.25&&!p.held.has('L3'))sprint=false;
  const run=!rescued&&!aerial&&(sprint||(flying?p.held.has('RB'):p.rt>.35));if(run!==ran){ran=run;world.setRun(run);}else if(run)world.setRun(true);
  // Looking quickens a little when the stick is held right over, so turning round is quick and aiming is still fine.
  fast=look.m>.94?Math.min(1,fast+p.dt*1.6):0;const see=aerial&&walk.m?walk:look;
  if(see.m)world.look(see.x*(2.0+1.3*fast)*p.dt/.005,see.y*1.5*p.dt/.004*(prefs.invert?-1:1));
  if(!flying&&!rescued){if(p.pressed.has('LB'))swing+=Math.PI/4;if(p.pressed.has('RB'))swing-=Math.PI/4;}
  if(swing){const part=Math.abs(swing)<.004?swing:swing*Math.min(1,p.dt*13);swing-=part;world.turnBy(part);}
  if(rescued){show([['RS','Look around']],{key:'rescue'});return;}
  if(p.pressed.has('R3'))$('turn').click();
  const cross=['Up','Down','Left','Right'].find(k=>p.pressed.has(k));
  if(cross&&!(cross!=='Down'&&world.answer('arrow'+cross.toLowerCase()))){const b=$({Up:'mapBtn',Down:'gatherBtn',Left:'borrowedBtn',Right:'viewBtn'}[cross]);if(seen(b)){release();b.click();}}
  if(p.released.get('Menu')<HOLD){release();$('helpBtn').click();return;}
  if(p.released.get('View')<HOLD){release();$('mapBtn').click();return;}
  if(p.pressed.size)dress();
  for(const k of ['A','X','Y'])if(p.pressed.has(k)){const b=holder(k);if(b){release();b.click();checked=0;return;}if(k==='A'&&world.pressAim()){release();return;}}
  if(p.pressed.has('LT')&&!flying&&world.pressAim()){release();return;}
  if(p.pressed.has('B')){const b=holder('B');if(b?.id==='trailStop'){if(t-leaveAsked<4000){leaveAsked=-1e9;b.click();}else{leaveAsked=t;$('hint').textContent='Press B again to leave the trail.';}}else if(b)b.click();else if(aerial)$('viewBtn').click();else world.back();checked=0;}
  const answers=world.answering();
  show(answers?[['Left','Left answer'],['Up','Skip'],['Right','Right answer'],['LS','Steer yourself']]:flying?[['LS','Fly'],['RS','Look'],['RT','Rise'],['LT','Sink'],['RB','Faster']]:place==='canoe'?[['LS','Paddle and steer'],['RS','Look'],['RT','Paddle on'],['R3','Turn round']]:aerial?[['RS','Turn the island'],['Right','Back to walking'],['View','Map']]:[['LS','Walk'],['RS','Look'],['RT','Run'],['View','Map'],['Down','Gather'],['Menu','All controls']],{fade:answers?0:9000,key:'world'+place+!!answers});
 }

 /* ---------- the loop ---------- */
 const context=()=>{const load=$('load');if(load&&!load.hidden)return 'load';if(sheets.mode)return 'sheet';if($('entryIntro'))return 'intro';if(great.active)return 'bible';if(!panel.hidden)return 'panel';return 'world';};
 function frame(now){raf=win.requestAnimationFrame(frame);tick(now);}
 function tick(now){
  const p=reader.read(now);p.dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
  if(!p.present){if(here){here=false;if(using){giveBack();say('<p>The controller has gone quiet. Press any button on it to carry on, or use touch or a keyboard.</p>',{ms:7000,kind:'gone'});}}return;}
  here=true;
  if(!prefs.on){if(p.released.get('Menu')<HOLD){setOn(true);arrive();}return;}
  if(p.active){lastUse=now;if(!using){arrive();hush('gone');}}
  if(p.pressed.size)world.heard();
  if(p.pressed.has('B')&&(ctx!=='world'||holder('B')||world.place()==='aerial'))usedB=now;
  if(!using)return;
  const c=context();if(c!==ctx){if(ctx==='world')release();ctx=c;neutral=c==='world';repeat.stop();lastFocus=c==='panel'||c==='bible'?'':lastFocus;checked=0;}
  if(now-checked>140){checked=now;dress();}
  bar.hidden=c==='load';
  if(c==='world')inWorld(p,now);else if(c==='panel')inPanel(p,now);else if(c==='bible')inBible(p,now);else if(c==='sheet')inSheet(p,now);else if(c==='intro')inIntro(p);
 }
 function start(){if(!raf){last=win.performance.now();raf=win.requestAnimationFrame(frame);}}
 win.addEventListener('gamepadconnected',start);
 try{if(xbox||Array.from(win.navigator.getGamepads?.()||[]).some(Boolean))start();}catch{}
 const quiet=()=>{reader.settle();reader.forgetKeys();release();};
 doc.addEventListener('visibilitychange',quiet);win.addEventListener('focus',()=>{quiet();hush('focus');});

 /* ---------- when the browser also turns the controller into a mouse or keys ---------- */
 const recent=(ms=260)=>using&&win.performance.now()-lastUse<ms;
 for(const type of ['pointermove','mousemove','pointerdown','mousedown','pointerup','mouseup','click','contextmenu'])win.addEventListener(type,e=>{
  if(!e.isTrusted)return;const mouse=type==='contextmenu'||e.pointerType!=='touch'&&e.pointerType!=='pen';
  if(mouse&&recent(type==='pointermove'||type==='mousemove'?420:260)){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();return;}
  if(using&&(type==='pointerdown'||type==='pointermove'&&Math.hypot(e.movementX||0,e.movementY||0)>2))giveBack(e.pointerType==='touch'?'touch':'pointer');
  if(xbox&&mouse&&!everUsed&&(type==='pointermove'||type==='pointerdown'))askForGameControls();
 },{capture:true,passive:false});
 for(const type of ['keydown','keyup'])win.addEventListener(type,e=>{
  if(!e.isTrusted&&!e.gardenTest)return;
  if(isPadKey(e.keyCode)){if(!prefs.on)return;reader.key(e.keyCode,type==='keydown');start();e.preventDefault();e.stopImmediatePropagation();return;}
  if(recent()&&/^(Arrow|Enter$|Escape$|Backspace$|BrowserBack$| $)/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();return;}
  if(using&&type==='keydown'&&!recent(1200)&&!['Shift','Control','Alt','Meta'].includes(e.key))giveBack('keys');
 },true);
 let pointerNoteClosed=false;
 function askForGameControls(){
  if(pointerNoteClosed||!note.hidden||context()==='intro'||context()==='load')return;
  say(`<h2>Play with the sticks</h2><p>Edge is using your controller as a mouse. Hold ${glyph('Menu')} until its little menu opens, then choose <b>Use game controls</b>.</p><p>The pointer goes away. The left stick walks and the right stick looks.</p><button type="button">Not now</button>`,{kind:'pointer'});
 }
 win.addEventListener('blur',()=>{release();reader.settle();if(xbox&&using)setTimeout(()=>{if(!doc.hasFocus()&&!doc.hidden)say(`<h2>The garden lost your controller</h2><p>Press the Xbox button, then press it again to come back.</p>`,{kind:'focus'});},700);});
 // On Xbox, B can also mean "leave this page". One spare step keeps a visitor from falling out of the garden by accident.
 function guardBack(){
  if(!xbox)return;let armed=false;const arm=()=>{try{win.history.pushState({garden:'here'},'');armed=true;}catch{}};arm();
  win.addEventListener('popstate',()=>{if(!armed)return;armed=false;const c=context();
   if(win.performance.now()-usedB<900){arm();return;} // Our own B has already done something with this press.
   if(c!=='world'){if(c==='panel')world.closePanel();else if(c==='bible')great.pad.back();else if(c==='sheet')sheets.close();arm();return;}
   say(`<p>Press ${glyph('B')} again to leave the garden.</p>`,{ms:3500,kind:'leave'});setTimeout(arm,3500);});
 }
 return {
  get using(){return using;},get prefs(){return {...prefs};},tick,start,giveBack,
  markup(){let connected=here,name='';try{const g=Array.from(win.navigator.getGamepads?.()||[]).find(Boolean);if(g){connected=true;name=g.id;}}catch{}return controllerMarkup({using,connected,blocked:reader.blocked,supported:!!win.navigator.getGamepads,prefs,xbox,name,fullscreen:!!doc.fullscreenEnabled,isFull:!!doc.fullscreenElement});},
  bind(root){
   const on=root.querySelector('#padOn'),swap=root.querySelector('#padSwap'),invert=root.querySelector('#padInvert'),full=root.querySelector('#padFull');if(!on)return;
   on.onchange=()=>{setOn(on.checked);if(!on.checked)say(`<p>The controller is resting. Press ${glyph('Menu')} on it to play again.</p>`,{ms:6000,kind:'off'});};
   swap.onchange=()=>{prefs.swap=swap.checked;save();};invert.onchange=()=>{prefs.invert=invert.checked;save();};
   if(full)full.onclick=async()=>{try{if(doc.fullscreenElement)await doc.exitFullscreen();else await doc.documentElement.requestFullscreen({navigationUI:'hide'});full.textContent=doc.fullscreenElement?'Leave full screen':'Play full screen';}catch{full.disabled=true;full.textContent='Full screen is not allowed here';}};
  }
 };
}
