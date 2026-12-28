// Stable boot contract across releases. This script is deliberately unversioned.
(async function(){
 const entry=document.currentScript?.dataset.entry,load=document.getElementById('load'),msg=document.getElementById('loadText');
 if(!entry||!load||!msg)return;
 try{await import(entry);try{sessionStorage.removeItem('garden-load-retry');}catch{}}
 catch(error){
   // Only initial module failures are recoverable; never erase local settings/progress.
   if(msg.textContent!=='Preparing the island…')return;
   let retried=true;try{retried=sessionStorage.getItem('garden-load-retry')===entry;if(!retried)sessionStorage.setItem('garden-load-retry',entry);}catch{}
   if(!retried){try{const r=await fetch('/api/release',{cache:'no-store'}),d=await r.json();if(r.ok&&typeof d.release==='string'&&!entry.includes('/release/'+d.release+'/')){location.replace('/');return;}}catch{}}
   msg.textContent='The island could not finish loading. Your saved progress is safe. Please try again.';
   const button=document.createElement('button');button.textContent='Try again';button.onclick=()=>{try{sessionStorage.removeItem('garden-load-retry');}catch{}location.reload();};load.append(button);import(new URL('./plain-reader.js',new URL(entry,location.href)).href).then(r=>r.openPlainReader(load)).catch(()=>{});
   console.error('Garden startup failed',error?.message||String(error));
 }
})();
