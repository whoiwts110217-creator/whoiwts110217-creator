// A voluntary browser label can change while a full presence request is in flight.
// Keep each revocation until a full response acknowledges the exact submitted token.
export function createRememberedGuest({storage,key}){
 const valid=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
 const rememberKey='garden-remembered-guest',forgetKey='garden-forget-guest';
 let remembered='',pending=[];
 try {
  const stored=storage.getItem(rememberKey);if(valid(stored))remembered=stored;
  const raw=storage.getItem(forgetKey);if(valid(raw))pending=[raw]; // legacy pending token
  else if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))pending=[...new Set(parsed.filter(valid))];}
 } catch {}
 function persist(){
  try {if(pending.length)storage.setItem(forgetKey,JSON.stringify(pending));else storage.removeItem(forgetKey);
   if(remembered)storage.setItem(rememberKey,remembered);else storage.removeItem(rememberKey);
  }catch{}
 }
 function set(value){
  if(value&&!remembered){remembered=key();persist();}
  else if(!value&&remembered){if(!pending.includes(remembered))pending.push(remembered);remembered='';persist();}
 }
 function snapshot(){return {rememberGuest:remembered,forgetGuest:pending[0]||''};}
 function acknowledge(sent){
  if(!sent||pending[0]!==sent)return false;
  pending.shift();persist();return true;
 }
 return {set,snapshot,acknowledge,get remembered(){return !!remembered;},get pending(){return pending.length>0;}};
}
