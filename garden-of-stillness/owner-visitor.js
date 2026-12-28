// A private contextual action, not a public host dashboard or reused flight
// permission. Actual authorization is independently checked by the worker.
export async function readOwnerVisitorPermission(fetcher=fetch){
 try{const r=await fetcher('/api/owner-visitor',{credentials:'same-origin',cache:'no-store'});if(!r.ok)return false;const d=await r.json();return d?.allowed===true&&Object.keys(d).length===1;}catch{return false;}
}
export async function ownerVisitorRequest(data,fetcher=fetch){
 try{const r=await fetcher('/api/owner-visitor',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'content-type':'application/json'},body:JSON.stringify(data)});const d=await r.json();return {ok:r.ok&&d.ok===true,status:r.status,...(r.ok&&d.ok===true?{visitor:d.visitor}:{error:typeof d.error==='string'?d.error:'Owner controls unavailable.'})};}catch{return {ok:false,status:0,error:'Connection unavailable. Try again.'};}
}
// Every folding chair back in its own row. The server checks the owner again, and says how many chairs are away from their place.
// apply=false only asks. A server without this step answers with an error, and then nothing is offered.
export async function chairRows(apply,fetcher=fetch){
 try{const r=await fetcher('/api/owner-visitor',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'content-type':'application/json'},body:JSON.stringify({action:'chairRows',apply:apply===true})}),d=await r.json();return r.ok&&d.ok===true&&Number.isInteger(d.moved)?{ok:true,moved:d.moved}:{ok:false,error:typeof d.error==='string'?d.error:'Not available now.'};}catch{return {ok:false,error:'Connection unavailable. Try again.'};}
}
export function validOwnerVisitor(v,alias){
 return !!v&&v.alias===alias&&Number.isSafeInteger(v.joinedAt)&&v.joinedAt>0&&typeof v.label==='string'&&v.label.length<=40&&typeof v.remembered==='boolean';
}
export async function mountOwnerVisitor(root,{id,alias,isCurrent,onRemoved,fetcher=fetch}){
 if(!root||typeof id!=='string'||!/^Visitor [A-F0-9]{8}$/.test(alias))return false;
 const target={id,alias},response=await ownerVisitorRequest({action:'inspect',...target},fetcher);
 if(!isCurrent()||!response.ok||!validOwnerVisitor(response.visitor,alias))return false;
 const v=response.visitor;
 root.hidden=false;
 root.innerHTML='<h3>Owner · this visitor</h3><label for="ownerVisitorLabel">Private label</label><input id="ownerVisitorLabel" maxlength="40" type="text" autocomplete="off" placeholder="Your private nickname"><small id="ownerVisitorScope"></small><div class="grid"><button id="ownerVisitorSave" type="button">Save label</button><button id="ownerVisitorKick" type="button">Remove session</button></div><div id="ownerVisitorConfirm" hidden><p>Remove only this active session from shared play for five minutes? Their network and other visitors are unaffected.</p><div class="grid"><button id="ownerVisitorCancel" type="button">Cancel</button><button id="ownerVisitorConfirmKick" type="button">Confirm removal</button></div></div><p id="ownerVisitorFeedback" role="status"></p>';
 const $=key=>root.querySelector('#'+key),input=$('ownerVisitorLabel'),save=$('ownerVisitorSave'),kick=$('ownerVisitorKick'),confirm=$('ownerVisitorConfirm'),cancel=$('ownerVisitorCancel'),execute=$('ownerVisitorConfirmKick'),feedback=$('ownerVisitorFeedback');
 input.value=v.label;$('ownerVisitorScope').textContent=v.remembered?'This visitor opted to remember this browser.':'Private label for this session only.';
 let pending=false;
 const disabled=value=>{pending=value;save.disabled=value;kick.disabled=value;execute.disabled=value;cancel.disabled=value;input.disabled=value;};
 const perform=async(action)=>{
  if(pending||!isCurrent())return;
  disabled(true);feedback.textContent=action==='rename'?'Saving…':'Removing…';
  const next=await ownerVisitorRequest({action,...target,joinedAt:v.joinedAt,...(action==='rename'?{label:input.value}: {})},fetcher);
  if(!isCurrent())return;
  disabled(false);confirm.hidden=true;
  if(next.ok){if(action==='rename'){feedback.textContent='Private label saved.';}else{feedback.textContent='Session removed.';disabled(true);onRemoved?.();}}
  else{feedback.textContent=next.error;if(next.status===403||next.status===409){disabled(true);}}
 };
 save.onclick=()=>perform('rename');kick.onclick=()=>{if(!pending){confirm.hidden=false;execute.focus();}};
 cancel.onclick=()=>{confirm.hidden=true;kick.focus();};execute.onclick=()=>perform('kick');
 return true;
}
