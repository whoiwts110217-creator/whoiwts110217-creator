import {glyph as badge} from './controller-guide.js';
// Two sheets that open only for a game controller: letters to type with, and a list to choose from.
const ROWS=['1234567890','qwertyuiop','asdfghjkl\'','zxcvbnm,.?'];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
export function createPadSheets(doc=document){
 const root=doc.createElement('div');root.id='padSheet';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');doc.body.append(root);
 let mode='',done=null,field=null,capital=false,back=null;
 function open(kind,html,label){back=doc.activeElement;mode=kind;root.className=kind;root.setAttribute('aria-label',label);root.innerHTML=html;root.hidden=false;}
 function close(result){if(!mode)return;mode='';root.hidden=true;root.innerHTML='';const f=done,b=back;done=back=field=null;if(b?.isConnected)b.focus({preventScroll:true});f?.(result);}
 function show(){
  const v=root.querySelector('.pad-typed');if(!v)return;const text=field.type==='password'?'•'.repeat(field.value.length):field.value;
  v.innerHTML=text?esc(text.slice(-90))+'<b></b>':'<b></b><span>'+esc(field.placeholder||'Type here')+'</span>';
  for(const k of root.querySelectorAll('[data-c]'))if(/[a-z]/i.test(k.dataset.c))k.textContent=k.dataset.c=capital?k.dataset.c.toUpperCase():k.dataset.c.toLowerCase();
  root.querySelector('[data-do=shift]')?.setAttribute('aria-pressed',String(capital));
 }
 function put(value){const max=field.maxLength>0?field.maxLength:Infinity;field.value=value.slice(0,max);field.dispatchEvent(new Event('input',{bubbles:true}));show();}
 const act={
  add(c){if(!field)return;put(field.value+c);if(capital){capital=false;show();}},
  erase(){if(field)put(Array.from(field.value).slice(0,-1).join(''));},
  shift(){capital=!capital;show();},
  finish(){close(true);}
 };
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c)act.add(b.dataset.c);else if(b.dataset.pick)close(+b.dataset.pick);else act[b.dataset.do]?.();});
 return {
  root,get mode(){return mode;},act,close,
  type(el,onDone){
   field=el;capital=!el.value&&el.type!=='search';
   const name=el.getAttribute('aria-label')||doc.querySelector(`label[for="${el.id}"]`)?.textContent||el.placeholder||'Type';
   open('pad-letters',`<div class="pad-box"><p class="pad-name">${esc(name)}</p><p class="pad-typed" aria-live="polite"></p><div class="pad-rows">${ROWS.map(r=>`<div>${Array.from(r).map(c=>`<button type="button" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`).join('')}<div class="pad-last"><button type="button" data-do="shift" aria-pressed="false">Capital ${badge('LB')}</button><button type="button" data-c=":">:</button><button type="button" data-c="-">-</button><button type="button" data-c=" " class="wide">Space ${badge('Y')}</button><button type="button" data-do="erase">Delete ${badge('X')}</button><button type="button" data-do="finish" class="gold">Done ${badge('Menu')}</button></div></div></div>`,name);
   done=ok=>onDone?.(ok);show();root.querySelector('[data-c="g"],[data-c="G"]').focus({preventScroll:true});
  },
  choose(select,onDone){
   const name=doc.querySelector(`label[for="${select.id}"]`)?.textContent||select.getAttribute('aria-label')||'Choose';
   open('pad-list',`<div class="pad-box"><p class="pad-name">${esc(name.trim())}</p><div class="pad-scroll">${Array.from(select.options).map((o,i)=>`<button type="button" data-pick="${i}" ${o.disabled?'disabled':''} ${i===select.selectedIndex?'aria-current="true"':''}>${esc(o.textContent)}</button>`).join('')}</div></div>`,name);
   done=i=>{if(Number.isInteger(i)&&i!==select.selectedIndex){select.selectedIndex=i;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));}onDone?.(i);};
   const now=root.querySelector('[aria-current]')||root.querySelector('button');now?.focus({preventScroll:true});now?.scrollIntoView({block:'center'});
  }
 };
}
