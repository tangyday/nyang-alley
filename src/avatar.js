import * as T from './vendor/three.module.min.js';
import {storyEye,patch as facePatch} from './face-detail.js';
const sphereG=new T.SphereGeometry(1,36,24);
const faceG=new T.SphereGeometry(1,48,32);
const faceWidth=y=>1+.019*Math.exp(-((y+.16)**2)/.55);
const faceDepth=y=>1+.036*Math.exp(-((y+.27)**2)/.42);
const fpos=faceG.attributes.position,fc=[],skinTone=new T.Color(0xffd1ac),roseTone=new T.Color(0xf29b90);
for(let i=0;i<fpos.count;i++){
 const x=fpos.getX(i),y=fpos.getY(i),z=fpos.getZ(i);
 const cheek=Math.exp(-((Math.abs(x)-.58)**2/.085+(y+.42)**2/.06+(z-.70)**2/.20));
 const col=skinTone.clone().lerp(roseTone,Math.min(.79,cheek*.82));fc.push(col.r,col.g,col.b);
 fpos.setXYZ(i,x*faceWidth(y),y,z*faceDepth(y));
}
faceG.setAttribute('color',new T.Float32BufferAttribute(fc,3));faceG.computeVertexNormals();
const faceMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
const kindEyeG=new T.SphereGeometry(1,28,20),ep=kindEyeG.attributes.position,ec=[];
for(let i=0;i<ep.count;i++){const y=ep.getY(i),k=Math.max(0,Math.min(1,(.52-y)/1.5)),c=new T.Color(0x574137).lerp(new T.Color(0x987552),k*.85);ec.push(c.r,c.g,c.b);}
kindEyeG.setAttribute('color',new T.Float32BufferAttribute(ec,3));
const kindEyeMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.87});

