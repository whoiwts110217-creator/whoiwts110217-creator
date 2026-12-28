// Shared rules for church furniture, acoustic transitions and voluntary gestures.
export const standingGestures=new Set(['dance','kneel','pray','hands']);
export function gestureAllowed(level,id){return !id||!['stairs','water','swim','flight'].includes(level);}
export function movementCancelsGesture(before,after){return before.level!==after.level||Math.hypot(before.x-after.x,before.z-after.z)>.22||before.seated!==after.seated;}
export function worshipProximity(p){
 if(p.level!=='upper')return 0;
 const d=Math.hypot(p.x,p.z+8.5);
 const inside=Math.abs(p.x)<6.2&&p.z>-12.7&&p.z<12.7;
 if(inside)return Math.max(.28,1-d/37);
 return Math.max(.22*Math.max(0,1-d/42),.8*Math.max(0,1-Math.hypot(p.x+5.75,p.z+21)/11));
}
export function chooseClearApproach(p,chair,pass){
 const choices=[[chair.x+.67,chair.z],[chair.x-.67,chair.z],[chair.x,chair.z+.67],[chair.x,chair.z-.67]].filter(([x,z])=>pass(x,z));
 choices.sort((a,b)=>Math.hypot(p.x-a[0],p.z-a[1])-Math.hypot(p.x-b[0],p.z-b[1]));
 return choices[0]||null;
}
// Ordinary interactions do not interrupt the music. Explicit quiet activities
// attenuate it without restarting the composition, unless the visitor opts for silence.
export function visitorWorshipProximity(p,{hidden=false,quiet=false,silenceQuiet=false}={}){
 if(hidden)return 0;
 const normal=worshipProximity(p);
 return quiet||['pray','kneel','read','breathe','rest'].includes(p.emote)?normal*(silenceQuiet?0:.18):normal;
}
// The sound mode is chosen when the panel opens, never from its mutable
// display title (the Scripture reader changes to the book and chapter).
export function createPanelAudioMode(){
 let quiet=false;
 return {
  open(title){quiet=['Quiet prayer','A moment of faith','Holy Bible · KJV','Life & reflection'].includes(title);},
  close(){quiet=false;},
  get quiet(){return quiet;}
 };
}
export function createReviewEpoch(){let value=0;return {next(){return ++value;},current(){return value;},is(v){return v===value;}};}

// User-controlled local mutes only: aliases are temporary and never server bans.
export function createChatMutes(raw){const set=new Set((Array.isArray(raw)?raw:[]).filter(x=>typeof x==='string'&&/^Visitor [A-F0-9]{8}$/.test(x)).slice(0,64));return {has(a){return set.has(a);},add(a){if(/^Visitor [A-F0-9]{8}$/.test(a)&&set.size<64)set.add(a);},clear(){set.clear();},get aliases(){return [...set];}};}
