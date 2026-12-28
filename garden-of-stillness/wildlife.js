// Exact original wing geometry and animation, rendered as five instanced draws.
// Transforms and random sequence are independent of camera; no animals removed.
export function createWildlife(T,scene,{geo,mat,range,rand,pick,ground}){
 const birdMat=mat(0xf8f0d7),tipMat=mat(0x55646a),butterflyMat=mat(0xffffff);
 birdMat.side=T.DoubleSide;butterflyMat.side=T.DoubleSide;
 function wingGeometry(w){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,w,.02,-.12,w*.82,0,.19,0,0,0,w*.82,0,.19,w*.22,0,.16],3));g.computeVertexNormals();return g;}
 const birds=[],butterflies=[];
 // Preserve the original seeded random call sequence exactly.
 for(let i=0;i<7;i++)birds.push({radius:range(37,70),h:range(9,18),a:range(0,6.28)});
 const palette=[0xf8d76b,0x9cbbef,0xf2a4ba,0xf5ebc9];
 for(let i=0;i<18;i++){const color=pick(palette),side=rand()<.5?-1:1;butterflies.push({color,x:side*range(10,18),z:range(-13,21),a:range(0,6.28)});}
 const make=(geometry,material,count,center,radius)=>{const mesh=new T.InstancedMesh(geometry,material,count);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.boundingSphere=new T.Sphere(new T.Vector3(...center),radius);scene.add(mesh);return mesh;};
 const birdL=make(wingGeometry(-.62),birdMat,7,[0,14,0],75),birdR=make(wingGeometry(.62),birdMat,7,[0,14,0],75),birdBody=make(geo.low,tipMat,7,[0,14,0],75);
 const flutterL=make(wingGeometry(-.12),butterflyMat,18,[0,3,4],30),flutterR=make(wingGeometry(.12),butterflyMat,18,[0,3,4],30);
 const color=new T.Color();butterflies.forEach((b,i)=>{color.set(b.color);flutterL.setColorAt(i,color);flutterR.setColorAt(i,color);});
 flutterL.instanceColor.needsUpdate=flutterR.instanceColor.needsUpdate=true;
 const meshes=[birdL,birdR,birdBody,flutterL,flutterR];
 const body=new T.Object3D(),piece=new T.Object3D(),matrix=new T.Matrix4();
 function wing(mesh,i,angle){piece.rotation.set(0,0,angle);piece.scale.set(1,1,1);piece.updateMatrix();mesh.setMatrixAt(i,matrix.multiplyMatrices(body.matrix,piece.matrix));}
 let visible=true;
 function update(t){
  if(!visible)return;
  birds.forEach((b,i)=>{const a=b.a+t*.08,flap=Math.sin(t*4+b.a)*.32;body.position.set(Math.cos(a)*b.radius,b.h+Math.sin(a*2)*.45,Math.sin(a)*b.radius);body.rotation.set(0,-a,0);body.updateMatrix();wing(birdL,i,flap);wing(birdR,i,-flap);piece.rotation.set(0,0,0);piece.scale.set(.10,.08,.17);piece.updateMatrix();birdBody.setMatrixAt(i,matrix.multiplyMatrices(body.matrix,piece.matrix));});
  butterflies.forEach((b,i)=>{const a=b.a+t*.7,x=b.x+Math.sin(a)*.6,z=b.z+Math.cos(a*.7)*.65,flap=Math.sin(t*13+b.a)*.75;body.position.set(x,ground(x,z)+.65+Math.sin(a*2)*.22,z);body.rotation.set(0,a,0);body.updateMatrix();wing(flutterL,i,flap);wing(flutterR,i,-flap);});
  for(const m of meshes)m.instanceMatrix.needsUpdate=true;
 }
 function setVisible(v,t=0){const next=!!v,showing=next&&!visible;visible=next;for(const m of meshes)m.visible=visible;if(showing)update(t);}
 update(0);
 return {update,setVisible,meshes,birds,butterflies,drawsBefore:57,drawsAfter:5};
}
