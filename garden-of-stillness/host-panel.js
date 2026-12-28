const CONCERNS={repetition:'Repeated messages',unwelcome:'Unwelcome message',disruptive:'Disruptive behavior',other:'Other concern'};
const make=(tag,text,attrs={})=>{const e=document.createElement(tag);if(text)e.textContent=text;for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};

/** Mount beside a preset chat message (not one's own). Submit uses the existing
 * visitor credentials through presence.community; no raw identifiers displayed. */
export function mountConcernReport(parent,message,submit){
 if(!message||message.sender==='You'||!Number.isSafeInteger(message.id))return;
 const button=make('button','Flag concern',{'type':'button','aria-expanded':'false'}),form=make('div'),select=make('select','',{'aria-label':'Preset concern'}),send=make('button','Send private flag',{'type':'button'}),status=make('small','',{'role':'status'});
 for(const [k,v] of Object.entries(CONCERNS))select.append(make('option',v,{value:k}));
 form.hidden=true;form.append(select,send,status);parent.append(button,form);
 button.onclick=()=>{form.hidden=!form.hidden;button.setAttribute('aria-expanded',String(!form.hidden));};
 send.onclick=async()=>{send.disabled=true;try{const result=await submit('report',{message:message.id,concern:select.value});status.textContent=result?.ok?'Flag sent to the private review queue.':result?.error||'Unable to send flag.';if(result?.ok)return;}catch{status.textContent='Unable to send flag.';}send.disabled=false;};
}

