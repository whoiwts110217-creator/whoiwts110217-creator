import * as T from './vendor/three.module.min.js';
import {createCharacter,poseCharacter} from './characters.js';
import {MUSICIAN_SEAT_HEIGHT,WORSHIP_BEAT,WORSHIP_MEASURE,WORSHIP_MELODY_OFFSETS,worshipPerformanceFrame,playStageHands} from './band-performance.js';
import {drumKit,keyboard,musicStand,guitar as guitarModel,pieTable} from './art/fixtures.js';
import {Kit,at,still,G as Shape,taper,mats as skins,C as Tone} from './art/engine.js';
import {buildPieChef} from './pie-chef.js';

// Original procedural props. No imported logos, models, samples or recordings.
export function buildStage({scene,group,ground,base=1}){
  const root=new T.Group(),stage=new T.Group(),refreshments=new T.Group(),band=new T.Group();
  root.name='Church fellowship and instruments';stage.name='Worship instruments';band.name='Fictional musicians';refreshments.name='Garden refreshments';
  (group||scene).add(root);root.add(stage,refreshments);stage.add(band);
  const stageY=base+.62;
  // Stage corners remain clear of the central altar, lectern, pulpit and organ.
  const drums=new T.Group();drums.position.set(-4.65,stageY,-11.15);stage.add(drums);
  drums.add(drumKit(MUSICIAN_SEAT_HEIGHT));
  const keys=new T.Group();keys.position.set(-4.43,stageY,-8.15);stage.add(keys);keys.add(keyboard(MUSICIAN_SEAT_HEIGHT));
  {const k=new Kit(5);guitarModel(k,at(2.72,stageY,-11.9,0,-.28,0));stage.add(k.build());}
  const score=new T.Group();score.position.set(2.79,stageY,-8.85);score.add(musicStand());stage.add(score);
  // Human-scale, fictional helpers. Hidden unless visitors opt into worship playback.
  const actors=[];
  function musician(instrument,shirt,variant,pose){
    const actor=createCharacter(shirt,false,variant);
    actor.group.position.set(instrument.position.x,stageY,instrument.position.z-.51);
    actor.group.rotation.y=Math.PI;actor.group.name=pose==='keys'?'Seated keyboard player':'Seated drummer';band.add(actor.group);
    if(pose==='drums')for(const wrist of actor.wrists){const k=new Kit(1);k.add('wood',taper([[.012,-.045,.02],[.012,-.16,-.004],[.012,-.28,-.02]],[.0075,.0065,.0045],8,8),'#d9a764');wrist.add(k.build());}
    actors.push({actor,pose,instrument});
  }
  musician(keys,0x49687d,2,'keys');
  musician(drums,0x657a56,7,'drums');
  band.visible=false;
  // Hospitality table, east of the entrance and clear of the beds and central path.
  refreshments.position.set(7.2,ground(7.2,15.15),15.15);
  refreshments.add(pieTable());still(root);band.traverse(o=>{o.matrixAutoUpdate=true;});// the players move; everything else on the stage stands still
  const chef=buildPieChef({ground});root.add(chef.root);
  function update(time,playing=false,performance=null){band.visible=!!playing;if(!playing)return;for(const {actor,pose,instrument} of actors){poseCharacter(actor,{time,seated:true});playStageHands(actor,pose,instrument,performance);}}

  return {root,stage,band,refreshments,chef,update,musicians:actors,collisionRects:[{x1:-5.48,x2:-3.79,z1:-11.94,z2:-10.44},{x1:-5.22,x2:-3.64,z1:-8.9,z2:-7.8},{x1:2.42,x2:3.02,z1:-12.24,z2:-11.58},{x1:2.50,x2:3.09,z1:-9.12,z2:-8.57},{x1:6.12,x2:8.29,z1:14.69,z2:15.62}]};

}

