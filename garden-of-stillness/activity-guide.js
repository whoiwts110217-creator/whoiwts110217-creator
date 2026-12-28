import {coastRadius} from './guide.js';
import {trailStartPosition} from './trail.js';
import {GARDEN_BENCHES} from './grounds.js';
import {BULLETIN_POINT} from './bulletin-data.js';
const point=(x,z,level='upper')=>({x,z,level});
const jog=trailStartPosition(),bench=GARDEN_BENCHES[2];
export const ACTIVITIES=Object.freeze([
 {id:'worship',name:'Church worship',detail:'Music, prayer, fellowship and church seating.',target:point(0,9)},
 {id:'library',name:'Underground Scripture library',detail:'Walk down the stairs to all 66 books.',target:point(0,-2.2,'lower'),radius:2},
 {id:'pie',name:'Pie and fellowship',detail:'Meet the chef and enjoy a slice of pie.',target:point(7.2,16.6)},
 {id:'board',name:'Fellowship board',detail:'Find or organize a group activity.',target:point(BULLETIN_POINT.x,BULLETIN_POINT.z+1.35)},
 {id:'jog',name:'Scripture jogging trail',detail:'Optional Bible questions, jogging skills and trophies.',target:point(jog.x,jog.z),radius:2},
 {id:'stage',name:'Outdoor worship stage',detail:'Gather near the dark-wood garden stage.',target:point(-5.75,-23.05)},
 {id:'bench',name:'Garden bench',detail:'Rest, pray or enjoy the garden.',target:point(bench.approachX,bench.approachZ),radius:1.35},
 {id:'canoe',name:'Canoe and swimming',detail:'Go to the shore and find your canoe.',target:point(0,coastRadius(Math.PI/2)*.935),radius:1.4},
 {id:'discover',name:'Scripture discoveries',detail:'Look for the carved Scripture markers; begin at the church path.',target:point(0,38)}
]);
export function activityReached(player,activity){return !!activity&&player.level===activity.target.level&&Math.hypot(player.x-activity.target.x,player.z-activity.target.z)<=(activity.radius??1.65);}
export function createActivitySelection(){
 let selected=null;
 return {choose(id){selected=ACTIVITIES.find(a=>a.id===id)||null;return selected;},clear(){selected=null;},get selected(){return selected;},arrive(player){if(!activityReached(player,selected))return null;const done=selected;selected=null;return done;}};
}
