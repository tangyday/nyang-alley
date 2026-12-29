import {buildBeach,buildBakery} from './expansion-scenes.js';
import {buildParkScene} from './park-scene.js';
import {AREA_INFO,AREAS,JOBS,PLOTS,CROPS,FISH_SPOT} from './life.js';
import * as T from './vendor/three.module.min.js';
import {makeHero} from './classic-hero.js';
import {petModel} from './pet-cat.js';
import {safeRoom,rugColors,bedColors,wallColors,floorColors,petNames,petTypes,sofaColors,extraNames,gardenNames,roomSeats,cafeRestSlots,roomItemVisible,bowlColors,roomFloor,kitchenNames,ROOM_LAYOUT,roomObstacle,obstacleBlocks,STAIRS,expansionRestSlots} from './decor.js';

export {T};
const gBox=new T.BoxGeometry(1,1,1), gBall=new T.SphereGeometry(.5,16,10), gCone=new T.ConeGeometry(.5,1,12), gRound=new T.CylinderGeometry(.5,.5,1,12), gRing=new T.TorusGeometry(.5,.082,6,20);
const matCache=new Map();
const color=(hex,glow=0)=>{const key=hex+':'+glow;if(!matCache.has(key))matCache.set(key,new T.MeshStandardMaterial({color:hex,roughness:.82,emissive:glow?hex:0x000000,emissiveIntensity:glow}));return matCache.get(key)};
function piece(p,g,hex,x,y,z,w,h,d,glow=0){
 const m=new T.Mesh(g,color(hex,glow));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;
}
const box=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gBox,c,x,y,z,w,h,d,e);
const ball=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gBall,c,x,y,z,w,h,d,e);
const cone=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gCone,c,x,y,z,w,h,d,e);
const round=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gRound,c,x,y,z,w,h,d,e);
const ring=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gRing,c,x,y,z,w,h,d,e);
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
function bend(p,c,a,b,r){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),diff=B.clone().sub(A),mid=A.clone().add(B).multiplyScalar(.5);
 const m=round(p,c,mid.x,mid.y,mid.z,r*2,diff.length(),r*2);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),diff.normalize());return m;
}
const snow=0xf5f8fb,pine=0x437366,deep=0x204c47,lightPine=0x518879,red=0xbe4855,cream=0xffefe0,gold=0xf8c87c,wood=0x785358,lightWood=0xb98574;
const holly=[red,gold,0x96dac5,0xd38aa0,0xb0cbe7];
function starGeom(){
 const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.22:.49;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(!i)s.moveTo(x,y);else s.lineTo(x,y)}s.closePath();
 return new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.035,bevelThickness:.022,bevelSegments:1,steps:1,curveSegments:1});
}
const starG=starGeom(), star=(p,x,y,z,size,on=true)=>piece(p,starG,on?gold:0xb19b7e,x,y,z,size,size,size,on?.34:0);
function santaHat(p,y,x=0){
 const h=group(p,x,y,0);h.rotation.z=-.17;
 ball(h,cream,0,0,0,.72,.18,.69);cone(h,red,.018,.29,0,.62,.59,.62).rotation.z=.18;
 ball(h,red,-.12,.45,.02,.38,.31,.39);ball(h,cream,-.236,.565,.032,.21,.218,.213);return h;
}
function cat(parent,isNana=false){
 const actor=makeHero(T,isNana?'nana':'coco',false,true);
 actor.root.scale.setScalar(isNana?1.31:1.39);
 parent.add(actor.root);
 return actor;
}
function animateCat(c,dt,moving=false,win=false){
 const {x,z}=c.root.position;
 c.update(dt,{x,z,yaw:Math.PI-c.root.rotation.y,speed:moving?3.56:0,win});
}
function sleigh(p,x,z){
 const a=group(p,x,0,z),brass=0xd89955;
 box(a,0x8a4754,0,.45,0,2.21,.34,1.08);
 for(const zz of [-.64,.64]){
  box(a,brass,-.014,.135,zz,2.48,.135,.108);
  for(const xx of [-.69,.67])bend(a,brass,[xx,.17,zz],[xx,.45,zz],.07);
  const r=ring(a,brass,1.235,.355,zz,.54,.54,.64,.05);r.rotation.y=0;
  box(a,red,-.137,.773,zz*.83,1.92,.559,.128);
  box(a,cream,-.137,1.06,zz*.83,1.94,.075,.145);
  star(a,-.134,.82,zz+.08,.235);
 }
 box(a,red,-1.0,.979,0,.185,.94,1.18).rotation.z=.1;
 box(a,cream,-1.016,1.459,0,.229,.092,1.19);
 ball(a,0x693e49,-.65,.69,0,.63,.24,.89);
 gift(a,.1,.65,.1,.62,0x79a694);gift(a,.49,.65,-.23,.48,0xb47a92);
 return a;
}
function gift(p,x,y,z,s,hue,band=cream){
 const q=group(p,x,y,z);
 box(q,hue,0,s*.45,0,s,s*.9,s*.92);
 box(q,hue,0,s*.87,0,s*1.05,s*.15,s*.97);
 box(q,band,0,s*.48,0,s*.18,s*.97,s*.985);
 box(q,band,0,s*.48,0,s*1.066,s*.98,s*.16);
 ball(q,band,s*.105,s*1.01,0,s*.28,s*.13,s*.18).rotation.z=.43;
 ball(q,band,-s*.105,s*1.01,0,s*.28,s*.13,s*.18).rotation.z=-.43;
 ball(q,gold,0,s*.999,0,s*.13,s*.13,s*.16);
 return q;
}
// Lathed, scalloped branch skirts read as foliage instead of stacked cones.
function skirt(snowCap=false){
 const profile=snowCap?[[0,1.02],[.09,.97],[.22,.79],[.39,.53],[.53,.32],[.72,.16],[.86,.084],[.94,.075],[.95,.117],[.80,.176],[0,.169]]:
 [[0,1.03],[.09,1],[.22,.84],[.39,.60],[.55,.39],[.72,.245],[.88,.174],[1,.150],[.97,.105],[.73,.057],[.37,.10],[0,.18]];
 const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24);
 const a=g.attributes.position;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=Math.hypot(x,z),ang=Math.atan2(z,x);
  const scallop=Math.cos(ang*8),fac=1+Math.min(r,1)*(.053*scallop+.021*Math.sin(ang*3));
  a.setXYZ(i,x*fac,y+(snowCap?.026:.049)*scallop*r*r,z*fac);
 }
 // Lathe is defined from bottom up for outward normals; flip our top-down profile.
 const ix=g.index;for(let i=0;i<ix.count;i+=3){const b=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,b)}
 g.computeVertexNormals();return g;
}
const firLeaves=skirt(),firFrost=skirt(true);
function fir(p,x,z,s=1,decor=false,illum=null){
 const q=group(p,x,0,z);q.scale.setScalar(s);
 ball(q,0xbacbd1,.09,.024,.075,1.76,.039,1.13);
 round(q,0x79544a,0,.349,0,.37,.70,.37);
 for(let k=0;k<4;k++){
  const y=.51+k*.595,r=1.19-k*.225,h=1.18-k*.10;
  const leaves=piece(q,firLeaves,[0x305e53,0x386d59,0x4f8167,0x5b9072][k],0,y,0,r,h,r);
  leaves.rotation.y=.22*k;
  if(!decor){
   const frost=piece(q,firFrost,[0xd2e4e8,0xddebf0,0xecf5f6,0xf7fbfa][k],0,y+.084,0,r*.89,h,r*.89);
   frost.rotation.y=leaves.rotation.y;
  }else{
   const count=k>1?7:10;
   for(let i=0;i<count;i++){
    const a=(i+.31*k)*Math.PI*2/count,rr=r*.899,yy=y+.20+Math.sin(i*1.53)*.05;
    ball(q,holly[(i+k*2)%holly.length],Math.cos(a)*rr,yy,Math.sin(a)*rr,.179,.184,.179,.15);
    if(i%2===0){
     const bulb=ball(q,illum?0xbea58e:0xffdca9,Math.cos(a+.28)*rr*.88,yy+.145,Math.sin(a+.28)*rr*.88,.090,.090,.090,illum?0:.60);
     if(illum){const [x,y,z]=bulb.position.toArray();illum.push({bulb,k,halo:glowOrb(q,x,y,z,.42,0xffd590)})}
    }
   }
  }
 }
 return q;
}
// Soft halos and light pools use the same radial data on both renderers.
const lightTex=(()=>{
 const n=48,rgba=new Uint8Array(n*n*4);
 for(let i=0;i<n*n;i++){
  const r=Math.hypot((i%n/(n-1)-.5)*2,(Math.floor(i/n)/(n-1)-.5)*2);
  rgba[i*4]=rgba[i*4+1]=rgba[i*4+2]=255;
  rgba[i*4+3]=Math.round(255*Math.max(0,1-r)**2.5);
 }
 const tex=new T.DataTexture(rgba,n,n);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
})();
const poolPlane=new T.PlaneGeometry(1,1,15,15);poolPlane.type='SoftLightPool';
function glowOrb(p,x,y,z,width,hex){
 const o=new T.Sprite(new T.SpriteMaterial({color:hex,map:lightTex,opacity:0,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 o.position.set(x,y,z);o.scale.set(width,width,1);o.visible=false;o.userData.holidayGlow=true;p.add(o);return o;
}
function lightPool(p,x,z,w,d,tone){
 const o=new T.Mesh(poolPlane,new T.MeshBasicMaterial({map:lightTex,color:tone,opacity:0,transparent:true,depthWrite:false,toneMapped:false}));
 o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);o.position.set(x,.061,z);o.visible=false;o.renderOrder=1;p.add(o);return o;
}
function strength(o,a){
 o.visible=a>.012;if(o.visible)o.material.opacity=a;
}
const ease=(value,a,b)=>{const t=T.MathUtils.clamp((value-a)/(b-a),0,1);return t*t*(3-2*t)};
function holidayPoint(p,x,y,z,tone,distance){
 const q=new T.PointLight(tone,0,distance,1.55);q.position.set(x,y,z);p.add(q);return q;
}
function lantern(p,x,z,show){
 const q=group(p,x,0,z);
 cushion(q,0x524a63,0,.083,0,.22,.16,.23);
 round(q,0x746075,0,.346,0,.078,.52,.078);
 cushion(q,0x6c5369,0,.617,0,.238,.087,.239);
 const glass=cushion(q,0x685e79,0,.777,0,.184,.244,.184);glass.userData.animated=true;
 for(const dx of [-.094,.094])for(const dz of [-.094,.094])round(q,0x6e5668,dx,.785,dz,.028,.269,.028);
 cushion(q,0x6e586c,0,.920,0,.258,.073,.262);
 ball(q,0xe5eaf2,-.027,.965,.024,.213,.077,.20);
 const halo=glowOrb(q,0,.79,.133,1.32,0xffb977),pool=lightPool(p,x,z,1.94,1.53,0xffbd7c);
 show.push({glass,halo,pool,z,x});
}
function flightTrail(scene,lanes,archStar){
 const archGlow=glowOrb(scene,.48,2.98,-5.98,1.66,0xf9bd6d);
 const torchNear=holidayPoint(scene,0,.88,.10,0xffbf78,5),torchFar=holidayPoint(scene,.25,1.12,-4.9,0xffcf90,5);
 const lines=[];
 for(let j=0;j<10;j++){
  const z=4.1-j*1.08;
  lines.push(lightPool(scene,.45+Math.sin((z+4.5)*.47)*.55,z,2.08,1.15,0xffc886));
 }
 return (t,done,flight,signals,all)=>{
  const sig=ease(signals,0,.76),complete=ease(all,0,1.04);
  for(const q of lanes){
   const on=ease(all,(4.2-q.z)*.073,(4.2-q.z)*.073+.32);
   const level=Math.max(.35*sig,on),active=level>.10;
   q.glass.material=color(active?(on>.54?0xffd28d:0xba91a4):0x685e79,active?(on>.54?1.24:.14):0);
   strength(q.halo,level*(.69+.052*Math.sin(t*2.05+q.x)));
   strength(q.pool,.78*on);
  }
  lines.forEach((p,i)=>strength(p,.55*ease(all,i*.094,i*.094+.29)));
  torchNear.intensity=10.7*complete;torchFar.intensity=13.4*complete;
  strength(archGlow,.81*complete);archStar.material=color(complete>.3?0xffd58f:0xa6a0bc,complete>.3?1.07:.08);
 };
}
function post(p,x,z){
 const q=group(p,x,0,z);round(q,0x56535e,0,.78,0,.115,1.55,.115);round(q,wood,0,.125,0,.31,.24,.31);
 box(q,0x34434d,0,1.48,0,.45,.13,.41);box(q,gold,0,1.71,0,.34,.41,.3,.75);
 cone(q,0x454450,0,1.989,0,.64,.33,.62);ball(q,snow,.073,2.047,0,.31,.119,.311);
 return q;
}
function cabin(p,x,z,s=1,paint=red){
 const q=group(p,x,0,z);q.scale.setScalar(s);
 ball(q,0xa9bac8,.18,.018,.02,4.58,.052,3.63);
 cushion(q,0xc1aba1,0,.137,0,3.73,.30,2.73);
 cushion(q,paint,0,1.19,0,3.47,2.12,2.55);
 const plaster=paint===0x86a998?0xaac1a9:0xdeaa98;
 for(const xx of [-1.58,1.58])cushion(q,plaster,xx,1.23,1.31,.196,1.92,.17);
 cushion(q,0xc4a08a,0,.113,1.43,1.24,.204,.53);
 cushion(q,0xf0c8a8,0,.246,1.443,1.079,.13,.44);
 cushion(q,0x835f5d,0,1.027,1.277,1.00,1.69,.234);
 cushion(q,0x548d86,0,1.015,1.421,.79,1.45,.18);
 for(const xx of [-.213,0,.213])cushion(q,0x477b77,xx,.981,1.522,.024,1.19,.029);
 ball(q,gold,.252,.89,1.539,.102,.10,.077);
 for(const xx of [-1.055,1.055]){
  stainedWindow(q,xx,1.29,1.31,.82,.81,0xe5ba9f,true);
  cushion(q,0x8d685f,xx,.92,1.45,.91,.224,.36);
  ball(q,0xedf4ef,xx,.99,1.55,.88,.19,.3);
  for(let j=-1;j<=1;j++)ball(q,0x527863,xx+j*.22,1.073,1.58,.26,.23,.203);
  for(let j=-1;j<=1;j++)ball(q,j?0xd67880:0xc26270,xx+j*.218,1.12,1.68,.097,.084,.081);
 }
 const tileTones=paint===0x86a998?[0x4e7478,0x628386,0x65898a]:[0x805966,0x926774,0x8a606e];
 for(const d of [-1,1]){
  const roof=group(q,d*.95,2.57,0);
  roof.rotation.z=d*-.47;
  cushion(roof,tileTones[0],0,-.019,0,2.58,.28,3.10);
  for(let row=0;row<4;row++)for(let j=0;j<6;j++){
   const tx=d*(-.903+row*.591),tz=-1.27+j*.505+(row%2?.055:-.036);
   cushion(roof,tileTones[(j+row*2)%3],tx,.126,tz,.657,.135,.563);
  }
  cushion(roof,0xe0eaf0,-d*.264,.208,.038,1.97,.147,2.933);
  for(let k=0;k<6;k++)ball(roof,k%2?0xeaf2f2:snow,d*(.701+Math.sin(k*2.4)*.113),.215,-1.22+k*.48,.49,.198,.633);
 }
 cushion(q,0xa87570,.91,3.02,-.64,.52,.89,.52);
 for(let i=0;i<3;i++)cushion(q,0x8e625d,.91,2.84+i*.17,-.371,.514,.022,.026);
 cushion(q,0x7e625f,.91,3.435,-.64,.64,.15,.63);
 ball(q,snow,.916,3.53,-.64,.68,.16,.63);
 return q;
}
function board(p,x,z,shade=wood){
 const q=group(p,x,0,z);
 for(const d of [-1,1])box(q,shade,d*.48,.67,0,.134,1.34,.17);
 box(q,shade,0,1.2,0,1.4,.66,.18);box(q,cream,0,1.19,.102,1.18,.49,.051);
 for(let i=0;i<3;i++)box(q,[red,deep,gold][i],-.35+i*.35,1.19,.154,.14,.17,.064);
 ball(q,snow,.09,1.541,0,1.32,.18,.2);
 return q;
}
function basket(p,x,z,s=.8){
 const q=group(p,x,0,z);q.scale.setScalar(s);
 round(q,lightWood,0,.34,0,1.11,.67,.89);
 for(let i=0;i<4;i++)round(q,wood,0,.15+i*.125,0,1.13,.04,.91);
 ball(q,red,-.22,.704,.04,.4,.38,.39);ball(q,gold,.16,.738,.01,.36,.36,.37);
 ball(q,0x6faba5,.052,.698,.275,.31,.31,.3);
 ring(q,lightWood,0,.73,-.013,1.07,1.08,.62);
 return q;
}
function snowman(p,x,z){
 const q=group(p,x,0,z);
 ball(q,0xa7becb,.095,.042,.051,1.15,.044,.88);
 ball(q,snow,0,.435,0,1.07,.9,.98);ball(q,snow,0,1.015,0,.77,.71,.77);ball(q,snow,0,1.538,0,.69,.66,.69);
 round(q,0x33504e,0,1.859,0,.775,.091,.77);round(q,0x33504e,0,2.014,0,.562,.25,.53);
 round(q,red,0,1.225,0,.79,.105,.77);box(q,red,.19,1.107,.408,.144,.29,.11);
 for(const d of [-1,1]){ball(q,0x494451,d*.113,1.594,.32,.068,.072,.05);bend(q,wood,[d*.29,1.0,0],[d*.75,1.14,0],.041)}
 for(const d of [-1,1])ball(q,0xe2aeb1,d*.202,1.482,.282,.118,.075,.069);
 cone(q,0xe99a58,0,1.49,.387,.14,.245,.16).rotation.x=Math.PI/2;
 ball(q,0xe3edf0,.07,2.138,.015,.43,.09,.40);
 for(let i=0;i<3;i++)ball(q,0x6d5360,0,.55+i*.16,.441-i*.01,.07,.07,.05);
 return q;
}
function table(p,x,z,w=2.2){
 const q=group(p,x,0,z);box(q,lightWood,0,.91,0,w,.16,1.16);
 for(const xx of [-1,1])for(const zz of [-1,1])box(q,wood,xx*(w/2-.17),.425,zz*.43,.16,.85,.16);
 return q;
}
function mailbox(p,x,z){
 const q=group(p,x,0,z);box(q,wood,0,.49,0,.23,.97,.27);box(q,red,0,1.091,0,.91,.61,.7);
 round(q,red,0,1.39,0,.91,.7,.91).rotation.x=Math.PI/2;
 box(q,cream,0,1.21,.382,.61,.34,.052);box(q,wood,0,1.246,.418,.41,.052,.028);
 ball(q,snow,.118,1.824,0,.76,.14,.65);
 return q;
}
function softenBox(){
 const g=new T.BoxGeometry(1,1,1,4,4,4),p=g.attributes.position,n=g.attributes.normal;
 const v=new T.Vector3(),q=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  q.set(T.MathUtils.clamp(v.x,-.36,.36),T.MathUtils.clamp(v.y,-.36,.36),T.MathUtils.clamp(v.z,-.36,.36));
  v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,.14);p.setXYZ(i,q.x,q.y,q.z);
 }
 return g;
}
const softBox=softenBox(), gQuad=new T.PlaneGeometry(1,1);
const cushion=(p,c,x,y,z,w,h,d,e=0)=>piece(p,softBox,c,x,y,z,w,h,d,e);
const mm=0xd6ac72;
function curveMesh(p,c,pts,r,e=0,steps=14){
 const points=pts.map(q=>new T.Vector3(...q)),path=new T.CatmullRomCurve3(points);
 return piece(p,new T.TubeGeometry(path,steps,r,5,false),c,0,0,0,1,1,1,e);
}
function postalMark(p,x,y,z,k=1){
 const q=group(p,x,y,z);q.scale.setScalar(k);
 cushion(q,0xf9ead0,0,0,0,.88,.59,.086);
 bend(q,0x518582,[-.36,.215,.058],[0,-.064,.058],.023);
 bend(q,0x518582,[.36,.215,.058],[0,-.064,.058],.023);
 bend(q,0x518582,[-.34,-.207,.058],[-.119,.009,.058],.013);
 bend(q,0x518582,[.34,-.207,.058],[.119,.009,.058],.013);
 return q;
}
function parcelShelf(p,x,z,blue=false){
 const a=group(p,x,0,z),frame=blue?0x4c777e:0x885b59,board=blue?0x80aaa9:0xbe8a6f;
 cushion(a,frame,0,1.16,-.303,2.88,2.22,.16);
 for(const x1 of [-1.45,1.45])cushion(a,frame,x1,1.13,0,.14,2.25,.64);
 for(let r=0;r<3;r++){
  const y=.234+r*.75;
  cushion(a,board,0,y,0,2.95,.115,.72);
  for(let j=0;j<4;j++){
   const xx=-1.055+j*.704,s=.38+(r+j)%3*.055;
   if(blue){
    cushion(a,[0xc8ad88,0xe4cfab,0xb8cdca,0xcda99d][(j+r)%4],xx,y+.21,.084,.54,.312,.4);
    box(a,cream,xx+.06,y+.257,.297,.19,.085,.026);
    box(a,0x9a786a,xx+.02,y+.153,.297,.12,.036,.026);
   }else if((r+j)%4!==1)gift(a,xx,y+.08,.055,s,holly[(j+2*r)%holly.length]);
   else round(a,0xf2cea6,xx,y+.218,.102,.31,.28,.31);
  }
 }
 cushion(a,frame,0,2.369,0,3.03,.16,.77);
 if(blue)postalMark(a,0,2.415,.428,.63);
 return a;
}
function stainedWindow(p,x,y,z,w,h,frame,warm){
 const a=group(p,x,y,z);
 cushion(a,frame,0,0,0,w,h,.145);
 cushion(a,warm?0xf9ce98:0xa4cad2,0,0,.1,w-.18,h-.19,.066,warm?.43:.17);
 for(const ix of [-1,0,1])box(a,frame,ix*w*.294,0,.158,.06,h-.21,.058);
 box(a,frame,0,-.05,.16,w-.18,.048,.058);
 for(let k=0;k<6;k++){
  const xx=(k-2.5)*(w-.3)/6;
  const r=k%3===0?.22:.163;
  ball(a,cream,xx,-h*.38+.028*(k%2),.167,r,.135,r,.18);
 }
 cushion(a,frame,0,-h*.5-.03,.055,w+.15,.107,.27);
 return a;
}
function runner(p,x,z,w,d,c,edge){
 box(p,c,x,.015,z,w,.025,d);
 for(const v of [-1,1]){
  box(p,edge,x+v*w*.435,.031,z,.044,.009,d-.25);
  box(p,edge,x,.032,z+v*d*.452,w-.18,.009,.051);
 }
 for(let i=0;i<5;i++){
  const xx=x+Math.cos(i*1.256)*w*.325,zz=z+Math.sin(i*1.256)*d*.327;
  box(p,edge,xx,.033,zz,.165,.011,.165).rotation.y=Math.PI*.25;
 }
}
function garland(p,l,r,z,y,colorA=deep){
 const points=[];
 for(let i=0;i<=12;i++){
  const u=i/12;points.push([l+(r-l)*u,y-.28*Math.sin(Math.PI*u),z]);
 }
 curveMesh(p,colorA,points,.048,0,16);
 for(let i=0;i<points.length;i++){
  const [x,j,z]=points[i];
  ball(p,i%2?pine:0x719c83,x,j-.039,z,.21,.144,.153);
  if(i%2===1)ball(p,i%4===1?red:gold,x,j-.102,z+.077,.098,.112,.1,.22);
 }
}
function floorTiles(p,list,palette,w=.56,d=.42){
 // Split by palette so both WebGL and the 2D-surface rasterizer see the material colors.
 const bins=palette.map(()=>[]);
 for(let i=0;i<list.length;i++)bins[(i*7)%palette.length].push(list[i]);
 const dummy=new T.Object3D();
 bins.forEach((bin,j)=>{
  if(!bin.length)return;
  const g=new T.InstancedMesh(softBox,color(palette[j]),bin.length);
  bin.forEach(([x,z,s=1,ang=0],i)=>{
   dummy.position.set(x,.001,z);dummy.scale.set(w*s,.044,d*s);dummy.rotation.set(0,ang,0);dummy.updateMatrix();g.setMatrixAt(i,dummy.matrix);
  });
  g.instanceMatrix.needsUpdate=true;p.add(g);
 });
}
function crystal(p,x,z,k=1){
 const a=group(p,x,0,z),colors=[0x91bed2,0xa7cbdc,0xc3e3e4];
 a.scale.setScalar(k);
 for(let i=0;i<4;i++){
  const h=.45+.41*(1+Math.sin(i*4.112))*.5;
  const xx=Math.cos(i*2.54)*.24,zz=Math.sin(i*2.54)*.22;
  const body=piece(a,gCrystal,colors[i%3],xx,h*.45,zz,.20,h,.23,.035);
  body.rotation.z=(i-1.4)*.16;
 }
 return a;
}
const gCrystal=new T.CylinderGeometry(.0,.5,1,5,2);
function mountain(p,x,z,y,w,h,d,hex){
 const m=piece(p,gMountain,hex,x,y,z,w,h,d);m.rotation.y=.21+.23*Math.sin(x);
 const cap=piece(p,gMountain,0xd7e4f5,x-.02,y+h*.249,z-.012,w*.48,h*.531,d*.502);
 cap.rotation.copy(m.rotation);return m;
}
const gMountain=new T.ConeGeometry(.5,1,6,2);
function starsAbove(p,amp,z){
 const coords=[];
 for(let i=0;i<66;i++){
  const u=Math.sin(i*212.57)*14.5,v=3.4+Math.cos(i*223.7)*3.6+3.5;
  coords.push(u,v,z+.47*Math.sin(i*32.5));
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 p.add(new T.Points(geo,new T.PointsMaterial({color:0xf9ebd7,size:amp,sizeAttenuation:true,transparent:true,opacity:.83})));
}
function aurora(p){
 // Lit points and ribbons are genuine geometry, not a fullscreen image.
 const palette=[[0x172e50,0x37968f,0x85dbc1,0x29374e],[0x172d49,0x5d67a1,0xa78dcb,0x243453]];
 for(let r=0;r<2;r++){
  const pts=[],clr=[],faces=[],steps=33;
  for(let j=0;j<=steps;j++){
   const t=j/steps,x=-15+t*30;
   const mid=4.53+r*.79+.58*Math.sin(t*5.6+r*.9)+.18*Math.cos(t*15.5);
   const left=Math.sin(t*Math.PI);
   for(let k=0;k<4;k++){
    pts.push(x,mid+(k-1.5)*.44*left,-10.9-r*.32+.93*Math.sin(t*4.9+r));
    const c=new T.Color(palette[r][k]);c.multiplyScalar(.55+.45*left);clr.push(c.r,c.g,c.b);
   }
   if(j)for(let k=0;k<3;k++){const i=(j-1)*4+k;faces.push(i,i+4,i+1,i+1,i+4,i+5)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(clr,3));g.setIndex(faces);g.computeVertexNormals();
  p.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.65,depthWrite:false,toneMapped:false})));
 }
}
function reindeerFlag(p,x,z,changes){
 const a=group(p,x,0,z);
 round(a,0x33575d,0,1.22,0,.096,2.44,.096);
 round(a,0xa8c1bb,0,.077,0,.36,.154,.36);
 ball(a,gold,0,2.478,0,.136,.138,.14,.35);
 const flag=group(a,.058,1.39,0);flag.scale.set(1.20,1.14,1);
 cushion(flag,0x4d9093,.442,-.269,0,.87,.546,.074);
 cushion(flag,0xe7dabc,.442,-.269,.034,.778,.453,.03);
 cushion(flag,0x4d9093,.442,-.269,.052,.734,.407,.035);
 const medal=group(flag,.483,-.273,.077);
 // Cream field and a stitched-looking, full 3D reindeer face.
 ball(medal,0xf3e1bf,0,0,.002,.399,.313,.021);
 for(const s of [-1,1]){
  ball(medal,0xa06c51,s*.098,.04,.04,.093,.057,.029).rotation.z=s*.34;
  ball(medal,0xefd6ad,s*.093,.047,.055,.051,.031,.013).rotation.z=s*.34;
  bend(medal,0x785243,[s*.054,.073,.029],[s*.094,.142,.027],.010);
  bend(medal,0x785243,[s*.079,.119,.028],[s*.120,.133,.026],.008);
  bend(medal,0x785243,[s*.090,.135,.028],[s*.089,.165,.026],.007);
 }
 ball(medal,0xb98357,0,-.011,.039,.163,.193,.066);
 ball(medal,0xf2ca9e,0,-.052,.077,.124,.084,.027);
 for(const s of [-1,1])ball(medal,0x3f3236,s*.040,.009,.073,.021,.032,.013);
 ball(medal,0x9f5261,0,-.034,.093,.045,.029,.019,.07);
 changes.push((time,done)=>{flag.position.y=done[5]?2.38:1.39;flag.rotation.y=Math.sin(time*3.1)*.08;flag.rotation.z=Math.sin(time*2.2)*.025});
 return a;
}
function packVillageDecor(scene){
 // Unmoving repeated meshes are one draw per geometry/material on WebGL.
 // Instances use world transforms so the software renderer sees the same terrain.
 const batches=new Map();
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.userData.animated||Array.isArray(o.material)||o.material.transparent)return;
  const id=o.geometry.id+':'+o.material.id;
  if(!batches.has(id))batches.set(id,[]);
  batches.get(id).push(o);
 });
 for(const batch of batches.values()){
  if(batch.length<4)continue;
  const first=batch[0],m=new T.InstancedMesh(first.geometry,first.material,batch.length);
  batch.forEach((o,j)=>{m.setMatrixAt(j,o.matrixWorld);o.removeFromParent()});
  m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();scene.add(m);
 }
}
function snowyGround(p,idx){
 const base=[0xc9daea,0xe0b19a,0xd2e6e7,0xb2c4e1][idx];
 const g=new T.PlaneGeometry(42,39,44,41);g.rotateX(-Math.PI/2);
 const a=g.attributes.position,c=[],tone=new T.Color(base),violet=new T.Color(idx===2?0x9ebccb:0x91a4ce);
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i);
  const hm=(Math.sin(1.9*x+.825*z)+Math.sin(.985*z-.22*x)+Math.sin(.564*x+.331*z))*0.111;
  a.setY(i,-.048+hm*.061);
  const h=tone.clone().lerp(violet,Math.max(0,.14+hm));c.push(h.r,h.g,h.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
 p.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
 const specks=[],bits=[];
 for(let j=0;j<145;j++){
  const x=Math.sin(j*32.946+idx*.33)*8.55,z=Math.sin(j*45.39+idx*.41)*7.34;
  if(Math.abs(x)<2.15 || (idx===2&&x<.75))continue;
  const k=.46+.49*(.5+.5*Math.cos(j*9.64));
  (j%5===0?bits:specks).push([x,z,k,j*.972]);
 }
 floorTiles(p,specks,idx===3?[0xbdcce8,0xc2d4ec,0xb1c4e3]:[0xd7e6ed,0xe7f0f2,0xd2e3ea],.147,.101);
 floorTiles(p,bits,[0xf0f5f5,0xe5eef4],.326,.19);
}
function snowBank(p,x,z,w,d){
 ball(p,0xb1c3d6,x+.09,.026,z+.11,w*1.02,.07,d*1.02);
 ball(p,0xd4e4ed,x,.061,z,w,.173,d);
 ball(p,0xe8f1f5,x-.11,.123,z-.044,w*.88,.146,d*.94);
}
function shrub(p,x,z,s=1,bloom=0xb5687c){
 const q=group(p,x,0,z);q.scale.setScalar(s);
 ball(q,0xbbced4,.13,.019,.08,1.22,.034,.76);
 for(let k=0;k<3;k++){
  const xx=(k-1)*.34, yy=k===1?.33:.246,zz=k===0?.17:k===2?.09:-.09;
  ball(q,k===1?0x5c8a73:0x4a7762,xx,yy,zz,.72,.60,.63);
  ball(q,0xdfebeb,xx-.082,yy+.213,zz-.053,.56,.263,.48);
  ball(q,k===1?0x82a08a:0x689077,xx+.04,yy+.043,zz+.224,.38,.29,.251);
  ball(q,bloom,xx+.08,yy+.06,zz+.35,.125,.117,.095);
  ball(q,bloom,xx-.057,yy+.091,zz+.325,.085,.087,.08);
 }
}
function boulder(p,x,z,s=1){
 ball(p,0xb3c4d2,x+.07,.023,z+.051,1.35*s,.052,1.04*s);
 ball(p,0x8699a8,x,.26*s,z,1.03*s,.64*s,.8*s).rotation.z=.14;
 ball(p,0xe1ebed,x-.11*s,.52*s,z-.032,.87*s,.21*s,.71*s).rotation.z=.115;
 ball(p,0xa6b5bb,x+.38*s,.13*s,z+.24*s,.53*s,.37*s,.44*s);
}
function fence(p,x,z,n=4,yaw=0){
 const q=group(p,x,0,z);q.rotation.y=yaw;
 const step=.7,L=(n-1)*step;
 for(let j=0;j<n;j++){
  const xx=j*step;
  cushion(q,0xaa826b,xx,.285,0,.17,.58,.18);
  cushion(q,0xeef2ec,xx,.575,0,.205,.103,.212);
 }
 for(const h of [.224,.412])cushion(q,0xc19b7d,L*.5,h,-.04,L+.11,.08,.105);
}
function flowerBox(p,x,z,paint=0xa07868){
 const q=group(p,x,0,z);q.rotation.y=.16;
 cushion(q,paint,0,.154,0,1.02,.32,.57);
 cushion(q,0xb49378,0,.301,0,1.065,.107,.626);
 ball(q,0xe8efef,0,.325,0,.94,.116,.46);
 for(let j=0;j<4;j++){
  const xx=-.34+j*.226,z1=(j%2)*.10-.04,h=.47+(j%3)*.053;
  bend(q,0x577e65,[xx,.34,z1],[xx+.02,h,z1],.020);
  ball(q,0x689578,xx-.053,.414,z1,.15,.066,.096).rotation.z=-.29;
  ball(q,j%2?0xe8a7a9:0xf1d3a6,xx+.02,h+.044,z1,.182,.15,.149);
  ball(q,0xffdda1,xx+.023,h+.097,z1+.044,.067,.064,.058);
 }
}
function frozenPool(p,x,z){
 const q=group(p,x,0,z);q.rotation.y=.27;
 // Outside the walkable area; inset-looking lip, blue ice and etched highlights.
 ball(q,0xb0c7d5,.12,.028,-.09,4.71,.072,5.89);
 ball(q,0xe3eceb,0,.070,0,4.30,.148,5.21);
 ball(q,0x77aebf,-.01,.120,-.03,3.84,.117,4.78,.075);
 ball(q,0x8ac1cc,-.25,.146,.15,2.89,.077,3.77,.033);
 for(let i=0;i<8;i++){
  const zz=-1.69+i*.45,xx=Math.sin(i*2.89)*1.03;
  cushion(q,i%2?0xb3d9dc:0xc5e1e1,xx,.185,zz,.36+(i%3)*.14,.012,.034).rotation.y=-.22;
 }
}
function plazaDecor(scene,obstacles){
 const pavers=[];
 for(let j=0;j<21;j++){
  const z=-7.8+j*.74;
  for(let k=-2;k<=2;k++){const x=.39*Math.sin(z*.46)+k*.67+.17*(j%2);pavers.push([x,z,1,(j%3-1)*.07]);}
 }
 for(let i=0;i<24;i++){
  const t=i*Math.PI/12;
  pavers.push([.2+Math.cos(t)*2.11,-1.37+Math.sin(t)*2.11,.9,Math.PI*.5-t]);
 }
 floorTiles(scene,pavers,[0xc1b4b0,0xcdbfb2,0xb7adaf,0xd7cbbd,0xc1b9b7],.61,.636);
 for(const sx of [-1,1]){
  cabin(scene,sx*6.67,-7.46,sx===1?1.27:1.18,sx===1?0x86a998:0xbe8c85).rotation.y=sx*-.17;
  fence(scene,sx*5.0-(sx===1?0:1.4),-5.93,3,sx*.22);
  flowerBox(scene,sx*4.5,-3.79);
  for(let i=0;i<4;i++){
   const z=-4.9+i*2.66,x=sx*(6.41+.40*Math.sin(i*2.12));
   snowBank(scene,x,z,1.92,1.31);
   shrub(scene,x,z,.76+.13*(i%3),i%2?0x946f8e:0xbf727e);
   if(i%2===0)boulder(scene,x+sx*.64,z+.62,.68);
   obstacles.push({x,z,r:.48});
  }
  for(let i=0;i<7;i++)fir(scene,sx*(3.3+i*.843),-10.3+(i%3)*.79,.66+(i%3)*.19);
  for(const z of [-3.77,1.18,5.05])post(scene,sx*5.70,z);
  const bench=group(scene,sx*5.57,.0,2.08);bench.rotation.y=sx*-.41;
  cushion(bench,wood,0,.36,0,1.28,.14,.52);cushion(bench,snow,.03,.45,0,1.12,.071,.46);
  cushion(bench,wood,0,.695,-.219,1.18,.41,.123);
  for(const x of [-.487,.487])box(bench,0x715161,x,.169,.015,.116,.333,.155);
  obstacles.push({x:sx*5.57,z:2.08,r:.56});
 }
 for(let i=0;i<25;i++){const x=-6+i*.5,y=3.02+.022*x*x;if(i){const px=x-.5;bend(scene,0x927c87,[px,3.02+.022*px*px,-6.79],[x,y,-6.79],.014);}ball(scene,holly[i%5],x,y-.083,-6.79,.102,.141,.102,1.21);}
 for(let i=0;i<6;i++)mountain(scene,-16+i*6.48,-14.7,1.1,7.57,3.4+(i%3)*.54,4.69,0x9babc8);
 starsAbove(scene,.074,-15.6);
}
function workshopDecor(scene){
 box(scene,0xc69d83,0,-.041,0,18,.085,14);
 for(let i=-9;i<=9;i++)box(scene,0xa7786f,i*.94,-.001,0,.028,.014,13.95);
 for(let i=-8;i<=8;i++)box(scene,i%2?0xa56b69:0x975e65,i*1.05,1.32,-7.19,1.02,2.59,.15);
 box(scene,0x704f53,0,.146,-7.07,18,.283,.19);
 for(const x of [-6.7,0,6.7])stainedWindow(scene,x,1.735,-6.995,1.79,1.32,0x795b61,true);
 for(const x of [-3.43,3.44])parcelShelf(scene,x,-6.73,false);
 for(const x of [-6.84,6.82]){fir(scene,x,-3.7,.93,true);for(let j=0;j<3;j++)gift(scene,x+.29*j,.02,-3.0-.48*j,.43+j*.11,holly[j]);}
 garland(scene,-7.93,-.35,-6.69,2.86);garland(scene,.35,7.93,-6.69,2.86);
 runner(scene,0,1.04,3.17,7.69,0x6a8870,0xf2dcbc);
 for(const x of [-4.57,4.57]){
  const rug=group(scene,x,0,4.54);
  cushion(rug,0xe8c6a7,0,.016,0,1.68,.025,.86);
  cushion(rug,0xb37f79,0,.03,0,1.49,.022,.68);
  for(let i=-2;i<=2;i++)cushion(rug,0xdbaf95,i*.246,.043,0,.13,.013,.13).rotation.y=Math.PI/4;
 }
 for(const x of [-5.87,5.76]){const side=table(scene,x,2.45,1.27);for(let j=0;j<3;j++)round(side,holly[j],-.4+j*.36,1.07,-.05,.27,.19,.27);}
}
function postDecor(scene,obstacles){
 // A teal, open-front sorting room with an outdoor veranda to its right.
 box(scene,0x93b7b9,-3.49,-.040,-.46,8.45,.083,12.15);
 for(let j=0;j<12;j++){
  const z=-6.11+j*.97;
  box(scene,j%2?0x81a6ad:0x8eafb2,-3.37,.001,z,8.53,.013,.042);
 }
 runner(scene,-3.45,.53,2.38,8.23,0x4b807e,0xe5dbb6);
 for(let j=0;j<12;j++){
  const x=-7.2+j*.684;
  box(scene,j%2?0x769ea5:0x6c969d,x,1.22,-6.86,.66,2.44,.22);
 }
 box(scene,0xaad0c9,-3.49,.34,-6.79,8.4,.63,.27);
 box(scene,0xcfdad1,-3.48,2.50,-6.83,8.58,.147,.31);
 stainedWindow(scene,-6.10,1.68,-6.68,1.96,1.31,0x3e6e79,false);
 stainedWindow(scene,-2.16,1.68,-6.68,1.88,1.33,0x3e6e79,true);
 parcelShelf(scene,-4.15,-6.16,true);
 const sortingDesk=table(scene,-6.65,-3.62,1.47);
 for(let j=0;j<3;j++)cushion(sortingDesk,[0xe7c8a6,0xcadad5,0xe7dcba][j],-.40+j*.37,1.027+j*.012,.09,.342,.051,.49);
 obstacles.push({x:-6.65,z:-3.62,r:.58});
 garland(scene,-7.45,.14,-6.57,2.66,0x3c7475);
 for(const z of [-5.8,-3.15,.1,3.55])post(scene,5.91,z);
 for(const x of [6.4,7.75,9.44,-9])for(let z=-10.2;z<2;z+=3.58)fir(scene,x+(z%3)*.3,z,.59+.08*((x+z)%3),false);
 frozenPool(scene,10.05,-1.13);
 fence(scene,7.67,-4.27,7,-Math.PI/2);
 for(let j=0;j<4;j++){
  const z=-5.44+j*2.18,x=6.99+.25*(j%2);
  snowBank(scene,x,z,1.65,1.33);
  shrub(scene,x,z,.77+.08*(j%3),j%2?0xba7f8e:0xc97378);
  if(j%2)boulder(scene,x-.31,z+.71,.65);
  obstacles.push({x,z,r:.52});
 }
 flowerBox(scene,5.43,3.52,0x79999a);
 flowerBox(scene,1.28,-2.69,0x769598);
 obstacles.push({x:5.43,z:3.52,r:.42},{x:1.28,z:-2.69,r:.40});
 const porch=[];
 for(let z=-6.1;z<=4.7;z+=.63)for(let x=2.5;x<=5.15;x+=.57)porch.push([x+Math.sin(z)*.12,z,.92,.04]);
 floorTiles(scene,porch,[0x9aafb5,0xb6c8c6,0xa9bfc3,0xc8d6cf],.57,.61);
 const bellStand=group(scene,1.36,0,-6.71);
 for(const x of [-.74,.74]){box(bellStand,0x477985,x,1.232,0,.15,2.51,.17);ball(bellStand,snow,x,2.48,0,.28,.146,.26);}
 cushion(bellStand,0x598c94,0,2.26,0,1.53,.276,.31);postalMark(bellStand,0,2.26,.22,.52);
 for(let i=0;i<5;i++)mountain(scene,2.9+i*3.13,-13.2,.55,5.8,2.8+(i%2)*.6,3.1,0xb1cdd8);
}
function hillDecor(scene,obstacles){
 const lanes=[];
 const path=[];
 for(let i=0;i<17;i++){
  const z=-7.2+i*.85,x=.45+Math.sin((z+4.5)*.47)*.57;
  for(const d of [-1,1]){
   path.push([x+d*.45,z,1,.055*Math.sin(z*.7)]);
  }
 }
 floorTiles(scene,path,[0x99a8cf,0xa4b5d8,0xabbedb,0x869bc9],.63,.79);
 for(const sx of [-1,1]){
  for(let j=0;j<6;j++){
   const zz=-9+j*2.28,x=sx*(5.93+.58*(j%3));
   const drift=ball(scene,j%2?0xb4c7e7:0xc7d4f0,x,-.025,zz,4.2,1.43+(j%3)*.2,3.4);
   drift.rotation.y=zz*.17;
   if(j!==5)fir(scene,x+sx*.58,zz-.4,.78+.19*(j%4));
  }
  for(const z of [-5.8,-4.14,-2.48,-.82,.84,2.5,4.16]){
   const x=.45+Math.sin((z+4.5)*.47)*.57+sx*1.60;
   lantern(scene,x,z,lanes);
  }
 }
 for(let i=0;i<10;i++)crystal(scene,(i%2===0?-1:1)*(5.31+.89*(i%3)),-6.15+i*1.11,.71+.16*(i%4));
 for(let j=0;j<9;j++){
  const x=-15+j*3.8+(j%3-1)*.41;
  mountain(scene,x,-14.4+(j%2)*.42,.55+(j%3)*.12,8.0,3.1+(j%4)*.51,5.4,j%2?0x5f78a6:0x778bb4);
 }
 for(const s of [-1,1]){
  fence(scene,s*4.72-.57,-3.34,3,s*.12);
  for(let j=0;j<3;j++){
   const x=s*(4.65+(j%2)*1.23),z=.82+j*1.65;
   snowBank(scene,x,z,1.58,1.32);boulder(scene,x,z,.77+(j%2)*.18);
  }
 }
 const arch=group(scene,.48,0,-6.1);
 for(const s of [-1,1]){
  cushion(arch,0x675469,s*1.6,1.18,0,.265,2.36,.31);
  cushion(arch,0xd5bdd2,s*1.6,.17,0,.47,.34,.49);
  ball(arch,0xa6a0bc,s*1.6,2.435,.022,.223,.247,.223,.10);
 }
 curveMesh(arch,0x7c6986,[[-1.63,2.25,.01],[-1.2,2.72,.01],[0,2.94,.01],[1.2,2.72,.01],[1.63,2.25,.01]],.112,0,22);
 garland(arch,-1.29,1.29,.045,2.58,0x4f7773);
 const archStar=star(arch,0,2.94,.17,.42,false);
 aurora(scene);starsAbove(scene,.105,-11.5);
 return flightTrail(scene,lanes,archStar);
}
function santa(p,x,z){
 const q=group(p,x,0,z);
 const body=group(q),head=group(q,.018,1.51,.044), arms=[];
 const coat=0xb94557,shirt=0xcf5a64,trim=0xffeee0,pinkFace=0xf0b592,rosy=0xdb8b86,beard=0xffefe3,hair=0xe8d9cd,boots=0x473a49,buckles=0xf6c77e;
 // Separate rounded surfaces for the coat, collar, cuff, boots and shirt trim.
 ball(body,coat,0,.710,0,.99,1.045,.722);
 cushion(body,shirt,0,1.020,.028,.641,.53,.489);
 ball(body,trim,0,.296,.0,.942,.144,.688);
 ball(body,trim,0,1.253,.044,.694,.154,.556);
 cushion(body,trim,0,.796,.371,.105,.694,.079);
 cushion(body,0x4c3b49,0,.578,.302,.87,.137,.195);
 cushion(body,buckles,.009,.578,.416,.216,.174,.056);
 cushion(body,0x5e464e,.009,.578,.453,.141,.106,.028);
 box(body,buckles,.022,.578,.468,.025,.107,.018);
 for(const y of [.733,.895,1.048])ball(body,buckles,0,y,.421,.058,.061,.043,.12);
 for(const d of [-1,1]){
  cushion(body,boots,d*.235,.101,.089,.348,.204,.429);
  cushion(body,0x68505c,d*.235,.031,.107,.358,.059,.443);
  cushion(body,coat,d*.231,.23,.025,.276,.256,.306);
  const arm=group(body,d*.362,1.03,.078);arm.rotation.z=d*.24;arm.rotation.x=-.13;arms.push(arm);
  ball(arm,coat,d*.077,-.122,.017,.292,.470,.292);
  ball(arm,trim,d*.080,-.305,.058,.264,.145,.270);
  ball(arm,0x8a4e5a,d*.077,-.408,.091,.241,.206,.256);
  ball(arm,0x9b5864,-d*.011,-.389,.185,.121,.129,.159);
 }
 ball(head,hair,0,-.079,-.034,.745,.668,.639);
 ball(head,pinkFace,0,.013,.065,.675,.59,.595);
 for(const d of [-1,1]){
  ball(head,pinkFace,d*.313,-.011,.059,.153,.205,.164);
  ball(head,rosy,d*.312,-.014,.119,.087,.109,.061);
  const eye=group(head,d*.146,.038,.315);eye.rotation.y=d*.282;
  ball(eye,0xfff3e2,0,0,.011,.133,.136,.065);
  ball(eye,0x77687f,0,-.004,.039,.078,.098,.037);
  ball(eye,0x433542,0,-.002,.058,.046,.067,.029);
  ball(eye,cream,-.016,.024,.076,.023,.023,.011,.14);
  ball(head,trim,d*.153,.126,.309,.158,.042,.054).rotation.z=d*.15;
  ball(head,rosy,d*.218,-.067,.289,.132,.087,.044);
  ball(head,hair,d*.283,-.151,.106,.202,.316,.219).rotation.z=d*.15;
 }
 // Scalloped beard terminates in a smooth curved point, with little relief veins.
 ball(head,beard,0,-.246,.132,.639,.427,.433);
 ball(head,trim,0,-.380,.179,.395,.381,.319).rotation.x=.13;
 ball(head,0xf3e2d6,0,-.480,.198,.229,.209,.245);
 for(const d of [-1,1]){
  ball(head,0xf9e8d9,d*.174,-.329,.234,.219,.291,.207).rotation.z=-d*.27;
  curveMesh(head,0xebd9d3,[[d*.163,-.218,.315],[d*.156,-.312,.342],[d*.094,-.406,.323]],.009,0,10);
 }
 ball(head,0x9f5a66,0,-.192,.361,.137,.075,.036);
 for(const d of [-1,1]){
  ball(head,trim,d*.075,-.137,.372,.185,.085,.111).rotation.z=d*.23;
  ball(head,beard,d*.146,-.146,.339,.143,.066,.086).rotation.z=d*.41;
 }
 ball(head,0xe39e90,0,-.060,.389,.148,.105,.131);
 ball(head,0xffc4a7,-.019,-.036,.443,.059,.038,.037);
 const bonnet=group(head,-.008,.272,-.027);
 bonnet.rotation.z=.16;
 ball(bonnet,trim,0,0,0,.735,.153,.675);
 ball(bonnet,shirt,-.050,.123,-.008,.640,.278,.567);
 cone(bonnet,coat,-.183,.253,-.021,.407,.417,.358).rotation.z=.63;
 ball(bonnet,coat,-.271,.299,.012,.285,.202,.263);
 ball(bonnet,trim,-.373,.306,.052,.193,.200,.205);
 // A broad, diffuse ground shadow works in the software renderer too.
 ball(q,0xa5b5d4,0,.015,.049,.91,.022,.61);
 q.userData.updateSanta=(time,done)=>{
  head.rotation.y=Math.sin(time*.73)*.11;head.rotation.z=Math.sin(time*.92)*.026;
  arms[1].rotation.z=done[6]?1.61+Math.sin(time*6.1)*.24:.24;
  arms[1].rotation.x=done[6]?-.62:-.13+Math.sin(time*1.45)*.025;
 };
 return q;
}
const zoneColors=[0x93abc5,0x7e595e,0x9abec8,0x344c73];
const zones=['별빛 광장','선물 공방','눈꽃 우체국','썰매 언덕'];
export {zones};
export function makeWorld(idx){
 const scene=new T.Scene();
 scene.background=new T.Color(zoneColors[idx]);
 scene.fog=new T.FogExp2(zoneColors[idx],[.031,.027,.035,.028][idx]);
 scene.userData.sky=[['#718bb6','#acc1d6'],['#8b6970','#b18b7d'],['#8bb3c4','#bfd5db'],['#34466c','#647fab']][idx];
 scene.add(new T.HemisphereLight([0xffead8,0xffe6cf,0xe6faff,0xd7e6ff][idx],[0x888eb2,0xb5808e,0x7e9eb1,0x9998c8][idx],[1.25,1.38,1.29,1.32][idx]));
 const key=new T.DirectionalLight([0xffe2bd,0xffd0a0,0xe6f8ff,0xffd7b3][idx],[2.22,2.08,2.09,1.87][idx]);key.position.set(-6,11,8);scene.add(key);
 const fill=new T.DirectionalLight([0xb8d6ff,0xffded1,0xa6e5ed,0x96c6fc][idx],[.73,.53,.80,1.08][idx]);fill.position.set(4,4,-8);scene.add(fill);
 const obstacles=[], items=[], actors=[], changes=[];
 function prop(id,label,x,z,height,mesh,range=1.55,radius=0){
  items.push({id,label,x,z,he:height,mesh,range});
  if(radius)obstacles.push({x,z,r:radius});
  return mesh;
 }
 const interior=idx===1;
 if(interior)box(scene,0xe0b19a,0,-.285,0,43,.54,42);else snowyGround(scene,idx);
 const trailFx=[plazaDecor,workshopDecor,postDecor,hillDecor][idx](scene,obstacles);
 packVillageDecor(scene);
 const gate=(id,n,x,z)=>{
  const prefab=group(scene,x,0,z);
  for(const side of [-1,1]){
   box(prefab,wood,side*.76,.95,0,.21,1.9,.22);
   ball(prefab,gold,side*.76,2.001,0,.22,.26,.22,.44);
  }
  box(prefab,deep,0,1.83,0,1.78,.39,.23);star(prefab,0,1.845,.139,.26);
  prop(id,n,x,z,2.37,prefab,1.34,0);
 };
 function nana(x,z,label='나나'){
  const n=cat(scene,true);n.root.position.set(x,0,z);n.root.rotation.y=.16;actors.push(n);
  prop('nana',label,x,z,2.23,n.root,1.48,.41);
 }
 if(idx===0){
  const bulbs=[],t=fir(scene,.2,-1.37,1.49,true,bulbs);
  const top=star(t,0,3.39,.015,.69);top.visible=false;
  const treeGlow=glowOrb(scene,.2,5.05,-1.31,3.25,0xffc575);
  const treePool=lightPool(scene,.2,-1.21,7.4,7,0xffcc8b);
  const treeLight=holidayPoint(scene,.18,2.64,-.71,0xffcc85,10);
  const sparkles=[];
  for(let i=0;i<14;i++){
   const o=star(scene,0,0,0,.095+(i%3)*.034);o.visible=false;sparkles.push(o);
  }
  changes.push((time,done,flight,tree)=>{
   const shine=ease(tree,.08,.98);
   top.visible=tree>0;top.rotation.y=Math.sin(time*1.05)*.26;
   top.material=color(0xffcf7a,1.1);
   strength(treeGlow,shine*(.94+.052*Math.sin(time*2)));
   strength(treePool,.69*shine);treeLight.intensity=24*shine;
   for(const [i,{bulb,k,halo}] of bulbs.entries()){
    const turn=ease(tree,(3-k)*.16,(3-k)*.16+.41);
    bulb.material=color(turn>.13?0xffd798:0xbea58e,turn>.13?1.28:0);
    strength(halo,.62*turn*(.88+.12*Math.sin(time*2.5+i*1.62)));
   }
   sparkles.forEach((o,i)=>{
    const phase=tree-(i%5)*.08;
    o.visible=phase>.1&&phase<1.51;
    if(o.visible){
     const a=i*2.40,r=.16+phase*(.54+(i%4)*.12);
     o.position.set(.2+Math.cos(a)*r,4.82+Math.sin(a)*r*.84+phase*.28,-1.18+.18*Math.sin(a*.92));
     o.scale.setScalar((.098+(i%3)*.044)*Math.sin(Math.PI*(phase-.10)/1.41));o.rotation.y=i*.23+time*1.26;
    }
   });
  });
  prop('tree','마을 트리',.2,-1.37,5.17,t,2.29,1.55);
  const decoBasket=basket(scene,3.52,1.45,1.01);
  const foundStar=star(decoBasket,0,1.05,.19,.58);foundStar.visible=false;
  changes.push((t,done)=>{foundStar.visible=done[0];foundStar.rotation.y=Math.sin(t*1.3)*.22;});
  prop('basket','장식 바구니',3.52,1.45,1.58,decoBasket,1.54,.56);
  const ornaments=gift(scene,3.78,0,-3.03,.82,0x78aaa8);
  postalMark(ornaments,0,.53,.39,.38);
  prop('ornaments','장식 상자',3.78,-3.03,1.38,ornaments,1.53,.43);
  prop('board','트리 장식 안내',-3.57,-.64,1.97,board(scene,-3.57,-.64),1.59,.52);
  nana(-2.87,3.06);
  gift(scene,-1.21,0,-.79,.55,0x8fa6c0);gift(scene,1.14,0,-.77,.6,0xa57191);gift(scene,.85,0,-.04,.455,0x69aa97);
  gate('next','선물 공방',3.05,-5.3);
 }else if(idx===1){
  const a=table(scene,3.13,-.29,2.4);
  const unpacked=[gift(a,-.62,1,0,.58,0x78aa91),gift(a,.24,1,-.2,.45,0xbd6c73),gift(a,.8,1,.18,.38,0xe5c08a)];
  const wrapped=[gift(a,-.73,1,.04,.52,0x78aa91),gift(a,0,1,.04,.52,cream),gift(a,.73,1,.04,.52,0xd38aa0)];
  changes.push((t,done)=>{unpacked.forEach(o=>o.visible=!done[2]);wrapped.forEach(o=>o.visible=done[2]&&!done[3]);});
  prop('ribbon','리본 견본',5.76,2.45,1.52,null,1.57,.65);
  prop('bench','포장 작업대',3.13,-.29,2.04,a,1.77,.85);
  const d=table(scene,-3.55,-1.71,1.46);
  box(d,0xeed4a3,0,1.022,0,.77,.062,.72);for(let j=0;j<3;j++)box(d,[red,pine,gold][j],-.22+j*.22,1.076,0,.145,.054,.36);
  prop('order','산타의 주문표',-3.55,-1.71,1.53,d,1.57,.65);
  const r=group(scene,-.38,0,-4.62);box(r,wood,0,.416,0,1.8,.835,.722);box(r,lightWood,0,.865,0,1.91,.134,.83);
  const packed=Array.from({length:3},(_,j)=>gift(r,-.53+j*.57,.93,0,.37,[0x78aa91,cream,0xd38aa0][j]));
  changes.push((t,done)=>packed.forEach(o=>o.visible=done[3]));
  prop('rack','완성 선반',-.38,-4.62,1.74,r,1.55,.59);
  nana(-3.12,2.96);
  gate('next','눈꽃 우체국',3.48,-5.53);gate('back','별빛 광장',-3.45,5.05);
 }else if(idx===2){
  const snowmanX=4.78,snowmanZ=2.66-.63; // one veranda paver farther toward the flag
  const snowmanModel=snowman(scene,snowmanX,snowmanZ);
  snowmanModel.rotation.y=-.21;
  postalMark(snowmanModel,.40,.76,.39,.47);
  prop('snowletter','눈사람의 편지',snowmanX,snowmanZ,2.38,snowmanModel,1.58,.55);
  prop('mail','편지 우체통',-3.16,-.5,2.15,mailbox(scene,-3.16,-.5),1.53,.55);
  const mapX=-.38,mapZ=-3.62;
  const dispatchBoard=board(scene,mapX,mapZ,0x517b82);
  const route=group(dispatchBoard,0,1.25,.21);
  for(const x of [-.36,0,.36])ball(route,gold,x,0,0,.18,.18,.10,.85);
  for(let n=0;n<2;n++)bend(route,0xfae0a5,[-.36+n*.36,0,0],[n*.36,0,0],.023,1);
  changes.push((t,done)=>route.visible=done[4]);
  prop('map','배달 지도',mapX,mapZ,1.94,dispatchBoard,1.55,.54);
  const flag=reindeerFlag(scene,3.83,-4.22,changes);
  prop('flag','순록 배달 깃발',3.83,-4.22,2.76,flag,1.62,.38);
  nana(-2.7,2.8);
  for(let i=0;i<3;i++)gift(scene,-3.3+i*.61,0,-3.04,.49+i*.06,holly[i]);
  gate('next','썰매 언덕',1.53,-5.56);gate('back','선물 공방',-3.48,5.2);
 }else{
  for(let j=0;j<3;j++)gift(scene,-1.42-j*.52,0,-5.12+.03*j,.46+.11*j,holly[(j+2)%5]);
  const santaModel=santa(scene,-3.36,-1.8);santaModel.scale.setScalar(1.10);santaModel.rotation.y=.17;changes.push(santaModel.userData.updateSanta);prop('santa','산타 할아버지',-3.36,-1.8,2.66,santaModel,1.54,.55);
  const sled=sleigh(scene,.44,-4.05);
  prop('sleigh','산타의 썰매',.44,-4.05,1.97,sled,1.84,.9);
  changes.push((t,done,flight)=>{const amount=flight?T.MathUtils.clamp((performance.now()-flight-960)/1050,0,1.15):0;sled.position.y=amount*amount*2.1;sled.position.x=.44+amount*1.45;sled.rotation.z=amount*.14;});
  const control=table(scene,3.4,-.12,1.64);
  for(let i=0;i<3;i++){
   const tone=[0xe7a98d,0xf5d18b,0xa1cdd6][i],d=group(control,-.51+i*.51,1,0);
   round(d,wood,0,.032,0,.37,.074,.37);const light=ball(d,tone,0,.191,0,.291,.317,.291,.12);
   changes.push((t,done)=>{light.material=color(tone,done[6]?1.34:.12)});
  }
  prop('lights','썰매 신호등',3.4,-.12,1.83,control,1.56,.65);
  prop('checklist','썰매 점검표',3.24,2.7,1.98,board(scene,3.24,2.7,0x79678c),1.55,.52);
  nana(-2.92,2.84);
  gate('back','눈꽃 우체국',-3.81,5.2);
 }
 const c=cat(scene);c.root.position.set(0,0,4.06);
 let lastAnimationAt=null;
 const flakes=interior?[]:Array.from({length:idx===2?24:36},(_,i)=>{
  const q=ball(scene,0xf8fcff,0,0,0,.035+(i%5)*.008,.035+(i%5)*.008,.035+(i%5)*.008,.35);
  return {q,x:Math.sin(i*423.39)*10.8,z:Math.cos(i*32.21)*10.7,h:i*3.21%7};
 });
 function update(t,moving,done,flight,lightAge=[Infinity,Infinity,Infinity]){
  const [tree,signals,all]=lightAge;
  if(trailFx)trailFx(t,done,flight,signals,all);
  for(const change of changes)change(t,done,flight,tree);
  const dt=lastAnimationAt===null?0:Math.min(.16,Math.max(0,t-lastAnimationAt));lastAnimationAt=t;
  const celebrating=idx===0?tree>.29&&tree<1.12:idx===3?all>1.06&&all<1.73:false;
  const steps=Math.max(1,Math.ceil(dt/.054));
  for(let k=0;k<steps;k++){animateCat(c,dt/steps,moving,celebrating&&!moving);for(const n of actors)animateCat(n,dt/steps,false,celebrating);}
  for(const f of flakes){f.q.position.set((idx===2?Math.max(2.1,Math.abs(f.x)):f.x)+Math.sin(t*.6+f.h)*.42,(f.h+70-t*.62%7)%7,f.z+Math.cos(t*.7+f.h)*.28)}
 }
 return {scene,items,obstacles,c,update};
}

