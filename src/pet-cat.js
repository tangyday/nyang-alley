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
function tailMesh(p,coco,kind){
 const curve=new T.CatmullRomCurve3([[0,0,0],[.025,.105,-.075],[.075,.235,-.142],[.165,.329,-.11],[.225,.34,-.02],[.232,.325,.025]].map(x=>new T.Vector3(...x)));
 const segments=32,rad=12,geo=new T.TubeGeometry(curve,segments,.053,rad,false),a=geo.attributes.position,colors=[];
 const base=new T.Color(kind==='tuxedo'?0x48444b:kind==='gray'?0x8294a5:coco?0xa7a8b2:0x805737),secondary=new T.Color(kind==='tuxedo'?0x48444b:kind==='gray'?0x8f9eac:coco?0xfff4eb:0xae805a),v=new T.Vector3();
 for(let j=0;j<=segments;j++){const t=j/segments,pt=curve.getPointAt(t),width=(1-.18*t)*(1-.98*smooth(.93,1,t));
  const color=base.clone().lerp(secondary,coco?smooth(.69,.82,t):.65*smooth(.38,.72,Math.abs(Math.sin(t*12.5))));
  for(let k=0;k<=rad;k++){const i=j*(rad+1)+k;v.fromBufferAttribute(a,i).sub(pt).multiplyScalar(width).add(pt);a.setXYZ(i,v.x,v.y,v.z);colors.push(color.r,color.g,color.b);}
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const o=new T.Mesh(geo,paintMat);p.add(o);
}
export function petCat(id){
 const coco=id==='coco',tuxedo=id==='tuxedo',gray=id==='gray',custom=tuxedo||gray,fur=tuxedo?0x48434b:gray?0x8799aa:coco?0xfff4e9:0xdca574,patch=tuxedo?0x39363d:gray?0x687f94:coco?0xaaa9b1:0x92613d,cream=tuxedo?0xfff9ec:gray?0xb7c3cc:coco?0xfff8f0:0xf5d4a5;
 const root=g(null),rig=g(root),head=g(rig,0,.414,.245),legs=[],eyes=[];
 const sh=b(root,0x56504a,0,.008,0,.28,.006,.44);sh.material=new T.MeshStandardMaterial({color:0x5b504b,opacity:.13,transparent:true,depthWrite:false});
 const creamC=new T.Color(cream),patchC=new T.Color(patch);
 // Single rounded chest/body with the coat pattern painted onto its surface.
 const body=shape(rig,fur,(x,y,z,c)=>{
  const bib=smooth(.15,.65,z)*smooth(.12,.62,-y);c.lerp(creamC,bib*.88);
  if(tuxedo)c.lerp(creamC,smooth(.28,.73,z)*smooth(.80,.34,Math.abs(x))*.97);
  if(!coco&&!custom){let strip=(1-smooth(.12,.28,Math.abs(Math.sin(z*6.3))))*smooth(.25,.65,y);c.lerp(patchC,strip*.72);}
  return c;
 },0,.235,-.119,.208,.214,.349);
 // Four short tapered legs, smooth into the body, no separate ball-paws.
 for(const [x,z] of [[-.135,.13],[.135,.13],[-.132,-.275],[.132,-.275]]){
  const l=g(rig,x,.166,z);
  shape(l,fur,(x,y,z,c)=>c.lerp(creamC,tuxedo?smooth(.72,1.22,-y):gray?smooth(.32,1.24,-y)*.48:smooth(.22,1.24,-y)),0,-.032,0,.068,.066,.080,'leg');legs.push(l);
 }
 // Sculpted kitten face: a single soft oval with cheeks and painted muzzle.
 shape(head,fur,(x,y,z,c)=>{
  const front=smooth(.12,.64,z),muzzle=front*smooth(.10,.48,-y)*smooth(.95,.28,Math.abs(x));
  c.lerp(creamC,muzzle*(gray?.58:.96));
  if(tuxedo){const blaze=smooth(.39,.7,z)*smooth(.32,.10,Math.abs(x))*smooth(-.55,-.1,y)*smooth(.65,.42,y);c.lerp(creamC,Math.max(blaze,muzzle)*.97);}
  const blush=Math.exp(-((Math.abs(x)-.61)**2/.075+(y+.38)**2/.07+(z-.73)**2/.16));c.lerp(new T.Color(0xf2a49b),blush*(custom?.11:.57));
  if(coco){
   const px=(Math.abs(x)-.44)+.26*(y-.69);
   const field=(px/.25)**2+((y-.73)/.24)**2;
   c.lerp(patchC,(1-smooth(.68,1.22,field))*front);
  }else if(!custom){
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
  const inner=new T.Mesh(earG,mat(tuxedo?0xb18a95:gray?0xc6a8b7:coco?0xe5b3ae:0xd8a394));inner.scale.set(.62,.59,.25);inner.position.set(0,.011,.032);e.add(inner);
  // Simple round jewel eyes with a soft color gradient and just one warm glint.
  const E=g(head,d*.101,-.014,0),es=(x,y)=>surface(d*.101+x,-.014+y);
  const deep=new T.Color(custom?0x8a632d:coco?0x355a81:0x3c6548),pale=new T.Color(custom?0xd7bc59:coco?0x83badc:0x8eb47b);
  eyePatch(E,es,0,0,.041,.042,(_,v)=>deep.clone().lerp(pale,clamp(.43-v*.52,0,.95)),{offset:.008});
  eyePatch(E,es,-.011,.015,.010,.011,()=>new T.Color(0xfff7eb),{offset:.013});
  eyes.push(E);
  for(let j=0;j<2;j++)line(head,tuxedo?0xc6c2bf:gray?0x6e7b87:coco?0xa89e99:0x87644c,[[d*.060,-.083-j*.018,.205],[d*.14,-.083-j*.024,.190],[d*.212,-.072-j*.032,.142]],.0025);
 }
 b(head,tuxedo?0x85707a:gray?0x75717d:coco?0xad6669:0x9b5a49,0,-.079,.216,.022,.014,.013);
 line(head,0x906866,[[0,-.085,.230],[0,-.105,.223],[-.036,-.105,.216]],.0038);
 line(head,0x906866,[[0,-.105,.223],[.036,-.105,.216]],.0038);
 const tail=g(rig,0,.265,-.414);tailMesh(tail,coco,id);
 let t=0;
 function update(dt,{x=0,z=0,yaw=Math.PI,speed=0,interact=0,win=false,elevation=0,eat=0,play=0,careTime=0,sit=false}={}){
  t+=dt;root.position.set(x,elevation,z);root.rotation.y=Math.PI-yaw;
  const c=Math.sin(t*10),walk=Math.min(1,speed),s=sit?1:0;
  body.rotation.x=-.57*s;body.position.y=.235+.07*s;body.position.z=-.119-.055*s;
  rig.position.y=Math.abs(c)*.013*walk+Math.sin(t*2.3)*.004+play*.075*Math.max(0,Math.sin(careTime*8.5));
  head.rotation.z=.022*Math.sin(t*1.5)+interact*.13+play*Math.sin(careTime*5)*.12;
  head.rotation.x=-interact*.12+.015*Math.sin(t*2.2)+eat*(.71+.05*Math.sin(careTime*14))+play*.09;
  head.rotation.y=play*Math.sin(careTime*5.2)*.13;
  head.position.z=.245-.095*s;head.position.y=.414+.09*s+interact*.024-eat*(.18+.016*Math.sin(careTime*14));
  tail.rotation.y=Math.sin(t*(play>0?8:2.2))*(.12+.22*play);tail.rotation.z=Math.sin(t*2.4)*.08+(win?.14:0)+play*.13;
  for(let i=0;i<4;i++){legs[i].position.y=.166-(i>1?.065:.015)*s;legs[i].position.z=(i<2?.13:-.275)+(i<2?.025:.075)*s;legs[i].rotation.x=(i>1?-.70:0)*s+Math.sin(t*9+(i%2?Math.PI:0)+(i>1?Math.PI:0))*walk*.37+(i<2?-.10*eat-.53*play*Math.max(0,Math.sin(careTime*8.5+i*Math.PI)):0);}
  const blink=t%4.4;for(const e of eyes)e.scale.y=eat>.5?.16:win?.09:blink<.12?Math.max(.07,Math.abs(blink-.06)/.06):1;
 }
 return {root,update};
}


// Friendly short-legged dogs share the cats' actor contract while keeping
// canine proportions, a visibly projecting muzzle, different ears and tails.
function petDog(id){
 const shiba=id==='shiba',fur=shiba?0xd8a16b:0xf8f1e5,cream=shiba?0xffebca:0xfff9f3,shadow=shiba?0xba8352:0xe5dfd6;
 const root=g(null),rig=g(root),head=g(rig,0,.463,.235),legs=[],eyes=[];
 const sh=b(root,0x56504a,0,.008,0,.28,.006,.44);sh.material=new T.MeshStandardMaterial({color:0x5b504b,opacity:.13,transparent:true,depthWrite:false});
 const cr=new T.Color(cream);
 shape(rig,fur,(x,y,z,c)=>c.lerp(cr,smooth(.05,.57,-y)*.88+smooth(.32,.95,z)*.1),0,.254,-.12,.210,.230,.34);
 for(const [x,z] of [[-.135,.13],[.135,.13],[-.134,-.27],[.134,-.27]]){
  const leg=g(rig,x,.185,z);
  shape(leg,fur,(x,y,z,c)=>c.lerp(cr,smooth(.36,1.28,-y)*.97),0,-.040,0,.070,.073,.080,'leg');legs.push(leg);
 }
 shape(head,fur,(x,y,z,c)=>{
  const mask=smooth(.20,.73,z)*smooth(.02,.62,-y);
  c.lerp(cr,mask*.98);
  if(shiba){let eyebrow=Math.exp(-((Math.abs(x)-.41)**2/.030+(y-.24)**2/.025+(z-.83)**2/.074));c.lerp(cr,eyebrow*.85);}
  return c;
 },0,0,0,.254,.218,.214,'head');
 // A snout is a rounded, integrated capsule rather than a flat cat muzzle.
 b(head,cream,0,-.080,.185,.123,.091,.107);
 b(head,cream,0,-.124,.217,.085,.041,.068);
 b(head,0x594849,0,-.058,.268,.040,.027,.021);
 b(head,0x9c7770,-.011,-.048,.284,.013,.005,.004);
 line(head,0x856960,[[0,-.077,.284],[0,-.107,.286],[-.035,-.114,.276]],.004);
 line(head,0x856960,[[0,-.107,.286],[.035,-.114,.276]],.004);
 for(const d of [-1,1]){
  if(shiba){
   const e=g(head,d*.151,.141,-.022);e.rotation.z=-d*.18;e.rotation.y=d*.10;
   const outer=new T.Mesh(earG,mat(fur));outer.scale.set(.95,.91,.78);e.add(outer);
   const inner=new T.Mesh(earG,mat(0xd49b86));inner.scale.set(.60,.57,.32);inner.position.set(0,.018,.037);e.add(inner);
  }else{
   // Long, soft drop ears are smooth from crown to rounded ends.
   const e=g(head,d*.203,.029,-.025);e.rotation.z=d*.15;
   b(e,shadow,d*.013,-.047,0,.082,.157,.087);
   b(e,fur,d*.030,-.055,.015,.077,.148,.081);
  }
  const E=g(head,d*.105,.010,0);
  const surface=(x,y)=>{const xx=(d*.105+x)/.254,yy=(.010+y)/.218;return .214*Math.sqrt(Math.max(.014,1-xx*xx-yy*yy));};
  const deep=new T.Color(0x5d4235),pale=new T.Color(0x9b7655);
  eyePatch(E,surface,0,0,.037,.041,(_,v)=>deep.clone().lerp(pale,clamp(.35-v*.45,0,.72)),{offset:.009});
  eyePatch(E,surface,-.009,.014,.009,.010,()=>new T.Color(0xfff8eb),{offset:.014});eyes.push(E);
  // A small cheek tint adds expression without extra round geometry.
 }
 const tail=g(rig,0,.30,-.403);
 const points=shiba?[[0,0,0],[.012,.137,-.018],[.056,.250,.026],[.153,.267,.096],[.206,.206,.124],[.183,.143,.139]]:[[0,0,0],[.016,.121,-.047],[.056,.199,-.028],[.119,.25,.031],[.159,.223,.099]];
 const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),N=24,R=12,geo=new T.TubeGeometry(curve,N,shiba?.070:.081,R,false),pos=geo.attributes.position,colors=[],v=new T.Vector3();
 for(let j=0;j<=N;j++){const t=j/N,c=curve.getPointAt(t),w=(.80+.20*Math.sin(t*Math.PI))*(1-.98*smooth(.72,1,t)),col=new T.Color(fur).lerp(cr,smooth(.52,.95,t)*.85);
  for(let k=0;k<=R;k++){let i=j*(R+1)+k;v.fromBufferAttribute(pos,i).sub(c).multiplyScalar(w).add(c);pos.setXYZ(i,v.x,v.y,v.z);colors.push(col.r,col.g,col.b);}
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();tail.add(new T.Mesh(geo,paintMat));
 let t=0;
 function update(dt,{x=0,z=0,yaw=Math.PI,speed=0,interact=0,win=false,elevation=0,eat=0,play=0,careTime=0}={}){
  t+=dt;root.position.set(x,elevation,z);root.rotation.y=Math.PI-yaw;
  const c=Math.sin(t*10.4),walk=Math.min(1,speed);
  rig.position.y=Math.abs(c)*.015*walk+Math.sin(t*2.3)*.004+play*.09*Math.max(0,Math.sin(careTime*8));
  head.rotation.z=.028*Math.sin(t*1.7)+interact*.13+play*Math.sin(careTime*5)*.15;
  head.rotation.x=-interact*.11+.012*Math.sin(t*2.2)+eat*(.70+.05*Math.sin(careTime*14))+play*.10;
  head.rotation.y=play*Math.sin(careTime*5.2)*.15;
  head.position.y=.463+interact*.025-eat*(.20+.015*Math.sin(careTime*14));
  tail.rotation.y=Math.sin(t*(play>0?12:win?9:5.2))*(.17+.19*Number(win)+.30*play);tail.rotation.z=Math.sin(t*3.6)*.07+play*.10;
  for(let i=0;i<4;i++)legs[i].rotation.x=Math.sin(t*9.3+(i%2?Math.PI:0)+(i>1?Math.PI:0))*walk*.40+(i<2?-.14*eat-.44*play*Math.max(0,Math.sin(careTime*8+i*Math.PI)):0);
  const blink=t%4.5;for(const e of eyes)e.scale.y=eat>.5?.16:win?.09:blink<.12?Math.max(.07,Math.abs(blink-.06)/.06):1;
 }
 return {root,update};
}
export function petModel(type){return type==='shiba'||type==='white-dog'?petDog(type):petCat(['coco','nana','tuxedo','gray'].includes(type)?type:'coco')}
