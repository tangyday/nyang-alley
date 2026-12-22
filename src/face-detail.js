import * as T from './vendor/three.module.min.js';
// Thin painted relief, conforming to the sculpted face instead of protruding eyeballs.
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide});
const color=(c)=>new T.Color(c);
export function patch(parent,surface,x,y,rx,ry,paint,{offset=.005,almond=0,tilt=0}={}){
 const v=[],c=[],indices=[],N=48,R=8;
 for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){
  const t=i/N*Math.PI*2,r=j/R,u=r*Math.cos(t),w=r*Math.sin(t)*(1-almond*Math.abs(Math.cos(t))**1.5);
  const xx=x+rx*u,yy=y+ry*w+tilt*u;
  v.push(xx,yy,surface(xx,yy)+offset);const col=paint(u,w,r);c.push(col.r,col.g,col.b);
  if(j<R&&i<N){const a=j*(N+1)+i,b=a+N+1;indices.push(a,b,a+1,b,b+1,a+1)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,material);parent.add(mesh);return mesh;
}
export function storyEye(parent,surface,x,y,w,h,{tone=0x6b4132,light=0xc48f72,ink=0x492b24,side=1}={}){
 const eye=new T.Group();eye.position.set(x,y,0);parent.add(eye);
 const s=(u,v)=>surface(x+u,y+v),tilt=side*.006;
 // Soft dark upper eyelid, fine warm rim, and a narrow milk-white corner.
 patch(eye,s,0,0,w,h,(_,v)=>color(ink).lerp(color(light),Math.max(0,-v)*.78),{offset:.007,almond:.37,tilt});
 patch(eye,s,0,-h*.065,w*.965,h*.90,()=>color(0xfff6e9),{offset:.010,almond:.34,tilt});
 let ix=-side*w*.10;
 patch(eye,s,ix,0,w*.75,h*.86,(_,v)=>color(ink).lerp(color(light),Math.max(0,Math.min(1,.48-v*.66))),{offset:.013});
 patch(eye,s,ix,h*.10,w*.40,h*.55,(_,v)=>color(ink).lerp(color(tone),Math.max(0,-v)*.45),{offset:.016});
 patch(eye,s,ix-w*.27,h*.37,w*.19,h*.20,()=>color(0xfff7e8),{offset:.020});
 patch(eye,s,ix+w*.29,-h*.45,w*.075,h*.085,()=>color(0xffe2bf),{offset:.020});
 return eye;
}
