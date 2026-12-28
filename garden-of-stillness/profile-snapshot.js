import {PROFILE_VERSE_COUNTS} from './profile-page-counts.js';
// Only explicit owner opt-in game data. Reflection text, prayer, motion/steps,
// identity, public messages, real location and roles are never in this schema.
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const bounded=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const keysOnly=(v,keys)=>record(v)&&Object.keys(v).every(k=>keys.includes(k));
const profileDiscoveryIds=['creation','seed','waters','olive','shepherd','light','living','renewal'];
const progressKeys=['correct','attempts','skipped','laps','perfect','bookRounds','dailyCount'];
function profilePlace(book,chapter,page){
 const count=PROFILE_VERSE_COUNTS[book]?.[chapter-1];
 return bounded(book,65)&&Number.isInteger(chapter)&&chapter>=1&&Number.isInteger(page)&&page>=0&&Number.isInteger(count)&&page<Math.ceil(count/12);
}
function snapPlace(v){return keysOnly(v,['book','chapter','page'])&&profilePlace(v.book,v.chapter,v.page)?{book:v.book,chapter:v.chapter,page:v.page}:null;}
export function validateProfileSnapshot(v){
 if(!keysOnly(v,['reading','trail'])||!keysOnly(v.reading,['bookmarks','opened','lastRead'])||!record(v.reading.bookmarks)||!Array.isArray(v.reading.opened)||!keysOnly(v.trail,[...progressKeys,'books','discoveries','daily']))return null;
 const bookmarks={};
 for(const [k,p] of Object.entries(v.reading.bookmarks)){
  if(!/^(0|[1-9][0-9]?)$/.test(k)||!keysOnly(p,['chapter','page'])||!profilePlace(+k,p.chapter,p.page))return null;
  bookmarks[k]={chapter:p.chapter,page:p.page};
 }
 const opened=v.reading.opened;
 if(opened.length>66||opened.some(b=>!bounded(b,65)))return null;
 const lastRead=snapPlace(v.reading.lastRead);if(v.reading.lastRead!==null&&!lastRead)return null;
 const raw=v.trail,t={};
 for(const k of progressKeys){if(!bounded(raw[k],100000))return null;t[k]=raw[k];}
 if(t.correct>t.attempts||t.perfect>t.laps||t.bookRounds>t.laps)return null;
 if(!Array.isArray(raw.books)||raw.books.length>66||raw.books.some(b=>!bounded(b,65)))return null;
 if(!Array.isArray(raw.discoveries)||raw.discoveries.length>8||raw.discoveries.some(d=>!profileDiscoveryIds.includes(d)))return null;
 if(!record(raw.daily)||Object.keys(raw.daily).length>370)return null;
 t.daily={};for(const [k,n] of Object.entries(raw.daily)){if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||![6,7,8].includes(n))return null;t.daily[k]=n;}
 if(t.dailyCount<Object.keys(t.daily).length)return null;
 t.books=[...new Set(raw.books)].sort((a,b)=>a-b);
 t.discoveries=profileDiscoveryIds.filter(d=>raw.discoveries.includes(d));
 return {reading:{bookmarks,opened:[...new Set(opened)].sort((a,b)=>a-b),lastRead},trail:t};
}
// Explicitly project a narrow subset of existing local data. Ignore corrupt
// legacy reading locations rather than upload private or malformed fields.
export function captureProfileSnapshot(library,progress){
 const bookmarks={};for(const [k,p] of Object.entries(library?.bookmarks||{}))if(/^(0|[1-9][0-9]?)$/.test(k)&&profilePlace(+k,p?.chapter,p?.page))bookmarks[k]={chapter:p.chapter,page:p.page};
 const opened=Object.keys(library?.opened||{}).filter(k=>/^(0|[1-9][0-9]?)$/.test(k)&&bounded(+k,65)&&library.opened[k]===true).map(Number);
 const trail={};for(const k of progressKeys)trail[k]=bounded(progress?.[k],100000)?progress[k]:0;
 trail.attempts=Math.max(trail.correct,trail.attempts);trail.perfect=Math.min(trail.perfect,trail.laps);trail.bookRounds=Math.min(trail.bookRounds,trail.laps);
 trail.books=(progress?.books||[]).filter(b=>bounded(b,65));trail.discoveries=profileDiscoveryIds.filter(d=>progress?.discoveries?.includes(d));
 trail.daily={};for(const [k,n] of Object.entries(progress?.daily||{}).filter(([k,n])=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&[6,7,8].includes(n)).sort().slice(-370))trail.daily[k]=n;
 trail.dailyCount=Math.max(trail.dailyCount,Object.keys(trail.daily).length);
 return validateProfileSnapshot({reading:{bookmarks,opened,lastRead:snapPlace(library?.lastRead)},trail});
}
export function mergeProfileSnapshot(library,progress,incoming){
 const snapshot=validateProfileSnapshot(incoming);if(!snapshot)return null;
 const {reading,trail}=snapshot,old=progress||{};
 const nextLibrary={...library,bookmarks:{...reading.bookmarks,...library.bookmarks},opened:{...Object.fromEntries(reading.opened.map(b=>[b,true])),...library.opened},lastRead:snapPlace(library.lastRead)||reading.lastRead};
 const nextProgress={...old};
 for(const k of progressKeys)nextProgress[k]=Math.max(old[k]||0,trail[k]);
 nextProgress.books=[...new Set([...(old.books||[]),...trail.books])];
 nextProgress.discoveries=[...new Set([...(old.discoveries||[]),...trail.discoveries])];
 nextProgress.daily={...trail.daily};for(const [k,n] of Object.entries(old.daily||{}))nextProgress.daily[k]=Math.max(n,nextProgress.daily[k]||0);
 nextProgress.daily=Object.fromEntries(Object.entries(nextProgress.daily).sort().slice(-370));
 nextProgress.dailyCount=Math.max(nextProgress.dailyCount,Object.keys(nextProgress.daily).length);
 return {library:nextLibrary,progress:nextProgress};
}
export function mergeSavedSnapshots(older,newer){
 const a=validateProfileSnapshot(older),b=validateProfileSnapshot(newer);if(!a||!b)return null;
 const local={...b.reading,opened:Object.fromEntries(b.reading.opened.map(x=>[x,true]))};
 const m=mergeProfileSnapshot(local,b.trail,a);
 return m?captureProfileSnapshot(m.library,m.progress):null;
}
