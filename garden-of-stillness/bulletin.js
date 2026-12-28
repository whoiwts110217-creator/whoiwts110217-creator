import {BULLETIN_POINT,BULLETIN_ACTIVITY,BULLETIN_CAPACITY} from './bulletin-data.js';
// The board itself is built with the garden (art/fixtures.js); this keeps its place and its footprint.
export function buildBulletinBoard(){
 return {root:null,collision:{x1:BULLETIN_POINT.x-1.12,x2:BULLETIN_POINT.x+1.12,z1:BULLETIN_POINT.z-.36,z2:BULLETIN_POINT.z+.36}};
}
const bulletinEscape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// The world supplies showPanel and community RPC. No input persists locally.
// Use panel token to ignore replies arriving after the visitor closed a menu.
export function createBulletinPanel({showPanel,current,community,closePanel}){
 const $=id=>document.getElementById(id);
 let token=null;
 async function render(action='bulletin',params={}){
  token=showPanel('Fellowship board','<p class="library-kicker">MEET · WALK · READ · REST</p><p>Join an optional gathering or pin your own invitation using the preset activities. All invitations disappear after 20 minutes or when the organizer leaves.</p><p id="bulletinFeedback" role="status">Reading notices…</p><div id="bulletinRows"></div><div id="bulletinCompose"></div><div class="grid"><button id="bulletinRefresh">Refresh board</button><button id="bulletinHost">Message host privately</button></div>');
  const thisToken=token;$('bulletinRefresh').onclick=()=>render();$('bulletinHost').onclick=openHostNote;
  const result=await community(action,params);if(!current(thisToken))return;
  if(result?.error){$('bulletinFeedback').textContent=result.error;return;}
  const rows=Array.isArray(result?.notices)?result.notices.filter(row=>Number.isSafeInteger(row.id)&&BULLETIN_ACTIVITY[row.activity]):[];
  const joined=rows.some(r=>r.joined);
  $('bulletinFeedback').textContent=rows.length?rows.length+' active invitation'+(rows.length===1?'':'s')+'.':'Nothing pinned yet. Start a gathering below.';
  $('bulletinRows').innerHTML=rows.map(r=>{const a=BULLETIN_ACTIVITY[r.activity],minutes=Math.max(0,Math.ceil((r.expires-result.serverTime)/60000));return '<div class="worship-card"><strong>'+bulletinEscape(a.title)+'</strong><p>'+bulletinEscape(a.description)+'</p><p><small>Meet: '+bulletinEscape(a.place)+' · '+Math.max(1,Math.min(BULLETIN_CAPACITY,+r.count||1))+'/'+BULLETIN_CAPACITY+' people · '+minutes+'m left</small></p><button data-bulletin-id="'+r.id+'" '+(joined&&!r.joined||!r.joined&&r.count>=BULLETIN_CAPACITY?'disabled':'')+'>'+ (r.own?'Close your gathering':r.joined?'Leave gathering':'Join gathering')+'</button></div>';}).join('');
  $('bulletinRows').querySelectorAll('[data-bulletin-id]').forEach(b=>b.onclick=()=>{const r=rows.find(r=>r.id===+b.dataset.bulletinId);if(r)render(r.own?'bulletinClose':r.joined?'bulletinLeave':'bulletinJoin',r.joined?{}:{notice:r.id});});
  $('bulletinCompose').innerHTML=joined?'<p>You are in one gathering. Explore freely and meet at the location listed above.</p>':'<h3>Pin an invitation</h3><label for="bulletinActivity">Choose an activity</label><select id="bulletinActivity">'+BULLETIN_ACTIVITY.map((a,i)=>'<option value="'+i+'">'+bulletinEscape(a.title)+'</option>').join('')+'</select><button id="bulletinPost">Pin invitation · 20 min</button><p><small>Custom public messages are not available yet. You can leave a private note for the host instead.</small></p>';
  if($('bulletinPost'))$('bulletinPost').onclick=()=>render('bulletinPost',{activity:+$('bulletinActivity').value});
 }
 function openHostNote(){
  const thisToken=showPanel('Private message to host','<p>This note is visible to the owner and authorized host reviewers only. It is not displayed to other visitors, does not send a notification outside this world, and expires after 24 hours.</p><p>Please do not include names, contact details, private prayer details or sensitive information.</p><label for="hostNoteText">Message (240 characters max)</label><textarea id="hostNoteText" rows="5" maxlength="240"></textarea><label class="setting"><span>I understand who can read this note.</span><input id="hostNoteConsent" type="checkbox"></label><div class="grid"><button id="hostNoteSend" disabled>Send private note</button><button id="hostNoteBack">Back to board</button></div><p id="hostNoteStatus" role="status"></p>');
  $('hostNoteBack').onclick=()=>render();const update=()=>{$('hostNoteSend').disabled=!$('hostNoteConsent').checked||!$('hostNoteText').value.trim();};$('hostNoteText').oninput=update;$('hostNoteConsent').onchange=update;
  $('hostNoteSend').onclick=async()=>{const note=$('hostNoteText').value;let ok=$('hostNoteConsent').checked;$('hostNoteSend').disabled=true;const d=await community('hostNote',{note,consent:ok});if(!current(thisToken))return;$('hostNoteStatus').textContent=d?.ok?'Your note is in the private host inbox.':d?.error||'Note not sent. Try again.';if(d?.ok){$('hostNoteText').value='';$('hostNoteConsent').checked=false;}update();};
 }
 return {open:()=>render(),openHostNote,close:closePanel};
}
