import * as T from './vendor/three.module.min.js';
import {patch as eyePatch} from './face-detail.js';
const sphere=new T.SphereGeometry(1,36,24),materials=new Map();
const mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.93}));return materials.get(c)};
const g=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p?.add(o);return o};
const b=(p,c,x,y,z,w,h,d)=>{const o=new T.Mesh(sphere,mat(c));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const paintMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
function irisGeo(coco){
 const geo=new T.SphereGeometry(1,28,20),a=geo.attributes.position,colors=[];
 for(let i=0;i<a.count;i++){const t=clamp((.60-a.getY(i))/1.6,0,1),c=new T.Color(coco?0x456785:0x42664b).lerp(new T.Color(coco?0x92b8d2:0x9fbd88),t*.90);colors.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));return geo;
}
const catEyes=[irisGeo(false),irisGeo(true)];

function shape(p,base,fn,x,y,z,w,h,d,kind='sphere'){
 const geo=kind==='leg'?new T.CapsuleGeometry(1,1.7,12,24):new T.SphereGeometry(1,48,32);
 const v=geo.attributes.position,colors=[];
 for(let i=0;i<v.count;i++){let xx=v.getX(i),yy=v.getY(i),zz=v.getZ(i);const c=fn(xx,yy,zz,new T.Color(base));colors.push(c.r,c.g,c.b);
  if(kind==='head'){v.setXYZ(i,xx*(1+.08*Math.exp(-((yy+.27)**2)/.15)-.05*Math.max(0,-yy-.65)),yy,zz*(1+.04*Math.exp(-((yy+.3)**2)/.14)));}
  if(kind==='leg'){const k=1+.14*smooth(-.5,-1.7,yy);v.setXYZ(i,xx*k,yy,zz*k+.20*smooth(-.6,-1.7,yy));}
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const o=new T.Mesh(geo,paintMat);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;
}
function curvedEar(){const s=new T.Shape();s.moveTo(-.09,0);s.quadraticCurveTo(-.09,.11,-.025,.19);s.quadraticCurveTo(0,.224,.025,.19);s.quadraticCurveTo(.09,.10,.09,0);s.quadraticCurveTo(0,-.035,-.09,0);return new T.ExtrudeGeometry(s,{depth:.052,bevelEnabled:true,bevelSegments:3,bevelSize:.029,bevelThickness:.020,steps:1,curveSegments:10}).translate(0,0,-.026)}
const earG=curvedEar();
function line(p,c,pts,r){const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),12,r,7,false),mat(c));p.add(o);return o;}
function tailMesh(p,coco){
 const curve=new T.CatmullRomCurve3([[0,0,0],[.025,.105,-.075],[.075,.235,-.142],[.165,.329,-.11],[.225,.34,-.02],[.232,.325,.025]].map(x=>new T.Vector3(...x)));
 const segments=32,rad=12,geo=new T.TubeGeometry(curve,segments,.053,rad,false),a=geo.attributes.position,colors=[];
 const base=new T.Color(coco?0xa7a8b2:0x805737),secondary=new T.Color(coco?0xfff4eb:0xae805a),v=new T.Vector3();
 for(let j=0;j<=segments;j++){const t=j/segments,pt=curve.getPointAt(t),width=(1-.18*t)*(1-.98*smooth(.93,1,t));
  const color=base.clone().lerp(secondary,coco?smooth(.69,.82,t):.65*smooth(.38,.72,Math.abs(Math.sin(t*12.5))));
  for(let k=0;k<=rad;k++){const i=j*(rad+1)+k;v.fromBufferAttribute(a,i).sub(pt).multiplyScalar(width).add(pt);a.setXYZ(i,v.x,v.y,v.z);colors.push(color.r,color.g,color.b);}
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const o=new T.Mesh(geo,paintMat);p.add(o);
}
export function petCat(id){
 const coco=id==='coco',fur=coco?0xfff4e9:0xdca574,patch=coco?0xaaa9b1:0x92613d,cream=coco?0xfff8f0:0xf5d4a5;
 const root=g(null),rig=g(root),head=g(rig,0,.414,.245),legs=[],eyes=[];
 const sh=b(root,0x56504a,0,.008,0,.28,.006,.44);sh.material=new T.MeshStandardMaterial({color:0x5b504b,opacity:.13,transparent:true,depthWrite:false});
 const creamC=new T.Color(cream),patchC=new T.Color(patch);
 // Single rounded chest/body with the coat pattern painted onto its surface.
 shape(rig,fur,(x,y,z,c)=>{
  const bib=smooth(.15,.65,z)*smooth(.12,.62,-y);c.lerp(creamC,bib*.88);
  if(!coco){let strip=(1-smooth(.12,.28,Math.abs(Math.sin(z*6.3))))*smooth(.25,.65,y);c.lerp(patchC,strip*.72);}
  return c;
 },0,.235,-.119,.208,.214,.349);
 // Four short tapered legs, smooth into the body, no separate ball-paws.
 for(const [x,z] of [[-.135,.13],[.135,.13],[-.132,-.275],[.132,-.275]]){
  const l=g(rig,x,.166,z);
  shape(l,fur,(x,y,z,c)=>c.lerp(creamC,smooth(.22,1.24,-y)),0,-.032,0,.068,.066,.080,'leg');legs.push(l);
 }
 // Sculpted kitten face: a single soft oval with cheeks and painted muzzle.
 shape(head,fur,(x,y,z,c)=>{
  const front=smooth(.12,.64,z),muzzle=front*smooth(.10,.48,-y)*smooth(.95,.28,Math.abs(x));
  c.lerp(creamC,muzzle*.96);
  const blush=Math.exp(-((Math.abs(x)-.61)**2/.075+(y+.38)**2/.07+(z-.73)**2/.16));c.lerp(new T.Color(0xf2a49b),blush*.57);
  if(coco){
   const px=(Math.abs(x)-.44)+.26*(y-.69);
   const field=(px/.25)**2+((y-.73)/.24)**2;
   c.lerp(patchC,(1-smooth(.68,1.22,field))*front);
  }else{
   let strips=0;for(const xx of [-.44,0,.44]){const line=(x-xx)+.21*Math.sign(xx)*(y-.68);strips+=1-smooth(.035,.11,Math.abs(line));}
   c.lerp(patchC,Math.min(1,strips)*front*smooth(.32,.58,y)*.92);
   const cheek=smooth(.58,.86,Math.abs(x))*(1-smooth(.028,.09,Math.min(Math.abs(y-.05),Math.abs(y+.16))))*smooth(.05,.48,z);
   c.lerp(patchC,cheek*.83);
  }
  return c;
 },0,0,0,.257,.221,.218,'head');
 const surface=(x,y)=>{const yy=y/.221,xx=x/(.257*(1+.08*Math.exp(-((yy+.27)**2)/.15)-.05*Math.max(0,-yy-.65)));return .218*Math.sqrt(Math.max(.014,1-xx*xx-yy*yy))*(1+.04*Math.exp(-((yy+.3)**2)/.14));};
 for(const d of [-1,1]){
  const e=g(head,d*.151,.151,-.018);e.rotation.z=-d*.27;e.rotation.y=d*.08;
  const outer=new T.Mesh(earG,mat(fur));outer.scale.set(.88,.87,.61);e.add(outer);
  const inner=new T.Mesh(earG,mat(coco?0xe5b3ae:0xd8a394));inner.scale.set(.62,.59,.25);inner.position.set(0,.011,.032);e.add(inner);
  // Simple round jewel eyes with a soft color gradient and just one warm glint.
  const E=g(head,d*.101,-.014,0),es=(x,y)=>surface(d*.101+x,-.014+y);
  const deep=new T.Color(coco?0x355a81:0x3c6548),pale=new T.Color(coco?0x83badc:0x8eb47b);
  eyePatch(E,es,0,0,.041,.042,(_,v)=>deep.clone().lerp(pale,clamp(.43-v*.52,0,.95)),{offset:.008});
  eyePatch(E,es,-.011,.015,.010,.011,()=>new T.Color(0xfff7eb),{offset:.013});
  eyes.push(E);
  for(let j=0;j<2;j++)line(head,coco?0xa89e99:0x87644c,[[d*.060,-.083-j*.018,.205],[d*.14,-.083-j*.024,.190],[d*.212,-.072-j*.032,.142]],.0025);
 }
 b(head,coco?0xad6669:0x9b5a49,0,-.079,.216,.022,.014,.013);
 line(head,0x906866,[[0,-.085,.230],[0,-.105,.223],[-.036,-.105,.216]],.0038);
 line(head,0x906866,[[0,-.105,.223],[.036,-.105,.216]],.0038);
 const tail=g(rig,0,.265,-.414);tailMesh(tail,coco);
 let t=0;
 function update(dt,{x=0,z=0,yaw=Math.PI,speed=0,interact=0,win=false,elevation=0}={}){
  t+=dt;root.position.set(x,elevation,z);root.rotation.y=Math.PI-yaw;
  const c=Math.sin(t*10),walk=Math.min(1,speed);
  rig.position.y=Math.abs(c)*.013*walk+Math.sin(t*2.3)*.004;
  head.rotation.z=.022*Math.sin(t*1.5)+interact*.13;head.rotation.x=-interact*.12+.015*Math.sin(t*2.2);
  head.position.y=.414+interact*.024;tail.rotation.y=Math.sin(t*2.2)*.12;tail.rotation.z=Math.sin(t*2.4)*.08+(win?.14:0);
  for(let i=0;i<4;i++)legs[i].rotation.x=Math.sin(t*9+(i%2?Math.PI:0)+(i>1?Math.PI:0))*walk*.37;
  const blink=t%4.4;for(const e of eyes)e.scale.y=win?.09:blink<.12?Math.max(.07,Math.abs(blink-.06)/.06):1;
 }
 return {root,update};
}