/* Nyang Alley: walkable shared villages and private cozy rooms. */
export const placeNames={...Object.fromEntries(AREAS.map(id=>[id,AREA_INFO[id].name])),home:'내 다락방'};
function leafy(p,x,z,rose=false,s=1){
 const q=group(p,x,0,z);q.scale.setScalar(s);
 ball(q,0x7c9471,0,.025,0,1.62,.035,1.22);
 round(q,0x976f52,0,.92,0,.23,1.84,.25);
 for(let i=0;i<5;i++){let a=i*2.4;const xx=Math.cos(a)*.48,zz=Math.sin(a)*.38;ball(q,rose?[0xd69ca7,0xe8b3ba,0xf0ced0][i%3]:[0x78a77d,0x88b58c,0xa3c79a][i%3],xx,1.9+(i%3)*.25,zz,1.35,1.40,1.27);}
 return q;
}
// Three outdoor silhouettes: alpine plaza, winding woodland and a blossom street.
function woodlandTree(p,x,z,scale=1,variant=0){
 const q=group(p,x,0,z);q.scale.setScalar(scale);
 ball(q,0x769966,0,.025,0,1.55,.035,1.24);
 const trunk=round(q,0x85684d,0,.94,0,.36,1.88,.36);trunk.rotation.z=-.04;
 for(const [a,b] of [[-.58,.18],[.62,.28],[.12,-.58]]){
  bend(q,0x85684d,[0,1.13,0],[a,2.05,b],.12);
 }
 const palette=[0x618e61,0x78a76b,0x96b87b,0xabc88a];
 for(const [i,dx,dy,dz,w,h,d] of [[0,0,2.55,0,2.12,1.70,2.02],[1,-.73,2.08,.04,1.76,1.32,1.62],[2,.72,2.21,.14,1.72,1.48,1.52],[3,.11,3.06,-.31,1.73,1.33,1.55],[4,-.19,2.15,-.77,1.62,1.32,1.67]]){
  ball(q,palette[(i+variant)%palette.length],dx,dy,dz,w,h,d);
 }
 return q;
}
function blossomTree(p,x,z,scale=1,variant=0){
 const q=group(p,x,0,z);q.scale.setScalar(scale);
 ball(q,0xc9af9e,0,.022,0,1.40,.043,1.07);
 bend(q,0x996f68,[0,0,0],[-.13,1.62,.03],.17);
 const tones=[0xe5a0af,0xf1b8c6,0xf6cbd1,0xe9a9b9,0xf3d2d6];
 const branches=[[-.97,1.96,.08],[.78,2.32,.16],[-.28,2.66,-.53],[.42,2.77,-.24],[.06,2.11,.64]];
 branches.forEach(([a,b,c],i)=>{
  bend(q,0x996f68,[-.13,1.05+(i%3)*.16,.03],[a,b,c],.087);
  ball(q,tones[(i+variant)%5],a,b+.27,c,1.48+(i%2)*.28,1.04,1.35);
  ball(q,tones[(i+variant+2)%5],a*.9+.17,b+.61,c-.14,1.02,.76,1.04);
 });
 return q;
}
function woodlandCottage(p,x,z,paint,roof){
 const q=group(p,x,0,z);
 cushion(q,0xb99b77,0,.12,0,3.0,.23,2.38);
 cushion(q,paint,0,1.15,0,2.84,2.02,2.26);
 for(let i=0;i<8;i++)cushion(q,0xa5835d,0,.31+i*.238,1.142,2.88,.038,.045);
 for(const d of [-1,1]){
  const r=group(q,d*.73,2.37,0);r.rotation.z=d*-.54;
  cushion(r,roof,0,0,0,2.08,.28,2.68);
  for(let j=0;j<5;j++)cushion(r,roof,0,.14,-1.0+j*.50,2.05,.075,.48);
  stainedWindow(q,d*.91,1.29,1.20,.69,.73,0xd7b48c,true);
 }
 cushion(q,0x87634a,0,1.05,1.20,.89,1.62,.19);
 cushion(q,0x799775,0,1.02,1.32,.71,1.42,.12);
 ball(q,gold,.22,.91,1.40,.075,.075,.075);
 cushion(q,0xc2ad8b,0,.09,1.47,1.0,.18,.53);
 cushion(q,0x8a6d52,.65,2.89,-.48,.40,.76,.42);
 return q;
}
function teaHouse(p,x,z,paint,roof){
 const q=group(p,x,0,z);
 cushion(q,0xc2a89b,0,.13,0,3.42,.26,2.62);
 box(q,paint,0,1.20,0,3.27,2.14,2.43);
 for(const d of [-1,1]){
  const r=group(q,d*.83,2.42,0);r.rotation.z=d*-.38;
  cushion(r,roof,0,0,0,2.30,.22,2.93);
  for(let j=0;j<7;j++)round(r,roof,0,.13,-1.28+j*.42,2.32,.096,.10);
  stainedWindow(q,d*1.0,1.34,1.23,.89,.88,0x9c746e,true);
  for(let j=0;j<3;j++)box(q,0xae8b7a,d*1.0+(j-1)*.22,1.34,1.30,.04,.83,.045);
 }
 cushion(q,roof,0,2.82,0,.37,.15,3.02);
 box(q,0x99776e,0,1.09,1.24,.90,1.69,.10);
 box(q,0xf7e7cc,0,1.14,1.32,.76,1.45,.07);
 for(let k=0;k<3;k++)box(q,0xb28a77,(k-1)*.22,1.14,1.37,.025,1.44,.025);
 for(let k=0;k<3;k++)box(q,0xb28a77,0,.76+k*.40,1.37,.74,.025,.025);
 cushion(q,0xbba08d,0,.13,1.47,1.22,.15,.56);
 // Noren-like short curtain and little front lantern.
 box(q,0xa78186,0,2.03,1.48,1.03,.085,.14);
 for(let k=0;k<3;k++)cushion(q,k===1?0xf1d8be:0xd7a0a8,(k-1)*.34,1.80,1.48,.32,.39,.07);
 round(q,0x9a796b,1.43,1.99,1.40,.045,.31,.045);
 ball(q,0xffdfae,1.43,1.71,1.40,.30,.38,.30,.42);
 for(const y of [1.54,1.88])round(q,0xa48170,1.43,y,1.40,.23,.055,.23);
 return q;
}
function petalBed(p,x,z,rose=false,scale=1){
 const q=group(p,x,0,z);q.scale.setScalar(scale);
 ball(q,rose?0xbda28e:0x7c9870,0,.035,0,1.88,.075,1.02);
 for(let i=0;i<13;i++){
  const x=Math.sin(i*6.28)*.79,z=Math.cos(i*3.2)*.37,y=.16+(i%3)*.05;
  round(q,0x71995f,x,y*.5,z,.033,y,.035);
  const c=rose?[0xffd5d8,0xeb99af,0xf3e4c6][i%3]:[0xf5d27c,0xffe5b0,0xd7b8cf][i%3];
  for(let j=0;j<4;j++){const a=j*Math.PI/2;ball(q,c,x+Math.cos(a)*.058,y,z+Math.sin(a)*.058,.13,.09,.13);}
  ball(q,0xf5c77c,x,y+.043,z,.085,.058,.085);
 }
 return q;
}
function woodlandMushrooms(p,x,z){
 const q=group(p,x,0,z);
 for(let i=0;i<5;i++){
  const xx=Math.sin(i*2.7)*.49,zz=Math.cos(i*1.95)*.36,h=.19+(i%3)*.085;
  round(q,0xf0dfc0,xx,h*.5,zz,.092,h,.092);
  ball(q,[0xc97962,0xc99a64,0x9e805a][i%3],xx,h,zz,.30+(i%3)*.055,.17,.28+(i%3)*.055);
  if(i%2===0)for(let j=0;j<3;j++)ball(q,0xf8edda,xx+(j-1)*.058,h+.069,zz+Math.sin(j)*.059,.046,.025,.05);
 }
}
function gardenLantern(p,x,z){
 const q=group(p,x,0,z);box(q,0x8d8179,0,.07,0,.36,.14,.36);round(q,0x9d9289,0,.35,0,.13,.57,.13);
 box(q,0x9d9289,0,.68,0,.35,.10,.35);box(q,0xffd9a2,0,.85,0,.22,.26,.22,.48);cone(q,0x958584,0,1.08,0,.49,.21,.49);
}
function woodFence(p,x,z,n=3,rot=0){
 const q=group(p,x,0,z);q.rotation.y=rot;
 for(let i=0;i<=n;i++)round(q,0xa68a69,(i-n/2)*.63,.34,0,.10,.68,.10);
 for(const y of [.22,.47])cushion(q,0xac916d,0,y,0,n*.63,.069,.084);
}

