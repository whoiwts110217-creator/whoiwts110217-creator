// Reads a game controller. Nothing in this file touches the page, so it can be checked on its own.
export const NAMES=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','Up','Down','Left','Right'];
const DIRECTIONS=['Up','Down','Left','Right'];
// Older Edge on Xbox can report the controller as keys instead (GamepadA is 195, and so on).
const KEYS={195:'A',196:'B',197:'X',198:'Y',199:'RB',200:'LB',201:'LT',202:'RT',203:'Up',204:'Down',205:'Left',206:'Right',207:'Menu',208:'View',209:'L3',210:'R3'};
const KEY_STICKS={211:['lx','ly',0,-1],212:['lx','ly',0,1],213:['lx','ly',1,0],214:['lx','ly',-1,0],215:['rx','ry',0,-1],216:['rx','ry',0,1],217:['rx','ry',1,0],218:['rx','ry',-1,0]};
export const isPadKey=code=>code>=195&&code<=218;

// A round dead zone: a worn stick that rests off centre stays still, and a gentle push is a slow walk.
export function shape(x,y,{inner=.18,outer=.95,curve=1.5}={}){
 if(!Number.isFinite(x)||!Number.isFinite(y))return {x:0,y:0,m:0};
 const m=Math.hypot(x,y);if(m<=inner)return {x:0,y:0,m:0};
 const k=Math.pow(Math.min(1,(m-inner)/(outer-inner)),curve);
 return {x:x/m*k,y:y/m*k,m:k};
}
const usable=g=>g&&g.connected!==false&&g.axes?.length>=2&&g.buttons?.length>=10;
const busy=g=>g.buttons.some(b=>b.pressed||b.value>.4)||g.axes.slice(0,4).some(a=>Math.abs(a)>.5);
// With several controllers in the room, the one being used is the one that plays.
export function choosePad(list,last){
 const all=Array.from(list||[]).filter(usable);
 return all.find(g=>g.index===last&&busy(g))||all.find(busy)||all.find(g=>g.index===last)||all.find(g=>g.mapping==='standard')||all[0]||null;
}
export function createPadReader({list,now=()=>performance.now()}={}){
 let last=-1,held=new Set(),ignored=new Set(),fresh=true,known=false,keyed=false,blocked=false;
 const down=new Map(),keySticks={lx:0,ly:0,rx:0,ry:0},since=new Map(),blank={x:0,y:0,m:0};
 return {
  get blocked(){return blocked;},
  // Whatever is held right now is ignored until it is let go, so one press can never act twice.
  settle(){fresh=true;},
  key(code,isDown){
   keyed=true;
   if(KEYS[code]){if(isDown)down.set(KEYS[code],1);else down.delete(KEYS[code]);return true;}
   const s=KEY_STICKS[code];if(!s)return false;
   if(s[2])keySticks[s[0]]=isDown?s[2]:0;else keySticks[s[1]]=isDown?s[3]:0;return true;
  },
  forgetKeys(){down.clear();for(const k in keySticks)keySticks[k]=0;},
  read(t=now()){
   let g=null;try{g=choosePad(list(),last);blocked=false;}catch{blocked=true;}
   if(!!g!==known){known=!!g;if(g)fresh=true;} // The press that wakes a controller only wakes it.
   const value={},on=new Set();
   if(g){
    last=g.index;
    for(let i=0;i<NAMES.length;i++){const b=g.buttons[i];if(!b)continue;const v=typeof b==='number'?b:b.value||(b.pressed?1:0);value[NAMES[i]]=v;if(v>(NAMES[i]==='LT'||NAMES[i]==='RT'?.35:.5))on.add(NAMES[i]);}
    // Controllers without the standard layout keep the cross on two extra axes.
    if(g.mapping!=='standard'&&g.axes.length>=8&&!DIRECTIONS.some(d=>on.has(d))){const [h,v]=g.axes.slice(6,8);if(h<-.5)on.add('Left');if(h>.5)on.add('Right');if(v<-.5)on.add('Up');if(v>.5)on.add('Down');}
   }
   for(const [k,v] of down){on.add(k);value[k]=v;}
   const ax=i=>g&&Number.isFinite(g.axes[i])?g.axes[i]:0;
   const left=shape(ax(0)||keySticks.lx,ax(1)||keySticks.ly),right=shape(ax(2)||keySticks.rx,ax(3)||keySticks.ry);
   if(fresh){ignored=new Set(on);fresh=false;}
   for(const k of ignored)if(!on.has(k))ignored.delete(k);
   const pressed=new Set(),released=new Map(),live=new Set();
   for(const k of on){if(ignored.has(k))continue;live.add(k);if(!held.has(k)){pressed.add(k);since.set(k,t);}}
   for(const k of held)if(!on.has(k)&&!ignored.has(k))released.set(k,t-(since.get(k)??t));
   held=live;
   const trigger=k=>live.has(k)||value[k]>.08&&!ignored.has(k)?Math.min(1,value[k]||0):0;
   return {pad:g,present:!!g||keyed,held:live,pressed,released,left:left.m?left:blank,right:right.m?right:blank,lt:trigger('LT'),rt:trigger('RT'),
    heldFor:k=>live.has(k)?t-(since.get(k)??t):0,
    active:on.size>0||left.m>.12||right.m>.12};
  }
 };
}
// One press moves once; holding on repeats, slowly at first.
export function createRepeater({first=380,next=125}={}){
 let dir=null,due=0;
 return {
  stop(){dir=null;},
  step(want,t){
   if(!want){dir=null;return null;}
   if(want!==dir){dir=want;due=t+first;return want;}
   if(t>=due){due=t+next;return want;}
   return null;
  }
 };
}
export function stickDirection(s,threshold=.42){
 if(!s||s.m<threshold)return null;
 return Math.abs(s.x)>Math.abs(s.y)*1.25?(s.x>0?'Right':'Left'):Math.abs(s.y)>Math.abs(s.x)*1.25?(s.y>0?'Down':'Up'):null;
}
// Which button gets which letter. Every action asks for its favourite and takes the next one that is free.
export function assignLetters(actions){
 const taken=new Set(),out=new Map();
 for(const {id,likes} of actions)for(const k of likes)if(!taken.has(k)){taken.add(k);out.set(id,k);break;}
 return out;
}
// The nearest thing in the direction pushed, preferring things in line with where you are.
export function nextInDirection(from,rects,dir){
 let best=-1,score=Infinity;
 rects.forEach((r,i)=>{
  if(!r)return;let gap,off;
  if(dir==='Down'||dir==='Up'){
   gap=dir==='Down'?r.top-from.bottom:from.top-r.bottom;if(gap<-Math.min(r.height,from.height)*.45)return;
   if(dir==='Down'?r.top<=from.top+2:r.bottom>=from.bottom-2)return;
   off=Math.max(0,r.left-from.right,from.left-r.right);const mid=Math.abs((r.left+r.right)/2-(from.left+from.right)/2);
   const s=Math.max(0,gap)+off*1.6+mid*.12;if(s<score){score=s;best=i;}
  }else{
   gap=dir==='Right'?r.left-from.right:from.left-r.right;if(gap<-Math.min(r.width,from.width)*.45)return;
   const overlap=Math.min(r.bottom,from.bottom)-Math.max(r.top,from.top);if(overlap<=Math.min(r.height,from.height)*.2)return;
   const s=Math.max(0,gap)-overlap*.2+Math.abs((r.top+r.bottom)/2-(from.top+from.bottom)/2)*.3;if(s<score){score=s;best=i;}
  }
 });
 return best;
}
