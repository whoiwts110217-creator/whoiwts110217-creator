import test from 'node:test';
import assert from 'node:assert/strict';
import {airMix,createGardenAir} from '../web/garden-air.js';
import {createSmoothWalkers,GUIDE} from '../web/smooth-walkers.js';
import {showFirstEntry} from '../web/entry-intro.js';
const at=(x,z,level='upper')=>({x,z,level});
test('the garden, the shore, the church and the library each have their own air',()=>{
 const garden=airMix(at(0,30)),shore=airMix(at(0,84)),nave=airMix(at(0,4),{inside:true}),library=airMix(at(0,-20,'lower'));
 assert.ok(garden.birds>shore.birds&&shore.water>.8&&garden.water===0);
 assert.ok(nave.birds<.1&&nave.wind<.1);assert.deepEqual(library,{wind:0,birds:0,water:0});
 // no step louder than a whisper of change when one stride crosses any border outdoors
 for(let r=16;r<120;r+=.5){const a=airMix(at(0,r)),b=airMix(at(0,r+.5));for(const k of ['wind','birds','water'])assert.ok(Math.abs(a[k]-b[k])<.05,k+' at '+r);}
});
test('reading and prayer lower the garden, and a wish for silence silences it',()=>{
 const p=at(0,30);assert.ok(airMix(p,{quiet:true}).birds<airMix(p).birds*.5);
 assert.deepEqual(airMix(p,{quiet:true,silenceQuiet:true}),{wind:0,birds:0,water:0});assert.deepEqual(airMix(p,{hidden:true}),{wind:0,birds:0,water:0});
});
test('garden sounds are separate, remembered, and silent for someone who chose silence',()=>{
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};let built=0;const audioContext=()=>{built++;return null;};
 const quiet=createGardenAir({storage,musicWanted:false,audioContext});assert.equal(quiet.volume,0);assert.equal(quiet.start(),false);assert.equal(built,0,'no audio is opened for a silent visitor');
 const air=createGardenAir({storage,audioContext});assert.equal(built,0,'nothing starts by itself');air.setVolume(.12);assert.equal(createGardenAir({storage,musicWanted:false}).volume,.12);
});
test('the companion does not hurry his first steps when his news comes every two seconds',()=>{
 let now=0;const w=createSmoothWalkers({tune:GUIDE,faceTravel:true,clock:()=>now});const row=(t)=>({id:'g',x:0,z:-Math.max(0,t-3)*2.6,yaw:0,level:'upper',walking:t>3});
 let last=null,fast=0;for(let i=0;i<=20*30;i++){now=i*1000/30;if(i%60===0)w.update([row(now/1000)],now);w.step(1/30);const g=w.get('g');if(last)fast=Math.max(fast,Math.hypot(g.x-last.x,g.z-last.z)*30);last={x:g.x,z:g.z};}
 assert.ok(fast>2&&fast<4,'fastest '+fast.toFixed(2)+' m/s');
});
test('the opening waits for a slow phone instead of passing unseen',()=>{
 let frame=null;const el=()=>({classList:{toggle(){}},setAttribute(){},hasAttribute:()=>false,removeAttribute(){},addEventListener(){},querySelector:()=>el(),remove(){this.gone=true;},focus(){},checked:true});
 let overlay;const root={children:[],append(o){overlay=o;}},doc={hidden:false,getElementById:()=>null,createElement:()=>overlay=el(),addEventListener(){},removeEventListener(){}};
 const win={requestAnimationFrame:f=>{frame=f;return 1;},cancelAnimationFrame(){},matchMedia:()=>({matches:false}),localStorage:null,sessionStorage:null};
 const intro=showFirstEntry({doc,win,root,force:true});frame(0);frame(9000);assert.equal(intro.active,true,'a nine second stall is not reading time');
 for(let t=9016;t<17000;t+=16)if(intro.active)frame(t);assert.equal(intro.active,false,'and it still ends by itself');
});
