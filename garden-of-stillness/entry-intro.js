// Original first-visit visual metaphor. The actual 3D world stays in place,
// rendered beneath the veil; this module does not touch player/camera state.
export const ENTRY_INTRO_KEY='garden-first-entry-cinematic-v1';
export const GENESIS_OPENING='In the beginning God created the heaven and the earth.';
export const ENTRY_DURATION=7200;
export function hasSeenEntry(storage,session){
 for(const s of [storage,session])try{if(s?.getItem(ENTRY_INTRO_KEY)==='1')return true;}catch{}
 return false;
}
export function rememberEntry(storage,session){
 let saved=false;for(const s of [storage,session])try{if(s){s.setItem(ENTRY_INTRO_KEY,'1');saved=true;}}catch{}
 return saved;
}
export function introPhase(elapsed,reduceMotion=false){
 if(reduceMotion)return 'still';
 return elapsed<1750?'beginning':elapsed<4100?'garden':elapsed<ENTRY_DURATION?'reveal':'complete';
}
function browserStorage(win,key){try{return win[key];}catch{return null;}}
export function showFirstEntry({doc=document,win=window,root=doc.getElementById('world'),onEnter=()=>{},musicEnabled=true,onMusicChoice=()=>{},force=false}={}){
 if(!root||doc.getElementById('entryIntro'))return null;
 const storage=browserStorage(win,'localStorage'),session=browserStorage(win,'sessionStorage');
 if(!force&&hasSeenEntry(storage,session))return null;
 const reduced=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 const overlay=doc.createElement('section');
 overlay.id='entryIntro';overlay.className='entry-intro'+(reduced?' entry-still':'');
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','entryVerse');
 overlay.innerHTML=`<div class="entry-creation" aria-hidden="true">
 <svg class="entry-vista" viewBox="0 0 1000 620" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
 <defs><linearGradient id="entrySea" x2="0" y2="1"><stop stop-color="#143d51"/><stop offset="1" stop-color="#102923"/></linearGradient><linearGradient id="entryLand" x2="0" y2="1"><stop stop-color="#7a9556"/><stop offset="1" stop-color="#38513b"/></linearGradient><linearGradient id="entryRim" x2="0" y2="1"><stop stop-color="#5d7150"/><stop offset="1" stop-color="#273d35"/></linearGradient><radialGradient id="entryLight"><stop stop-color="#fff0b6" stop-opacity=".84"/><stop offset=".34" stop-color="#e6c988" stop-opacity=".30"/><stop offset="1" stop-color="#e6c988" stop-opacity="0"/></radialGradient></defs>
 <g class="entry-light"><circle cx="525" cy="230" r="300" fill="url(#entryLight)"/></g>
 <g class="entry-surface"><path d="M0 372Q140 347 270 374T540 370T820 379T1000 369V620H0Z" fill="url(#entrySea)" opacity=".7"/><g stroke="#9dc0ac" stroke-opacity=".25" stroke-width="1.8" fill="none"><path d="M70 421q100 -8 205 0m410 4q112 -8 215 0M160 483q88 -7 164 0m352 4q90 -7 160 0M415 533q90 -6 175 0"/></g>
 <path d="M145 363L230 334 318 321 397 319 459 304 536 308 645 325 754 334 858 367 807 394 675 421 535 430 385 420 269 398Z" fill="url(#entryLand)"/>
 <path d="M145 363L269 398 385 420 535 430 675 421 807 394 858 367 830 407 677 448 535 493 393 450 242 421Z" fill="url(#entryRim)"/>
 <path d="M210 370Q358 335 484 352T782 368M492 355q18 20 45 46" fill="none" stroke="#c2ac7c" stroke-width="6" stroke-linecap="round" opacity=".75"/>
 <g fill="#295043"><path d="M225 362l14-43 14 43zm40-10 15-56 15 56zm42-6 12-43 12 43zm399 4 13-41 13 41zm44 10 15-54 15 54zm40 11 12-40 12 40z"/></g>
 <g class="entry-church"><path d="M472 348v-41h57v41z" fill="#efdfb4"/><path d="M465 309l36-31 36 31z" fill="#32484e"/><path d="M516 319v-63h21v63z" fill="#e7d4a3"/><path d="M513 256l13-30 14 30z" fill="#32484e"/><path d="M526.5 217v12m-6-7h12" stroke="#e4c77b" stroke-width="2.5"/><path d="M491 348v-21q11-13 22 0v21z" fill="#594632"/></g>
 <g fill="none" stroke="#54655d" stroke-width="6" stroke-opacity=".8"><path d="M327 427q-7 38-27 78t-50 89M649 449q22 42 45 79t52 66" stroke-dasharray="9 5"/></g></g>
 </svg></div>
 <div class="entry-content"><div class="entry-kicker">THE GARDEN OF STILLNESS</div><blockquote id="entryVerse">${GENESIS_OPENING}</blockquote><div class="entry-ref">GENESIS 1:1 · KING JAMES VERSION</div><p class="entry-caption">A distant island beyond the familiar Skyfall horizons.</p><div class="entry-actions"><label class="entry-music"><input type="checkbox" id="entryMusic" ${musicEnabled?'checked':''}> Church music · my device only</label><div class="entry-buttons"><button type="button" id="entryEnter">Enter the garden</button><button type="button" id="entrySkip">Skip intro</button></div></div></div>`;
 const children=Array.from(root.children).filter(o=>o!==overlay),prior=children.map(o=>[o,o.hasAttribute('inert')]);
 for(const o of children)o.setAttribute('inert','');
 root.append(overlay);rememberEntry(storage,session);
 let closed=false,elapsed=0,previous=null,raf=0;
 const enter=overlay.querySelector('#entryEnter'),skip=overlay.querySelector('#entrySkip'),music=overlay.querySelector('#entryMusic');
 music.addEventListener('change',()=>onMusicChoice(music.checked));
 function close(event){
  if(closed)return;closed=true;if(raf)win.cancelAnimationFrame(raf);doc.removeEventListener('keydown',guard,true);doc.removeEventListener('visibilitychange',visibility);
  overlay.remove();for(const [o,was] of prior)if(!was)o.removeAttribute('inert');onEnter(event);
 }
 function guard(e){
  if(e.key==='Escape'||(e.key==='Enter'&&e.target!==skip&&e.target!==enter&&e.target!==music)){e.preventDefault();e.stopImmediatePropagation();close(e);return;}
  if(e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();const choices=[music,enter,skip],i=choices.indexOf(doc.activeElement);choices[(i+(e.shiftKey?2:1)+3)%3].focus();return;}
  // Native button keyboard activation remains available, but never bubbles
  // into input handlers for walking, camera or opening menus.
  e.stopImmediatePropagation();if(!['Enter',' '].includes(e.key)||!overlay.contains(e.target))e.preventDefault();
 }
 function visibility(){previous=null;overlay.classList.toggle('entry-hidden',doc.hidden);}
 // The words, the light and the veil keep the same clock as the opening itself, so none of it can pass while a slow phone is still getting ready.
 function keepTime(){try{for(const a of overlay.getAnimations({subtree:true})){a.pause();a.currentTime=elapsed;}}catch{}}
 function frame(now){
  if(closed)return;if(!doc.hidden){// A phone still building its first pictures may pause for seconds. Those pauses are not reading time.
  if(previous!==null)elapsed+=Math.min(120,Math.max(0,now-previous));previous=now;keepTime();if(introPhase(elapsed)==='complete'){close();return;}}else previous=null;raf=win.requestAnimationFrame(frame);
 }
 enter.addEventListener('click',close);skip.addEventListener('click',close);
 doc.addEventListener('keydown',guard,true);doc.addEventListener('visibilitychange',visibility);visibility();
 enter.focus({preventScroll:true});
 if(!reduced)keepTime();if(!reduced)raf=win.requestAnimationFrame(frame);
 return {close,get active(){return !closed;}};
}
