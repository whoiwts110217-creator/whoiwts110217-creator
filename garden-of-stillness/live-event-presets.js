// Fixed invitations only. No user-supplied text, commands or theological claims.
export const LIVE_EVENT_PRESETS=Object.freeze({
 'quiet-reflection':Object.freeze({id:'quiet-reflection',title:'Quiet reflection',description:'An optional quiet moment for prayer, reading or simply resting. You can join without saying anything.',place:'Church or wherever you are comfortable',join:'Open quiet prayer',duration:900}),
 'fellowship-pie':Object.freeze({id:'fellowship-pie',title:'Fellowship pie',description:'Enjoy a virtual slice of pie, and greet other visitors if you feel like it. No cost or score.',place:'Fellowship table in the garden',join:'Open fellowship activities',duration:1200}),
 'scripture-jogging':Object.freeze({id:'scripture-jogging',title:'Scripture jogging',description:'Try the existing optional Scripture trail, or cheer others on. Walking and skipping questions are welcome.',place:'Garden jogging trail',join:'Open Scripture trail options',duration:1800})
});
export function isLiveEventPreset(id){return typeof id==='string'&&Object.hasOwn(LIVE_EVENT_PRESETS,id);}
