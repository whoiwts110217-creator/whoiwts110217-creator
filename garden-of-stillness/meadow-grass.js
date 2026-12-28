// Meadow grass: real blades that sway, only around the visitor, in one draw call.
// Mechanics from Poho 317 dist/world-3d.js drawGrass (one triangle a blade, tip sways in the
// vertex shader). Improved here: cells are recycled, so walking refills only the new edge
// instead of rebuilding every blade, and the edge shrinks away instead of popping.
export function createMeadowGrass(T,{height,allow=()=>true,color=null,radius=10,perMetre=30,tall=1,still=false,maxCellsPerFrame=60}={}){
 if(typeof height!=='function')throw new Error('height(x,z) is required');
 const R=Math.max(2,Math.round(radius)),S=R*2+1,N=Math.max(1,Math.round(perMetre)),V=S*S*N*3;
 const P=new Float32Array(V*3),C=new Float32Array(V*3),W=new Float32Array(V*4),normal=new Float32Array(V*3);
 for(let i=1;i<normal.length;i+=3)normal[i]=1;
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(P,3),col=new T.BufferAttribute(C,3),wind=new T.BufferAttribute(W,4);
 for(const a of [pos,col,wind])a.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('color',col);geo.setAttribute('blade',wind);geo.setAttribute('normal',new T.BufferAttribute(normal,3));
 const uniforms={grassTime:{value:0},grassFocus:{value:new T.Vector2()},grassRadius:{value:R},grassSway:{value:still?0:1}};
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);
  s.vertexShader='attribute vec4 blade;uniform float grassTime,grassRadius,grassSway;uniform vec2 grassFocus;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
	float grassKeep = 1. - smoothstep( .62, .98, distance( blade.xy, grassFocus ) / grassRadius );
	transformed = mix( vec3( blade.x, blade.z, blade.y ), transformed, grassKeep );
	transformed.xz += vec2( .8, .6 ) * blade.w * grassSway * grassKeep * ( sin( grassTime * 1.7 + blade.x * .55 + blade.y * .4 ) * .035 + sin( grassTime * 4.1 + blade.x * 2.3 ) * .012 );`)
   // Both faces of a blade take the ground's light, so it never flickers dark from behind.
   .replace('#include <beginnormal_vertex>','vec3 objectNormal = vec3( 0., 1., 0. );');
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection = 1.; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;');
 };
 material.customProgramCacheKey=()=>'meadow-grass-1';
 const mesh=new T.Mesh(geo,material);mesh.name='Meadow grass';mesh.frustumCulled=false;mesh.receiveShadow=true;
 const slots=new Array(S*S).fill(''),mod=(a,b)=>((a%b)+b)%b,tint=new T.Color();
 // Repeatable: the same spot always grows the same blades.
 const rand=(a,b,c)=>{let h=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(c,1274126177);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
 function fill(slot,cx,cz){
  let k=slot*N*3;
  for(let i=0;i<N;i++){
   const a=rand(cx,cz,i*3+1),b=rand(cx,cz,i*3+2),c=rand(cx,cz,i*3+3),x=cx+a,z=cz+b,ok=allow(x,z),y=ok?height(x,z)-.012:-999;
   // Clumps: some patches grow longer than others, so it reads as meadow and not as carpet.
   const patch=.55+.9*rand(cx>>1,cz>>1,7)*rand(cx,cz,11)+.25*rand(cx,cz,13);
   const high=(.085+.13*c)*patch*tall,w=(.011+.010*a)*(.7+.3*tall),ang=b*6.2832,dx=Math.cos(ang)*w,dz=Math.sin(ang)*w,lean=(c-.5)*.11;
   if(color)tint.set(color(x,z));else tint.set(0x83b85c);
   const t=.9+.25*a;
   for(let j=0;j<3;j++,k++){
    const tip=j===2,g=ok&&Number.isFinite(y)?1:0,sx=j===0?-1:1;
    P[k*3]=g?(tip?x+lean:x+dx*sx):0;P[k*3+1]=g?(tip?y+high:y):-999;P[k*3+2]=g?(tip?z+lean*.6:z+dz*sx):0;
    const m=tip?1.34*t:.78*t;C[k*3]=tint.r*m;C[k*3+1]=tint.g*m;C[k*3+2]=tint.b*m;
    W[k*4]=g?x:0;W[k*4+1]=g?z:0;W[k*4+2]=g?y:-999;W[k*4+3]=tip?1:0;
   }
  }
 }
 function touch(slot){const a=slot*N*3;pos.addUpdateRange?.(a*3,N*9);col.addUpdateRange?.(a*3,N*9);wind.addUpdateRange?.(a*4,N*12);}
 // Call each drawn frame with the visitor's position. Returns how many cells were refilled.
 function update(x,z,seconds){
  uniforms.grassTime.value=seconds;uniforms.grassFocus.value.set(x,z);if(!mesh.visible)return 0;
  const cx=Math.floor(x),cz=Math.floor(z);let n=0;
  for(const a of [pos,col,wind])a.clearUpdateRanges?.();
  for(let dz=-R;dz<=R&&n<maxCellsPerFrame;dz++)for(let dx=-R;dx<=R&&n<maxCellsPerFrame;dx++){
   const gx=cx+dx,gz=cz+dz,slot=mod(gx,S)+mod(gz,S)*S,key=gx+','+gz;
   if(slots[slot]===key)continue;slots[slot]=key;fill(slot,gx,gz);touch(slot);n++;
  }
  if(n)for(const a of [pos,col,wind])a.needsUpdate=true;return n;
 }
 return {mesh,update,blades:S*S*N,set still(v){uniforms.grassSway.value=v?0:1;},refresh(){slots.fill('');},dispose(){geo.dispose();material.dispose();mesh.removeFromParent();}};
}
