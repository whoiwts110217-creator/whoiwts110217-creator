import {desk} from './art/fixtures.js';
// Optional church check-in, using the real Site dispatch routes rather than
// app-managed passwords or a simulated registration. No data saved here.
export const ACCOUNT_TERMINAL=Object.freeze({x:-2.82,z:11.48,y:1.31,width:.94,depth:.78});
export const ACCOUNT_TERMINAL_INSPECTION=Object.freeze({name:'Visitor welcome desk',kind:'account',x:ACCOUNT_TERMINAL.x,z:ACCOUNT_TERMINAL.z-.65,r:1.6});
export const ACCOUNT_TERMINAL_BOUNDS=Object.freeze({x1:ACCOUNT_TERMINAL.x-ACCOUNT_TERMINAL.width/2,x2:ACCOUNT_TERMINAL.x+ACCOUNT_TERMINAL.width/2,z1:ACCOUNT_TERMINAL.z-ACCOUNT_TERMINAL.depth/2,z2:ACCOUNT_TERMINAL.z+ACCOUNT_TERMINAL.depth/2});
export const SITE_SIGN_IN='/signin-with-chatgpt?return_to='+encodeURIComponent('/?account=1');
export function consumeAccountReturn(location=window.location,history=window.history){
 try{const url=new URL(location.href);if(url.searchParams.get('account')!=='1')return false;url.searchParams.delete('account');try{history.replaceState(history.state,'',url.pathname+url.search+url.hash);}catch{}return true;}catch{return false;}
}
export const SITE_SIGN_OUT='/signout-with-chatgpt?return_to=/';

