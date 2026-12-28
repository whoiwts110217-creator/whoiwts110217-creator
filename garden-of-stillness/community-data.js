// Shared, user-safe phrase catalog. No arbitrary text, names, URLs or personal prayer details leave the browser.
export const PHRASE_GROUPS=[
 {name:'Welcome',lines:['Hello!','Welcome to the garden.','Peace be with you.','Good to see you.','Make yourself at home.','Everyone is welcome.','Glad you are here.','Feel free to explore.','Happy to meet you.','Take your time.']},
 {name:'Fellowship',lines:['Would you like to walk together?','Let’s meet by the church.','Let’s sit together.','Let’s meet in the garden.','There is room for you.','Thank you for joining us.','Want to explore the library?','Let’s enjoy the quiet.','I’m happy to share this space.','See you around the island.']},
 {name:'Prayer',lines:['Amen.','May we have peace.','I’m taking a quiet moment.','May we grow in wisdom.','May we show kindness today.','May we have courage.','May we be patient with one another.','May we be grateful.','I’m praying silently.','You are welcome to pray or simply rest.']},
 {name:'Encouragement',lines:['You are welcome here.','One step at a time.','Keep going at your own pace.','Be kind to yourself.','There is hope.','Thank you for your kindness.','I appreciate you.','I hope you find rest.','Let’s encourage one another.','Have a peaceful day.']},
 {name:'Scripture',lines:['Let’s read together.','I’m visiting the library.','I’m reading the Gospels.','I’m reading the Psalms.','I’m reading Proverbs.','I’m reflecting on love.','I’m reflecting on wisdom.','I’m reflecting on gratitude.','Let’s read the context.','Take a moment to reflect.']},
 {name:'Worship',lines:['I’m listening to the music.','Let’s enjoy the worship space.','Music is optional here.','I’m taking a seat.','Let’s applaud with kindness.','I’m enjoying the quiet.','Let’s leave space for others.','I’m standing near the stage.','Feel free to join us.','May our time together bring peace.']},
 {name:'Hospitality',lines:['Would you like some virtual pie?','Enjoy a slice.','Help yourself.','There’s a seat available.','Let’s gather around the table.','Thank you for sharing.','I’m taking a break.','Let’s meet at the refreshments.','Let’s keep the paths clear.','I’m going for a walk.']},
 {name:'Practical help',lines:['The library is downstairs.','The church is at the center.','The map can help you explore.','You can sit on an available chair.','You can open a book from its cover.','Your bookmarks stay on your device.','The garden benches are outside.','The stage is inside the church.','We can move chairs to marked spaces.','Take any route you prefer.']},
 {name:'Respect & safety',lines:['No pressure to participate.','Quiet is welcome here.','Let’s give each other room.','Please keep the aisle clear.','I prefer to explore alone for now.','I’m taking some time to read.','Let’s respect everyone’s choices.','Let’s keep the conversation kind.','Thank you for understanding.','I’m going to mute chat for a while.']},
 {name:'Farewell',lines:['Thank you for spending time here.','See you next time.','Have a blessed day.','Peace on your journey.','Take care.','Thank you for helping.','I’m heading back outside.','I’m returning to the church.','I’m going to rest.','Goodbye, friends.']}
];
export const PHRASES=PHRASE_GROUPS.flatMap(g=>g.lines);
export const EMOTES=[
 {id:'wave',name:'Wave hello',seconds:4,group:'Fellowship'},
 {id:'nod',name:'Nod',seconds:3,group:'Fellowship'},
 {id:'bow',name:'Respectful bow',seconds:4,group:'Fellowship'},
 {id:'greeting',name:'Open-handed greeting',seconds:4,group:'Fellowship'},
 {id:'pray',name:'Pray quietly',seconds:25,group:'Prayer'},
 {id:'kneel',name:'Kneel in prayer',seconds:25,group:'Prayer'},
 {id:'hands',name:'Raise hands gently',seconds:12,group:'Worship'},
 {id:'clap',name:'Clap',seconds:5,group:'Worship'},
 {id:'dance',name:'Joyful dance',seconds:12,group:'Worship'},
 {id:'sing',name:'Sing along (silent emote)',seconds:12,group:'Worship'},
 {id:'thank',name:'Thank you',seconds:4,group:'Fellowship'},
 {id:'heart',name:'Hand over heart',seconds:6,group:'Reflection'},
 {id:'breathe',name:'Breathe and pause',seconds:15,group:'Reflection'},
 {id:'listen',name:'Listen',seconds:15,group:'Reflection'},
 {id:'read',name:'Read quietly',seconds:15,group:'Reflection'},
 {id:'eat',name:'Enjoy a slice of virtual pie',seconds:10,group:'Hospitality'},
 {id:'rest',name:'Rest',seconds:15,group:'Reflection'}
];
export const EMOTE_BY_ID=Object.freeze(Object.assign(Object.create(null),Object.fromEntries(EMOTES.map(e=>[e.id,e]))));
export const SLOT_X=[-5.25,-4.32,-3.39,-2.46,-1.53,1.53,2.46,3.39,4.12],SLOT_Z=[8.65,7.25,5.85,4.45,3.05,1.65,.25,-1.15,-2.55,-3.95];
export const CHAIR_SLOTS=SLOT_Z.flatMap((z,r)=>SLOT_X.map((x,c)=>({id:r*SLOT_X.length+c,x,z})));
export const DEFAULT_CHAIRS=Array.from({length:48},(_,i)=>({id:i,slot:Math.floor(i/6)*SLOT_X.length+[1,2,3,6,7,8][i%6],orientation:0,rev:0}));
export const CHAIR_COUNT=DEFAULT_CHAIRS.length;
export function chairAt(c){const slot=CHAIR_SLOTS[c?.slot];if(!slot||!Number.isInteger(c.id)||!Number.isInteger(c.orientation)||c.orientation<0||c.orientation>3)return null;return {...c,x:slot.x,z:slot.z,yaw:c.orientation*Math.PI/2};}
export function chairNear(p,c,max=2.1){const a=chairAt(c);return !!a&&p?.level==='upper'&&Math.hypot(p.x-a.x,p.z-a.z)<=max;}
export function validMove(id,slot,orientation){return Number.isInteger(id)&&id>=0&&id<CHAIR_COUNT&&Number.isInteger(slot)&&!!CHAIR_SLOTS[slot]&&Number.isInteger(orientation)&&orientation>=0&&orientation<=3;}