const softG=new T.BoxGeometry(1,1,1,8,8,8);
const a=softG.attributes.position,n=softG.attributes.normal,v=new T.Vector3(),q=new T.Vector3();
for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);q.copy(v).clampScalar(-.31,.31);v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,.19);a.setXYZ(i,q.x,q.y,q.z);}
softG.computeVertexNormals();
const cylinder=new T.CylinderGeometry(1,1,1,28),skirtG=new T.CylinderGeometry(.73,1,1,40,1),colors=new Map();
const shade=(c,t)=>new T.Color(c).multiplyScalar(t).getHex();
const mat=c=>{if(!colors.has(c))colors.set(c,new T.MeshStandardMaterial({color:c,roughness:.86}));return colors.get(c)};
const g=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p?.add(o);return o};
const mesh=(p,c,x,y,z,w,h,d,geo=sphereG)=>{const o=new T.Mesh(geo,mat(c));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o};
const ball=(...args)=>mesh(...args);
const box=(p,c,x,y,z,w,h,d)=>mesh(p,c,x,y,z,w,h,d,softG);
const cyl=(p,c,x,y,z,w,h,d)=>mesh(p,c,x,y,z,w,h,d,cylinder);
function line(p,c,points,r){const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),16,r,6,false),mat(c));p.add(o);return o}
const shadow=(p,x,z,w,d)=>{const o=ball(p,0x514950,x,.012,z,w,.006,d);o.material=new T.MeshStandardMaterial({color:0x514950,transparent:true,opacity:.16,depthWrite:false});return o};
// A garment is a continuously curved fabric shell, not a stack of spheres and blocks.
// Each ring is [height, half-width, half-depth, centerX?, centerZ?]. Folded skirts
// have small integral flutes in their lower rings; they are not separate strips.
const garmentCache=new Map(),stripeCache=new Map(),patchMaterials=new Map(),stripeMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.89});
function garmentGeo(rings,{power=1,fold=0,stripes=false,N=28}={}){
 const key=JSON.stringify([rings,power,fold,stripes,N]);if(garmentCache.has(key))return garmentCache.get(key);
 const pos=[],uv=[],idx=[],C=N+1;
 for(let i=0;i<rings.length;i++){
  const [y,w,d,x=0,z=0]=rings[i];
  for(let j=0;j<=N;j++){const a=j/N*Math.PI*2,c=Math.cos(a),sn=Math.sin(a),f=1+fold*Math.max(0,1-i/Math.max(1,rings.length-1))*Math.cos(a*10);pos.push(x+Math.sign(sn)*Math.pow(Math.abs(sn),power)*w*f,y,z+Math.sign(c)*Math.pow(Math.abs(c),power)*d*f);uv.push(j/N,i/(rings.length-1));}
 }
 for(let i=0;i+1<rings.length;i++)for(let j=0;j<N;j++){let a=i*C+j,b=a+1,c=a+C,d=c+1;idx.push(a,b,c,b,d,c);}
 // End rings are capped; tiny first/last radii hide any cap tessellation.
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 // Join duplicated UV-seam normals for a smooth continuous back and front.
 const no=geo.attributes.normal;for(let i=0;i<rings.length;i++){const a=i*C,b=a+N,n=new T.Vector3(no.getX(a)+no.getX(b),no.getY(a)+no.getY(b),no.getZ(a)+no.getZ(b)).normalize();no.setXYZ(a,n.x,n.y,n.z);no.setXYZ(b,n.x,n.y,n.z);}no.needsUpdate=true;
 garmentCache.set(key,geo);return geo;
}
function garment(p,c,rings,opts={}){
 let geo,material=mat(c);
 if(opts.stripes){
  // Single vertex-colored mesh, compatible with native GL and CPU renderer.
  // Extra rings straddle stripe boundaries for crisp knit stripes without boxes.
  const N=opts.N||28,key=JSON.stringify([rings,opts,c]);geo=stripeCache.get(key);
  if(!geo){
   const dense=[];
   for(let i=0;i<rings.length-1;i++){const a=rings[i],b=rings[i+1],ys=[a[0]];
    for(let j=Math.ceil(a[0]/.065);j*.065<b[0];j++)for(const dy of [-.0007,.0007]){const y=j*.065+dy;if(y>a[0]&&y<b[0])ys.push(y);}
    ys.sort((a,b)=>a-b);for(const y of ys){const t=(y-a[0])/(b[0]-a[0]);dense.push([y,...[1,2,3,4].map(k=>(a[k]||0)+((b[k]||0)-(a[k]||0))*t)]);}
   }
   dense.push(rings[rings.length-1]);geo=garmentGeo(dense,{...opts,stripes:false}).clone();
   const colors=[],base=new T.Color(c),band=new T.Color(shade(c,.72));for(const r of dense){const col=Math.abs(Math.floor(r[0]/.065))%2===0?base:band;for(let j=0;j<=N;j++)colors.push(col.r,col.g,col.b);}
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));stripeCache.set(key,geo);
  }
  material=stripeMat;
 }else geo=garmentGeo(rings,opts);
 const m=new T.Mesh(geo,material);p.add(m);return m;
}
function fabricAt(rings,y,x,power=.84){
 let i=0;while(i<rings.length-2&&rings[i+1][0]<y)i++;
 const r=rings[i],n=rings[i+1],t=Math.max(0,Math.min(1,(y-r[0])/(n[0]-r[0]||1)));
 const rx=r[1]+(n[1]-r[1])*t,rz=r[2]+(n[2]-r[2])*t;
 return rz*Math.pow(Math.max(.035,1-Math.pow(Math.min(.999,Math.abs(x)/Math.max(rx,.001)),2/power)),power/2)+(r[4]||0)+.004;
}
export const hairNames=['가르마 숏컷','앞머리 단발','긴 생머리','올림 머리','내추럴 댄디','부드러운 쉐도우펌','보브 단발','긴 웨이브','포니테일','반묶음','양갈래','양쪽 번','투블럭','텍스처 크롭','리젠트'];
export const maleHairNames=hairNames.map((n,i)=>i===0?'클래식 가르마':n);
export const hairChoices={female:[0,1,2,3,6,7,8,9,10,11],male:[0,4,5,12,13,14]};
export const hairColors=[0x3c2b25,0x28262b,0x86563b,0xc68842,0xdab879,0xaf788c,0x82728f,0x94694e];
export const clothesColors=[0xf2ead9,0x7da996,0x8aaacb,0xda9cae,0xd5aa66,0x978ab8,0xa48a7d,0x424b61];
export const bottomColors=[0x334b75,0x47556a,0xaebbd0,0xc6ad8f,0x636c53,0xa27f95,0x6d5145,0xe6dfd2];
export const outfitNames=['상의·하의 조합','꽃무늬 원피스','데님 멜빵바지','멜빵 원피스'];
export const hatNames=['착용 안 함','니트 비니','베레모','버킷햇','야구 모자','산타 모자','벚꽃 화관'];
export const shoeNames=['스니커즈','메리제인','로퍼','앵클 부츠','하이탑'];
export const shoeColors=[0xf7f2e8,0x4e4542,0xa78163,0xdba7b0,0x84aa9a,0x90aaca,0xb1a0c6,0x5b647d];
export const shoeColorNames=['아이보리','차콜','모카','분홍','민트','하늘색','라벤더','네이비'];
export const expressionNames=['기본 미소','활짝 웃음','수줍은 미소','놀란 얼굴','나른한 얼굴','뾰로통'];
export const defaultLook={expression:0,outfitStyle:0,hat:0,hatColor:2,gender:'female',hair:1,hairColor:3,top:0,topColor:0,bottom:0,bottomColor:0,shoe:0,shoeColor:0};
export function safeLook(p={}){
 p=p||{};const i=(k,max,d)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=max?p[k]:d;
 const migratedTop=Number.isInteger(p.outfit)?[1,0,2][p.outfit]??0:0;
 const migratedColor=Number.isInteger(p.color)?[1,2,3,4,5,6][p.color]??0:0;
 return {gender:p.gender==='male'?'male':'female',hair:i('hair',14,p.gender==='male'?4:1),hairColor:i('hairColor',7,3),top:i('top',7,migratedTop),topColor:i('topColor',7,migratedColor),bottom:i('bottom',6,p.outfit===1&&p.gender!=='male'?3:0),bottomColor:i('bottomColor',7,0),outfitStyle:i('outfitStyle',3,0),hat:i('hat',6,0),hatColor:i('hatColor',7,2),expression:i('expression',5,0),shoe:i('shoe',4,0),shoeColor:i('shoeColor',7,0)};
}
// Continuous fabric legs: smooth knee hinge when seated, rigid shoes.
const hingeY=-.245,hingeAxis=new T.Vector3(1,0,0),jointQ=new T.Quaternion(),jointV=new T.Vector3();
function flexKnee(leg,amount){
 if(!leg.userData.flex&&Math.abs(amount)<.001)return;
 if(!leg.userData.flex){
  const items=[];
  for(const o of leg.children){
   if(!o.isMesh)continue;o.updateMatrix();if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   const bounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrix);
   if(bounds.min.y>hingeY+.036)continue;
   if(bounds.max.y<hingeY-.036){items.push({o,rigid:true,position:o.position.clone(),rotation:o.quaternion.clone()});continue;}
   const rest=o.geometry,geo=rest.clone(),a=rest.attributes.position,coords=new Float32Array(a.count*3),v=new T.Vector3();
   for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrix);v.toArray(coords,i*3);}
   items.push({o,rest,geo,coords,inv:o.matrix.clone().invert()});
  }
  leg.userData.flex={angle:0,items};
 }
 const flex=leg.userData.flex;if(Math.abs(flex.angle-amount)<.012&&amount!==0)return;
 if(flex.angle===0&&amount===0)return;flex.angle=amount;
 jointQ.setFromAxisAngle(hingeAxis,amount);
 for(const item of flex.items){
  const {o}=item;
  if(item.rigid){o.position.copy(item.position);o.position.y-=hingeY;o.position.applyQuaternion(jointQ);o.position.y+=hingeY;o.quaternion.copy(jointQ).multiply(item.rotation);continue;}
  if(amount===0){o.geometry=item.rest;continue;}
  o.geometry=item.geo;const a=item.geo.attributes.position;
  for(let i=0;i<a.count;i++){
   const x=item.coords[i*3],y=item.coords[i*3+1],z=item.coords[i*3+2],bend=amount*T.MathUtils.smoothstep(hingeY-y,-.034,.034),c=Math.cos(bend),q=Math.sin(bend);
   jointV.set(x,hingeY+(y-hingeY)*c-z*q,(y-hingeY)*q+z*c).applyMatrix4(item.inv);a.setXYZ(i,jointV.x,jointV.y,jointV.z);
  }
  a.needsUpdate=true;item.geo.computeVertexNormals();item.geo.computeBoundingSphere();item.geo.computeBoundingBox();
 }
}
// A seated skirt spreads forward over bent thighs instead of sinking straight
// into the sofa. The transformed mesh is cached per actor (also CPU-renderer
// compatible); the original shared geometry is restored for standing/lying.
const skirtPivot=.68;
function skirtBend(y){return -1.43*T.MathUtils.smoothstep(skirtPivot-y,0,.17);}
function seatDrape(v){
 const y=v.y,z=v.z,t=T.MathUtils.smoothstep(skirtPivot-y,0,.17),bend=skirtBend(y),c=Math.cos(bend),q=Math.sin(bend);
 const depth=z*(1-.41*t);
 v.x*=1+.035*t;
 v.y=Math.max(.57,skirtPivot+(y-skirtPivot)*c-depth*q-.48*Math.max(0,.425-y)*t);
 v.z=(y-skirtPivot)*q+depth*c+.012*t;
 return v;
}
function drapeMesh(mesh){
 mesh.updateMatrix();const rest=mesh.geometry,geo=rest.clone(),inv=mesh.matrix.clone().invert(),p=geo.attributes.position,v=new T.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrix);if(v.y<skirtPivot)seatDrape(v);v.applyMatrix4(inv);p.setXYZ(i,v.x,v.y,v.z);}
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 return {mesh,rest,geo};
}
// Sculpt all hairstyles as one flowing cap/curtain. A changing hem follows
// the forehead contour, then descends over the sides and back. No layered
// rounded blobs: one surface, continuous normals and fine painted strand flow.
const hairGeometries=new Map(),hairSurfaceMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide});
function hairShell(style,color,gender){
 const key=style+':'+color+':'+gender;if(hairGeometries.has(key))return hairGeometries.get(key);
 const long=style===2||style===7||style===9,bob=style===1||style===6,wavy=style===5||style===7||style===9,masc=gender==='male'&&[0,4,5,12,13,14].includes(style)||style>=12;
 const end=masc?[-.09,0,0,0,-.075,-.12,0,0,0,0,0,0,-.035,-.035,-.065][style]:[-.23,-.355,-.71,-.14,-.225,-.24,-.33,-.69,-.15,-.57,-.20,-.19][style]??-.22;
 const N=80,M=34,pos=[],colors=[],idx=[],base=new T.Color(color),clamp=T.MathUtils.clamp;
 // A continuous oval scalp with a softly tapered lower curtain. Long hair
 // gently follows the shoulder line instead of ending in stacked balls.
 const cross=[
  [-.77,.285,.205,-.155],[-.67,.335,.235,-.13],[-.53,.382,.263,-.105],[-.37,.411,.296,-.095],
  [-.22,.433,.335,-.075],[-.08,.446,.383,-.065],[.04,.452,.414,-.06],[.15,.449,.437,-.038],
  [.24,.432,.432,-.033],[.32,.394,.394,-.037],[.39,.337,.343,-.038],[.45,.251,.269,-.040],
  [.485,.15,.167,-.038],[.505,.055,.057,-.036],[.509,.003,.003,-.035]
 ];
 function profile(y){
  let j=0;while(j<cross.length-2&&cross[j+1][0]<y)j++;
  const a=cross[j],b=cross[j+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),dt=b[0]-a[0],u=t*t*(3-2*t);
  return [1,2,3].map(k=>{
   const l=cross[Math.max(0,j-1)],r=cross[Math.min(cross.length-1,j+2)];
   const m0=(b[k]-l[k])/(b[0]-l[0]||1)*dt,m1=(r[k]-a[k])/(r[0]-a[0]||1)*dt;
   return a[k]*(1-u)+b[k]*u+m0*t*(1-t)*(1-t)-m1*t*t*(1-t);
  });
 }
 function hairline(a){
  const q=Math.abs(a),part=style===0||style===2||style===6||style===7||style===9,up=style===3||style===8||style===10||style===11;
  let fore=part?.196+.083*Math.exp(-((a+.075)**2)/.080)+.028*Math.sin(a*2.1):up?.29+.028*Math.cos(a*3):.173+.012*Math.cos(a*9);
  // Fringe has small pointed sections and a soft directional sweep.
  if(style===1)fore=.151+.025*Math.cos(a*13+.45)+.010*Math.sin(a*6)+.024*Math.exp(-((a+.04)**2)/.05);
  if(style===6)fore=.169+.076*Math.exp(-((a-.30)**2)/.045)+.024*Math.sin(a*3)+.010*Math.cos(a*11);
  if(style===4)fore=.177+.065*Math.sin(a*1.9)+.016*Math.cos(a*5);
  if(style===5)fore=.172+.027*Math.cos(a*8)+.013*Math.sin(a*4);
  if(masc){
   // Short sides, an exposed temple/ear line, and a more pronounced top.
   if(style===0||style===12)fore=.202+.128*Math.exp(-((a+.28)**2)/.056)+.022*Math.sin(a*5);
   if(style===4)fore=.190+.070*Math.sin(a*2.9)+.020*Math.cos(a*11);
   if(style===5)fore=.172+.030*Math.cos(a*9)+.024*Math.sin(a*4);
   if(style===13)fore=.241+.018*Math.cos(a*16)+.023*Math.sin(a*4.1);
   if(style===14)fore=.268+.075*Math.cos(a*2)+.033*Math.sin(a*5);
   const fall=T.MathUtils.smoothstep(q,.47,1.18);
   const ear=.153*Math.exp(-((q-1.56)**2)/.13);
   return fore*(1-fall)+(end+ear)*fall;
  }
  // The face stays open: across the temples the hem falls naturally to
  // the side and then to the length at the back.
  let fall=T.MathUtils.smoothstep(q,part?.43:.50,long?1.30:bob?1.16:1.35);
  let hem=fore*(1-fall)+end*fall;
  if(long)hem+=fall*(.025*Math.cos(a*3)+.014*Math.cos(a*7));
  if(wavy)hem+=fall*.018*Math.sin(a*6);
  if(!long&&!bob){hem+=fall*(.075*Math.exp(-((q-1.53)**2)/.14)-.035*Math.exp(-((q-Math.PI)**2)/.48));}
  return hem;
 }
 function vertex(a,v,inner=false){
  const hem=hairline(a),y=.509+(hem-.509)*v,[rx0,rz0,cz]=profile(y);
  let rx=Math.max(.002,rx0),rz=Math.max(.002,rz0);
  const lower=T.MathUtils.smoothstep(-y,.03,.48),crown=T.MathUtils.smoothstep(y,.18,.40);
  // Fine vertical relief suggests hair fibres without separate tube locks.
  const flow=a+(masc?.30:.19)*Math.sin(Math.PI*v*.9)*Math.cos(a*.5)+(wavy?.11*Math.sin(v*7+a*3):.045*Math.sin(v*4));
  const grooves=(.0062*Math.cos(flow*16+v*1.15)+.0034*Math.cos(flow*29+v*.8)+.002*Math.sin(flow*43+v*.5))*Math.sin(Math.PI*v);
  const wave=wavy?(style===5?.017:.025)*Math.sin(a*6+v*(style===5?4:7))*Math.sin(Math.PI*v):0;
  const fullness=(style===5?.025:masc?.027:.019)*crown,thick=(grooves+wave+fullness);
  rx+=thick;rz+=thick;
  // Slight lift at the roots and temples, continuing into the existing shape.
  // Fade toward the ends so the haircut length, fringe and face stay unchanged.
  const rootVolume=T.MathUtils.smoothstep(y,-.30,.20);
  const sideVolume=(masc?-.007:.042)+(masc?.035:.045)*rootVolume;
  rx*=1+sideVolume;rz*=1+.026+.045*rootVolume;
  if(masc){
   const taper=T.MathUtils.smoothstep(Math.abs(a),.55,1.38)*T.MathUtils.smoothstep(v,.27,1);
   // Compact side walls angle inward around the temple and ear, distinct
   // from the rounded pixie/bob curtain.
   rx-=.067*taper;rz-=.033*taper;
   const flatSide=.020*Math.exp(-((Math.abs(a)-1.25)**2)/.27)*crown;
   rx-=flatSide;rz+=.018*crown*Math.max(0,Math.cos(a));
  }
  if(long){rx+=.012*lower;rz-=.014*lower;}
  if(bob&&y<-.16){const bend=T.MathUtils.smoothstep(-y,.16,.38);rx-=.048*bend;rz-=.024*bend;}
  const edge=T.MathUtils.smoothstep(v,.74,1),q=Math.abs(a);
  if(!long&&!bob){const tuck=edge*T.MathUtils.smoothstep(q,.55,1.35);rx-=.040*tuck;rz-=.034*tuck;}
  else{rx-=.012*edge;rz-=.009*edge;}
  const faceClearance=.023*Math.exp(-((q-.65)**2)/.15)*T.MathUtils.smoothstep(y,-.14,.14);
  const x=Math.sin(a)*Math.max(.001,rx-(inner?.028:0)),z=Math.cos(a)*Math.max(.001,rz-(inner?.027:0))+cz+faceClearance;
  // A tiny coherent warm sheen along the front sweep and flowing lengths.
  const sheen=.98+.035*Math.cos(a*3+v*.5)+.042*Math.cos(flow*16+v*1.15)+.018*Math.cos(flow*29+v*.8)+.065*Math.exp(-((y-.31)**2)/.024);
  const lift=(masc?(style===14?.087:style===12?.069:.058):.061)*T.MathUtils.smoothstep(y,.05,.509);
  const crest=masc?T.MathUtils.smoothstep(v,.03,.19)*(1-T.MathUtils.smoothstep(v,.45,.83))*(style===14?.092:style===12?.070:style===0?.045:.027)*Math.max(0,Math.cos(a+.35)):0;
  const sweep=masc&&[0,12,14].includes(style)?(.056*Math.sin(a)*crown):.008*Math.sin(a)*crown;
  return [x,y+lift+sweep+crest+(inner?.008:0),z,base.clone().multiplyScalar(inner?.80:sheen)];
 }
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  const a=i/N*Math.PI*2-Math.PI,v=Math.pow(j/M,1.57),[x,y,z,c]=vertex(a,v);pos.push(x,y,z);colors.push(c.r,c.g,c.b);
  if(j<M&&i<N){const k=j*(N+1)+i,b=k+N+1;idx.push(k,b,k+1,b,b+1,k+1);}
 }
 // Rounded hem with visible thickness when viewed from underneath.
 const edge=(M+1)*(N+1);for(let i=0;i<=N;i++){const a=i/N*Math.PI*2-Math.PI,[x,y,z,c]=vertex(a,1,true);pos.push(x,y,z);colors.push(c.r,c.g,c.b);}
 for(let i=0;i<N;i++){const k=M*(N+1)+i,b=edge+i;idx.push(k,b,k+1,b,b+1,k+1);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
 const n=geo.attributes.normal;for(let j=0;j<=M;j++){const a=j*(N+1),b=a+N,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);}
 n.needsUpdate=true;geo.computeBoundingSphere();hairGeometries.set(key,geo);return geo;
}
export function avatar(input){
 const L=safeLook(input),dress=L.outfitStyle===1||L.outfitStyle===3,overalls=L.outfitStyle===2,hair=hairColors[L.hairColor],coat=clothesColors[L.topColor],pants=bottomColors[L.bottomColor];
 const skin=0xffd1ac,blush=0xeaa18d,ink=0x51342f,light=shade(coat,1.12),dark=shade(coat,.83);
 const root=g(null),body=g(root),head=g(body,0,1.595,.022),arms=[],legs=[],eyes=[],skirtFabrics=[],skirtDecor=[];head.scale.set(1.075,1.13,1.13);
 const groundShadow=shadow(root,0,.02,.37,.24);
 // Smooth fabric torso. Different silhouettes are cut for knitwear, blouses,
 // jackets and dresses; the existing head/hair, joints and animation are unchanged.
 const skirt=dress||(!overalls&&[3,4,6].includes(L.bottom)),short=!L.outfitStyle&&L.bottom===2,wide=!L.outfitStyle&&L.bottom===1,long=L.bottom===6&&!dress,skirtColor=L.outfitStyle===1?coat:pants;
 const tshirt=L.top===3||L.top===6||L.outfitStyle===1,hood=L.top===2&&!dress&&!overalls;
 const broad=L.top===2||L.top===4||L.top===7?.255:.242,hem=L.top===6?.212:.237;
 const torsoR=[[.676,.04,.04],[.687,hem*.83,.126],[.701,hem,.151],[.74,hem,.161],[.79,.225,.165],[.86,.222,.166],[.93,.238,.18],[1.00,broad,.181],[1.052,broad,.166],[1.091,.231,.143],[1.119,.182,.128],[1.151,.128,.111],[1.167,.102,.094],[1.171,.045,.045]];
 // One-piece floral dress has a single waist-to-hem fabric mesh.
 if(L.outfitStyle===1){
  const onepiece=[[.405,.04,.035],[.416,.30,.206],[.431,.324,.224],[.48,.316,.222],[.54,.282,.205],[.60,.245,.184],[.66,.213,.164],[.716,.204,.154],[.755,.208,.155],...torsoR.filter(r=>r[0]>.76)];
  skirtFabrics.push(garment(body,coat,onepiece,{power:.84}));
 }else{
  garment(body,coat,torsoR,{power:.84,stripes:L.top===5&&!dress&&!overalls});
 }
 const surf=(y,x)=>fabricAt(torsoR,y,x);
 const seam=(color,pts,r=.004)=>line(body,color,pts.map(([x,y])=>[x,y,surf(y,x)]),r);
 // Shallow patch on the curved garment surface rather than protruding block.
 function patch(c,points,extra=.004){
  const pos=[],indices=[],vertices=new Map();
  const point=([x,y])=>{const key=x.toFixed(6)+','+y.toFixed(6);if(vertices.has(key))return vertices.get(key);const n=pos.length/3;pos.push(x,y,surf(y,x)+extra);vertices.set(key,n);return n;};
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  function tess(a,b,c,level=0){
   if(level===3){indices.push(point(a),point(b),point(c));return;}
   const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);tess(a,ab,ca,level+1);tess(ab,b,bc,level+1);tess(ca,bc,c,level+1);tess(ab,bc,ca,level+1);
  }
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(points.map(q=>new T.Vector2(...q)),[]))tess(points[a],points[b],points[c]);
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setIndex(indices);geom.computeVertexNormals();
  if(!patchMaterials.has(c))patchMaterials.set(c,new T.MeshStandardMaterial({color:c,roughness:.94,side:T.DoubleSide}));const m=new T.Mesh(geom,patchMaterials.get(c));body.add(m);
 }
 const roundedPatch=(c,x,y,w,h,extra=.004)=>patch(c,[[x-w*.5,y-h*.28],[x-w*.30,y-h*.5],[x+w*.30,y-h*.5],[x+w*.5,y-h*.28],[x+w*.5,y+h*.5],[x-w*.5,y+h*.5]],extra);
 if(skirt&&L.outfitStyle!==1){
  const hemY=long?.33:.423,r=long?.315:.309;
  skirtFabrics.push(garment(body,skirtColor,[[hemY-.01,.045,.04],[hemY,r*.92,.221],[hemY+.012,r,.231],[hemY+.05,r*.98,.224],[.52,r*.88,.20],[.58,.258,.192],[.66,.226,.169],[.729,.213,.153],[.75,.204,.15],[.755,.04,.035]],{power:1,fold:L.bottom===3&&!dress?.055:.025}));
  // Fine check design follows fabric instead of intersecting a group of rectangular plates.
  if(L.bottom===4&&!dress){for(let i=0;i<3;i++){const yy=.475+i*.062,rx=.29-i*.022,rz=.217-i*.015;const points=[];for(let k=0;k<=36;k++){const a=k/36*Math.PI*2;points.push([Math.sin(a)*(rx+.003),yy,Math.cos(a)*(rz+.003)]);}skirtFabrics.push(line(body,shade(pants,.84),points,.003));}
   for(let k=0;k<10;k++){const a=k*Math.PI/5;skirtFabrics.push(line(body,shade(pants,1.22),[[Math.sin(a)*.296,.438,Math.cos(a)*.229],[Math.sin(a)*.266,.53,Math.cos(a)*.205],[Math.sin(a)*.226,.641,Math.cos(a)*.174]],.004));}
  }
 }else if(!skirt){
  // Smooth common pelvis under the shirt covers the moving trouser joints.
  garment(body,pants,overalls?[[.548,.021,.03],[.565,.153,.111],[.61,.231,.145],[.655,.241,.157],[.70,.244,.170],[.74,.245,.175],[.77,.234,.165],[.779,.224,.158],[.782,.03,.03]]:[[.548,.021,.03],[.565,.153,.111],[.61,.233,.145],[.655,.242,.156],[.715,.224,.151],[.731,.207,.139],[.735,.03,.03]],{power:.84});
 }
 for(const side of [-1,1]){
  const leg=g(body,side*.127,.65,.008);
  if(short||skirt){
   // One uninterrupted skin shape from thigh to ankle (no kneecap bead).
   garment(leg,skin,[[-.488,.025,.025],[-.475,.074,.075],[-.40,.071,.075],[-.31,.075,.081],[-.235,.083,.087],[-.14,.087,.087],[-.04,.085,.088],[.04,.065,.069],[.06,.025,.025]],{power:.91,N:24});
   if(short)garment(leg,pants,[[-.258,.03,.03],[-.251,.104,.098],[-.231,.106,.100],[-.18,.105,.102],[-.09,.104,.101],[.02,.097,.101],[.06,.07,.075],[.071,.025,.025]],{power:.85,N:24});
  }else{
   const jog=L.bottom===5&&!overalls,w=wide?.118:.102,bottom=jog?.079:wide?.112:.092;
   garment(leg,pants,[[-.472,.03,.025],[-.462,bottom*.96,.084],[-.443,bottom,.094],[-.385,bottom+.005,.094],[-.30,w*.96,.101],[-.23,w,.104],[-.12,w*.99,.103],[-.035,w*.98,.102],[.025,.098,.095],[.069,.066,.064],[.08,.025,.025]],{power:.83,N:24});
   if(L.bottom===0||overalls)line(leg,shade(pants,1.21),[[side*.079,-.047,.068],[side*.081,-.20,.071],[side*.076,-.39,.066]],.0035);
   if(wide)line(leg,shade(pants,1.09),[[0,-.09,.105],[0,-.30,.102],[0,-.43,.099]],.004);
   if(jog)cyl(leg,shade(pants,.91),0,-.442,0,.079,.029,.091);
  }
  // Five distinct footwear silhouettes; every part is a direct child so
  // the seated knee hinge rotates the entire shoe rigidly.
  const shoe=shoeColors[L.shoeColor],sole=L.shoe===2||L.shoe===3?shade(shoe,.68):0xe5dfd4,detail=L.shoeColor===0?0xc7bdb0:shade(shoe,1.20);
  if(L.shoe===0){ // rounded sneakers with laces and cream outsole
   cyl(leg,0xf3efe5,0,-.465,.006,.078,.049,.076);
   ball(leg,shoe,0,-.518,.052,.116,.085,.154);box(leg,sole,0,-.555,.064,.221,.047,.279);
   for(let i=0;i<3;i++)box(leg,detail,0,-.47-i*.008,.10+i*.025,.083,.008,.012);
  }else if(L.shoe===1){ // Mary Jane with an exposed instep, strap and buckle
   cyl(leg,0xf1e4d3,0,-.474,.0,.075,.081,.073);
   ball(leg,shoe,0,-.530,.077,.105,.055,.131);box(leg,sole,0,-.558,.065,.202,.036,.254);
   ball(leg,skin,0,-.482,.075,.070,.027,.071);box(leg,shoe,0,-.47,.066,.164,.025,.046);
   box(leg,0xe4bd80,side*.066,-.454,.079,.038,.017,.035);
  }else if(L.shoe===2){ // loafers with raised vamp seam
   ball(leg,shoe,0,-.524,.057,.112,.070,.145);box(leg,sole,0,-.558,.049,.211,.041,.268);
   box(leg,detail,0,-.467,.077,.166,.019,.056);box(leg,shade(shoe,.72),0,-.455,.079,.061,.009,.015);
  }else if(L.shoe===3){ // ankle boots, heel and cuff
   garment(leg,shoe,[[-.54,.044,.045],[-.525,.102,.103],[-.479,.096,.093],[-.431,.089,.086],[-.375,.095,.094],[-.367,.076,.074],[-.365,.024,.022]],{power:.9,N:28});
   ball(leg,shoe,0,-.522,.068,.109,.066,.141);box(leg,sole,0,-.555,.057,.208,.042,.262);
   cyl(leg,detail,0,-.380,0,.097,.018,.096);box(leg,shade(shoe,.74),0,-.570,-.04,.16,.032,.09);
  }else{ // colorful high-top sneaker with toe cap, lace and side stripe
   cyl(leg,shoe,0,-.411,-.001,.094,.148,.093);ball(leg,shoe,0,-.518,.050,.116,.083,.151);
   box(leg,sole,0,-.555,.061,.22,.048,.278);ball(leg,0xf1ece2,0,-.525,.146,.109,.056,.063);
   for(let i=0;i<4;i++)box(leg,0xf0e6d7,0,-.413-i*.021,.082+i*.012,.083,.009,.012);
   box(leg,0xf3dfc7,side*.110,-.50,.035,.008,.031,.085);
  }
  legs.push(leg);
  // Shoulder pivot is tucked into the garment's shoulder. Sleeve wraps around
  // it, tapering into the wrist; the shoulder no longer appears as a separate ball.
  const arm=g(body,side*.204,1.045,0);arm.rotation.z=side*.17;arms.push(arm);
  if(tshirt){
   const blouse=L.top===6&&!dress;
   garment(arm,coat,[[-.158,.025,.025,side*.035],[-.149,.080,.08,side*.035],[-.131,.088,.085,side*.033],[-.085,blouse?.103:.097,.092,side*.024],[-.030,.105,.096,side*.015],[.022,.091,.084],[.062,.067,.067],[.075,.021,.022]],{power:.9,N:24});
   garment(arm,skin,[[-.333,.038,.037,side*.052],[-.315,.063,.062,side*.052],[-.26,.068,.066,side*.049],[-.19,.072,.069,side*.044],[-.114,.076,.072,side*.03],[-.092,.034,.035,side*.023]],{power:.95,N:24});
  }else{
   const w=hood?.103:L.top===4?.101:.091;
   garment(arm,coat,[[-.326,.025,.024,side*.045],[-.316,.069,.069,side*.048],[-.295,.078,.076,side*.045],[-.24,.080,.080,side*.043],[-.17,.085,.082,side*.033],[-.10,w,.091,side*.026],[-.035,.104,.093,side*.015],[.022,.091,.084],[.06,.061,.060],[.075,.020,.020]],{power:.92,stripes:L.top===5&&!dress&&!overalls,N:24});
   if(L.top===0&&!overalls&&!dress){for(let k=0;k<3;k++)line(arm,light,[[side*(.004+k*.022),-.047,.077],[side*(.028+k*.018),-.163,.079],[side*(.035+k*.016),-.276,.068]],.0045);}
  }
  ball(arm,skin,side*.049,-.354,.014,.072,.077,.064);
 }
 // Neck blends into the high neckline and under the head.
 ball(body,skin,0,1.198,0,.096,.112,.096);
 if(dress||overalls){
  if(L.outfitStyle===1){
   // Thin surface collar and a stitched waist, with delicate daisy embroidery.
   for(const d of [-1,1]){patch(0xfff0de,[[d*.024,1.15],[d*.111,1.119],[d*.159,1.075],[d*.087,1.066],[d*.018,1.099]],.008);
    for(let j=0;j<4;j++){const xx=d*(.065+j*.054),yy=.50+(j%2)*.09,z=.211*Math.sqrt(Math.max(.16,1-(xx/.31)**2))+.006;
     for(let k=0;k<5;k++){const a=k*Math.PI*2/5;skirtDecor.push(ball(body,0xf4e7cd,xx+Math.cos(a)*.015,yy+Math.sin(a)*.015,z,.011,.010,.004));}skirtDecor.push(ball(body,0xeab56b,xx,yy,z+.004,.009,.009,.005));}
   }
  }else{
   // Bib and straps lie against the cloth. Natural lines and real pockets,
   // rather than thick cuboids intersected with the torso.
   patch(pants,[[-.166,.755],[.166,.755],[.169,.997],[.144,1.036],[-.144,1.036],[-.169,.997]],.012);
   roundedPatch(shade(pants,1.15),0,.902,.168,.093,.018);
   for(const d of [-1,1]){
    patch(pants,[[d*.112,.981],[d*.164,.981],[d*.166,1.11],[d*.111,1.153],[d*.087,1.143],[d*.114,1.075]],.016);
    ball(body,0xeecb91,d*.136,.999,surf(.999,d*.136)+.024,.014,.014,.007);
    line(body,shade(pants,1.22),[[d*.161,.78,surf(.78,d*.161)+.015],[d*.157,.93,surf(.93,d*.157)+.015],[d*.148,1.015,surf(1.015,d*.148)+.016]],.003);
   }

  }
 }else if(L.top===6){
  for(const d of [-1,1])patch(0xfff1e2,[[d*.016,1.151],[d*.092,1.145],[d*.158,1.086],[d*.074,1.06],[d*.025,1.10]],.008);
  for(let j=0;j<4;j++){const y=1.015-j*.068;ball(body,0xd2aa86,0,y,surf(y,0)+.003,.010,.010,.006);}
 }else if(L.top===7){
  seam(shade(coat,.77),[[0,.72],[0,.86],[0,1.02],[0,1.141]],.006);roundedPatch(0xe1cb9e,0,1.045,.021,.037,.009);
  for(const d of [-1,1]){seam(dark,[[d*.06,.79],[d*.16,.872]],.005);}
 }else if(L.top===0){
  // Knit's ribbed hem and tiny continuous cables follow the curved shell.
  const points=[];for(let k=0;k<=36;k++){const a=k*Math.PI*2/36;points.push([Math.sin(a)*.235,.71,Math.cos(a)*.155]);}line(body,dark,points,.004);
  for(let k=0;k<7;k++){const xx=(k-3)*.054,pts=[];for(let j=0;j<11;j++){const y=.758+j*.033;pts.push([xx+Math.sin(j*1.4)*.009,y]);}seam(light,pts,.0045);}
 }else if(L.top===1){
  for(const d of [-1,1]){patch(0xf9efdc,[[d*.014,1.146],[d*.107,1.13],[d*.128,1.078],[d*.075,1.035],[d*.014,1.10]],.004);roundedPatch(dark,d*.126,.818,.103,.076);}
  seam(dark,[[0,.713],[0,.88],[0,1.038]],.004);for(let j=0;j<4;j++){const y=1.035-j*.077;ball(body,0xd8b783,0,y,surf(y,0)+.006,.012,.012,.007);}
 }else if(L.top===2){
  // The hood is a soft collar at the back, its seams against the jacket.
  ball(body,coat,0,1.12,-.117,.199,.117,.108);
  patch(shade(coat,.96),[[-.14,.79],[.14,.79],[.158,.849],[.10,.89],[-.10,.89],[-.158,.849]],.006);
  for(const d of [-1,1]){seam(dark,[[d*.16,.848],[d*.096,.888]],.0045);seam(0xf3e4cd,[[d*.045,1.134],[d*.043,1.034],[d*.058,.971]],.005);}
 }else if(L.top===3){
  roundedPatch(light,-.115,.974,.078,.069,.005);seam(dark,[[-.074,1.13],[0,1.111],[.074,1.13]],.004);
 }else if(L.top===4){
  seam(shade(coat,.79),[[0,.712],[0,.87],[0,1.039]],.005);
  for(const d of [-1,1]){patch(light,[[d*.014,1.148],[d*.117,1.131],[d*.153,1.082],[d*.055,.997],[d*.078,1.089]],.006);roundedPatch(shade(coat,.97),d*.133,.954,.116,.068);seam(dark,[[d*.079,.971],[d*.185,.971]],.004);ball(body,0xe6c68d,d*.133,.949,surf(.949,d*.133)+.01,.011,.011,.006);}
 }else{
  seam(dark,[[-.075,1.13],[0,1.111],[.075,1.13]],.004);
 }
 // Round storybook doll: more circular face, smaller cheeks and gentle jaw.
 head.add(new T.Mesh(hairShell(L.hair,hair,L.gender),hairSurfaceMaterial));
 const fx=L.gender==='male'?.367:.381,fy=L.gender==='male'?.390:.385,fcY=-.025,fz=.325,fcZ=.083;
 const face=new T.Mesh(faceG,faceMat);face.position.set(0,fcY,fcZ);face.scale.set(fx,fy,fz);head.add(face);
 const surface=(x,y)=>{const yy=(y-fcY)/fy,xx=x/(fx*faceWidth(yy));return fcZ+fz*Math.sqrt(Math.max(.014,1-xx*xx-yy*yy))*faceDepth(yy);};
 const traced=(c,pts,r)=>line(head,c,pts.map(([x,y])=>[x,y,surface(x,y)+.008]),r);
 const ex=L.expression,iris=0x704632,irisLight=0xc9a27d,eyeInk=0x472d28,mouthInk=0x9e5249;
 const faceColor=c=>()=>new T.Color(c);
 const coloredMouth=(y,w,h,tone=0x99504b)=>{
  facePatch(head,surface,0,y,w,h,faceColor(tone),{offset:.009});
  facePatch(head,surface,0,y-h*.32,w*.63,h*.46,faceColor(0xe6a091),{offset:.012});
 };
 for(const side of [-1,1]){
  ball(head,skin,side*.346,-.088,.045,.054,.065,.043);
  ball(head,0xf1a88d,side*.377,-.088,.076,.019,.031,.010);
  if(ex===1){
   traced(eyeInk,[[side*.061,-.026],[side*.101,.014],[side*.138,.032],[side*.175,.016],[side*.209,-.025]],.009);
   eyes.push(null);
  }else if(ex===4){
   const e=storyEye(head,surface,side*.136,-.034,.082,.050,{side,tone:iris,light:irisLight,ink:eyeInk});eyes.push(e);
   traced(eyeInk,[[side*.062,-.008],[side*.132,.003],[side*.208,-.009]],.0055);
  }else{
   const specs=ex===3?[.085,.096,.000]:ex===5?[.085,.063,-.022]:ex===2?[.085,.080,-.031]:[.088,.086,-.024];
   const e=storyEye(head,surface,side*.136,specs[2],specs[0]*(L.gender==='male'?.95:1),specs[1]*(L.gender==='male'?.91:1),{side,tone:iris,light:irisLight,ink:eyeInk});eyes.push(e);
   if(L.gender==='female'&&ex!==5)traced(shade(hair,.78),[[side*.193,.018],[side*.211,.035]],.0045);
  }
  const yy=ex===3?.131:ex===1?.110:ex===4?.075:.096;
  const mid=yy+(ex===5?.004:L.gender==='male'?.009:.018),near=yy+(ex===5?-.025:0);
  traced(shade(hair,.93),[[side*.087,near],[side*.135,mid],[side*.181,yy+.002]],L.gender==='male'?.009:.007);
  {
   const base=new T.Color(0xf8c5a7),pink=new T.Color(0xe9918f);
   facePatch(head,surface,side*.215,-.117,.052,.026,(_,v,r)=>base.clone().lerp(pink,(ex===2?.83:ex===1?.60:.30)*Math.max(0,1-r*r)),{offset:.006});
  }
 }
 ball(head,0xf4b994,0,-.115,surface(0,-.115),.018,.015,.012);
 if(ex===1){coloredMouth(-.181,.056,.035);facePatch(head,surface,0,-.166,.038,.010,faceColor(0xffefe0),{offset:.013});}
 else if(ex===2)traced(mouthInk,[[-.032,-.174],[-.015,-.184],[0,-.187],[.015,-.184],[.032,-.174]],.006);
 else if(ex===3){facePatch(head,surface,0,-.179,.025,.026,faceColor(0x97544e),{offset:.009});facePatch(head,surface,0,-.184,.013,.010,faceColor(0xe3a09b),{offset:.012});}
 else if(ex===4){traced(mouthInk,[[-.024,-.180],[0,-.187],[.024,-.180]],.0055);}
 else if(ex===5){traced(mouthInk,[[-.036,-.184],[-.014,-.178],[0,-.181],[.014,-.178],[.036,-.184]],.006);}
 else traced(mouthInk,[[-.048,-.170],[-.023,-.188],[0,-.193],[.023,-.188],[.048,-.170]],.007);
 // Tied-up hairstyles add only the part that truly separates from the
 // scalp: a single bun or a smooth tapered ponytail, with a small elastic.
 const lock=(x,y,z,w,h,d,rot=0,c=hair)=>{const a=ball(head,c,x,y,z,w,h,d);a.rotation.z=rot;return a};
 const strand=(points,r,c=hair,tip=.08)=>{
  const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),N=32,M=16,geo=new T.TubeGeometry(curve,N,r,M,false),pos=geo.attributes.position,v=new T.Vector3();
  for(let j=0;j<=N;j++){
   const t=j/N,center=curve.getPointAt(t),width=(.76+.24*Math.sin(Math.PI*t))*(1-(1-tip)*T.MathUtils.smoothstep(t,.72,1));
   for(let k=0;k<=M;k++){const i=j*(M+1)+k;v.fromBufferAttribute(pos,i).sub(center).multiplyScalar(width).add(center);pos.setXYZ(i,v.x,v.y,v.z);}
  }
  geo.computeVertexNormals();head.add(new T.Mesh(geo,mat(c)));
 };
 const bow=(x,y,z,c=0xe4a9b3)=>{lock(x-.065,y,z,.072,.036,.029,.40,c);lock(x+.065,y,z,.072,.036,.029,-.40,c);lock(x,y,z+.015,.03,.033,.032,0,shade(c,.90));};
 if(L.hair===3){lock(0,.463,-.18,.182,.174,.166);lock(0,.368,-.18,.149,.036,.151,0,shade(hair,1.044));}
 else if(L.hair===8){
  // Swept-back ponytail, a single smooth curve.
  lock(0,.350,-.450,.105,.055,.045,0,0xb995a4);
  strand([[0,.352,-.385],[.032,.27,-.50],[.098,.08,-.58],[.17,-.19,-.49],[.19,-.45,-.35]],.145);
 }else if(L.hair===9){
  // The lower hair stays a flowing curtain; a small ornament keeps the
  // gathered half-up silhouette legible from the back.
  bow(0,.202,-.504,0xc9a0bc);
 }else if(L.hair===10){
  for(const d of [-1,1]){
   lock(d*.365,-.105,-.07,.078,.045,.079,0,0xd5a2a7);
   strand([[d*.365,-.10,-.075],[d*.44,-.225,-.06],[d*.46,-.405,-.015],[d*.405,-.605,.04]],.113);
  }
 }else if(L.hair===11){
  for(const d of [-1,1]){
   lock(d*.313,.397,-.16,.16,.163,.155,-d*.15);
   lock(d*.318,.292,-.15,.12,.034,.113,0,0xc7a3b8);
  }
 }

 // Accessories sit above the hair and stay attached while walking.
 const hatFit=g(head,0,.092,0);hatFit.scale.set(1.13,1.05,1.23);
 if(L.hair>=12||L.hair===5)hatFit.position.y+=.032;
 const hc=clothesColors[L.hatColor],hd=shade(hc,.82);
 if(L.hat===1){ball(hatFit,hc,0,.41,-.055,.43,.215,.367);cyl(hatFit,hd,0,.33,-.047,.445,.096,.365);for(let i=0;i<16;i++){const a=i*Math.PI/8;ball(hatFit,shade(hc,1.14),Math.sin(a)*.418,.334,Math.cos(a)*.342-.047,.019,.042,.022);}ball(hatFit,0xf5e6cf,0,.635,-.045,.10,.096,.098);}
 if(L.hat===2){const cap=ball(hatFit,hc,-.055,.428,-.05,.459,.148,.39);cap.rotation.z=.13;cyl(hatFit,hd,0,.343,-.06,.396,.051,.34);ball(hatFit,hd,-.075,.576,-.06,.024,.043,.024);}
 if(L.hat===3){cyl(hatFit,hc,0,.402,-.05,.43,.235,.37);cyl(hatFit,hc,0,.32,-.05,.53,.07,.46);cyl(hatFit,hd,0,.345,-.05,.435,.042,.375);}
 if(L.hat===4){ball(hatFit,hc,0,.385,-.035,.427,.205,.363);cyl(hatFit,hd,0,.32,-.03,.426,.044,.345);ball(hatFit,hc,0,.29,.324,.33,.042,.28);box(hatFit,0xf6e8d3,0,.411,.303,.106,.075,.027);}
 if(L.hat===5){
  const hat=g(hatFit,0,.29,-.035);const trim=0xfff4df,red=0xc94f59;
  garment(hat,red,[[.045,.428,.36],[.13,.40,.34],[.24,.325,.29,.045],[.36,.245,.23,.10],[.46,.15,.16,.17],[.43,.085,.087,.25],[.35,.05,.05,.32]],{power:.94,N:36});
  const rim=ball(hat,trim,0,.052,0,.445,.105,.384);rim.rotation.z=-.045;
  ball(hat,0xfff9eb,.335,.35,-.02,.104,.101,.099);
 }
 if(L.hat===6){
  const crown=g(hatFit,0,.36,-.025);const vine=[];for(let i=0;i<=24;i++){const a=i*Math.PI*2/24;vine.push([Math.sin(a)*.388,.022,Math.cos(a)*.326]);}line(crown,0x82a47a,vine,.017);
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9,x=Math.sin(a)*.386,z=Math.cos(a)*.325,y=.021+.023*Math.sin(i*2);const leaf=ball(crown,0x83a57e,x,y,z,.13,.042,.072);leaf.rotation.y=a+.55;
   if(i%2===0||i===7){for(let j=0;j<5;j++){const b=j*Math.PI*2/5;ball(crown,i%3===0?0xf1a9bf:0xf6d1d9,x+Math.cos(b)*.057,y+.045,z+Math.sin(b)*.044,.052,.035,.045);}ball(crown,0xf2c77e,x,y+.07,z,.027,.023,.027);}
  }
 }

 // A small ceramic cup follows the right hand while seated. Its group is
 // kept vertical independently from the arm; the sip tilts it briefly.
 const mug=g(arms[1],.058,-.372,.082),mugTone=0xf4e6d6;
 cyl(mug,mugTone,0,.055,0,.076,.105,.070);cyl(mug,0x95694d,0,.111,0,.064,.009,.059);
 const mugHandle=mesh(mug,mugTone,.078,.057,0,.035,.040,.016,new T.TorusGeometry(1,.28,8,16));
 mug.visible=false;const cupInverse=new T.Quaternion();
 let spread=false,spreadCache=null;
 function skirtRest(on){
  if(!skirtFabrics.length||spread===on)return;spread=on;
  if(!spreadCache){
   spreadCache={cloth:skirtFabrics.map(drapeMesh),decor:skirtDecor.map(o=>({o,p:o.position.clone(),q:o.quaternion.clone()}))};
  }
  for(const c of spreadCache.cloth)c.mesh.geometry=on?c.geo:c.rest;
  for(const d of spreadCache.decor){d.o.position.copy(d.p);d.o.quaternion.copy(d.q);
   if(on){seatDrape(d.o.position);jointQ.setFromAxisAngle(hingeAxis,skirtBend(d.p.y));d.o.quaternion.copy(jointQ).multiply(d.q);}
  }
 }
 let t=0,walking=0,sit=0,priorFurniture=false;
 // Furniture pose uses the actual cushion height as root.y.
 // Legacy sitting remains supported for earlier callers.
 function update(dt,{moving=false,pet=0,sitting=false,wave=false,pose,drinking=false}={}){
  t+=dt;
  const explicit=pose==='stand'||pose==='sit'||pose==='lie',seated=pose==='sit',lying=pose==='lie';
  const sitTarget=explicit?Number(seated):Number(sitting);
  sit=explicit||priorFurniture?sitTarget:sit+(sitTarget-sit)*Math.min(1,dt*10);priorFurniture=seated||lying;
  walking+=(Number(moving&&!seated&&!lying)-walking)*Math.min(1,dt*12);
  const c=Math.sin(t*10.3),idle=Math.sin(t*2.4);
  groundShadow.visible=!seated&&!lying;skirtRest(seated);
  if(lying){
   body.position.y=.265+idle*.003;body.rotation.x=-Math.PI/2;body.rotation.z=0;
   head.position.z=.18;head.rotation.x=.075;head.rotation.z=.018*idle;
  }else if(seated){
   body.position.y=-.55+idle*.002;body.rotation.x=-.035;body.rotation.z=0;
   head.position.z=.022;head.rotation.x=.035;head.rotation.z=.018*idle;
  }else{
   body.position.y=Math.abs(c)*.035*walking+idle*.004-.25*sit-.30*pet;body.rotation.x=.09*walking+.28*pet;body.rotation.z=0;
   head.position.z=.022;head.rotation.z=.018*idle;head.rotation.x=-.06*walking+.08*pet;
  }
  for(let j=0;j<2;j++){
   const d=j?1:-1;legs[j].position.z=lying?-.068:.008;arms[j].position.z=lying?-.045:0;
   if(lying){legs[j].rotation.x=.018;legs[j].rotation.z=d*.028;flexKnee(legs[j],0);arms[j].rotation.x=-.035;arms[j].rotation.z=d*.12;}
   else if(seated){legs[j].rotation.x=-1.46;legs[j].rotation.z=d*.032;flexKnee(legs[j],1.40);arms[j].rotation.x=-.57;arms[j].rotation.z=d*.035;}
   else{legs[j].rotation.x=c*d*(skirt?.42:.59)*walking-1.17*sit-.68*pet;legs[j].rotation.z=0;flexKnee(legs[j],0);arms[j].rotation.x=-c*d*.55*walking-(j?1.25:.42)*pet;arms[j].rotation.z=d*(.17+(wave&&j?.85+.16*Math.sin(t*8):0));}
   const blink=t%4.8;if(eyes[j])eyes[j].scale.y=blink<.115?Math.max(.08,Math.abs(blink-.057)/.057):1;
  }
  mug.visible=drinking&&(seated||sitting)&&!lying;
  if(mug.visible){
   const phase=(1-Math.cos(t*Math.PI*.78))*.5,sip=T.MathUtils.smoothstep(phase,.18,.92);
   arms[1].rotation.x=-.84-1.55*sip;arms[1].rotation.z=-.10-.39*sip;
   cupInverse.copy(arms[1].quaternion).invert();mug.quaternion.copy(cupInverse);
   mug.rotateX(-.40*sip);head.rotation.x=.035+.09*sip;
  }
 }
 return {root,update,look:L};
}