// A newly composed, quiet instrumental loop. Audio never starts on construction;
// start() must be called from a visitor's explicit button/tap handler.
export function makeWorshipAudio({onState=()=>{},audioContext=()=>globalThis.AudioContext||globalThis.webkitAudioContext}={}){
  let ctx=null,master=null,timer=null,playing=false,volume=.22,proximity=0,next=0,bar=0,generation=0,pending=null,status='Music is off.';
  function report(value){status=value;onState(value);}
  const voices=new Set();
  const chords=[[48,55,59,62],[45,52,57,60],[41,48,55,57],[43,50,57,62],[40,47,55,60],[45,52,57,64],[41,48,53,60],[43,50,55,59]];
  const patterns=[[67,64,62,64,71],[69,64,60,62,64],[65,69,67,64,60],[62,67,69,71,67],[64,67,71,74,72],[69,72,76,74,69],[65,69,72,69,65],[67,71,74,71,67]];
  const hz=n=>440*Math.pow(2,(n-69)/12);
  function voice(note,time,duration,amp,type='sine',attack=.1){
    const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type;osc.frequency.value=hz(note);gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(amp,time+attack);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);osc.connect(gain).connect(master);osc.start(time);osc.stop(time+duration+.04);voices.add(osc);osc.onended=()=>{voices.delete(osc);osc.disconnect();gain.disconnect();};
  }
  const beat=WORSHIP_BEAT,measure=WORSHIP_MEASURE,scheduledBars=[];
  function schedule(){
    if(!playing||!ctx||ctx.state!=='running'||proximity===0||volume===0)return;
    if(next<ctx.currentTime-.1)next=ctx.currentTime+.06;
    while(next<ctx.currentTime+.22){const k=bar%8,c=chords[k],mel=patterns[k];for(let i=0;i<c.length;i++)voice(c[i],next+i*.045,measure-.1,.065,i===0?'sine':'triangle',.22);
      for(let i=0;i<4;i++)voice(c[(i+1)%c.length]+12,next+i*beat,beat*.87,.045,'sine',.02);
      for(let i=0;i<5;i++)voice(mel[i],next+WORSHIP_MELODY_OFFSETS[i]*beat,beat*.7,.055,'sine',.035);
      scheduledBars.push({start:next,chord:c,melody:mel});if(scheduledBars.length>3)scheduledBars.shift();
      bar++;next+=measure;
    }
  }
  function start(){
    if(pending)return pending.promise;
    if(playing&&ctx?.state==='running'){report('Playing original instrumental.');return Promise.resolve(true);}
    const AC=audioContext();if(!AC){report('Audio could not start in this browser.');return Promise.resolve(false);}
    const token=++generation,attempt={promise:null};pending=attempt;report('Starting music…');
    attempt.promise=(async()=>{
      try{
        if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=volume*proximity;master.connect(ctx.destination);}
        const context=ctx;await context.resume();
        if(token!==generation||context!==ctx)return false;
        if(context.state!=='running'){report('Audio is paused by the browser. Tap Start to try again.');return false;}
        if(!playing){playing=true;next=ctx.currentTime+.06;bar=0;scheduledBars.length=0;schedule();timer=setInterval(schedule,90);}
        report('Playing original instrumental.');return true;
      }catch(e){if(token===generation)report('Audio could not start in this browser.');return false;}
      finally{if(pending===attempt)pending=null;}
    })();
    return attempt.promise;
  }
  function stop(){generation++;pending=null;playing=false;scheduledBars.length=0;if(timer!==null)clearInterval(timer);timer=null;for(const o of voices){try{o.stop();}catch{}}voices.clear();report('Music is off.');}
  function setVolume(value){volume=Math.max(0,Math.min(1,Number(value)||0));if(master)master.gain.setTargetAtTime(volume*proximity,ctx.currentTime,.08);}
  function setProximity(value){value=Math.max(0,Math.min(1,value));if(value===proximity||(Math.abs(value-proximity)<.015&&value!==0))return;proximity=value;if(master)master.gain.setTargetAtTime(volume*proximity,ctx.currentTime,.22);}
  return {start,stop,setVolume,setProximity,get performanceFrame(){return playing&&ctx&&ctx.state==='running'&&proximity>0&&volume>0?worshipPerformanceFrame(ctx.currentTime,scheduledBars):null;},get proximity(){return proximity;},get status(){return status;},get needsGesture(){return !pending&&(!playing||ctx?.state!=='running');},get playing(){return playing;},get volume(){return volume;},dispose(){stop();if(ctx)ctx.close();ctx=null;master=null;}};
}
