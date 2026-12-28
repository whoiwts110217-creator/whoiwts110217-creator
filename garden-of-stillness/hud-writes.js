// Retain the exact displayed state while avoiding redundant DOM mutations
// in the live render loop. Guarding actual values (not a separate cache)
// also preserves updates when controls are recreated or changed elsewhere.
export function hudText(el,value){const next=String(value);if(el.textContent!==next)el.textContent=next;}
export function hudHidden(el,value){const next=!!value;if(el.hidden!==next)el.hidden=next;}
export function hudDisabled(el,value){const next=!!value;if(el.disabled!==next)el.disabled=next;}
export function hudData(el,key,value){const next=String(value);if(el.dataset[key]!==next)el.dataset[key]=next;}
export function hudAttribute(el,key,value){const next=String(value);if(el.getAttribute(key)!==next)el.setAttribute(key,next);}
export function hudStyle(el,key,value){const next=String(value);if(el.style[key]!==next)el.style[key]=next;}
