// Exact per-volume artwork packed into modest texture pages.
// Invisible original cover hit planes retain their distinct book IDs and
// location; only the visible rendering is merged.
import {surface,once} from './art/engine.js';
import {FINE} from './art/phone.js';
export const COVER_W=320,COVER_H=424,GUTTER=4,MAX_COLS=4,MAX_ROWS=4;
const CELL_W=COVER_W+2*GUTTER,CELL_H=COVER_H+2*GUTTER;
export function layoutCoverPages(count){
 if(!Number.isInteger(count)||count<0)throw new TypeError('Invalid cover count.');
 const pages=[];
 for(let start=0;start<count;start+=MAX_COLS*MAX_ROWS){
  const n=Math.min(MAX_COLS*MAX_ROWS,count-start),cols=Math.min(MAX_COLS,n),rows=Math.ceil(n/cols),width=cols*CELL_W,height=rows*CELL_H;
  const tiles=Array.from({length:n},(_,i)=>({index:start+i,x:i%cols*CELL_W+GUTTER,y:Math.floor(i/cols)*CELL_H+GUTTER}));
  pages.push({width,height,tiles});
 }
 return pages;
}
export function coverAtlasUV(page,tile,u,v){
 return [(tile.x+u*COVER_W)/page.width,1-(tile.y+(1-v)*COVER_H)/page.height];
}
export function createCoverAtlas(T,room,entries,drawCover,later=f=>f(),makeCanvas=()=>document.createElement('canvas')){
 const pages=layoutCoverPages(entries.length),draws=[],point=new T.Vector3();
 for(const page of pages){
  const canvas=makeCanvas();canvas.width=Math.round(page.width*FINE);canvas.height=Math.round(page.height*FINE);const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Cover artwork canvas unavailable.');if(FINE<1){ctx.scale(canvas.width/page.width,canvas.height/page.height);ctx.imageSmoothingQuality='high';}
  const positions=[],uvs=[],indices=[];
  for(const tile of page.tiles){
   const entry=entries[tile.index],proxy=entry.proxy;
   // Each original cover has flat-colored outer edges. Fill the small
   // surrounding gutter with that exact color to prevent neighboring bleed.
   later(()=>{ctx.fillStyle=entry.color;ctx.fillRect(tile.x-GUTTER,tile.y-GUTTER,CELL_W,CELL_H);ctx.drawImage(drawCover(entry),tile.x,tile.y,COVER_W,COVER_H);});
   proxy.updateMatrix();const geo=proxy.geometry,p=geo.attributes.position,uv=geo.attributes.uv,offset=positions.length/3;
   for(let k=0;k<p.count;k++){point.fromBufferAttribute(p,k).applyMatrix4(proxy.matrix);positions.push(point.x,point.y,point.z);uvs.push(...coverAtlasUV(page,tile,uv.getX(k),uv.getY(k)));}
   for(let k=0;k<geo.index.count;k++)indices.push(offset+geo.index.getX(k));
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.LinearFilter;texture.anisotropy=8;later(()=>{once(texture).needsUpdate=true;});
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,surface(new T.MeshStandardMaterial({map:texture,roughness:.52,side:T.FrontSide}),{key:'cover',gp:false,bump:0,code:'float au=smoothstep(.14,.40,diffuseColor.r-diffuseColor.b)*smoothstep(.16,.42,diffuseColor.g)*smoothstep(.02,.16,diffuseColor.r-diffuseColor.g);met=au*.55;rough=-au*.26;glow=diffuseColor.rgb*.42;'}));mesh.name='Scripture cover atlas';mesh.receiveShadow=false;room.add(mesh);draws.push(mesh);
 }
 return {draws,layout:pages,coverCount:entries.length};
}
