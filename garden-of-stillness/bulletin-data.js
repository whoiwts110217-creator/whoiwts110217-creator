// Fixed choices only: never render or accept visitor-supplied text.
// Group participation is voluntary and does not represent faith or spiritual worth.
export const BULLETIN_POINT=Object.freeze({x:9.65,z:14.8,r:2.6});
export const BULLETIN_ACTIVITY=Object.freeze([
 {title:'Garden walk',place:'Church entrance',x:0,z:16,description:'Explore the gardens together at a comfortable pace.'},
 {title:'Share a slice of pie',place:'Fellowship pie table',x:7.2,z:15.15,description:'Meet by the refreshments for a friendly break.'},
 {title:'Read Scripture together',place:'Church entrance',x:0,z:16,description:'Meet here before heading to the library to read quietly.'},
 {title:'Quiet prayer gathering',place:'Church entrance',x:0,z:16,description:'Pray or sit quietly, without pressure to participate.'},
 {title:'Scripture trail practice',place:'Church entrance',x:0,z:16,description:'Explore and practice the optional jogging questions.'},
 {title:'Listen to worship',place:'Church entrance',x:0,z:16,description:'Meet at the entrance, then choose a place to listen inside.'}
].map(Object.freeze));
export const BULLETIN_TTL=20*60*1000,BULLETIN_LIMIT=24,BULLETIN_CAPACITY=8;