// All status is obtained from the same-origin, no-cache server handshake.
// Failure is unknown rather than interpreted as successful sign-in.
export async function readProfileStatus(fetchImpl=globalThis.fetch,signal){
 try{
  const reply=await fetchImpl('/api/profile',{method:'GET',credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'},signal});
  if(!reply.ok)return 'unavailable';
  const data=await reply.json();
  if(!data||typeof data.signedIn!=='boolean'||Object.keys(data).length!==1)return 'unavailable';
  return data.signedIn?'signed-in':'guest';
 }catch{return 'unavailable';}
}
export function accountTerminalMarkup(){
 return '<div class="garden-account-terminal" data-account-terminal><p>A quiet welcome desk for this public garden. You do not need an account to explore, read Scripture or join the community.</p><p role="status" data-profile-status aria-live="polite">Checking your sign-in status…</p><div class="grid"><a data-garden-signin href="'+SITE_SIGN_IN+'" target="_top" hidden><strong>Sign in with ChatGPT</strong></a><a data-garden-signout href="'+SITE_SIGN_OUT+'" target="_top" hidden><strong>Sign out of this Site</strong></a><button type="button" data-garden-continue>Continue exploring</button></div><p>Signing in uses ChatGPT’s official sign-in page. This desk does not collect passwords or expose moderation controls. The owner may activate a private profile and explicitly back up reading and game progress. Once activated, the owner has Wings · Fly on open garden paths. Guest play and Scripture remain free.</p><small>Anonymous visits and reading preferences remain available. Signing in or out may reload the garden.</small><section data-personal-account hidden><h3>Personal profile</h3><p data-personal-status role="status" aria-live="polite"></p><div class="grid"><button data-personal-activate hidden>Activate my owner profile</button><button data-personal-save hidden>Back up game &amp; reading</button><button data-personal-load hidden>Restore / merge backup</button><button data-personal-clear hidden>Clear cloud backup</button><button data-personal-refresh>Refresh account</button></div><small>Only explicit owner backups leave this device. Reflections, prayer, real-world motion counts and private messages never leave your device through this tool. No game statistic grants owner or flight privileges.</small></section></div>';
}
export function setTerminalStatus(container,status){
 const message=container.querySelector('[data-profile-status]'),signin=container.querySelector('[data-garden-signin]'),signout=container.querySelector('[data-garden-signout]'),cont=container.querySelector('[data-garden-continue]');
 if(!message||!signin||!signout||!cont)return false;
 const signed=status==='signed-in',guest=status==='guest';
 message.textContent=signed?'Signed in. You may explore normally or sign out.':guest?'You are visiting as a guest. No account is required.':'Sign-in status is unavailable. The garden is still available.';
 signin.hidden=signed;signout.hidden=guest;
 if(globalThis.document?.documentElement?.dataset?.preview!==undefined){message.textContent='This is a private preview, so there is nothing to sign in to. Shared visits, chat and accounts belong to the live garden.';signin.hidden=signout.hidden=true;}
 cont.textContent=signed?'Continue exploring':'Continue as guest';
 return true;
}
// Register after showPanel/markup has mounted. Returning dispose prevents an
// in-flight status read from updating a subsequently replaced/closed panel.
export function mountAccountTerminal(container,{fetchImpl=globalThis.fetch,onContinue=()=>{},isCurrent=()=>true,getSnapshot=null,applySnapshot=null,onAccountState=()=>{}}={}){
 const controller=new AbortController();let disposed=false;
 const btn=container.querySelector('[data-garden-continue]');if(btn)btn.onclick=onContinue;
 const active=()=>!disposed&&isCurrent();
 const personal=getSnapshot&&applySnapshot?mountPersonalAccount(container,{fetchImpl,getSnapshot,applySnapshot,onAccountState,isCurrent:active,signal:controller.signal}):null;
 const pending=readProfileStatus(fetchImpl,controller.signal).then(async status=>{if(active()){setTerminalStatus(container,status);if(personal&&status==='signed-in')await personal.refresh();}return status;});
 return {pending,dispose(){disposed=true;controller.abort();}};
}
// Stand in the back of the nave, clear of the stair, font, doors and central
// aisle. Original low-poly wooden welcome desk, not a wall-sized menu.
export function buildAccountTerminal(T,scene){
 const root=desk(ACCOUNT_TERMINAL);root.name='Visitor welcome desk';
 scene.add(root);return {root,inspection:ACCOUNT_TERMINAL_INSPECTION,collision:{...ACCOUNT_TERMINAL_BOUNDS}};
}

// Owner state and data always come from the same-origin account endpoint.
// Buttons are visibility conveniences only; the Worker authorizes every action.
export function mountPersonalAccount(container,{fetchImpl=globalThis.fetch,getSnapshot,applySnapshot,onAccountState=()=>{},isCurrent=()=>true,signal}){
 const q=k=>container.querySelector('[data-personal-'+k+']'),section=container.querySelector('[data-personal-account]'),status=q('status');
 let current=null,busy=false,clearConfirmed=false;
 const buttons=['activate','save','load','clear','refresh'].map(q);
 const setBusy=v=>{busy=v;for(const b of buttons)if(b)b.disabled=v;};
 const stateOK=d=>d&&['guest','member','owner-setup','owner'].includes(d.state)&&(d.state!=='owner'||Number.isSafeInteger(d.revision)&&d.revision>=0&&typeof d.hasSave==='boolean');
 function display(d,notice){
  if(!isCurrent()||!section||!status)return;
  current=stateOK(d)?d:null;section.hidden=false;onAccountState(current?.state??'unavailable');clearConfirmed=false;q('clear').textContent='Clear cloud backup';
  const state=current?.state;
  q('activate').hidden=state!=='owner-setup';q('save').hidden=state!=='owner';q('load').hidden=state!=='owner'||!current.hasSave;q('clear').hidden=state!=='owner'||!current.hasSave;
  status.textContent=notice||(state==='owner'?(current.hasSave?'Owner profile active · private backup available. Tap a nearby visitor for private moderation.':'Owner profile active · no backup yet. Tap a nearby visitor for private moderation.'):state==='owner-setup'?'Your verified owner account is ready to activate.':state==='member'?'Signed in as a visitor. Personal paid save tiers and flight are not enabled.':state==='guest'?'Guest access remains free.':'Account service unavailable. Guest play is unaffected.');
 }
 async function call(action,payload={}){
  const opts={method:action?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'},signal};
  if(action){opts.headers['Content-Type']='application/json';opts.body=JSON.stringify({action,...payload});}
  try{const res=await fetchImpl('/api/personal-profile',opts),d=await res.json();if(!res.ok)return {error:res.status===409?'Backup changed elsewhere. Refresh before trying again.':res.status===401||res.status===403?'Account authorization no longer available. Sign in again.':'Account operation did not complete.'};return stateOK(d)?d:{error:'Account response unavailable.'};}catch{return {error:'Account unavailable. No change confirmed.'};}
 }
 async function run(action,payload={},after=null){
  if(busy||!isCurrent())return;
  setBusy(true);try{const d=await call(action,payload);if(!isCurrent())return;
   if(d.error){display(current,d.error);return;}
   const message=after?after(d):null;display(d,message);
  }finally{if(isCurrent())setBusy(false);}
 }
 const refresh=()=>run(null);
 q('refresh').onclick=refresh;q('activate').onclick=()=>run('activate');
 q('save').onclick=()=>{const snapshot=getSnapshot();if(!snapshot){display(current,'No valid local data to back up.');return;}if(current?.state==='owner')run('save',{revision:current.revision,snapshot},()=> 'Backup saved. Reading and game progress merged safely.');};
 q('load').onclick=()=>run('load',{},d=>{const result=d.snapshot&&applySnapshot(d.snapshot);return result==='session'?'Backup merged for this session only; device storage is unavailable.':result?'Backup merged into this device. Existing bookmarks, notes and motion counts retained.':'Backup could not be merged. Stop any active trail and try again.';});
 q('clear').onclick=()=>{if(!clearConfirmed){clearConfirmed=true;q('clear').textContent='Confirm clear cloud backup';status.textContent='This removes only the cloud copy. Device progress and notes are kept.';return;}if(current?.state==='owner')run('clear',{revision:current.revision},()=> 'Cloud backup cleared. Local data unchanged.');};
 return {refresh};
}
