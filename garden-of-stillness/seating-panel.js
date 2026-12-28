import {CHAIR_SLOTS,SLOT_X,SLOT_Z,chairAt,chairNear} from './community-data.js';

// The same limits as the server. The server remains the final authority.
export function seatingState({rows,selectedId,player,shared,occupied=()=>false,blocked=()=>false,busy=false}){
 const bySlot=new Map(rows.map(r=>[r.slot,r])),selected=rows.find(r=>r.id===selectedId),near=chairNear(player,selected,2.1),taken=selected&&occupied(chairAt(selected));
 let reason=!shared?'Waiting for the shared world.':player.seated?'Stand before moving a chair.':!near?'Walk near a folding chair before moving it.':taken?'This chair is being used. Please leave it in place.':'Choose an open marked space or rotate the selected chair.';
 return {selected,reason,canMove:shared&&!player.seated&&near&&!taken&&!busy,slots:CHAIR_SLOTS.map(p=>{
  const row=bySlot.get(p.id),chosen=!!row&&row.id===selectedId,used=!!row&&occupied(chairAt(row)),isBlocked=blocked(p)||Math.hypot(player.x-p.x,player.z-p.z)<.72;
  return {id:p.id,row,chosen,used,blocked:isBlocked,disabled:busy||!shared||player.seated||!near||taken||(!chosen&&!!row)||isBlocked};
 })};
}
export function mountSeatingPanel({grid,direction,summary,feedback,refresh,chairs,player,presence}){
 let active=true,busy=false,selectedId=chairs.nearby(player)?.id,selectedRev;
 const cells=new Map(),doc=grid.ownerDocument,map=doc.createElement('div');map.className='chair-map';grid.append(map);
 function heading(text){const h=doc.createElement('div');h.className='chair-stage';h.textContent=text;map.append(h);}
 heading('WORSHIP STAGE');
 for(let r=SLOT_Z.length-1;r>=0;r--){const line=doc.createElement('div');line.className='chair-row';map.append(line);
  for(let j=0;j<SLOT_X.length;j++){if(j===5){const aisle=doc.createElement('span');aisle.className='chair-aisle';line.append(aisle);}
   const slot=r*SLOT_X.length+j,b=doc.createElement('button');b.type='button';b.dataset.slot=String(slot);line.append(b);cells.set(slot,b);
   b.onclick=async()=>{if(!active||b.disabled||busy)return;const state=read();if(!state.canMove||state.slots[slot].disabled)return;
    const selected=state.selected;busy=true;feedback.textContent='Updating seating…';update();
    const result=await presence.community('moveChair',{chair:selected.id,slot,orientation:+direction.value,expectedRev:selected.rev});
    if(!active)return;busy=false;feedback.textContent=result.error||'Chair moved. Everyone can see the updated seating.';update();
   };
  }
 }
 heading('ENTRANCE · LIBRARY STAIRS');
 function read(){return seatingState({rows:chairs.rows,selectedId,player,shared:presence.state==='shared',occupied:c=>presence.chairOccupied(c),blocked:p=>presence.spaceOccupied(p),busy});}
 function update(){if(!active)return;const s=read();
  if(s.selected&&selectedRev!==s.selected.rev){direction.value=String(s.selected.orientation);selectedRev=s.selected.rev;}
  direction.disabled=!s.canMove;
  summary.textContent=(s.selected?'Selected chair '+(s.selected.id+1)+'. ':'')+s.reason;
  for(const item of s.slots){const b=cells.get(item.id),name=item.row?'Chair '+(item.row.id+1):'Open space '+(item.id+1),label=name+(item.used?' · seated visitor':item.blocked?' · visitor nearby':'');
   const cls=item.chosen?'selected-chair':item.row?'occupied-chair':'empty-chair',glyph=item.used?'●':item.row?'▣':item.blocked?'×':'·';
   if(b.className!==cls+(item.used?' chair-in-use':''))b.className=cls+(item.used?' chair-in-use':'');
   if(b.textContent!==glyph)b.textContent=glyph;if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);b.disabled=!!item.disabled;
  }
  refresh.disabled=busy||presence.state!=='shared';
 }
 refresh.onclick=async()=>{if(busy||!active)return;busy=true;update();const result=await presence.community('chairs');if(!active)return;busy=false;feedback.textContent=result.error||'Seating map updated.';update();};
 update();
 return {update,close(){active=false;}};
}
