// Menus are genuine modal surfaces: background controls cannot receive focus or clicks.
export function createModalGuard(root,panel){
 let previous=null;
 return {
  open(){if(previous)return;previous=Array.from(root.children).filter(el=>el!==panel).map(el=>[el,el.hasAttribute('inert')]);for(const [el] of previous)el.setAttribute('inert','');},
  close(){if(!previous)return;for(const [el,was] of previous)if(!was)el.removeAttribute('inert');previous=null;},
  get active(){return previous!==null;}
 };
}
const FOCUSABLE='button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],summary,[tabindex]:not([tabindex="-1"])';
export function visibleModalTargets(panel){
 return Array.from(panel.querySelectorAll(FOCUSABLE)).filter(el=>{
  if(el.tabIndex<0||el.closest('[hidden],[inert]')||!el.getClientRects().length)return false;
  // Some browsers return layout rectangles for content hidden by closed details.
  for(let p=el.parentElement;p&&p!==panel;p=p.parentElement){
   if(p.tagName==='DETAILS'&&!p.open&&p.querySelector('summary')!==el&&!p.querySelector('summary')?.contains(el))return false;
  }
  return true;
 });
}
export function keepModalTab(e,panel,active){
 const items=visibleModalTargets(panel);
 if(!items.length)return false;
 if((!items.includes(active)&&!panel.contains?.(active))||(!e.shiftKey&&active===items.at(-1))||(e.shiftKey&&active===items[0])){
  e.preventDefault();(e.shiftKey?items.at(-1):items[0]).focus();return true;
 }
 return false;
}
