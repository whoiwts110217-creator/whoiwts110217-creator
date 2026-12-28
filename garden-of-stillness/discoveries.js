// Original artistic garden stones point to exact, unchanged KJV verses.
// Discovery is a personal exploration record, never a spiritual ranking.
export const DISCOVERIES=Object.freeze([
 {id:'creation',name:'The creation stone',label:'IN THE BEGINNING',book:0,chapter:1,verse:1,ref:'Genesis 1:1',x:2.25,z:38,yaw:-Math.PI/2,clue:'The long path toward the church',description:'This small carved stone is an artistic reminder of the opening words of Genesis.'},
 {id:'seed',name:'The mustard seed',label:'A LITTLE SEED',book:39,chapter:13,verse:31,ref:'Matthew 13:31',x:-2.25,z:51,yaw:Math.PI/2,clue:'Among the southern woodland paths',description:'A tiny seed relief recalls the parable Jesus tells in Matthew. Read the next verse for the whole image.'},
 {id:'waters',name:'A place of quiet waters',label:'STILL WATERS',book:18,chapter:23,verse:2,ref:'Psalm 23:2',x:2.25,z:66,yaw:-Math.PI/2,clue:'Near the southern shore',description:'A carved wave invites a pause. The image points to the Psalm, not to a claim about the island water.'},
 {id:'olive',name:'The olive leaf',label:'THE OLIVE LEAF',book:0,chapter:8,verse:11,ref:'Genesis 8:11',x:43,z:3.35,yaw:Math.PI,clue:'Follow the eastern path',description:'An olive leaf is the image chosen here to recall the dove returning to Noah.'},
 {id:'shepherd',name:'The shepherd’s search',label:'THE LOST SHEEP',book:41,chapter:15,verse:4,ref:'Luke 15:4',x:-43,z:-3.35,yaw:0,clue:'Follow the western path',description:'A shepherd’s staff relief points to the lost sheep parable. The marker is a creative garden detail.'},
 {id:'light',name:'Light in darkness',label:'THE LIGHT',book:42,chapter:1,verse:5,ref:'John 1:5',x:1.95,z:-38,yaw:-Math.PI/2,clue:'Behind the church, toward the forest',description:'A little lantern motif is an invitation to read the opening of the Gospel of John.'},
 {id:'living',name:'The living water stone',label:'LIVING WATER',book:42,chapter:4,verse:14,ref:'John 4:14',x:-1.95,z:-52,yaw:Math.PI/2,clue:'Along the northern woodland trail',description:'The carved well motif recalls Jesus speaking to the woman at the well. Read the whole passage in John 4.'},
 {id:'renewal',name:'The promise of renewal',label:'A NEW EARTH',book:65,chapter:21,verse:1,ref:'Revelation 21:1',x:1.95,z:-66,yaw:-Math.PI/2,clue:'The northern edge of the forest',description:'A small star and horizon relief point toward the vision in Revelation. The island’s scenery is fictional artwork.'}
]);
export const DISCOVERY_IDS=Object.freeze(DISCOVERIES.map(d=>d.id));
export function normalizeDiscoveries(raw){return DISCOVERY_IDS.filter(id=>Array.isArray(raw)&&raw.includes(id));}
export function discoveryInspections(){return DISCOVERIES.map(d=>({...d,r:1.65,kind:'discovery'}));}
export function discoveryBounds(d){return {x1:d.x-.24,x2:d.x+.24,z1:d.z-.24,z2:d.z+.24};}
export function buildDiscoveries({ground,inst,geo,materials:m,solid,plaque,base=1}){
 for(const [i,d] of DISCOVERIES.entries()){
  const h=ground(d.x,d.z),yaw=d.yaw,fx=Math.sin(yaw),fz=Math.cos(yaw);
  // The modest pedestal sits entirely outside the central walking lane.
  inst(geo.box,m.darkstone,d.x,h+.11,d.z,.43,.50,.43,0,0,0,0xafa69a,true);
  inst(geo.box,m.trim,d.x,h+.42,d.z,.34,.27,.34,0,0,0,0xd0c4a8,true);
  inst(geo.box,m.darkstone,d.x,h+.62,d.z,.45,.16,.45,0,0,0,0xa8a18f,true);
  inst(geo.box,m.gold,d.x,h+.72,d.z,.36,.040,.36,0,0,0,0xb49b5d,false);
  // Gold inset on the inward-facing side; the actual verse is readable in the existing Inspect panel.
  const add=(g,ma,xx,yy,zz,sx,sy,sz,ry=0,rx=0,rz=0,col=null)=>inst(g,ma,d.x+xx,h+yy,d.z+zz,sx,sy,sz,ry,rx,rz,col,false);
  // Distinct, small tactile-looking relief details (original, not sacred relics).
  if(i===0||i===7){for(let k=0;k<5;k++){let a=k*Math.PI*2/5;add(geo.petal,m.gold,Math.cos(a)*.065,.79,Math.sin(a)*.065,.052,.07,.052,0,0,a);}}
  else if(i===1){for(let k=0;k<3;k++)add(geo.sphere,m.gold,(k-1)*.07,.78,k%2*.05,.027,.035,.027);}
  else if(i===2){for(let k=0;k<3;k++)add(geo.box,m.white,0,.77+k*.012,(k-1)*.065,.23,.017,.025,0,0,0,0x87a8c3);}
  else if(i===3){add(geo.box,m.darkwood,0,.78,0,.025,.035,.20,Math.PI/4);for(let k of [-1,1])add(geo.low,m.leaf,k*.065,.80,k*.045,.095,.025,.045,k*.65,0,0,0x659457);}
  else if(i===4){add(geo.box,m.darkwood,0,.86,0,.025,.25,.025);for(let k=0;k<5;k++){let a=k*Math.PI/4;add(geo.sphere,m.gold,.045+Math.cos(a)*.06,.98+Math.sin(a)*.06,0,.019,.019,.019);}}
  else if(i===5){add(geo.cyl,m.gold,0,.79,0,.075,.075,.075);add(geo.sphere,m.flame,0,.85,0,.04,.09,.04);}
  else if(i===6){for(let k=0;k<8;k++){let a=k*Math.PI/4;add(geo.box,m.trim,Math.cos(a)*.088,.81,Math.sin(a)*.088,.088,.12,.05,-a);}}
  const motif=[['✧','·'],['·','✧'],['≈','·'],['❧','·'],['✝','·'],['✦','·'],['≈','✦'],['✧','✦']][i];
  plaque(d.x+fx*.231,h-base+.56,d.z+fz*.231,.40,.29,[d.label,motif.join(' ')],yaw);
  const b=discoveryBounds(d);solid(b.x1,b.x2,b.z1,b.z2);
 }
}