function warmHouse(p,x,z,paint,roof){
 const q=group(p,x,0,z);box(q,0xd9b69a,0,.14,0,3.6,.28,2.7);
 cushion(q,paint,0,1.22,0,3.45,2.1,2.50);
 for(const d of [-1,1]){
  const r=group(q,d*.91,2.49,0);r.rotation.z=d*-.48;
  cushion(r,roof,0,0,0,2.54,.25,2.99);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++)cushion(r,roof,(i-1.5)*.56,.14,(j-2)*.55,.59,.075,.56);
  stainedWindow(q,d*1.03,1.25,1.29,.82,.85,0xffead3,true);
  cushion(q,0xae8a6c,d*1.03,.83,1.44,.9,.21,.34);
  for(let j=-1;j<2;j++)ball(q,j===0?0xe9a4ad:0x9dbb83,d*1.03+j*.21,.99,1.52,.21,.19,.21);
 }
 cushion(q,0x6f9684,0,1.02,1.3,.82,1.65,.20);
 cushion(q,0xd8b28b,0,.18,1.47,1.08,.14,.51);ball(q,gold,.26,.98,1.43,.085,.09,.085);
 cushion(q,0x9b786b,.88,3.00,-.60,.45,.85,.48);
 return q;
}
function socialGate(p,x,z,tone,kind='snow'){
 const q=group(p,x,0,z);
 if(kind==='forest'){
  for(const d of [-1,1]){
   bend(q,0x866b4e,[d*.65,.05,0],[d*.58,1.77,0],.096);
   bend(q,0x957b58,[d*.60,1.57,0],[d*.36,1.97,0],.077);
   for(let j=0;j<3;j++)ball(q,[0x719760,0x91b67a,0xaccb8a][j],d*(.58-.09*j),1.66+j*.16,.035,.37,.24,.34);
  }
  cushion(q,0xb59970,0,1.86,0,1.27,.31,.17);
  const leaf=ball(q,tone,0,1.87,.13,.31,.16,.07);leaf.rotation.z=.53;
  bend(q,0x75945c,[-.13,1.80,.178],[.13,1.95,.178],.012);
 }else if(kind==='cherry'){
  for(const d of [-1,1]){
   round(q,0x96756f,d*.59,.96,0,.17,1.92,.17);cushion(q,0xada099,d*.59,.14,0,.29,.27,.30);
   ball(q,0xffdcb9,d*.61,1.64,.12,.22,.29,.20,.42);
   round(q,0x9d7972,d*.61,1.79,.12,.20,.055,.20);
  }
  cushion(q,0xa37a83,0,1.93,0,1.55,.15,.23);
  cushion(q,tone,0,2.10,0,1.83,.18,.29);
  for(const d of [-1,1]){const cap=cushion(q,tone,d*.83,2.13,0,.38,.16,.29);cap.rotation.z=d*.20;}
  for(let j=0;j<5;j++){const a=j*2*Math.PI/5;ball(q,0xf2c8d3,Math.sin(a)*.10,1.94+Math.cos(a)*.10,.17,.17,.17,.07);}
  ball(q,0xf6dba1,0,1.94,.22,.09,.09,.05);
 }else{
  for(const d of [-1,1]){cushion(q,wood,d*.66,1.01,0,.20,2.02,.23);ball(q,tone,d*.66,2.07,0,.29,.27,.29,.23);}
  cushion(q,tone,0,1.88,0,1.59,.40,.26);star(q,0,1.89,.18,.25);
 }
 return q;
}
// Small rounded decorative motifs, built as 3D models rather than flat icons.
const heartOutline=new T.Shape();heartOutline.moveTo(0,-.47);heartOutline.bezierCurveTo(-.13,-.30,-.54,-.04,-.53,.23);heartOutline.bezierCurveTo(-.52,.52,-.16,.62,0,.35);heartOutline.bezierCurveTo(.16,.62,.52,.52,.53,.23);heartOutline.bezierCurveTo(.54,-.04,.13,-.30,0,-.47);
const heartGeometry=new T.ExtrudeGeometry(heartOutline,{depth:.16,bevelEnabled:true,bevelThickness:.065,bevelSize:.055,bevelSegments:3,curveSegments:16,steps:1});
function heart(p,tone,x,y,z,size){return piece(p,heartGeometry,tone,x,y,z,size,size,size);}
function flowerMotif(p,x,y,z,scale,tone,center=0xffd88b){
 const q=group(p,x,y,z);for(let i=0;i<6;i++){const a=i*Math.PI/3;const petal=ball(q,tone,Math.sin(a)*scale*.31,0,Math.cos(a)*scale*.31,scale*.48,scale*.09,scale*.58);petal.rotation.y=a;}
 ball(q,center,0,.03*scale,0,scale*.39,scale*.12,scale*.39);return q;
}
function pawMotif(p,x,y,z,scale,tone){
 const q=group(p,x,y,z);ball(q,tone,0,0,.12*scale,.48*scale,.075*scale,.36*scale);
 for(let i=0;i<4;i++){const a=(i-1.5)*.24;ball(q,tone,a*scale,0,-(.26-Math.abs(a)*.3)*scale,.19*scale,.075*scale,.23*scale);}return q;
}
// Smooth continuous silhouettes for the hand-tufted specialty rugs and ceramic tables.
function scallop(p,tone,x,y,z,w,d,lobes=6,depth=.024,amount=.115){
 const shape=new T.Shape();for(let i=0;i<=144;i++){const a=i*Math.PI*2/144,r=1-amount+amount*Math.cos(a*lobes);const xx=Math.sin(a)*r*.5,yy=Math.cos(a)*r*.5;if(!i)shape.moveTo(xx,yy);else shape.lineTo(xx,yy);}shape.closePath();
 const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,steps:1}),color(tone));mesh.rotation.x=-Math.PI/2;mesh.scale.set(w,d,depth);mesh.position.set(x,y,z);p.add(mesh);return mesh;
}
function roomRug(p,x,z,w,d,style){
 if(style<7){runner(p,x,z,w,d,rugColors[style],0xf4dec4);return;}
 const q=group(p,x,.012,z);
 if(style===7){
  scallop(q,0xb77d90,0,.007,0,w,d,6,.024,.13);
  scallop(q,0xffe6d7,0,.031,0,w*.96,d*.96,6,.015,.13);
  scallop(q,0xe2a9b8,0,.046,0,w*.91,d*.91,6,.015,.13);
  scallop(q,0xf5cbd2,0,.062,0,w*.72,d*.72,6,.012,.13);
  ball(q,0xffe5b5,0,.076,0,w*.30,.022,d*.30);ball(q,0xf3bb79,0,.09,0,w*.235,.015,d*.235);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;ball(q,0xfff3d7,Math.sin(a)*w*.101,.103,Math.cos(a)*d*.101,w*.024,.018,d*.024);}
 }else if(style===9){
  scallop(q,0x9694bf,0,.008,0,w,d,8,.025,.09);scallop(q,0xe4def1,0,.035,0,w*.96,d*.96,8,.015,.09);scallop(q,0xb8b9dc,0,.051,0,w*.88,d*.88,8,.014,.09);
  // A moon silhouette cut in the tufting with a second lavender disk.
  const moon=new T.Shape();moon.moveTo(.11,.24);moon.bezierCurveTo(-.22,.37,-.36,.01,-.22,-.20);moon.bezierCurveTo(-.08,-.38,.18,-.28,.23,-.09);moon.bezierCurveTo(-.02,-.23,-.15,.04,.11,.24);moon.closePath();
  const m=new T.Mesh(new T.ExtrudeGeometry(moon,{depth:.014,bevelEnabled:false,curveSegments:24}),color(0xffe2a1));m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.set(.03,.071,0);q.add(m);
  for(const [xx,zz,size] of [[.24,-.22,.11],[.22,.19,.075],[-.27,-.15,.065],[-.16,.28,.07]]){const a=star(q,xx*w,.092,zz*d,size*Math.min(w,d));a.rotation.x=-Math.PI/2;}
 }else{
  scallop(q,0xc5a17d,0,.01,0,w,d,7,.022,.05);scallop(q,0xf6e2c7,0,.033,0,w*.94,d*.94,7,.016,.05);scallop(q,0xffeee0,0,.05,0,w*.84,d*.84,7,.012,.05);
  pawMotif(q,0,.071,0,Math.min(w,d)*.86,0xc38f83);for(const side of [-1,1])pawMotif(q,side*w*.26,.07,d*.24,.50,0xd1b18c);
 }
 return q;
}
function wallPattern(p,style,w,h,z,y=0){
 if(style===6){for(let i=-Math.ceil(w/.80);i<=Math.ceil(w/.80);i++){const x=i*.80;if(Math.abs(x)<w/2-.10)box(p,0xdcb6b6,x,y+h/2,z,.34,h,.018);}for(let i=1;i<h/.65;i++)box(p,0xe2bfc0,0,y+i*.65,z+.009,w,.26,.017);}
 if(style===7){for(let i=-Math.ceil(w/.7);i<=Math.ceil(w/.7);i++){const x=i*.7;if(Math.abs(x)<w/2-.10){box(p,0xb9cbbb,x,y+h/2,z,.20,h,.018);box(p,0xf6eee0,x+.14,y+h/2,z+.007,.036,h,.02);}}}
}
function bedSocial(p,x,z,style){
 const bed=group(p,x,0,z);cushion(bed,style===7?0xa9b2c9:0xa98176,0,.30,0,2.55,.45,2.65);cushion(bed,0xf2ddc6,0,.58,0,2.45,.29,2.5);cushion(bed,bedColors[style],0,.76,.36,2.46,.16,1.54);
 for(const d of [-1,1]){cushion(bed,0xffeee0,d*.62,.82,-.86,1.10,.20,.56);for(let i=0;i<5;i++)ball(bed,0xe8c2ac,d*.62+(i-2)*.14,.88,-.60,.04,.015,.018);}
 for(const z1 of [-.32,1.01])for(let i=0;i<9;i++)ball(bed,new T.Color(bedColors[style]).lerp(new T.Color(0xffefe1),.38).getHex(),(i-4)*.245,.85,z1,.075,.012,.020);
 if(style===6){for(let i=0;i<5;i++)for(let j=0;j<3;j++){const xx=(i-2)*.46,zz=(j-1)*.44+.37;cushion(bed,(i+j)%2?0xe8b2bc:0xf2d0d1,xx,.85,zz,.43,.025,.41);if((i+j)%2===0){ball(bed,0xbd7c85,xx,.872,zz,.14,.035,.16);for(let k=0;k<3;k++)ball(bed,0xf4e4ae,xx+(k-1)*.03,.891,zz,.018,.014,.018);ball(bed,0x8da285,xx,.875,zz-.075,.13,.025,.05);}}
 }else if(style===7){for(let i=0;i<4;i++){let xx=(i%2?1:-1)*.65,zz=(i<2?-.07:.78);for(let j=0;j<3;j++)ball(bed,0xf0eee0,xx+(j-1)*.16,.856,zz,.23,.028,.20+(j===1?.11:0));}}
 return bed;
}
function sofaSocial(p,x,z,style=0){
 const q=group(p,x,0,z),tone=sofaColors[style],base=style===0?0xb8868a:new T.Color(tone).multiplyScalar(.84).getHex(),arms=style===0?0xc69298:new T.Color(tone).multiplyScalar(.92).getHex();
 cushion(q,base,0,.44,0,2.96,.60,1.09);
 if(style===10){for(let i=0;i<5;i++){const xx=(i-2)*.52;ball(q,tone,xx,1.04+(i%2)*.10,-.39,.75,.95+(i%2)*.04,.42);}cushion(q,tone,0,.75,-.39,2.70,.27,.39);}
 else cushion(q,tone,0,1.03,-.40,2.80,.88,.31);
 for(const d of [-1,1]){cushion(q,arms,d*1.34,.73,0,.32,.55,1.13);cushion(q,style===10?0xe7edf2:style===9?0xf0d5d9:0xf5d8cc,d*.62,.77,.04,1.17,.18,.88);}
 // Piping and little embroidered stitches add soft textile detail.
 for(const side of [-1,1]){
  bend(q,new T.Color(tone).lerp(new T.Color(0xffefdb),.36).getHex(),[side*.09,.862,.48],[side*1.14,.862,.48],.016);
  for(let i=0;i<6;i++)ball(q,new T.Color(tone).lerp(new T.Color(0xfff3e7),.26).getHex(),side*(.21+i*.16),.84,.49,.052,.013,.018);
 }
 // Cushions tucked away from the two sitting positions.
 for(const [dx,c] of [[-1.03,0x91b29b],[1.03,0xe9c183]]){const p1=cushion(q,style===6?0xf5dfaa:style===9?0xf4d7e0:style===10?0xdce8f4:c,dx,1.09,-.21,.42,.43,.17);p1.rotation.z=dx*.17;if(style===6){const detail=star(q,dx,1.09,-.107,.12);detail.rotation.z=dx*.17;}if(style===9){const h=heart(q,0xbe8798,dx,1.10,-.105,.32);h.rotation.z=dx*.15;}if(style===10){for(let i=0;i<3;i++)ball(q,0xf4eee7,dx+(i-1)*.10,1.10,-.092,.14,.13+(i===1?.08:0),.045);}}
 for(const d of [-1,1])for(const v of [-1,1])round(q,wood,d*1.29,.13,v*.39,.13,.27,.13);
 return q;
}
function pearlShell(p,x,y,z,tone=0xf2c9bf,scale=1){
 const q=group(p,x,y,z);q.scale.setScalar(scale);
 for(let i=0;i<9;i++){const a=(i-4)*.17,n=ball(q,i%2?tone:0xffe5d3,Math.sin(a)*.25,.095,-Math.cos(a)*.16,.15,.12,.45);n.rotation.y=-a;}
 ball(q,0xfff7e6,0,.14,.09,.19,.19,.19);return q;
}
function roomCoffeeTable(scene,style){
 if(style===0)return table(scene,-3.45,-.11,1.4);
 const q=group(scene,-3.45,0,-.11),tone=style===1?0xc79d76:0xf0e3d0,leg=style===1?0xb58362:0xad8a73;
 if(style===1){round(q,tone,0,.91,0,1.55,.16,1.23);round(q,leg,0,.445,0,.24,.93,.24);round(q,leg,0,.10,0,.86,.18,.76);}
 else if(style===3){round(q,0xc6a081,0,.43,0,.33,.84,.33);scallop(q,0xb58e72,0,.045,0,.95,.85,6,.13);round(q,0xe8c7ac,0,.41,0,.43,.59,.43);
  scallop(q,0xb97d8d,0,.82,0,1.62,1.29,6,.12,.10);scallop(q,0xffe8d0,0,.94,0,1.54,1.23,6,.045,.10);scallop(q,0xe6bac7,0,.985,0,1.40,1.12,6,.025,.10);
 }
 else if(style===5){
  // Pearl pedestal with a wide, flat scalloped ceramic top usable for the guestbook.
  round(q,0xd4b79a,0,.085,0,.91,.15,.80);round(q,0xf5e8d8,0,.16,0,.79,.08,.70);
  ball(q,0xf8eadd,0,.46,0,.65,.64,.61);ball(q,0xfff4e7,-.08,.56,.22,.19,.19,.12);round(q,0xb0cbd0,0,.76,0,.41,.20,.37);
  const sh=new T.Shape();sh.moveTo(-.35,-.49);sh.bezierCurveTo(-.61,-.40,-.79,-.09,-.76,.19);
  sh.bezierCurveTo(-.79,.43,-.64,.57,-.43,.52);sh.bezierCurveTo(-.37,.69,-.16,.70,0,.60);sh.bezierCurveTo(.17,.70,.37,.69,.44,.52);sh.bezierCurveTo(.65,.57,.79,.43,.76,.19);sh.bezierCurveTo(.79,-.09,.61,-.40,.35,-.49);sh.quadraticCurveTo(0,-.56,-.35,-.49);sh.closePath();
  for(const [y,c,f,d] of [[.81,0x91b5bd,1,.11],[.92,0xffe6d5,.96,.045],[.965,0xcbe3e0,.88,.045]]){const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:14}),color(c));m.rotation.x=-Math.PI/2;m.scale.set(f,f,1);m.position.y=y;q.add(m);}
  for(const x of [-.54,-.34,0,.34,.54]){const ridge=ball(q,0xf6f2dd,x,.975,-.43+.10*Math.abs(x),.07,.043,.34);ridge.rotation.y=-x*.8;}
  // Pearly scallop fluting down the front apron, leaving the top unobstructed.
  for(let i=0;i<7;i++){const xx=(i-3)*.16,zz=.49-.14*Math.abs(i-3)/3;ball(q,0xe8e5d9,xx,.872,zz,.12,.14,.10);}
  ball(q,0xffeed8,0,.9,.55,.12,.12,.09);
 }
 else if(style===6){
  for(const side of [-1,1])for(const z of [-.35,.35]){round(q,0xa78b76,side*.49,.33,z,.13,.62,.13);ball(q,0xf1d8bc,side*.49,.08,z,.17,.12,.17);}
  round(q,0xc3919e,0,.72,0,1.56,.19,1.22);round(q,0xfae8d6,0,.84,0,1.48,.12,1.15);round(q,0xe2b2c4,0,.94,0,1.59,.15,1.25);
  for(let i=0;i<24;i++){const a=i*Math.PI/12;ball(q,0xffe9d6,Math.sin(a)*.72,.83,Math.cos(a)*.55,.075,.07,.075);}
  for(const side of [-1,1]){const r=ball(q,0xb786b5,side*.15,.66,.64,.34,.20,.10);r.rotation.z=side*.42;const tail=cushion(q,0xc794bb,side*.085,.49,.63,.11,.24,.07);tail.rotation.z=-side*.31;}ball(q,0xf6d9d1,0,.65,.69,.15,.14,.11);
 }
 else if(style===4){round(q,0xba8a7b,0,.43,0,.25,.86,.25);round(q,0xc69a83,0,.09,0,.83,.16,.78);round(q,0xd8adb3,0,.83,0,1.47,.27,1.18);round(q,0xf5e1ce,0,.965,0,1.48,.10,1.20);for(let i=0;i<10;i++){const a=i*Math.PI/5;ball(q,0xffeee0,Math.sin(a)*.68,.87,Math.cos(a)*.54,.15,.19,.14);}}
 else{cushion(q,tone,0,.91,0,1.46,.16,1.16);for(const x of [-.53,.53])for(const z of [-.43,.43])round(q,leg,x,.425,z,.13,.85,.13);}
 return q;
}
function roomExtra(scene,index,x,z){
 const q=group(scene,x,0,z),base=[0,0xb9896a,0xc6a286,0xe2c3b6,0xc9a28a,0xb9cbb7][index];
 if(index===1){
  cushion(q,base,0,.72,0,1.28,1.26,.68);cushion(q,0xe6c6a3,0,1.39,0,1.38,.13,.76);
  for(let i=0;i<3;i++){const y=.30+i*.36;cushion(q,0xe5c4a1,0,y,.36,1.15,.29,.055);ball(q,0xae7953,0,y,.42,.14,.07,.07);}
  for(const i of [-1,1])for(const j of [-1,1])round(q,0x946449,i*.52,.09,j*.23,.14,.18,.14);
  round(q,0xd9aeb3,-.40,1.55,.06,.25,.26,.25);ball(q,0x8dac84,-.40,1.78,.05,.34,.26,.32);
 }else if(index===2){
  cushion(q,base,0,.95,-.28,1.29,1.78,.14);
  for(const d of [-1,1])cushion(q,base,d*.59,.94,0,.12,1.81,.65);
  for(let i=0;i<3;i++){const y=.18+i*.68;cushion(q,base,0,y,0,1.29,.105,.65);for(let j=0;j<3;j++){const xx=(j-1)*.36;round(q,[0xdbaeb2,0x9bbcac,0xe0c59a][(i+j)%3],xx,y+.20,.05,.24,.30,.24);}}
  cushion(q,base,0,1.94,0,1.38,.13,.70);
 }else if(index===3){
  cushion(q,base,0,.96,0,1.44,.16,.72);for(const x1 of [-.57,.57])for(const z1 of [-.24,.24])round(q,0xb48c81,x1,.46,z1,.13,.88,.13);
  cushion(q,0xc49aa1,0,1.32,-.29,1.10,.71,.14);ball(q,0xa4bbbd,0,1.37,-.19,.88,.64,.07);
  cushion(q,0xf0e3d2,.36,1.07,.15,.43,.08,.26);round(q,0xc594a5,-.48,1.14,.06,.20,.25,.20);
 }else if(index===4){
  cushion(q,base,0,.55,0,1.37,.92,.69);cushion(q,0xf2ddc2,0,1.04,0,1.48,.13,.76);cushion(q,0xf0d5bd,0,1.77,-.32,1.41,1.30,.12);
  for(const side of [-1,1])cushion(q,base,side*.65,1.56,0,.12,1.10,.65);
  for(let i=0;i<2;i++){const yy=1.20+i*.53;cushion(q,0xd1a68d,0,yy,0,1.30,.075,.61);for(let j=0;j<3;j++){const xx=(j-1)*.39;round(q,0xf5dfc2,xx,yy+.095,0,.27,.10,.27);ball(q,[0xdca3b3,0xe4bf86,0xa5bd9e][(i+j)%3],xx,yy+.18,0,.25,.22,.24);ball(q,0xbf7d8c,xx,yy+.31,0,.07,.07,.07);}}
  cushion(q,0xd6b4b8,0,2.12,0,1.48,.16,.75);for(let i=0;i<3;i++)heart(q,0xf5dfd4,(i-1)*.35,.63,.36,.13);
 }else if(index===5){
  cushion(q,base,0,1.07,0,1.36,2.02,.76);cushion(q,0xf2e0c7,0,2.12,0,1.45,.15,.82);for(const side of [-1,1]){cushion(q,0xd3dfc7,side*.33,1.16,.407,.61,1.53,.075);cushion(q,0xc0cbb7,side*.33,1.16,.46,.49,1.32,.04);ball(q,0xb5936c,side*.12,1.12,.51,.085,.085,.06);round(q,0xaf8b74,side*.48,.10,.20,.12,.2,.12);}
  heart(q,0xe2b7bd,0,2.04,.47,.24);
 }
 return q;
}
function catTower(p,x,z,style=0){
 if(style){
  const q=group(p,x,0,z),trim=[0,0xc4b49b,0xd39fac,0xaecde0,0xa7b78f][style],soft=[0,0xf2dfc1,0xf1d8d7,0xf2eee7,0xe1e8c4][style];
  cushion(q,trim,0,.10,0,1.40,.19,1.22);
  // Keep the first cat landing at the same world coordinates in every design.
  for(const [a,b,h] of [[.38,.32,.52],[-.38,.04,1.10],[.28,-.23,1.78]]){
    round(q,0xc39e79,a,h/2,b,.19,h,.19);for(let i=.12;i<h;i+=.14)round(q,0xe6caa8,a,i,b,.23,.055,.23);
    cushion(q,trim,a,h,b,.91,.165,.77);cushion(q,soft,a,h+.11,b,.81,.12,.67);
  }
  if(style===1){round(q,trim,.28,1.98,-.23,.87,.40,.82);round(q,soft,.28,2.19,-.23,.76,.09,.71);ball(q,0xfbefe1,.28,2.24,-.23,.72,.12,.66);}
  else if(style===3){for(let i=0;i<5;i++)ball(q,soft,.28+(i-2)*.18,2.10+(.08*(i%2)),-.23,.42,.49,.58);cushion(q,trim,.28,1.94,-.23,.92,.13,.80);star(q,.28,2.40,-.23,.16);}
  else if(style===4){cushion(q,0x9c8466,.28,2.06,-.23,.92,.55,.75);ball(q,0x6d614d,.28,2.02,.16,.42,.36,.07);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(q,[0x8eaf75,0x9fc18a][i%2],.28+Math.cos(a)*.31,2.37,-.23+Math.sin(a)*.21,.49,.28,.40);}for(let i=0;i<3;i++)ball(q,0xe6c386,.12+i*.16,2.43,-.05,.11,.1,.11);}
  else{cushion(q,trim,.28,2.10,-.23,.94,.56,.75);ball(q,0xf0d4d7,.28,2.14,.155,.86,.50,.13);ball(q,0x9e717c,.28,2.13,.23,.47,.38,.07);for(const side of [-1,1])cone(q,trim,.28+side*.29,2.43,-.23,.26,.33,.21);}
  return q;
 }

 const q=group(p,x,0,z);cushion(q,0xbc957d,0,.10,0,1.38,.18,1.17);
 for(const [a,b,h] of [[-.37,.24,1.08],[.32,-.22,1.85],[.38,.32,.52]]){
  round(q,0xc19d78,a,h/2,b,.19,h,.19);
  for(let i=.12;i<h;i+=.12)round(q,0xe2c4a1,a,i,b,.23,.05,.23);
  cushion(q,0xb48778,a,h,b,.92,.17,.72);
  cushion(q,0xead6bd,a,h+.11,b,.81,.12,.62);
 }
 cushion(q,0xbc957d,.32,2.19,-.22,.89,.53,.68);ball(q,0x8e6b60,.32,2.20,.13,.45,.44,.08);
 return q;
}
function roomPlant(p,x,z,style){
 const q=group(p,x,0,z);if(!style)return q;const glaze=style===1?0xb47e60:style===3?0xa3b98b:0xe7c5b4;
 round(q,glaze,0,.26,0,.58,.52,.58);round(q,0x745b48,0,.53,0,.54,.07,.54);round(q,new T.Color(glaze).lerp(new T.Color(0xffedce),.38).getHex(),0,.47,0,.64,.105,.64);round(q,0xf3e2c9,0,.075,0,.64,.065,.64);ball(q,0xf9ecdd,0,.24,.285,.10,.09,.021);for(const a of [-.065,0,.065])ball(q,0xf9ecdd,a,.315,.28,.045,.041,.018);
 if(style===5){for(let i=0;i<7;i++){const a=i*2.399,xx=Math.cos(a)*.23,zz=Math.sin(a)*.23,y=.92+(i%3)*.17;bend(q,0x749766,[0,.50,0],[xx,y,zz],.018);for(let n=0;n<5;n++)ball(q,[0xa38ac4,0xb79cd6,0xd2b7dc][i%3],xx, y-.06+n*.045,zz,.11,.075,.11);ball(q,0x83a77a,xx*.55,.72,zz*.55,.23,.08,.15);}return q;}
 if(style===6){for(const [xx,zz,y] of [[-.22,.09,1.05],[.21,-.09,1.19],[.13,.23,.97]]){bend(q,0x71976a,[0,.50,0],[xx,y,zz],.025);const f=flowerMotif(q,xx,y,zz,.45,0xe8b554,0x936c44);f.rotation.x=1.25;ball(q,0x8cab74,xx*.66,.79,zz+.06,.27,.12,.16);}return q;}
 if(style===7){bend(q,0x99714f,[0,.51,0],[-.10,.85,.02],.065);bend(q,0x987454,[-.10,.85,.02],[.12,1.13,0],.052);for(const [xx,y,zz,w] of [[-.25,.89,.06,.53],[.23,1.04,-.08,.55],[.06,1.29,0,.52]]){bend(q,0x987454,[0,.8,0],[xx,y,zz],.037);ball(q,0x82a779,xx,y,zz,w,.27,.40);ball(q,0x91ba82,xx-.08,y+.08,zz+.04,w*.65,.23,.26);}return q;}
 if(style===4){for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.cos(a)*.28,z=Math.sin(a)*.28; const stem=ball(q,0x6fa178,x,.75,z,.33,.13,.21);stem.rotation.y=-a;ball(q,0xd96d7a,x,.61,z,.15,.20,.16);ball(q,0x75a083,x,.72,z,.16,.055,.15);for(let j=0;j<3;j++)ball(q,0xffe0aa,x-.04+j*.04,.63,z+.08,.018,.022,.015);}return q;}
 if(style===3){for(const [xx,zz,h,tone] of [[-.18,.06,.33,0xd99088],[.16,-.10,.50,0x89b7a0],[.17,.17,.23,0xe6bc76]]){round(q,0xf7e4c9,xx,.53+h/2,zz,.12,h,.12);ball(q,tone,xx,.53+h,zz,.32,.19,.30);for(let i=0;i<3;i++)ball(q,0xffefda,xx+(i-1)*.06,.53+h+.073,zz+Math.cos(i*2)*.055,.045,.024,.045);}return q;}

 for(let i=0;i<7;i++){const a=i*Math.PI*2/7,xx=Math.cos(a)*.46,zz=Math.sin(a)*.41,h=style===1?1.05+(i%3)*.19:.89+(i%3)*.13;bend(q,0x61875e,[0,.49,0],[xx,h,zz],.026);const leaf=ball(q,style===1?(i%2?0x528264:0x739c70):0x73a37b,xx,h,zz,.47,.13,.29);leaf.rotation.y=-a;leaf.rotation.z=.25*Math.cos(a);if(style===2){for(let j=0;j<5;j++){const b=j*Math.PI*2/5;ball(q,i%2?0xe8afbd:0xffdd9c,xx+Math.cos(b)*.10,h+.10+Math.sin(b)*.09,zz,.16,.16,.14);}ball(q,0xf2c66b,xx,h+.10,zz+.04,.105,.105,.13);}}
}
function gardenNook(scene,x,z,style){
 if(!style)return;const q=group(scene,x,0,z),tone=style===1?0xd7abb3:style===3?0x9bc9ca:0x9fba9a;
 if(style===3){
  scallop(q,0xb7a38e,0,.04,0,2.27,1.60,8,.10,.045);scallop(q,0xf0d8b9,0,.14,0,2.21,1.54,8,.075,.045);
  ball(q,0xa0c9c9,.28,.23,-.01,1.58,.11,1.16);ball(q,0x72b5c1,.28,.285,-.01,1.35,.035,.96);
  for(const [xx,zz,tone,k] of [[-.68,-.23,0xe9b6b3,1],[-.60,.34,0xf5d7b0,.8],[.72,.39,0xbcc3df,.73]])pearlShell(q,xx,.26,zz,tone,k);
  pearlShell(q,.35,.32,-.14,0xffe2d4,1.15).rotation.x=.85;ball(q,0xfff3d8,.35,.63,-.09,.27,.27,.27);
  for(const d of [-1,1]){bend(q,0x92af99,[d*.87,.18,-.33],[d*.80,.58,-.33],.028);ball(q,0x9fc2ac,d*.78,.56,-.34,.16,.12,.30);for(let j=0;j<3;j++){const f=flowerMotif(q,d*.81+(j-1)*.11,.62+j*.04,-.33,.20,0xeab8bc,0xffe2a0);f.rotation.x=1.2;}}
  for(let j=0;j<5;j++)ball(q,0xf6f5df,.08+j*.12,.306,.19+Math.sin(j)*.065,.10,.012,.045);
  return q;
 }
 if(style===4){
  scallop(q,0xc6a484,0,.03,0,2.35,1.55,8,.105,.05);scallop(q,0xd1dfbd,0,.135,0,2.25,1.45,8,.09,.05);
  // Little ceramic bunny nestled in a bed of flowering daisies.
  ball(q,0xfdf0e2,0,.42,.07,.57,.48,.52);ball(q,0xfdf0e2,0,.78,.11,.51,.43,.46);
  for(const d of [-1,1]){const ear=ball(q,0xfdf0e2,d*.12,1.12,.055,.18,.48,.17);ear.rotation.z=-d*.13;const inside=ball(q,0xe8b5bf,d*.12,1.13,.13,.09,.35,.035);inside.rotation.z=-d*.13;ball(q,0x67524f,d*.10,.81,.318,.056,.07,.027);ball(q,0xeab5b7,d*.15,.74,.316,.075,.04,.025);ball(q,0xfdf0e2,d*.19,.32,.25,.23,.15,.26);}
  ball(q,0xc38f93,0,.765,.338,.055,.042,.026);ball(q,0xffffff,0,.46,-.20,.24,.23,.21);
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9,xx=Math.sin(a)*.88,zz=Math.cos(a)*.48,y=.38+(i%3)*.10;bend(q,0x86a17c,[xx,.19,zz],[xx*.93,y,zz],.022);const leaf=ball(q,0x95b68b,xx,.28,zz,.20,.085,.15);leaf.rotation.y=a;const f=flowerMotif(q,xx*.93,y,zz,.33,[0xf1b8c7,0xffeccd,0xc6b7df][i%3],0xe6b96e);f.rotation.x=.85;}
  return q;
 }

 cushion(q,0xc9b098,0,.075,0,2.55,.13,1.60);cushion(q,tone,0,.18,0,2.35,.11,1.40);
 for(const [id,xx,zz,scale] of (style===1?[[2,-.78,-.26,.82],[6,.66,-.22,.68],[4,0,.28,.64]]:[[1,-.76,-.27,.72],[7,.70,-.20,.84],[5,0,.27,.70]])){
  const pot=group(q,xx,.22,zz);pot.scale.setScalar(scale);roomPlant(pot,0,0,id);
 }
 for(const a of [-1,1]){round(q,0xbfa185,a*1.05,.40,.58,.10,.36,.10);ball(q,0xf6d7aa,a*1.05,.62,.58,.22,.22,.22,.22);}
 return q;
}
// Lightweight props are created once per pet on first use, reused between care actions.
function petBowl(scene,isDog){
 const q=group(scene,0,0,0),tone=isDog?0x97afd1:0xe2a4ab;
 round(q,tone,0,.043,0,.40,.085,.40);round(q,0xf9eadb,0,.081,0,.35,.025,.35);
 const rim=ring(q,tone,0,.103,0,.36,.36,.36);rim.rotation.x=-Math.PI/2;
 const kibble=[];
 for(let i=0;i<9;i++){const a=i*2.399,r=i===0?0:.105;const k=ball(q,[0x9e694c,0xb87d56,0xc89160][i%3],Math.cos(a)*r,.104+(i%2)*.009,Math.sin(a)*r,.072,.044,.059);k.rotation.y=i*.7;kibble.push(k);}
 // Tiny paw motif embossed on the front of the bowl.
 ball(q,0xffe6d9,0,.047,.198,.049,.034,.008);
 for(const x of [-.038,0,.038])ball(q,0xffe6d9,x,.077,.194,.023,.024,.008);
 q.visible=false;return {root:q,kibble};
}
function roomPetDish(parent,x,z,style,isWater=false){
 const q=group(parent,x,0,z),tone=bowlColors[style]||bowlColors[1];
 round(q,0xb99b87,0,.034,0,.50,.063,.50);
 round(q,tone,0,.105,0,.59,.16,.59);
 round(q,0xffeee0,0,.185,0,.49,.025,.49);
 const lip=ring(q,tone,0,.194,0,.49,.49,.49);lip.rotation.x=-Math.PI/2;
 const kibble=[];
 if(isWater){round(q,0x99cbd5,0,.207,0,.455,.020,.455,.88);ball(q,0xe4f8f5,-.10,.22,.045,.14,.013,.05);ball(q,0xe4f8f5,.06,.22,-.06,.07,.01,.035);}
 else for(let i=0;i<13;i++){const a=i*2.399,r=i<2?.048:.10+(i%3)*.035;const k=ball(q,[0xc28c60,0x996b50,0xd5a16e][i%3],Math.cos(a)*r,.213+(i%2)*.009,Math.sin(a)*r,.075,.046,.066);k.rotation.y=i*.8;kibble.push(k);}
 ball(q,0xfff1df,0,.095,.296,.088,.056,.013);
 for(const dx of [-.062,0,.062])ball(q,0xfff1df,dx,.14,.29,.035,.035,.013);
 return {root:q,kibble};
}
function petToy(scene,isDog){
 const q=group(scene,0,0,0),tone=isDog?0xe4b979:0xca8bb1,accent=isDog?0xfce8b9:0xf2c6dc;
 ball(q,tone,0,0,0,.24,.24,.24);
 const a=ring(q,accent,0,0,0,.225,.225,.225);a.rotation.y=.63;
 const b=ring(q,accent,0,0,0,.218,.218,.218);b.rotation.x=1.21;b.rotation.z=.49;
 if(!isDog){bend(q,accent,[.07,-.08,.05],[.16,-.055,.12],.009);bend(q,accent,[.16,-.055,.12],[.20,-.02,.14],.009);}
 q.visible=false;return {root:q};
}
// Modular home furniture shares the exact same geometry with the shop thumbnails.
function homeFurniture(parent,key,value,x=0,z=0){
 const q=group(parent,x,0,z),accent=value===2?(key==='sink'?0x9ebdab:key==='coffee'?0xb8abc8:0xe0b6c1):0xe9d8bc,wood=0xbb9677,cream=0xfff0d8,dark=0x66797b;
 const knob=(x,y,z)=>ball(q,0xb99b79,x,y,z,.07,.07,.045);
 const mug=(x,y,z,c)=>{round(q,c,x,y+.105,z,.20,.21,.20);round(q,0x8f6753,x,y+.214,z,.165,.012,.165);ring(q,c,x+.123,y+.12,z,.16,.16,.07);};
 const legs=(w,d,h)=>{for(const a of [-1,1])for(const b of [-1,1])round(q,wood,a*w/2,h/2,b*d/2,.085,h,.085);};
 const chair=(cx,cz,yaw)=>{const a=group(q,cx,0,cz);a.rotation.y=yaw;for(const i of [-1,1])for(const j of [-1,1])round(a,wood,i*.25,.23,j*.23,.065,.46,.065);cushion(a,accent,0,.48,0,.64,.14,.61);cushion(a,accent,0,.86,-.28,.65,.64,.12);};
 if(key==='desk'){
  // Compact desk, rounded display, keyboard, mouse, tower and tucked stool.
  legs(1.35,.56,.83);cushion(q,accent,0,.87,-.09,1.65,.13,.72);
  cushion(q,cream,-.53,.48,-.10,.39,.66,.53);for(let i=0;i<3;i++){box(q,accent,-.53,.33+i*.22,.18,.36,.19,.045);knob(-.53,.33+i*.22,.216);}
  box(q,0x89827e,.16,.97,-.30,.39,.075,.23);round(q,0xa59c98,.16,1.16,-.30,.08,.32,.08);
  cushion(q,cream,.16,1.47,-.31,.88,.59,.12);cushion(q,0x6f9a9b,.16,1.47,-.236,.77,.47,.036);
  for(const [sx,sy,c] of [[-.10,1.50,0xe6c6c6],[.08,1.55,0xe4e8c8],[.28,1.43,0xcbdfca]])cushion(q,c,sx+.16,sy,-.209,.19,.11,.017);
  cushion(q,0xffe9d9,.12,.96,.15,.58,.035,.20);for(let i=0;i<6;i++)for(let j=0;j<2;j++)box(q,0xc4a8a3,-.10+i*.085,.982,.10+j*.085,.055,.012,.045);
  ball(q,cream,.53,.97,.14,.14,.045,.20);cushion(q,dark,.58,.37,-.25,.27,.66,.50);ball(q,0xa3cfbd,.58,.58,.012,.065,.065,.025);
  chair(0,.60,Math.PI);
 }else if(key==='dining'){
  round(q,wood,0,.42,0,.18,.78,.18);round(q,wood,0,.06,0,.73,.10,.73);
  round(q,cream,0,.83,0,1.40,.13,1.40);round(q,accent,0,.90,0,1.05,.018,1.05);
  for(const d of [-1,1]){chair(d*.98,0,-d*Math.PI/2);round(q,0xfff5df,d*.35,.926,.03,.36,.034,.36);round(q,0xe7c5b3,d*.35,.945,.03,.27,.012,.27);mug(d*.28,.926,-.35,cream);}
  round(q,0xd9bf9c,0,1.04,0,.23,.24,.23);for(let j=0;j<3;j++){bend(q,0x91a17d,[0,1.13,0],[(j-1)*.10,1.40,-.06+j*.04],.013);ball(q,0xe3a9b9,(j-1)*.10,1.43,-.06+j*.04,.12,.11,.12);}
 }else if(key==='sink'){
  cushion(q,accent,0,.51,0,1.95,1.02,.84);cushion(q,cream,0,1.06,0,2.02,.13,.92);
  for(const d of [-1,1]){cushion(q,shadeKitchen(accent,.92),d*.48,.51,.435,.87,.78,.055);knob(d*.18,.72,.48);}
  cushion(q,0xb2c6c3,-.40,1.132,0,.90,.07,.65);cushion(q,0x879c9c,-.40,1.18,0,.73,.065,.49);cushion(q,0xa5babb,-.40,1.197,.01,.60,.018,.37);
  bend(q,0xb3bfb8,[-.4,1.13,-.34],[-.4,1.47,-.34],.037);bend(q,0xb3bfb8,[-.4,1.47,-.34],[-.4,1.47,-.08],.037);
  bend(q,0xb3bfb8,[-.4,1.47,-.08],[-.4,1.39,-.08],.035);
  cushion(q,0x6e8182,.55,1.16,.02,.76,.08,.68);round(q,0x9ba8a4,.55,1.21,.02,.46,.03,.46);round(q,0xc8a18d,.55,1.285,.02,.40,.15,.40);round(q,0xf1d3b9,.55,1.37,.02,.43,.05,.43);ball(q,0xb69275,.55,1.43,.02,.10,.075,.10);for(const d of [-1,1])ball(q,0xe9d2b6,.55+d*.21,1.27,.02,.11,.06,.09);
 }else if(key==='fridge'){
  cushion(q,accent,0,.95,0,1.12,1.90,1.00);cushion(q,cream,0,1.47,.49,1.02,.78,.12);cushion(q,cream,0,.49,.49,1.02,.97,.12);
  for(const y of [1.43,.61])cushion(q,0xb4937c,-.36,y,.59,.09,.28,.075);
  for(let i=0;i<3;i++)ball(q,[0xe9b4bd,0xb9d0b7,0xe8c98f][i],.23+.084*Math.sin(i*2),1.59-i*.14,.58,.095,.095,.032);
  cushion(q,0xf2e5d3,.13,.72,.565,.28,.21,.023);for(let j=0;j<3;j++)box(q,0xbc9d92,.13,.77-j*.05,.58,.18,.011,.012);
 }else if(key==='coffee'){
  cushion(q,accent,0,.52,0,1.12,1.03,.77);cushion(q,cream,0,1.06,0,1.22,.12,.84);
  for(const d of [-1,1]){cushion(q,shadeKitchen(accent,.91),d*.27,.52,.40,.49,.72,.055);knob(d*.08,.70,.44);}
  // Espresso machine: colored shell, dark brew cavity, steam wand and cup.
  cushion(q,shadeKitchen(accent,.90),-.10,1.42,-.04,.76,.62,.58);cushion(q,dark,-.10,1.34,.26,.59,.37,.08);
  cushion(q,cream,-.10,1.64,.26,.62,.14,.06);ball(q,0x9bb5a5,-.30,1.64,.296,.07,.07,.030);ball(q,0xd4a2a5,-.10,1.64,.296,.07,.07,.030);
  box(q,0x7a8a87,-.10,1.49,.31,.25,.07,.12);mug(-.10,1.135,.28,0xf5d7cd);bend(q,0xbcc7c4,[.24,1.47,.26],[.34,1.22,.30],.023);
  round(q,0xd7a980,.46,1.22,-.14,.19,.30,.19);round(q,cream,.46,1.39,-.14,.20,.06,.20);mug(.43,1.11,.23,cream);
 }
 return q;
}
function shadeKitchen(hex,f){const c=new T.Color(hex);c.multiplyScalar(f);return c.getHex();}
function homeStaircase(scene,floor){
 const q=group(scene,7.76,0,3.92),wood=0xc39c7d,trim=0xf0d7b6,rail=0xae8169;
 if(floor===1){
  for(let i=0;i<10;i++){const h=(i+1)*.205,z=-i*.30;box(q,wood,0,h/2,z,1.20,h,.33);cushion(q,trim,0,h+.045,z,1.28,.09,.36);}
  for(const d of [-1,1]){for(const i of [0,3,6,9])round(q,rail,d*.65,(i+1)*.205+.34,-i*.30,.065,.66,.065);bend(q,rail,[d*.65,.88,0],[d*.65,2.72,-2.70],.052);}
 }else{
  // Open cutaway stairwell on the upper storey: the treads descend below the floor.
  box(q,0x987d6e,0,-1.98,-1.49,1.38,.10,3.26);
  for(let i=0;i<10;i++){const y=-i*.205,z=-i*.30;box(q,wood,0,y-.10,z,1.21,.20,.33);cushion(q,trim,0,y+.015,z,1.28,.075,.36);}
  for(const d of [-1,1]){for(const i of [0,3,6,9])round(q,rail,d*.65,-i*.205+.34,-i*.30,.065,.66,.065);bend(q,rail,[d*.65,.68,0],[d*.65,-1.16,-2.7],.052);}
  // Rail at the open side is fixed and does not occupy the furniture grid.
  for(const z of [-.12,-1.45,-2.83])round(q,rail,-.69,.38,z,.07,.76,.07);
  bend(q,rail,[-.69,.80,.07],[-.69,.80,-3.04],.05);
 }
 round(q,rail,-.72,.24,.16,.09,.48,.09);ball(q,0xffe7ad,-.72,.56,.16,.25,.25,.25,.45);
 return q;
}
export function makeSocialWorld(kind,roomInput,{floor=1,preview=false}={}){
 const room=roomFloor(roomInput,floor),roamFloors=kind==='home'&&room.expanded&&!preview;
 const targetFloor=(idx,now=Date.now())=>1+(Math.floor((now+idx*18000)/36000)%2);
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xffe5b9,2.15);sun.position.set(-6,10,7);
 const hemi=new T.HemisphereLight(0xfff0d8,0x9aa9b7,1.65);
 scene.add(sun,hemi);const fill=new T.DirectionalLight(0xe0ecff,.64);fill.position.set(6,5,-7);scene.add(fill);
 const winter=kind==='snow',inside=kind==='home',rose=kind==='cherry',interior=['home','cafe','shop','bakery'].includes(kind),obstacles=[],spots=[],pets=[],effects=[],treeBulbs=[],treasureModels=new Map(),cropModels=[];
 let fishingProp=null,fishingState=null,treeGlow=null,treePool=null,treeLight=null,treeOn=false,lampShade=null,lampGlow=null,lampPool=null,lampOn=true,rippleRings=[],ripplesAt=-100,towerPet=null,towerPets={},towerPositions={},dishProps={},motions=new Map(),portalEffects=[],parkScene=null,beachScene=null;
 const hue=interior?0xe1c4ae:kind==='beach'?0x9acbd0:kind==='park'?0xc3d9cf:winter?0x9eb7dc:rose?0xf0bfcc:0x9fc9bf;
 scene.background=new T.Color(hue);scene.fog=new T.FogExp2(hue,inside?.017:.026);
 scene.userData.sky=interior?['#eee1cf','#e4bdab']:kind==='beach'?['#91cfde','#e5f2df']:kind==='park'?['#b6d5dd','#f6e9c9']:winter?['#718bb6','#c2d6e8']:rose?['#efb9ce','#f9e3d5']:['#afd2c7','#e6e8c7'];
 const spot=(id,label,x,z,h,range=1.35,verb='조사')=>{const o={id,label,x,z,h,range,verb};spots.push(o);return o};
 const obstacle=(x,z,r)=>obstacles.push({x,z,r});
 const animateObject=(id,obj,effect='hop')=>{obj.traverse(o=>o.userData.animated=true);motions.set(id,{obj,effect,x:obj.position.x,y:obj.position.y,rz:obj.rotation.z,at:-100});return obj;};
 const seats=inside?roomSeats(room):kind==='cafe'?cafeRestSlots:expansionRestSlots[kind]|| (rose?{pergola:[{x:4.55,z:1.25,y:.56,yaw:0,exitX:4.55,exitZ:2.48,pose:'sit'}]}:{});

 if(inside){
  const at=room.layout,shown=key=>roomItemVisible(room,key);
  // Keep the original wood plank joints and room trim, adjusted to each palette.
  const plankSeams=[0xb98872,0xc6a37d,0xa89483,0x927254,0x6c5144,0xb7a692];
  if(floor===2&&room.expanded){
   box(scene,floorColors[room.floor],-1.12,-.11,0,16.76,.20,16);
   box(scene,floorColors[room.floor],8.36,-.11,-3.72,2.28,.20,8.56);box(scene,floorColors[room.floor],8.36,-.11,6.05,2.28,.20,3.90);
   box(scene,floorColors[room.floor],9.03,-.11,2.2,.94,.20,3.6);
   for(let i=-9;i<=8;i++)box(scene,plankSeams[room.floor],i*.88,.002,0,.035,.014,15.9);
  }else{box(scene,floorColors[room.floor],0,-.11,0,19,.20,16);for(let i=-9;i<=9;i++)box(scene,plankSeams[room.floor],i*.88,.002,0,.035,.014,15.9);}
  box(scene,wallColors[room.wall],0,1.67,-6.8,17,3.36,.15);wallPattern(scene,room.wall,17,3.35,-6.716);
  box(scene,0xa67d73,0,.12,-6.68,17,.24,.16);
  for(const x of [-4.4,3.7])stainedWindow(scene,x,2.07,-6.66,2.42,1.72,0xb68c7d,true);
  // Curtain rail, folded fabric and cozy warm lighting.
  for(const x of [-4.4,3.7]){bend(scene,0xb18070,[x-1.49,3.02,-6.47],[x+1.49,3.02,-6.47],.052);for(const d of [-1,1])for(let j=0;j<4;j++)cushion(scene,0xc49baf,x+d*(.91+j*.12),2.20,-6.40,.19,1.60,.17);}
  if(room.expanded){
   homeStaircase(scene,floor);spot('stairs',floor===1?'2층 계단':'1층 계단',STAIRS.x,STAIRS.z,STAIRS.h,STAIRS.range,floor===1?'올라가기':'내려가기');
  }else if(!preview){spot('expand-home','2층 집 확장',6.8,4.0,.65,2.05,'확장하기');}
  for(const key of Object.keys(kitchenNames))if(shown(key)){const loc=at[key];homeFurniture(scene,key,room[key],loc.x,loc.z);obstacles.push(roomObstacle(key,loc,room));
   spot(key,kitchenNames[key][room[key]],loc.x,loc.z,key==='fridge'?1.9:key==='desk'?1.8:key==='coffee'?1.72:1.3,ROOM_LAYOUT[key].r+.72,{desk:'앉기',dining:'앉기',sink:'요리하기',fridge:'열어 보기',coffee:'커피 만들기'}[key]);}
  if(shown('rug'))roomRug(scene,at.rug.x,at.rug.z,4.8,6.1,room.rug);
  if(shown('sofa')){sofaSocial(scene,at.sofa.x,at.sofa.z,room.sofa);obstacle(at.sofa.x,at.sofa.z,1.37);spot('sofa','소파',at.sofa.x,at.sofa.z,1.56,2.02,'앉기');}
  if(shown('table')){const table1=roomCoffeeTable(scene,room.table);table1.position.x=at.table.x;table1.position.z=at.table.z;table1.scale.y=.62;
  // A single coffee table with the guestbook and a decorative cup.
  ball(table1,0xf4ebd9,-.48,1.01,.07,.30,.075,.25);ball(table1,0x9e7865,-.48,1.12,.07,.17,.19,.17);
  obstacle(at.table.x,at.table.z,.63);
  const book=group(table1,.12,1.035,.02);book.rotation.y=-.13;
  cushion(book,0xb9787e,0,0,0,.72,.065,.53);
  for(const d of [-1,1]){
   const page=group(book,d*.166,.055,0);page.rotation.z=-d*.085;
   cushion(page,0xffebd5,0,0,0,.332,.055,.468);
   cushion(page,0xfff7e4,0,.031,0,.314,.021,.435);
   for(let j=0;j<4;j++)box(page,0xd5b3a2,0,.047,-.122+j*.076,.22-(j===3?.046:0),.008,.012);
  }
  box(book,0xd2929a,0,.085,.10,.028,.012,.44);
  bend(table1,0x83946d,[.57,1.02,-.13],[.54,1.02,.27],.022);
  ball(table1,0xeacb90,.57,1.021,-.15,.055,.050,.08);
  spot('guestbook','방명록',at.table.x,at.table.z,1.12,1.45,'펼치기');}
  else{ // Keep a small portable guestbook at the entry, even with all furniture stored.
   const book=group(scene,-.25,.045,4.35);book.rotation.y=-.15;cushion(book,0xb9787e,0,0,0,.67,.075,.48);
   for(const d of [-1,1]){cushion(book,0xffebd5,d*.15,.052,0,.30,.04,.43);for(let j=0;j<3;j++)box(book,0xd5b3a2,d*.15,.075,-.09+j*.075,.20,.006,.012);}
   spot('guestbook','방명록',-.25,4.35,.55,1.35,'펼치기');}
  for(const id of ['tower','tower2'])if(shown(id)){const loc=at[id],style=id==='tower'?room.tower:room.tower2-1;
   catTower(scene,loc.x,loc.z,style);obstacle(loc.x,loc.z,.70);spot(id,shown('tower2')?(id==='tower'?'캣타워 1':'캣타워 2'):'캣타워',loc.x,loc.z,2.75,1.55,'살펴보기');towerPositions[id]={landing:{x:loc.x+.38,z:loc.z+.32,y:.68},approach:{x:loc.x+.35,z:loc.z+1.16}};}
  for(const id of ['foodBowl','waterBowl'])if(shown(id)){const loc=at[id],water=id==='waterBowl';dishProps[id]=roomPetDish(scene,loc.x,loc.z,room[id],water);obstacle(loc.x,loc.z,.29);spot(id,water?'물그릇':'밥그릇',loc.x,loc.z,.52,1.25,water?'물 주기':'밥 주기');}
  // The extra-furniture choice replaces the left-side bookshelf in place.
  if(shown('extra')){obstacles.push(roomObstacle('extra',at.extra,room));
  if(room.extra){const item=roomExtra(scene,room.extra,at.extra.x,at.extra.z);item.scale.set(1.80,1.08,.94);spot('extra',extraNames[room.extra],at.extra.x,at.extra.z,room.extra===2?2.19:room.extra===1?1.88:room.extra>=4?2.48:1.92,1.68,'살펴보기');}
  else{parcelShelf(scene,at.extra.x,at.extra.z,false);spot('books','책장',at.extra.x,at.extra.z,2.45,1.68,'책 보기');}
  }
  let lamp=null;if(shown('lamp')){const side=table(scene,at.lamp.x,at.lamp.z,1.1);obstacle(at.lamp.x,at.lamp.z,.53);
  round(side,0x9c6f45,0,1.23,0,.08,.55,.08);lampShade=cone(side,0xefbb80,0,1.60,0,.56,.37,.56,.58);lampShade.userData.animated=true;lampGlow=glowOrb(scene,at.lamp.x,1.66,at.lamp.z,1.62,0xffca87);lampPool=lightPool(scene,at.lamp.x,at.lamp.z,3.3,3.1,0xffce99);strength(lampGlow,.70);strength(lampPool,.48);
  lamp=holidayPoint(scene,at.lamp.x,1.7,at.lamp.z,0xffbe7d,5);lamp.intensity=8;
  spot('lamp','무드등',at.lamp.x,at.lamp.z,1.95,1.5,'조명 끄기');}
  if(shown('bed')){bedSocial(scene,at.bed.x,at.bed.z,room.bed);
  obstacle(at.bed.x,at.bed.z,1.40);spot('bed','포근한 침대',at.bed.x,at.bed.z,1.28,2.02,'눕기');}
  if(shown('plant')){roomPlant(scene,at.plant.x,at.plant.z,room.plant);obstacle(at.plant.x,at.plant.z,.48);}
  if(shown('tree')){const tree=fir(scene,at.tree.x,at.tree.z,.79,room.tree===1);star(tree,0,2.68,0,.23);obstacle(at.tree.x,at.tree.z,1.04);}
  if(shown('garden')){gardenNook(scene,at.garden.x,at.garden.z,room.garden);obstacle(at.garden.x,at.garden.z,1.0);spot('garden',gardenNames[room.garden],at.garden.x,at.garden.z,1.08,1.65,'구경하기');}
  // Slot IDs remain stable for older interaction handlers even when the models change.
  for(const [id,index,sx,sz] of [['coco',room.pet1,-1.6,-.85],['nana',room.pet2,2.0,1.2]]){
   const free=(x,z)=>!obstacles.some(o=>obstacleBlocks(o,x,z,.24))&&!pets.some(p=>Math.hypot(x-p.x,z-p.z)<.6);
   let x=sx,z=sz;if(!free(x,z)){const candidates=[];for(let u=-6;u<=6;u+=.5)for(let v=-5;v<=5;v+=.5)if(free(u,v))candidates.push([u,v]);candidates.sort((a,b)=>Math.hypot(a[0]-sx,a[1]-sz)-Math.hypot(b[0]-sx,b[1]-sz));if(candidates.length)[x,z]=candidates[0];}
   const type=petTypes[index],isDog=index>=4,name=petNames[index]+(room.pet1===room.pet2?(id==='coco'?' 1':' 2'):'');
   const actor=petModel(type);actor.root.scale.setScalar(1.05);actor.root.traverse(o=>o.userData.animated=true);scene.add(actor.root);
   const markerBaseHeight=isDog?1.08:.96,marker=spot(id,name,x,z,markerBaseHeight,1.32,'쓰다듬기');
   const indexInRoom=pets.length,onFloor=!roamFloors||targetFloor(indexInRoom)===floor;actor.root.visible=onFloor;marker.collected=!onFloor;
   pets.push({onFloor,actor,x,z,id,name,type,isDog,species:isDog?'dog':'cat',petAt:-100,marker,markerBaseHeight,atTower:false,towerAt:-100,px:x,pz:z,elevation:0,yaw:Math.PI-.2,walk:[],wanderIndex:0,nextWander:id==='coco'?4.2:7.1});
  }
  // Prefer pet 2 as before, or pet 1 when the second slot is a dog.
  // Dogs never climb the tower; when both slots are dogs it is inspect-only.
  const cats=[...pets].reverse().filter(p=>!p.isDog),towerIds=Object.keys(towerPositions);
  towerIds.forEach((id,i)=>{const pet=cats[i]||cats[0]||null;towerPets[id]=pet;if(pet)spots.find(s=>s.id===id).verb=pet.name+' 부르기';});
  towerPet=towerPets.tower||towerPets.tower2||null;
  scene.userData.lamp=lamp;
 }else if(kind==='beach'||kind==='bakery'){
  const h={T,group,box,ball,round,cone,cushion,bend,ring,star,table,runner,stainedWindow,roomPlant,obstacle,spot,JOBS};
  if(kind==='beach')beachScene=buildBeach(scene,h);else buildBakery(scene,h);
 }else if(kind==='park'){
  parkScene=buildParkScene({T,scene,spot,obstacle,box,ball,round,ring,cone,group,bend,cushion,star,color,glowOrb,lightPool,strength});
  for(const s of spots){if(s.id==='park-claw'){s.job='park';s.range=JOBS.park.range;}if(s.id==='park-balloon'){s.job='parkBalloon';s.range=JOBS.parkBalloon.range;}}
 }else if(['cafe','farm','lake','shop'].includes(kind)){
  const board=(x,z,tone)=>{const q=group(scene,x,0,z);round(q,0xa67f65,-.32,.67,0,.10,1.25,.10);round(q,0xa67f65,.32,.67,0,.10,1.25,.10);cushion(q,tone,0,1.08,0,1.05,.65,.12);star(q,0,1.16,.10,.26);return q;};
  const cup=(p,x,y,z,tone=0xf5e1cb)=>{const q=group(p,x,y,z);round(q,0xfff0dc,0,.026,0,.36,.05,.36);round(q,tone,0,.14,0,.24,.23,.24);round(q,0x9e6f55,0,.263,0,.197,.016,.197);const handle=ring(q,tone,.17,.145,0,.15,.15,.075);handle.rotation.y=0;return q;};
  const chair=(x,z,yaw)=>{const q=group(scene,x,0,z);q.rotation.y=yaw;for(const a of [-1,1])for(const b of [-1,1])round(q,0xa77e63,a*.32,.24,b*.28,.10,.48,.10);cushion(q,0xe0b79d,0,.49,0,.82,.14,.74);cushion(q,0xd5a5a4,0,1,-.31,.82,.77,.13);return q;};
  const counter=(tone)=>{cushion(scene,tone,0,.63,-3.95,4.5,1.25,1.07);cushion(scene,0xf1ddc6,0,1.30,-3.95,4.72,.14,1.26);for(let i=0;i<3;i++)cushion(scene,0xf4e1ce,(i-1)*1.4,.67,-3.40,1.15,.72,.08);obstacle(-1.25,-3.95,.78);obstacle(0,-3.95,.85);obstacle(1.25,-3.95,.78);};
  if(kind==='cafe'||kind==='shop'){
   box(scene,0xe7ceb5,0,-.11,0,19,.2,16);
   for(let i=-8;i<=8;i++)box(scene,0xcfad91,i*.96,.005,0,.028,.015,15.9);
   box(scene,kind==='cafe'?0xe6c6b9:0xc2d7c8,0,1.75,-6.8,17,3.5,.15);box(scene,0xad856e,0,.13,-6.65,17,.24,.13);
   for(const x of [-4.8,4.8]){stainedWindow(scene,x,2.1,-6.65,2.6,1.8,0xb98b78,true);cushion(scene,0xd9b39a,x,.97,-6.51,2.78,.14,.40);for(const side of [-1,1]){bend(scene,0xb28672,[x+side*1.50,3.14,-6.49],[x+side*1.5,1.04,-6.49],.036);for(let j=0;j<3;j++)cushion(scene,kind==='cafe'?0xe2b5b6:0xc5c1d7,x+side*(1.43-j*.10),2.08,-6.38,.15,1.93,.15);}}
   for(const side of [-1,1]){box(scene,kind==='cafe'?0xe7c9bc:0xc6d9ca,side*8.30,.55,-1.25,.16,1.10,10.9);box(scene,0xc49b80,side*8.28,.12,-1.25,.19,.20,10.95);for(const z of [-4.8,2.4]){roomPlant(scene,side*6.6,z,2);obstacle(side*6.6,z,.45);}}
   // Small framed wall accents behind the service counter.
   for(const x of [-1.2,0,1.2]){cushion(scene,0xa98c76,x,2.7,-6.55,.82,.92,.12);cushion(scene,0xf8dec1,x,2.7,-6.44,.69,.80,.07);star(scene,x,2.71,-6.39,.24);}

   for(const x of [-4.75,0,4.75]){bend(scene,0xb49379,[x,3.6,-2.1],[x,2.4,-2.1],.035);cone(scene,0xffe2b2,x,2.35,-2.1,.65,.34,.65);ball(scene,0xffe4b3,x,2.16,-2.1,.27,.17,.27,.7);}
   runner(scene,0,3.7,5.8,2.1,kind==='cafe'?0x9db7a1:0xd8abb5,0xf3e6d5);
   if(kind==='cafe'){
    counter(0xc49579);
    // Coffee machine, pastry counter and bowls behind the bar.
    cushion(scene,0x879fa3,-1.2,1.72,-4.02,1.05,.72,.65);round(scene,0x665657,-1.2,1.45,-3.62,.28,.25,.31);cup(scene,-1.2,1.38,-3.45);
    for(let i=0;i<3;i++){cup(scene,.1+i*.46,1.38,-3.85,[0xdba4ab,0xaac3aa,0xf4e2be][i]);}
    for(const x of [-2.6,2.6]){cushion(scene,0xbf9273,x,.85,-5.58,1.5,1.6,.57);for(let i=0;i<3;i++){cushion(scene,0xe7c9a7,x,.27+i*.56,-5.27,1.47,.08,.09);for(let j=0;j<3;j++){const xx=x+(j-1)*.36;round(scene,[0xa9bc9f,0xe0abb3,0xe7c68f][j],xx,.44+i*.56,-5.55,.22,.27,.21);}}}

    round(scene,0xf0d6af,1.65,1.43,-3.9,.62,.058,.62);for(let j=0;j<3;j++)ball(scene,0xc48f60,1.45+.19*j,1.53,-3.9,.21,.14,.23);
    const work=spot('job:cafe','카페 주문대',JOBS.cafe.x,JOBS.cafe.z,1.9,JOBS.cafe.range,'일하기');work.job='cafe';
    [-4.25,0,4.25].forEach((x,i)=>{
     runner(scene,x,.65,2.8,2.2,[0xc9a8a9,0x9bb8a6,0xdfc79c][i],0xf0dfce);
     round(scene,0xb48a6d,x,.47,.65,.23,.93,.23);round(scene,0xf0ddc1,x,.99,.65,1.49,.15,1.49);obstacle(x,.65,.65);
     for(const side of [-1,1]){const seatX=x+side*1.18,id='cafe-seat-'+(i*2+(side===1?1:0));chair(seatX,.65,side===-1?Math.PI/2:-Math.PI/2);obstacle(seatX,.65,.31);spot(id,(i+1)+'번 테이블 '+(side===-1?'왼쪽':'오른쪽')+' 자리',seatX,.65,1.35,1.30,'앉기');}
     cup(scene,x-.35,1.08,.75,0xdab0b9);cup(scene,x+.35,1.08,.45,0xa7c4ad);
     ball(scene,0xe8a0b0,x,1.19,.65,.10,.20,.10);round(scene,0xf3eee0,x,1.12,.65,.22,.14,.22);
    });
   }else{
    counter(0xa3b7a1);board(0,-4.8,0xd5a9ab);
    const work=spot('job:shop','진열 정리 작업대',JOBS.shop.x,JOBS.shop.z,1.9,JOBS.shop.range,'일하기');work.job='shop';
    const shelf=(x,z,tone)=>{cushion(scene,tone,x,.83,z,2.4,1.56,.70);for(let i=0;i<2;i++)cushion(scene,0xf1e0ca,x,.28+i*.70,z+.38,2.23,.09,.12);obstacle(x,z,1.0);};
    shelf(-4.75,-1,0xbda095);shelf(4.75,-1,0xbda095);
    // Display actual 3D sofas & plant variants near the shopping aisles.
    const q=sofaSocial(scene,0,-.15,9);q.scale.setScalar(.74);obstacle(0,-.15,1.0);
    const sofaSpot=spot('shop:sofa','가구 진열대',0,-.15,1.28,1.75,'구경하기');sofaSpot.shop='furniture';
    for(let i=0;i<3;i++){const x=-5.45+i*.68;round(scene,[0xd6a2ad,0x83ac9d,0xc9a36f][i],x,1.75,-1,.46,.12,.46);ball(scene,[0xe6b4c0,0x9ecbb9,0xe1bf8d][i],x,1.87,-1,.42,.27,.40);}
    // Mini sunhat, cat-ear knit and ribbon bonnet on the display stands.
    round(scene,0xd7b77e,-5.45,1.82,-1,.72,.08,.62);ball(scene,0xe4c18c,-5.45,1.99,-1,.49,.36,.45);
    for(const d of [-1,1])cone(scene,0x7faaa2,-4.77+d*.13,2.07,-1,.19,.27,.16);
    for(const d of [-1,1])ball(scene,0xf0ccd5,-4.09+d*.13,1.90,-.79,.25,.14,.09);ball(scene,0xc888a0,-4.09,1.90,-.74,.14,.14,.10);
    const hatSpot=spot('shop:hat','모자·머리 장식 진열대',-4.75,-1,2.15,1.8,'구경하기');hatSpot.shop='hat';
    for(let i=0;i<3;i++){const q=group(scene,4.05+i*.7,1.64,-1);q.scale.setScalar(.48);roomPlant(q,0,0,[5,6,7][i]);}
    const plantSpot=spot('shop:plant','화분 진열대',4.75,-1,2.25,1.8,'구경하기');plantSpot.shop='plant';
    const cash=spot('shop:all','아이템 계산대',2.6,-3.55,1.8,1.55,'쇼핑하기');cash.shop='all';
    // Clothing rails, display rugs and little shopping bags make the store feel like a boutique.
    for(const side of [-1,1]){const x=side*5.0,z=-4.75;for(const dx of [-.98,.98])round(scene,0xa87f66,x+dx,.88,z,.095,1.76,.095);bend(scene,0xa87f66,[x-1.03,1.76,z],[x+1.03,1.76,z],.045);
     for(let i=0;i<4;i++){const a=x+(.48*(i-1.5)),tone=[0xd5a7b3,0xa1c3b0,0xc9b4da,0xf0d4a4][i];cushion(scene,tone,a,1.13,z,.40,.64,.1);cushion(scene,tone,a-.24,1.40,z,.15,.26,.13).rotation.z=-.30;cushion(scene,tone,a+.24,1.40,z,.15,.26,.13).rotation.z=.30;}}
    // Separate real-world-style boutique departments.
    const fashion=spot('shop:fashion','의류 진열대',-5,-4.55,1.95,1.8,'구경하기');fashion.shop='fashion';obstacle(-5,-4.65,.65);
    const shoeRack=group(scene,4.75,-0.02,-3.92);cushion(shoeRack,0xc4a68d,0,.42,0,1.8,.77,.80);cushion(shoeRack,0xf5e5ce,0,.85,0,1.90,.10,.88);
    for(let i=0;i<3;i++){const xx=(i-1)*.60;for(const side of [-1,1]){ball(shoeRack,[0xd9a0b3,0xb5c8ae,0xbfa48f][i],xx+side*.12,.98,.05,.20,.19,.35);cushion(shoeRack,0xf3e0cf,xx+side*.12,.91,.06,.20,.05,.37);} }
    const shoes=spot('shop:shoe','신발 진열대',4.75,-3.92,1.40,1.8,'구경하기');shoes.shop='shoe';obstacle(4.75,-3.92,.64);
    const acc=group(scene,3.75,0,2.05);round(acc,0xbd957b,0,.50,0,.22,1.0,.22);round(acc,0xf1deca,0,1.02,0,1.18,.13,.98);
    for(let i=0;i<3;i++){const x=(i-1)*.32;box(acc,[0xe0b0bc,0xe4d0a5,0xa3c6b4][i],x,1.18,0,.27,.28,.19);ring(acc,0xb28a76,x,1.37,0,.17,.16,.045);}
    const accessory=spot('shop:accessory','액세서리 진열대',3.75,2.05,1.55,1.45,'구경하기');accessory.shop='accessory';obstacle(3.75,2.05,.55);
    roomRug(scene,0,-.1,3.0,2.35,7);
    const rug=spot('shop:decor','인테리어 진열대',-.65,1.0,.4,1.35,'구경하기');rug.shop='decor';
    for(let i=0;i<8;i++){const x=(i-3.5)*.71;const y=2.72+.12*Math.cos(i*.9);bend(scene,0xba9780,[x-.36,y+.03,-6.19],[x+.36,y+.03,-6.19],.015);const flag=group(scene,x,y,-6.16);for(let j=0;j<3;j++)cushion(flag,[0xe9b5c3,0xc9d9ba,0xeace9c][i%3],0,-j*.09,0,.45-j*.12,.12,.07);}

   }
  }else if(kind==='farm'){
   box(scene,0xb2ce91,0,-.11,0,35,.2,31);runner(scene,0,4.48,11.8,1.25,0xd9c2a0,0xf2dfba);
   for(let i=0;i<PLOTS.length;i++){const {x,z}=PLOTS[i];cushion(scene,0xb78664,x,.13,z,2.16,.30,1.88);const soil=cushion(scene,0x87634f,x,.30,z,1.92,.16,1.62);soil.userData.animated=true;
    for(let k=0;k<3;k++)round(scene,0x9b7459,x+(k-1)*.60,.39,z,.08,.04,1.42);
    obstacle(x,z,.75);const st=spot('plot:'+i,(i+1)+'번 텃밭',x,z,.90,1.62,'심기');st.plot=i;
    const sprouts=group(scene,x,.38,z),fruit=group(sprouts),leaves=group(sprouts);for(let k=0;k<3;k++){const xx=(k-1)*.54;round(leaves,0x699958,xx,.24,0,.07,.50,.07);for(const side of [-1,1])ball(leaves,0x8ab66b,xx+side*.15,.37,0,.26,.12,.17);const berry=ball(fruit,0xd86b73,xx,.49,.10,.28,.29,.25);berry.userData.index=k;}
    sprouts.traverse(o=>o.userData.animated=true);
    const lock=group(scene,x,.41,z);cushion(lock,0xbcab8b,0,.12,0,.78,.24,.54);round(lock,0x9a795a,0,.30,0,.09,.34,.09);cushion(lock,0xead7bc,0,.45,0,.61,.32,.07);star(lock,0,.45,.055,.17);lock.traverse(o=>o.userData.animated=true);
    cropModels.push({sprouts,fruit,leaves,spot:st,lock,soil});}
   woodlandCottage(scene,-4.5,-4.65,0xe3c6a0,0x8ba778);obstacle(-4.5,-4.65,1.5);board(0,-4.65,0xe4c79b);spot('sell:farm','수확물 판매대',0,-4.65,1.5,1.65,'판매하기');
   for(const x of [-6.3,6.3]){woodFence(scene,x,-1.3,4,Math.PI/2);woodlandTree(scene,x,-4.3,.8,1);}
   for(const x of [-2,2])petalBed(scene,x,-5.3,false,.9);
   for(const [x,z] of [[-6.2,-.2],[6.2,-.2],[-6.2,3.6],[6.2,3.6]]){petalBed(scene,x,z,false,.78);for(let j=0;j<3;j++)ball(scene,0xc9d9a3,x+(j-1)*.23,.05,z,.21,.055,.16);}
   for(const x of [3.3,5.2]){woodlandTree(scene,x,-4.65,.85,2);for(let i=0;i<6;i++){const a=i*2.6;ball(scene,0xe3a29a,x+Math.cos(a)*.5,1.65+i%3*.23,-4.65+Math.sin(a)*.5,.18,.18,.17);}}
   for(let j=0;j<3;j++){const x=1.35+j*.4;box(scene,0xc39767,x,.2,-4.3,.37,.40,.42);for(let i=0;i<3;i++)ball(scene,[0xd96e72,0xd9865e,0xe8b68c][j],x+(i-1)*.085,.47,-4.3,.12,.13,.12);}

  }else{
   box(scene,0xb4cda0,0,-.11,0,35,.2,31);
   ball(scene,0x9caa81,0,.015,-1.75,10.6,.11,7.2);ball(scene,0x86c1bf,0,.085,-1.75,9.9,.09,6.5);ball(scene,0xb4e0d0,-1,.14,-1.3,5.3,.025,2.8);
   // Circular stone shoreline and wooden pier, fishing point at the tip.
   for(let i=0;i<24;i++){const a=i*Math.PI/12,x=Math.sin(a)*5.03,z=-1.75+Math.cos(a)*3.3;ball(scene,0xc3b79b,x,.19,z,.55,.26,.40);}
   for(const x of [-3.8,3.8])for(let i=0;i<3;i++)ball(scene,0x77a584,x+.27*i,.15,-.65-i*.55,.53,.06,.43);
   for(let i=0;i<6;i++){const x=-4.4+i*1.75;woodlandTree(scene,x,-6.0,.85, i%3);}
   // Water is blocked in segments so the pier approach stays walkable.
   for(const [x,z,r] of [[-3.4,-1.8,2.0],[3.4,-1.8,2],[0,-2.2,2.1],[-2.15,.15,1.4],[2.15,.15,1.4]])obstacle(x,z,r);
   for(let i=0;i<7;i++)cushion(scene,0xba946e,0,.19,2.85-i*.31,1.45,.14,.28);
   for(const x of [-.7,.7])round(scene,0x94785e,x,.26,1.11,.11,.49,.11);
   const rod=group(scene,.6,.38,1.58);bend(rod,0x9b754d,[0,0,0],[.3,1.27,-1.19],.028);bend(rod,0xeed8b5,[.3,1.27,-1.19],[.3,-.25,-1.48],.008);const bob=ball(rod,0xd87983,.3,-.21,-1.48,.12,.16,.12);rod.traverse(o=>o.userData.animated=true);fishingProp={rod,bob};
   for(const [x,z] of [[-4.75,1.1],[4.75,.9],[-3.2,-4.1],[3.8,-4.4]])for(let j=0;j<6;j++){const xx=x+(j-2.5)*.11;const stem=round(scene,0x79966b,xx,.34+j%2*.08,z,.035,.63+j%2*.16,.035);stem.rotation.z=(j-2.5)*.07;ball(scene,0x947d62,xx,.65+j%2*.16,z,.075,.21,.075);}
   for(const [x,z] of [[-2.7,-1.4],[-3.3,-.88],[2.6,-.55],[1.7,-3.2]]){ball(scene,0x76a479,x,.15,z,.49,.04,.38);ball(scene,0xf6c8d3,x,.21,z,.19,.12,.18);}
   for(let i=0;i<3;i++){const ringMesh=new T.Mesh(new T.TorusGeometry(1,.014,5,32),new T.MeshBasicMaterial({color:0xe8f8f5,transparent:true,opacity:0,depthWrite:false}));ringMesh.rotation.x=-Math.PI/2;ringMesh.position.set(.9,.18,.1);ringMesh.visible=false;scene.add(ringMesh);rippleRings.push(ringMesh);}

   spot('fish','낚시 자리',FISH_SPOT.x,FISH_SPOT.z,1.45,FISH_SPOT.range,'낚시하기');
   board(5.8,3.55,0xe5c39b);spot('sell:lake','물고기 판매대',5.8,3.55,1.5,1.65,'판매하기');
   for(const x of [-6.5,6.5]){woodlandTree(scene,x,3,.8,1);petalBed(scene,x,1.95,false,.8);}
  }

 }else{
  if(winter){
   snowyGround(scene,0);plazaDecor(scene,obstacles);
   const t=fir(scene,.15,-1.45,1.45,true,treeBulbs);obstacle(.15,-1.45,1.32);
   const starTop=star(t,0,3.39,.015,.58);starTop.userData.animated=true;
   treeBulbs.forEach(x=>x.bulb.userData.animated=true);treeGlow=glowOrb(scene,.15,4.8,-1.43,3.0,0xffc77a);treePool=lightPool(scene,.15,-1.45,6.2,6.0,0xffcc87);treeLight=holidayPoint(scene,.15,2.5,-1.1,0xffd091,8);
   gift(scene,-1.35,0,-.4,.48,0xb28da0);animateObject('gift',gift(scene,1.5,0,-.6,.57,0x77aaa5));
   animateObject('snowman',snowman(scene,4.9,1.9),'sway');obstacle(4.9,1.9,.6);
   const sled=animateObject('sleigh',sleigh(scene,-3.85,.75),'sway');sled.scale.setScalar(.80);sled.rotation.y=-.30;obstacle(-3.85,.75,.97);
   spot('tree','별빛 트리',.15,-1.45,3.8,1.95,'불 켜기');spot('snowman','눈사람',4.9,1.9,2.35,1.55,'인사하기');{const work=spot('job:snow','선물 포장대',1.5,-.6,1.1,JOBS.snow.range,'포장하기');work.job='snow';table(scene,1.5,-.6,.95);gift(scene,1.5,.95,-.6,.48,0xb68ca1);}spot('sleigh','작은 선물 썰매',-3.85,.75,1.45,1.62,'구경하기');
   cabin(scene,-4.5,-4.8,.85,0xbe8c85);cabin(scene,4.5,-4.8,.85,0x86a998);
   obstacle(-4.5,-4.8,1.32);obstacle(4.5,-4.8,1.32);
   spot('home','내 방 가기',-4.5,-3.2,2.4,1.45,'내 방 가기');spot('friends','친구 방 가기',4.5,-3.2,2.4,1.45,'친구 방 가기');

  }else if(!rose){
   // Organic grass banks, broad woodland trees, curved stepping stones and a large pond.
   box(scene,0xa5c68e,0,-.11,0,42,.2,38);
   for(const [x,z,w,d] of [[-4.1,.2,5.7,6.3],[4,-.55,5.4,5.3],[-.5,-6.1,7.1,3.2],[-2.8,5.8,6.3,2.6]])ball(scene,0x91b680,x,.009,z,w,.035,d);
   const trail=[[-.15,5.5],[-.3,4.6],[-.85,3.68],[-1.32,2.75],[-1.44,1.82],[-.96,.92],[-.48,.05],[-.36,-.85],[-.64,-1.75],[-1.21,-2.67],[-2.08,-3.32],[-3.05,-3.63]];
   trail.forEach(([x,z],i)=>{const stone=ball(scene,[0xd8c7a0,0xcebc96,0xe1cfae][i%3],x,.039,z,.98+(i%3)*.11,.11,.62);stone.rotation.y=.22*Math.sin(i*1.6);});
   const branch=[[.4,2.95],[1.17,2.61],[2.04,2.45],[2.96,2.29],[3.91,2.06],[4.95,1.75],[5.8,.94],[6.10,-.04],[6.0,-1.02],[5.89,-2.00],[5.6,-2.89],[5.1,-3.45]];
   branch.forEach(([x,z],i)=>ball(scene,[0xd8c7a0,0xcebc96,0xe1cfae][i%3],x,.035,z,.85,.10,.58));
   for(const [i,x,z,s] of [[0,-6.2,3.0,1.0],[1,-5.9,-2.2,1.18],[3,-6.8,-5.9,1.05],[4,-1.15,-6.3,1.18],[5,1.45,-5.85,.9],[6,6.62,-1.93,1.05],[7,6.8,3.8,.78],[8,-2.0,-8.5,1.0],[9,-6,-8.5,1.16],[10,3.1,-8.3,1.1],[11,7.6,-7.9,1.04],[12,-9.0,.5,.95],[13,-8.5,5.6,.90],[14,8.6,5.6,1.22]]){
    woodlandTree(scene,x,z,s,i%4);if(Math.abs(x)<7.1&&Math.abs(z)<6.1)obstacle(x,z,.39*s);
   }
   const pondX=3.05,pondZ=-.68,pond=group(scene,pondX,0,pondZ);
   ball(pond,0x718b70,0,.035,0,4.45,.08,3.57);ball(pond,0xc6b796,0,.074,0,4.23,.09,3.32);
   ball(pond,0x6daeb0,0,.116,0,3.91,.073,3.03);ball(pond,0x9acfc6,-.46,.158,.28,1.92,.028,.88);
   for(let i=0;i<10;i++){
    const a=i*Math.PI*2/10;const x=Math.sin(a)*1.99,z=Math.cos(a)*1.54;
    ball(pond,[0xb5aa91,0xc5b99c,0x939b83][i%3],x,.153,z,.45+(i%2)*.12,.22,.28); 
    if(i%3===0)for(let j=0;j<3;j++){const stem=round(pond,0x77995f,x+j*.08,.34,z,.037,.49,.039);stem.rotation.z=(j-1)*.19;}
   }
   for(const [x,z] of [[-.9,-.56],[.9,.46],[-.55,.78],[1.23,-.52]]){
    ball(pond,0x5e9a72,x,.192,z,.38,.045,.30);ball(pond,0xf0d6cd,x,.239,z,.13,.11,.14);
   }
   obstacle(pondX,pondZ,2.12);spot('pond','숲속 연못',pondX,pondZ,1.0,2.58,'물결 보기');
   for(let i=0;i<3;i++){const r=new T.Mesh(new T.TorusGeometry(1,.013,5,40),new T.MeshBasicMaterial({color:0xd6f6f0,transparent:true,opacity:0,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.set(pondX,.192,pondZ);r.visible=false;scene.add(r);rippleRings.push(r);}
   for(const [x,z] of [[-4.7,2.2],[-5.4,.3],[-2.35,-2.05],[5.3,3.55],[-.05,-4.35]])petalBed(scene,x,z,false,.92);
   for(const [x,z] of [[-4.35,1.18],[-5.72,3.75],[-2.52,-.27],[5.3,-2.3],[6.25,3]])woodlandMushrooms(scene,x,z);
   const bench=group(scene,-5.15,0,1.03);bench.rotation.y=.25;
   round(bench,0xa0805d,0,.29,0,1.03,.33,.51);cushion(bench,0xbca07b,0,.47,0,1.24,.15,.57);
   obstacle(-5.15,1.03,.57);
   woodFence(scene,-5.65,-3.24,3,.20);woodFence(scene,6.6,-4.9,3,Math.PI/2);
   for(const [x,z] of [[-2.2,3.0],[.52,-2.35],[5.65,2.7]])gardenLantern(scene,x,z);
   woodlandCottage(scene,-3.95,-4.67,0xe3c6a0,0x779b70);woodlandCottage(scene,5.3,-4.57,0xd4b892,0x9d795e);
   obstacle(-3.95,-4.67,1.53);obstacle(5.3,-4.57,1.53);
   spot('home','내 방 가기',-3.95,-3.22,2.4,1.53,'내 방 가기');spot('friends','친구 방 가기',5.3,-3.12,2.4,1.53,'친구 방 가기');

   spot('flowers','꽃밭',-4.7,2.2,1.0,1.40,'꽃 구경');
  }else{
   // A paved Japanese-inspired blossom lane with tea-house silhouettes and a pink garden.
   box(scene,0xc3cda6,0,-.11,0,42,.2,38);
   const road=[];
   // Street curves diagonally through the garden and opens to a broad cross-lane.
   for(let j=0;j<17;j++)for(let i=-1;i<=1;i++){
    const z=-6.8+j*.81,x=.75+.19*z;
    road.push([x+i*.61,z,1,-.16]);
   }
   for(let i=0;i<15;i++)for(let j=-1;j<=1;j++){
    const x=-6.9+i*.91;if(Math.abs(x-(.75+.19*(-1.7)))<1.08)continue;
    road.push([x,-1.65+j*.59+.065*x,1,-.07]);
   }
   floorTiles(scene,road,[0xe6cfc2,0xdcbfb9,0xecd9c8,0xd4b9b1],.58,.68);
   for(const [x,z,w,d] of [[-4.7,2.85,3.5,2.4],[4.85,1.05,3.8,3.2],[-3.9,-4.25,3.5,2.3],[3.9,-5.9,4.3,1.8]])ball(scene,0xd7d5bd,x,.014,z,w,.052,d);
   for(const [i,x,z,s] of [[0,-3.65,-4.38,1.37],[1,-5.75,-5.8,1.07],[2,-6.55,2.0,.96],[3,-6.98,-3.6,1.04],[4,5.9,.05,1.12],[5,6.75,-5.82,1.0],[6,3.0,-7.05,1.04],[7,-1.6,-8.0,1.14],[8,-8.5,-7.4,.95],[9,9.0,-4.9,1.08],[10,8.95,2.7,1.15],[11,-8.3,5.4,.9]]){
    blossomTree(scene,x,z,s,i%5);if(Math.abs(x)<7.1&&Math.abs(z)<6.1)obstacle(x,z,.37*s);
   }
   for(const [i,x,z,s] of [[0,-5.2,-10.5,1.12],[1,-2.8,-11.4,.98],[2,.4,-11.8,1.05],[3,3.0,-10.9,.95],[4,6.4,-10.6,1.12]])blossomTree(scene,x,z,s,i);
   // Garden bench with curved roof covered in blossoms (its front face remains clear to sit).
   const px=4.55,pz=1.03,pergola=group(scene,px,0,pz);
   for(const x of [-.86,.86])for(const z of [-.66,.66])round(pergola,0xa58183,x,1.06,z,.15,2.11,.15);
   for(let i=0;i<7;i++){
    const x=(i-3)*.29,y=2.14+.15*(1-(x/.9)**2);
    cushion(pergola,0xb48e91,x,y,0,.14,.11,1.79);
    ball(pergola,[0xe5a0b0,0xf1b4c0,0xf4c8d1][i%3],x,y+.13,Math.sin(i*2)*.31,.54,.38,.77);
   }
   cushion(pergola,0xab8380,0,.44,.03,1.46,.24,.68);cushion(pergola,0xe2b7b9,0,.8,-.28,1.47,.48,.16);
   obstacle(px,pz,1.01);spot('pergola','꽃 그늘 벤치',px,pz,2.72,1.59,'앉기');
   // Stone-edged flower beds, petal clusters and small lanterns.
   for(const [x,z,s] of [[-4.7,2.65,1.34],[-5.85,3.24,.91],[-3.7,3.25,.86],[5.55,2.5,.85],[-2.35,-4.2,.83]])petalBed(scene,x,z,true,s);
   for(const [x,z] of [[-2.25,1.90],[2.25,2.4],[-2.19,-2.75],[3.03,-.65],[6.15,-3.1]])gardenLantern(scene,x,z);
   for(let k=0;k<28;k++){
    const x=Math.sin(k*18.95)*6.1,z=Math.cos(k*14.93)*5.1;
    const a=ball(scene,[0xf5c9d0,0xf2b9c4,0xf9dbd7][k%3],x,.03,z,.16,.025,.08);a.rotation.y=k*.92;
   }
   // Two different street-facing houses, one beside the front garden and one at the far end.
   teaHouse(scene,-4.85,-.77,0xf3d5bf,0xa87b89);
   teaHouse(scene,4.25,-4.65,0xe9c3c1,0x917d9d);
   obstacle(-4.85,-.77,1.68);obstacle(4.25,-4.65,1.68);
   spot('home','내 방 가기',-4.85,.81,2.4,1.49,'내 방 가기');spot('friends','친구 방 가기',4.25,-3.04,2.4,1.49,'친구 방 가기');

   spot('bigtree','벚꽃 나무',-3.65,-4.38,3.15,1.58,'꽃잎 보기');
   {const work=spot('job:cherry','꽃 공방',JOBS.cherry.x,JOBS.cherry.z,1.0,JOBS.cherry.range,'꽃다발 만들기');work.job='cherry';table(scene,JOBS.cherry.x,JOBS.cherry.z,1.05);petalBed(scene,JOBS.cherry.x,JOBS.cherry.z,true,.55);obstacle(JOBS.cherry.x,JOBS.cherry.z,.54);}
  }
  if(kind==='forest'){const work=spot('job:forest','버섯 작업대',JOBS.forest.x,JOBS.forest.z,1.05,JOBS.forest.range,'분류하기');work.job='forest';table(scene,JOBS.forest.x,JOBS.forest.z,1.0);woodlandMushrooms(scene,JOBS.forest.x,JOBS.forest.z);}

 }
 // Single walkable low-profile travel pad; no opaque upright wall.
 const portal=group(scene,-1.55,.04,4.62);
 portal.traverse(o=>o.userData.animated=true);
 const portalBase=round(portal,0x80b4b3,0,.005,0,1.42,.05,1.42);
 const portalDisk=round(portal,0xb3dfce,0,.035,0,1.19,.035,1.19,.23);
 for(const r of [.58,.82]){const mesh=new T.Mesh(new T.TorusGeometry(r,.032,7,40),new T.MeshBasicMaterial({color:r>.7?0x70b8bf:0x92deba,transparent:true,opacity:.95,depthWrite:false}));mesh.rotation.x=-Math.PI/2;mesh.position.y=.07;portal.add(mesh);portalEffects.push(mesh);}
 for(let n=0;n<8;n++){const a=n*Math.PI/4;const m=ball(portal,0xe8ffe9,Math.sin(a)*.66,.14,Math.cos(a)*.66,.075,.075,.075,.6);portalEffects.push(m);}
 const sparkle=star(portal,0,.30,0,.32);sparkle.material=color(0xffedac,.6);portalEffects.push(sparkle);
 portal.traverse(o=>o.userData.animated=true);
 spot('portal','마을 이동 포털',-1.55,4.62,.50,1.40,'지도 열기');
 function setLife(life,now=Date.now()){if(fishingProp){const previous=fishingState;fishingState=life?.fish||null;if(previous&&!fishingState){ripplesAt=t;spark(.9,.1,.45,0xf3d18b);}}for(const [i,m] of cropModels.entries()){const plot=life?.plots?.[i],type=CROPS.find(c=>c.id===plot?.crop),ready=!!plot&&plot.readyAt<=now;
  const unlocked=i<(life?.farmCapacity||6);m.lock.visible=!unlocked;m.soil.material=color(unlocked?0x87634f:0xb6a78a);m.sprouts.visible=unlocked&&!!plot;m.fruit.visible=ready;m.leaves.scale.setScalar(ready?1:.55);m.spot.verb=!unlocked?'텃밭 확장':!plot?'심기':ready?'수확하기':'자라는 중';
  if(type){const colorTone=type.id==='tomato'?0xd77558:type.id==='peach'?0xe6b48a:type.id==='blueberry'?0x7788b5:type.id==='honey-melon'?0xc3d69b:0xd86b73;for(const obj of m.fruit.children)obj.material=color(colorTone);}
 }}
 function setTreasureCollection(ids){const found=new Set(ids||[]);for(const [id,m] of treasureModels){m.s.collected=found.has(id);m.q.visible=!m.s.collected;}}
 // Reuse Santa's static geometry batching to keep phone rendering light.
 packVillageDecor(scene);
 for(let i=0;i<10;i++){const obj=star(scene,0,0,0,.10+(i%3)*.033);obj.visible=false;effects.push(obj);}
 const flakes=inside||(!winter&&!rose)?[]:Array.from({length:winter?35:24},(_,i)=>({m:ball(scene,winter?0xf8fdff:0xf6c3ce,0,0,0,winter?.045:.085,winter?.045:.035,.045),x:Math.sin(i*42.32)*10,z:Math.cos(i*77.32)*9,h:i*1.73%7}));
 // Small invisible geometric proxies are used for picking only, never added to
 // the scene; unlike render meshes they survive the scenery instancing pass.
 function pickSpot(raycaster){
  const ray=raycaster?.ray||raycaster;if(!ray?.intersectBox)return null;
  const hit=new T.Vector3(),min=new T.Vector3(),max=new T.Vector3(),bb=new T.Box3();let best=null,distance=Infinity;
  for(const s of spots){
   if(s.collected)continue;
   let w=1.1,h=s.h,d=1.1,dx=0,dz=0,base=0;
   if(s.treasureId){w=.77;h=.92;d=.77;}
   else if(s.id.startsWith('cafe-seat-')){w=.82;h=1.35;d=.83;}
   else if(s.plot!==undefined){w=2.3;h=.96;d=2.3;}
   else if(s.job||s.shop||s.id.startsWith('sell:')||s.id==='fish'){w=1.65;h=Math.max(1.05,s.h);d=1.25;}
   else if(s.id==='sofa'){w=3.04;h=1.55;d=1.28;}
   else if(s.id==='bed'){w=2.60;h=1.06;d=2.65;}
   else if(s.id==='guestbook'){w=1.47;h=.76;d=1.20;}
   else if(s.id==='books'){w=3.05;h=2.49;d=.78;}
   else if(s.id.startsWith('beach-mat-')){w=1.65;h=.24;d=1.6;}
   else if(s.id.startsWith('park-lamp-')){w=.46;h=2.15;d=.46;}
   else if(s.id==='lamp'){w=1.17;h=1.86;d=1.12;}
   else if(s.id==='tower'||s.id==='tower2'){w=1.50;h=2.57;d=1.35;}
   else if(s.id==='stairs'||s.id==='expand-home'){w=1.5;h=2.1;d=1.5;}
   else if(s.id==='desk'||s.id==='dining'||s.id==='sink'||s.id==='fridge'||s.id==='coffee'){w=ROOM_LAYOUT[s.id].r*2;h=s.h;d=ROOM_LAYOUT[s.id].r*1.65;}
   else if(s.id==='foodBowl'||s.id==='waterBowl'){w=.65;h=.35;d=.65;}
   else if(s.id==='extra'){w=2.60;h=s.h;d=.87;}
   else if(s.id==='coco'||s.id==='nana'){const pet=pets.find(x=>x.id===s.id);base=pet?.elevation||0;w=.76;h=s.h-base;d=1.10;}
   else if(s.id==='pond'){w=4.25;h=.22;d=3.30;}
   else if(s.id==='tree'){w=3.2;h=4.5;d=3.0;}
   else if(s.id==='gift'){w=.68;h=.72;d=.67;}
   else if(s.id==='snowman'){w=1.50;h=2.19;d=1.18;}
   else if(s.id==='sleigh'){w=2.2;h=1.43;d=1.28;}
   else if(s.id==='flowers'){w=1.5;h=.65;d=1.35;}
   else if(s.id==='bigtree'){w=2.2;h=3.7;d=2.3;}
   else if(s.id==='pergola'){w=1.95;h=2.56;d=1.72;}
   else if(s.id==='home'||s.id==='friends'){w=2.65;h=3.0;d=2.5;dz=-.82;}
   else if(inside&&s.id==='forest'){w=1.48;h=2.45;d=.45;dz=-.59;}
   else if(['snow','forest','cherry'].includes(s.id)){w=1.66;h=2.25;d=.58;}
   min.set(s.x+dx-w/2,base,s.z+dz-d/2);max.set(s.x+dx+w/2,base+h,s.z+dz+d/2);bb.set(min,max);
   if(ray.intersectBox(bb,hit)){const dist=ray.origin.distanceToSquared(hit);if(dist<distance){distance=dist;best=s;}}
  }
  return best;
 }
 const wanderPoints=[[[-1.45,1.12],[-.60,1.74],[-.45,-1.54],[-1.6,-.85]],[[1.36,-.65],[.72,1.88],[2.40,.04],[2.0,1.2]]];
 const petBlocked=(x,z)=>Math.abs(x)>6.8||z<-5.7||z>5.5||obstacles.some(o=>obstacleBlocks(o,x,z,.12));
 function alongClear(a,b){
  const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(d/.16));for(let i=1;i<=n;i++){const t=i/n;if(petBlocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;
 }
 function petPath(p,target){
  const start={x:p.px,z:p.pz};if(petBlocked(target.x,target.z))return [];
  if(alongClear(start,target))return [target];
  // Four-way small fixed grid search runs only when a pet chooses a new path.
  const step=.32,sx=Math.round(start.x/step),sz=Math.round(start.z/step),tx=Math.round(target.x/step),tz=Math.round(target.z/step);
  const queue=[[sx,sz]],parent=new Map([[sx+','+sz,null]]);let goal=null;
  for(let at=0;at<queue.length&&at<1400;at++){
   const [x,z]=queue[at],key=x+','+z,pt={x:x*step,z:z*step};
   if(Math.hypot(x-tx,z-tz)<=1.5&&alongClear(pt,target)){goal=key;break;}
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,k=nx+','+nz;if(parent.has(k)||petBlocked(nx*step,nz*step))continue;parent.set(k,key);queue.push([nx,nz]);}
  }
  if(!goal)return [];
  const route=[target];while(parent.get(goal)){const [x,z]=goal.split(',').map(Number);route.unshift({x:x*step,z:z*step});goal=parent.get(goal);}
  if(route.length&&!alongClear(start,route[0]))return [];
  return route;
 }
 function advance(p,distance){
  let x=p.px,z=p.pz;
  while(p.walk.length&&distance>0){
   const node=p.walk[0],dx=node.x-x,dz=node.z-z,len=Math.hypot(dx,dz),step=len<=distance+.001?1:distance/len,nx=x+dx*step,nz=z+dz*step;
   // Wait for another pet's care moment rather than walking through its bowl
   // or its stationary body. An overlapping starting point may move outward.
   if(pets.some(q=>q!==p&&q.care&&[[q.px,q.pz,.53],[q.care.x,q.care.z,.35]].some(([ox,oz,r])=>Math.hypot(nx-ox,nz-oz)<r&&Math.hypot(nx-ox,nz-oz)<Math.hypot(x-ox,z-oz))))break;
   x=nx;z=nz;if(step===1){distance-=len;p.walk.shift();}else break;
  }
  return {x,z};
 }
 let t=0,fxAt=-100,fxX=0,fxZ=0,fxY=0;
 function spark(x,z,y=.8,tone=0xf8c77a){fxX=x;fxZ=z;fxY=y;fxAt=t;for(const star of effects)star.material=color(tone,.12);}
 const careDurations={feed:3.4,play:3.0},careCooldowns={feed:10.4,play:6.0};
 function careReason(p,kind){
  if(!p||!p.onFloor||p.floorTravel)return '다른 층에 있거나 계단을 오르내리고 있어요.';
  if(p.towerPhase)return '캣타워에서 내려오면 함께할 수 있어요.';
  if(p.care||p.bowlVisit)return '지금은 이미 함께하고 있어요.';
  if(t-p.petAt<1.65)return '잠시 쓰다듬고 나서 다시 해볼까요?';
  if(t<(p.careNext?.[kind]||0))return kind==='feed'?'조금 쉬었다가 밥을 주세요.':'잠시 후 다시 놀아 주세요.';
  return '';
 }
 function careStatus(id){
  const p=pets.find(x=>x.id===id),feedReason=careReason(p,'feed'),playReason=careReason(p,'play');
  return {busy:!!p?.care||!!p?.bowlVisit||!!p?.towerPhase,canStroke:!!p&&p.onFloor&&!p.floorTravel&&!p.care&&!p.bowlVisit,canFeed:!feedReason,canPlay:!playReason,reason:feedReason||playReason,feedReason,playReason};
 }
 function carePosition(p,kind){
  // Try the pet's current heading first. Leave space around the prop so no
  // bowl or rolling ball intersects a shelf, bed, tower or another pet.
  const distance=kind==='play'?(p.isDog?.64:.57):(p.isDog?.56:.48),steps=[0,.5,-.5,1,-1,1.5,-1.5,2];
  const clear=(x,z)=>Math.abs(x)<6.66&&z>-5.55&&z<5.42&&!obstacles.some(o=>obstacleBlocks(o,x,z,kind==='feed'?.23:.20))&&pets.every(q=>q===p||(Math.hypot(x-q.px,z-q.pz)>.58&&(!q.care||Math.hypot(x-q.care.x,z-q.care.z)>.42)));
  for(const offset of steps){
   const yaw=p.yaw+offset*Math.PI/2,fx=Math.sin(yaw),fz=-Math.cos(yaw),x=p.px+fx*distance,z=p.pz+fz*distance,sw=kind==='play'?.13:.01;
   if(clear(x,z)&&clear(x+fz*sw,z-fx*sw)&&clear(x-fz*sw,z+fx*sw))return {x,z,yaw,fx,fz};
  }
  return null;
 }
 function stopCare(p){
  if(!p.care)return;
  p.care.prop.root.visible=false;p.care=null;p.nextWander=Math.max(p.nextWander,t+2.5);
 }
 function beginCare(id,kind){
  const p=pets.find(x=>x.id===id);if(careReason(p,kind))return false;
  const pos=carePosition(p,kind);if(!pos)return false;
  if(!p.careProps)p.careProps={};
  const prop=p.careProps[kind]||(p.careProps[kind]=kind==='feed'?petBowl(scene,p.isDog):petToy(scene,p.isDog));
  prop.root.visible=true;prop.root.position.set(pos.x,kind==='play'?.13:.005,pos.z);prop.root.rotation.set(0,0,0);
  if(prop.kibble)prop.kibble.forEach(k=>k.visible=true);
  p.care={...pos,kind,prop,at:t,duration:careDurations[kind]};p.careNext={...(p.careNext||{}),[kind]:t+careCooldowns[kind]};
  p.nextWander=Math.max(p.nextWander,t+careDurations[kind]+2.5);
  spark(pos.x,pos.z,kind==='feed'?.23:.31,kind==='feed'?0xf4cc9b:0xeab3d9);return true;
 }
 function bowlReason(id,dish){
  const p=pets.find(p=>p.id===id);if(!dishProps[dish])return '먼저 식기를 놓아 주세요.';if(!p||!p.onFloor||p.floorTravel||p.towerPhase||p.care||p.bowlVisit)return '지금은 쉬고 있어요.';
  if(pets.some(q=>q.bowlVisit?.dish===dish))return '다른 친구가 먼저 먹고 있어요.';
  if(t<(p.careNext?.[dish]||0))return '조금 쉬었다가 다시 주세요.';return '';
 }
 function useBowl(id,dish){
  if(bowlReason(id,dish))return false;const p=pets.find(p=>p.id===id),loc=room.layout[dish],prop=dishProps[dish];
  const targets=Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return {x:loc.x+.67*Math.cos(a),z:loc.z+.67*Math.sin(a)};}).sort((a,b)=>Math.hypot(a.x-p.px,a.z-p.pz)-Math.hypot(b.x-p.px,b.z-p.pz));
  for(const pos of targets){if(petBlocked(pos.x,pos.z)||pets.some(q=>q!==p&&Math.hypot(q.px-pos.x,q.pz-pos.z)<.50))continue;const path=petPath(p,pos);if(!path.length&&Math.hypot(p.px-pos.x,p.pz-pos.z)>.18)continue;
   p.walk=path;p.bowlVisit={dish,phase:'approach',pos,started:t,at:t,yaw:Math.atan2(loc.x-pos.x,-(loc.z-pos.z)),prop};p.focusUntil=0;p.careNext={...(p.careNext||{}),[dish]:t+12};prop.kibble.forEach(k=>k.visible=true);return true;
  }return false;
 }
 function stairLanding(p){
  const points=[[6.65,4.25],[6.65,5.10],[6.35,3.25],[5.8,5.4],[6.45,2.5]];
  return points.map(([x,z])=>({x,z})).find(v=>!petBlocked(v.x,v.z))||{x:p.x,z:p.z};
 }
 function floorMotion(p,idx,dt){
  if(!roamFloors)return null;
  const want=targetFloor(idx)===floor;
  if(!want&&!p.onFloor)return {hidden:true};
  if(want&&!p.onFloor){
   const landing=stairLanding(p);p.onFloor=true;p.actor.root.visible=true;p.marker.collected=true;p.walk=[];
   p.floorTravel={phase:'arrive',at:t,landing};p.px=7.55;p.pz=3.95;
  }
  if(!want&&p.onFloor&&!p.floorTravel&&!p.care&&!p.bowlVisit&&!p.towerPhase&&t-p.petAt>1.8){
   const landing=stairLanding(p),walk=petPath(p,landing);p.walk=walk;p.floorTravel={phase:'approach',at:t,landing};p.marker.collected=true;
  }
  if(!want&&p.towerPhase==='perched'){p.atTower=false;p.towerPhase='jumpDown';p.jumpAt=t;}
  const q=p.floorTravel;if(!q)return null;
  if(q.phase==='approach'){const next=advance(p,dt*1.9);if(!p.walk.length||t-q.at>12){q.phase='stairs';q.at=t;q.x=next.x;q.z=next.z;}return {...next,elev:0,speed:1};}
  const u=Math.min(1,(t-q.at)/1.8);
  if(q.phase==='arrive'){
   const x=7.55+(q.landing.x-7.55)*u,z=3.95+(q.landing.z-3.95)*u,elev=(1-u)*(floor===1?.32:-.25);
   if(u>=1){p.floorTravel=null;p.marker.collected=false;p.nextWander=t+2;}return {x,z,elev,speed:1};
  }
  const x=q.x+(7.72-q.x)*Math.min(1,u*2),z=q.z+(3.1-q.z)*u,elev=Math.max(0,u-.35)*(floor===1?1.4:-1.1);
  if(u>=1){p.floorTravel=null;p.onFloor=false;p.actor.root.visible=false;p.marker.collected=true;return {hidden:true};}
  return {x,z,elev,speed:1};
 }
 function currentTowerPet(id){const assigned=towerPets[id];if(assigned?.onFloor&&!assigned.floorTravel)return assigned;return pets.find(p=>!p.isDog&&p.onFloor&&!p.floorTravel&&!p.towerPhase)||null;}
 function update(dt,night=false,viewer=null){
  dt=Math.max(0,Math.min(4,dt));t+=dt;parkScene?.update(dt,night,Date.now());beachScene?.update(Date.now());
  for(let i=0;i<portalEffects.length;i++){const o=portalEffects[i];if(i<2){o.scale.setScalar(1+.06*Math.sin(t*2.2+i));o.material.opacity=.70+.22*Math.sin(t*2.3+i);}else{o.position.y=(i===10?.33:.15)+.10*Math.sin(t*2.1+i*.7);if(i===10)o.rotation.y=t*.48;}}
  if(fishingProp){const ready=fishingState&&Date.now()>=fishingState.readyAt;fishingProp.rod.rotation.x=fishingState?Math.sin(t*(ready?8:1.8))*(ready?.075:.013):0;fishingProp.bob.position.y=-.21+(fishingState?Math.sin(t*(ready?8:2))*(ready?.07:.025):0);if(ready&&t-ripplesAt>1.65)ripplesAt=t;}
  for(const m of treasureModels.values()){if(m.s.collected)continue;m.q.position.y=m.base+.035*Math.sin(t*2.2+m.s.x);m.glimmer.rotation.y=t*.9;m.glimmer.scale.setScalar(.075+.035*(1+Math.sin(t*3+m.s.z)));}
  for(const [idx,p] of pets.entries()){
   let elev=0,x=p.px,z=p.pz,speed=0;
   const petting=t-p.petAt<1.8;let eat=0,play=0,careTime=0;
   const floorMove=floorMotion(p,idx,dt);if(floorMove?.hidden)continue;
   if(floorMove){({x,z,elev,speed}=floorMove);}
   else if(p.bowlVisit){
    const c=p.bowlVisit;
    if(c.phase==='approach'){
     ({x,z}=advance(p,dt*1.75));speed=p.walk.length?1:0;
     if(!p.walk.length){c.phase='drink';c.at=t;}
     else if(t-c.started>15){p.bowlVisit=null;p.walk=[];p.nextWander=t+3;}
    }else{careTime=t-c.at;p.yaw+=Math.atan2(Math.sin(c.yaw-p.yaw),Math.cos(c.yaw-p.yaw))*Math.min(1,dt*10);
     eat=Math.max(0,Math.min(1,(careTime-.15)/.45,(3.4-careTime)/.40));
     if(c.dish==='foodBowl'){const remaining=Math.ceil(c.prop.kibble.length*(1-Math.max(0,Math.min(1,(careTime-.65)/2.3))));c.prop.kibble.forEach((k,i)=>k.visible=i<remaining);}
     if(careTime>=3.4){p.bowlVisit=null;p.nextWander=t+3.0;spark(c.pos.x,c.pos.z,.5,0xeab3d9);}
    }
   }else if(p.care){
    const c=p.care;careTime=t-c.at;
    if(careTime>=c.duration){spark(p.px,p.pz,.61,0xf1bacf);stopCare(p);}
    else{
     p.yaw+=Math.atan2(Math.sin(c.yaw-p.yaw),Math.cos(c.yaw-p.yaw))*Math.min(1,dt*10);
     const strength=Math.max(0,Math.min(1,(careTime-.18)/.46,(c.duration-careTime)/.45));
     if(c.kind==='feed'){
      eat=strength;const remain=Math.max(0,Math.ceil(9*(1-Math.max(0,careTime-.62)/(c.duration-1.02))));
      for(let k=0;k<c.prop.kibble.length;k++)c.prop.kibble[k].visible=k<remain;
     }else{
      play=strength;const swing=Math.sin(careTime*5.2)*.13*strength;
      c.prop.root.position.set(c.x+c.fz*swing,.13+.11*Math.abs(Math.sin(careTime*8.5))*strength,c.z-c.fx*swing);
      c.prop.root.rotation.x=careTime*3.5;c.prop.root.rotation.z=careTime*2.2;
     }
    }
   }else if(p.towerPhase&&towerPositions[p.towerId]){const {landing:towerLanding,approach:towerApproach}=towerPositions[p.towerId];
    if(p.towerPhase==='approach'){
     ({x,z}=advance(p,dt*2.35));speed=1;
     if(!p.walk.length){p.towerPhase='jumpUp';p.jumpAt=t;p.jumpX=x;p.jumpZ=z;}
    }else if(p.towerPhase==='jumpUp'){
     const u=Math.min(1,(t-p.jumpAt)/.65);x=p.jumpX+(towerLanding.x-p.jumpX)*u;z=p.jumpZ+(towerLanding.z-p.jumpZ)*u;elev=towerLanding.y*u+.27*Math.sin(u*Math.PI);speed=u<1?1:0;
     if(u>=1)p.towerPhase='perched';
    }else if(p.towerPhase==='perched'){x=towerLanding.x;z=towerLanding.z;elev=towerLanding.y;}
    else if(p.towerPhase==='jumpDown'){
     const u=Math.min(1,(t-p.jumpAt)/.70);x=towerLanding.x+(towerApproach.x-towerLanding.x)*u;z=towerLanding.z+(towerApproach.z-towerLanding.z)*u;elev=towerLanding.y*(1-u)+.22*Math.sin(u*Math.PI);speed=u<1?1:0;
     if(u>=1){p.px=x;p.pz=z;p.towerPhase='return';p.walk=petPath(p,p.returnTo||{x:p.x,z:p.z});}
    }else if(p.towerPhase==='return'){
     ({x,z}=advance(p,dt*1.6));speed=p.walk.length?1:0;
     if(!p.walk.length){p.towerPhase=null;p.towerId=null;p.nextWander=t+4.5;}
    }
   }else if(!petting&&t>=(p.focusUntil||0)){
    if(!p.walk.length&&t>=p.nextWander){
     const [wx,wz]=wanderPoints[idx][p.wanderIndex++%wanderPoints[idx].length];p.walk=petPath(p,{x:wx,z:wz});
     p.nextWander=t+5+((p.wanderIndex+idx)%4)*.8;
    }
    if(p.walk.length){({x,z}=advance(p,.64*dt));speed=.72;if(!p.walk.length)p.nextWander=Math.max(p.nextWander,t+2.1);}
   }
   const moved=Math.hypot(x-p.px,z-p.pz);
   if(moved>.0002){const desired=Math.PI-Math.atan2(x-p.px,z-p.pz);p.yaw+=Math.atan2(Math.sin(desired-p.yaw),Math.cos(desired-p.yaw))*Math.min(1,dt*8);}
   if(p.towerPhase==='perched'){const desired=viewer?Math.PI-Math.atan2(viewer.x-x,viewer.z-z):Math.PI;p.yaw+=Math.atan2(Math.sin(desired-p.yaw),Math.cos(desired-p.yaw))*Math.min(1,dt*9);}
   p.px=x;p.pz=z;p.elevation=elev;p.marker.x=x;p.marker.z=z;p.marker.h=p.markerBaseHeight+elev;
   p.actor.update(dt,{x,z,yaw:p.yaw,speed:moved>.0002?speed:0,elevation:elev,interact:petting?Math.sin(Math.PI*Math.max(0,(t-p.petAt)/1.8)):0,win:t-p.petAt<1.6,eat,play,careTime,sit:p.towerPhase==='perched'});
  }
  if(roamFloors)for(const id of Object.keys(towerPositions)){const p=currentTowerPet(id),s=spots.find(v=>v.id===id);s.verb=p?(p.atTower?p.name+' 내려오기':p.name+' 부르기'):'살펴보기';}
  for(const m of motions.values()){const u=t-m.at,k=u>=0&&u<1.1?Math.sin(Math.PI*u/1.1):0;m.obj.position.y=m.y+(m.effect==='hop'?k*.19:0);m.obj.rotation.z=m.rz+(m.effect==='sway'?Math.sin(u*11)*k*.075:0);}
  effects.forEach((o,i)=>{const u=(t-fxAt)-(i%4)*.10;o.visible=u>0&&u<1.3;if(o.visible){const a=i*2.4,r=.18+u*.52;o.position.set(fxX+Math.cos(a)*r,fxY+.65*u+Math.sin(a)*.18,fxZ+Math.sin(a)*r);o.scale.setScalar(.10+.08*Math.sin(u*Math.PI/1.3));o.rotation.z=t*1.4+i;}});
  rippleRings.forEach((r,i)=>{const u=t-ripplesAt-i*.25;r.visible=u>0&&u<1.6;if(r.visible){r.scale.set(.16+u*.7,.16+u*.5,1);r.material.opacity=.65*(1-u/1.6);}});

  for(const f of flakes)f.m.position.set(f.x+Math.sin(t*.7+f.h)*.55,(f.h+70-t*(winter?.8:.43)%7)%7,f.z+Math.cos(t*.55+f.h)*.35);
  const level=night?(interior?.86:.54):1;sun.intensity=2.15*level;hemi.intensity=1.65*(night?.74:1);
 }
 return {scene,spots,pets,obstacles,update,toggleParkLights:parkScene?.toggleLights,parkLightsOn:parkScene?.lightsOn,rideAnchor:parkScene?.rideAnchor,rideSlots:parkScene?.rideSlots,rideExit:parkScene?.rideExit,towerPet,towerPetFor:id=>currentTowerPet(id),useBowl,bowlReason,seats,pickSpot,setTreasureCollection,setLife,
 celebrateTreasure(id){const m=treasureModels.get(id);if(m){spark(m.s.x,m.s.z,.65,0xf5cf79);m.s.collected=true;m.q.visible=false;}},
 focusPet(id){const p=pets.find(p=>p.id===id);if(p)p.focusUntil=t+8;},
 pet(id){const p=pets.find(p=>p.id===id);if(!p||!p.onFloor||p.floorTravel||p.care||p.bowlVisit)return false;p.petAt=t;p.nextWander=Math.max(p.nextWander,t+3);spark(p.px,p.pz,.6+p.elevation,0xefb3c8);return true;},
 petCareStatus:careStatus,
 feedPet(id){return beginCare(id,'feed');},
 playPet(id){return beginCare(id,'play');},
 tower(id='tower'){if(!towerPositions[id]&&id==='tower'&&towerPositions.tower2)id='tower2';const p=currentTowerPet(id),pos=towerPositions[id];if(!p||!pos||p.bowlVisit)return null;if(p.towerPhase&&p.towerId!==id)return null;if(p.care)stopCare(p);if(p.towerPhase&&p.towerPhase!=='perched')return p.atTower;
  p.atTower=!p.atTower;p.towerAt=t;p.walk=[];
  if(p.atTower){p.towerId=id;p.returnTo={x:p.px,z:p.pz};p.walk=petPath(p,pos.approach);if(!p.walk.length&&Math.hypot(p.px-pos.approach.x,p.pz-pos.approach.z)>.18){p.atTower=false;p.towerId=null;return null;}p.towerPhase='approach';}
  else p.towerPhase='jumpDown';
  const marker=spots.find(s=>s.id===id);marker.verb=p.atTower?p.name+' 내려오기':p.name+' 부르기';spark(pos.landing.x,pos.landing.z,1);return p.atTower;},
 toggleLamp(){const l=scene.userData.lamp;if(l){lampOn=!lampOn;l.intensity=lampOn?8:0;lampShade.material=color(lampOn?0xefbb80:0xc0a28a,lampOn?.82:0);strength(lampGlow,lampOn?.76:0);strength(lampPool,lampOn?.56:0);spots.find(s=>s.id==='lamp').verb=lampOn?'조명 끄기':'조명 켜기';return lampOn;}},
 react(s){const pink=['flowers','bigtree','extra'].includes(s.id),snowy=s.id==='snowman';
  spark(s.x,s.z,s.id==='tree'?2.8:s.id==='pond'?.16:s.id==='bigtree'?2.25:Math.max(.55,Math.min(s.h,.9)),pink?0xf4b7cc:snowy?0xd5edff:0xf8c77a);
  const motion=motions.get(s.id);if(motion)motion.at=t;
  if(s.id==='tree'){treeOn=!treeOn;for(const {bulb,halo} of treeBulbs){bulb.material=color(treeOn?0xffdda1:0xbea58e,treeOn?1.22:0);strength(halo,treeOn?.62:0);}strength(treeGlow,treeOn?.86:0);strength(treePool,treeOn?.62:0);if(treeLight)treeLight.intensity=treeOn?19:0;s.verb=treeOn?'불 끄기':'불 켜기';return treeOn?'별빛 트리가 환하게 밝혀졌어요!':'트리의 불을 껐어요.';}
  if(s.id==='pond'){ripplesAt=t;return '연못 위에 잔잔한 물결이 퍼져요.';}
  const reactions={books:'책장에 아늑한 반짝임이 스쳐 지나가요.',snowman:'눈사람이 살짝 흔들리며 인사해요!',gift:'선물 상자가 통통 튀어요.',sleigh:'작은 썰매가 살짝 흔들려요.',bigtree:rose?'분홍 꽃빛이 반짝여요.':'나무 곁에 초록빛이 반짝여요.',flowers:'꽃밭 위에 꽃빛이 반짝여요.',extra:'가구 위에 작은 별빛이 반짝여요.',tower:'캣타워를 구경했어요.'};
  return reactions[s.id]||'작은 반짝임이 피어났어요.';
 }};
}

// Isolated actual models for shop thumbnails.
export function lifeItemModel(key,value){
 const q=new T.Group();if(key==='sofa')sofaSocial(q,0,0,value);if(key==='plant')roomPlant(q,0,0,value);if(key==='rug')roomRug(q,0,0,2.45,1.85,value);
 if(key==='bed')bedSocial(q,0,0,value);if(key==='table')roomCoffeeTable(q,value);if(key==='extra')roomExtra(q,value,0,0);if(key==='tower')catTower(q,0,0,value);
 if(key==='garden')gardenNook(q,0,0,value);
 if(kitchenNames[key]&&value>0)homeFurniture(q,key,value);
 if(key==='foodBowl'||key==='waterBowl')roomPetDish(q,0,0,value,key==='waterBowl');
 if(key==='wall'){box(q,wallColors[value],0,.87,0,1.5,1.70,.12);wallPattern(q,value,1.5,1.7,.07,.02);box(q,0xa67d73,0,.08,.07,1.5,.15,.09);}
 return q;
}
