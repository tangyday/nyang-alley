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
export const hairNames=['가르마 숏컷','앞머리 단발','긴 생머리','올림 머리','내추럴 댄디','부드러운 쉐도우펌','보브 단발','긴 웨이브','포니테일','반묶음','양갈래','양쪽 번'];
export const hairColors=[0x3c2b25,0x28262b,0x86563b,0xc68842,0xdab879,0xaf788c,0x82728f,0x94694e];
export const clothesColors=[0xf2ead9,0x7da996,0x8aaacb,0xda9cae,0xd5aa66,0x978ab8,0xa48a7d,0x424b61];
export const bottomColors=[0x334b75,0x47556a,0xaebbd0,0xc6ad8f,0x636c53,0xa27f95,0x6d5145,0xe6dfd2];
export const outfitNames=['상의·하의 조합','꽃무늬 원피스','데님 멜빵바지','멜빵 원피스'];
export const hatNames=['착용 안 함','니트 비니','베레모','버킷햇','야구 모자','산타 모자','벚꽃 화관'];
export const expressionNames=['기본 미소','활짝 웃음','수줍은 미소','놀란 얼굴','나른한 얼굴','뾰로통'];
export const defaultLook={expression:0,outfitStyle:0,hat:0,hatColor:2,gender:'female',hair:1,hairColor:3,top:0,topColor:0,bottom:0,bottomColor:0};
export function safeLook(p={}){
 p=p||{};const i=(k,max,d)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=max?p[k]:d;
 const migratedTop=Number.isInteger(p.outfit)?[1,0,2][p.outfit]??0:0;
 const migratedColor=Number.isInteger(p.color)?[1,2,3,4,5,6][p.color]??0:0;
 return {gender:p.gender==='male'?'male':'female',hair:i('hair',11,1),hairColor:i('hairColor',7,3),top:i('top',7,migratedTop),topColor:i('topColor',7,migratedColor),bottom:i('bottom',6,p.outfit===1&&p.gender!=='male'?3:0),bottomColor:i('bottomColor',7,0),outfitStyle:i('outfitStyle',3,0),hat:i('hat',6,0),hatColor:i('hatColor',7,2),expression:i('expression',5,0)};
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
  // Shoe and thin outsole retain a deliberate seam but no stacked ankle bead.
  cyl(leg,0xf3efe5,0,-.465,.006,.078,.049,.076);
  ball(leg,0xf7f2e8,0,-.518,.052,.116,.085,.154);box(leg,0xd9d8d3,0,-.555,.064,.221,.047,.279);
  for(let i=0;i<3;i++)box(leg,0xc5c3ba,0,-.47-i*.008,.10+i*.025,.083,.008,.012);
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
 ball(head,shade(hair,.86),0,.013,-.122,.426,.420,.322);
 ball(head,hair,0,.155,-.066,.439,.336,.345);
 const fx=.381,fy=.385,fcY=-.025,fz=.325,fcZ=.083;
 const face=new T.Mesh(faceG,faceMat);face.position.set(0,fcY,fcZ);face.scale.set(fx,fy,fz);head.add(face);
 const surface=(x,y)=>{const yy=(y-fcY)/fy,xx=x/(fx*faceWidth(yy));return fcZ+fz*Math.sqrt(Math.max(.014,1-xx*xx-yy*yy))*faceDepth(yy);};
 const traced=(c,pts,r)=>line(head,c,pts.map(([x,y])=>[x,y,surface(x,y)+.008]),r);
 const ex=L.expression,iris=0x764b37,irisLight=0xc09270,eyeInk=0x482b25,mouthInk=0xa24d40;
 const faceColor=c=>()=>new T.Color(c);
 const coloredMouth=(y,w,h,tone=0x99504b)=>{
  facePatch(head,surface,0,y,w,h,faceColor(tone),{offset:.009});
  facePatch(head,surface,0,y-h*.32,w*.63,h*.46,faceColor(0xe6a091),{offset:.012});
 };
 for(const side of [-1,1]){
  ball(head,skin,side*.346,-.088,.045,.054,.065,.043);
  ball(head,0xf1a88d,side*.377,-.088,.076,.019,.031,.010);
  if(ex===1){
   traced(eyeInk,[[side*.061,-.022],[side*.101,.011],[side*.138,.023],[side*.175,.010],[side*.209,-.019]],.007);
   eyes.push(null);
  }else if(ex===4){
   const e=storyEye(head,surface,side*.136,-.034,.082,.050,{side,tone:iris,light:irisLight,ink:eyeInk});eyes.push(e);
   traced(eyeInk,[[side*.062,-.008],[side*.132,.003],[side*.208,-.009]],.0055);
  }else{
   const specs=ex===3?[.081,.091,.000]:ex===5?[.083,.059,-.022]:ex===2?[.080,.073,-.031]:[.084,.080,-.024];
   const e=storyEye(head,surface,side*.136,specs[2],specs[0],specs[1],{side,tone:iris,light:irisLight,ink:eyeInk});eyes.push(e);
   if(L.gender==='female'&&ex!==5)traced(shade(hair,.78),[[side*.193,.018],[side*.211,.035]],.0045);
  }
  const yy=ex===3?.131:ex===1?.110:ex===4?.075:.096;
  const mid=yy+(ex===5?.004:.018),near=yy+(ex===5?-.025:0);
  traced(shade(hair,.93),[[side*.087,near],[side*.135,mid],[side*.174,yy+.002]],.007);
  if(ex===2||ex===1){
   const base=new T.Color(0xf8c5a7),pink=new T.Color(0xe9918f);
   facePatch(head,surface,side*.228,-.116,.044,.022,(_,v,r)=>base.clone().lerp(pink,(ex===2?.78:.47)*Math.max(0,1-r*r)),{offset:.006});
  }
 }
 ball(head,0xf4b994,0,-.115,surface(0,-.115),.018,.015,.012);
 if(ex===1){coloredMouth(-.181,.051,.030);}
 else if(ex===2)traced(mouthInk,[[-.032,-.174],[-.015,-.184],[0,-.187],[.015,-.184],[.032,-.174]],.006);
 else if(ex===3){facePatch(head,surface,0,-.179,.025,.026,faceColor(0x97544e),{offset:.009});facePatch(head,surface,0,-.184,.013,.010,faceColor(0xe3a09b),{offset:.012});}
 else if(ex===4){traced(mouthInk,[[-.024,-.180],[0,-.187],[.024,-.180]],.0055);}
 else if(ex===5){traced(mouthInk,[[-.036,-.184],[-.014,-.178],[0,-.181],[.014,-.178],[.036,-.184]],.006);}
 else traced(mouthInk,[[-.043,-.174],[-.021,-.188],[0,-.192],[.021,-.188],[.043,-.174]],.007);
 // Smooth curved locks, shaped like illustrated hair rather than a helmet or square fringe.
 const lock=(x,y,z,w,h,d,rot=0,c=hair)=>{const a=ball(head,c,x,y,z,w,h,d);a.rotation.z=rot;return a};
 // Continuous, tapered sculpted strands. Each hair style has a different silhouette in 360°.
 const strand=(points,r,c=hair,tip=.12)=>{
  const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),N=20,M=12,geo=new T.TubeGeometry(curve,N,r,M,false),pos=geo.attributes.position,v=new T.Vector3();
  for(let j=0;j<=N;j++){const t=j/N,center=curve.getPointAt(t),width=(.66+.34*Math.sin(Math.PI*t))*(1-(1-tip)*Math.max(0,(t-.70)/.30));for(let k=0;k<=M;k++){let i=j*(M+1)+k;v.fromBufferAttribute(pos,i).sub(center).multiplyScalar(width).add(center);pos.setXYZ(i,v.x,v.y,v.z);}}
  geo.computeVertexNormals();head.add(new T.Mesh(geo,mat(c)));
 };
 const capSides=()=>{for(const d of [-1,1])lock(d*.354,.022,-.075,.085,.185,.18,-d*.08)};
 const sidePart=()=>{lock(-.177,.255,.214,.253,.147,.16,.46);lock(.179,.267,.19,.198,.137,.151,-.39);};
 const bow=(x,y,z,c=0xe4a9b3)=>{lock(x-.065,y,z,.072,.036,.029,.40,c);lock(x+.065,y,z,.072,.036,.029,-.40,c);lock(x,y,z+.015,.03,.033,.032,0,shade(c,.90));};
 if(L.hair===0){
  for(const d of [-1,1])lock(d*.357,.025,-.061,.084,.204,.215,-d*.08);
  lock(-.186,.238,.205,.250,.153,.161,.52);lock(.145,.268,.198,.223,.147,.155,-.36);
  lock(-.276,.156,.245,.123,.107,.113,.53);lock(.290,.176,.179,.105,.114,.137,-.42);
  line(head,shade(hair,1.19),[[-.33,.237,.293],[-.205,.337,.337],[-.071,.313,.338]],.008);
 }else if(L.hair===1){
  for(const d of [-1,1])lock(d*.352,-.063,-.027,.123,.265,.208,d*.12);
  lock(-.185,.244,.211,.221,.149,.161,.50);lock(.182,.250,.208,.221,.151,.158,-.48);
  lock(-.037,.253,.283,.083,.137,.107,.20);lock(.066,.244,.282,.079,.128,.107,-.26);
  line(head,shade(hair,1.18),[[-.319,.222,.291],[-.193,.326,.335],[-.072,.288,.37]],.008);
 }else if(L.hair===2){
  for(const d of [-1,1]){lock(d*.354,-.175,-.077,.135,.378,.217,d*.075);lock(d*.31,-.425,-.08,.12,.16,.17,-d*.08,shade(hair,.98));}
  lock(-.132,.264,.217,.30,.148,.165,.26);lock(.233,.230,.235,.166,.146,.116,-.35);
 }else if(L.hair===3){
  lock(0,.425,-.14,.184,.174,.16);lock(0,.329,-.14,.155,.048,.157,0,shade(hair,1.10));
  for(const d of [-1,1]){lock(d*.347,.036,-.073,.078,.18,.16);lock(d*.166,.257,.209,.213,.138,.15,-d*.34);}
 }else if(L.hair===4){
  // Neat dandy fringe with a diagonal, tapered sweep.
  capSides();lock(-.065,.252,.19,.34,.148,.184,.11);
  strand([[-.30,.29,.23],[-.18,.295,.319],[-.015,.235,.353],[.13,.151,.325]],.086);
  strand([[-.12,.352,.223],[.033,.296,.335],[.19,.222,.34],[.29,.14,.27]],.075,shade(hair,1.045));
  line(head,shade(hair,1.12),[[-.33,.29,.25],[-.19,.342,.31],[-.02,.32,.355],[.12,.25,.366]],.006);
 }else if(L.hair===5){
  // Soft shadow perm, different direction and larger crown with staggered waves.
  lock(0,.258,-.045,.435,.211,.322,.04);capSides();
  lock(-.20,.283,.208,.23,.136,.155,.33);lock(.18,.28,.201,.24,.14,.16,-.38);
  strand([[-.24,.36,.23],[-.20,.306,.32],[-.115,.225,.36],[-.14,.151,.321]],.094);
  strand([[.01,.37,.22],[.075,.295,.34],[.033,.224,.374],[.095,.157,.32]],.090,shade(hair,1.035));
  strand([[.27,.33,.2],[.30,.24,.28],[.257,.17,.298],[.33,.13,.231]],.077);

 }else if(L.hair===6){
  // Chin-length rounded bob, side part, ends curled inward.
  sidePart();
  for(const d of [-1,1]){
   lock(d*.36,-.115,-.065,.135,.282,.224,d*.1);
   strand([[d*.36,.22,.075],[d*.403,.02,.12],[d*.398,-.205,.12],[d*.31,-.33,.157]],.092);
  }
  lock(0,-.18,-.20,.36,.262,.23);
 }else if(L.hair===7){
  // Long loose S-shaped waves, smoothly joined from crown to shoulder.
  sidePart();lock(0,-.243,-.23,.34,.40,.22);
  for(const d of [-1,1]){
   strand([[d*.30,.26,-.02],[d*.423,.04,.08],[d*.35,-.22,.10],[d*.444,-.43,.07],[d*.373,-.68,.12]],.122);
   strand([[d*.25,.30,-.11],[d*.37,.01,-.13],[d*.31,-.25,-.13],[d*.41,-.49,-.10],[d*.34,-.70,-.06]],.124,shade(hair,.96));
  }
 }else if(L.hair===8){
  // High, swept-back ponytail, with a small side fringe and elastic.
  capSides();sidePart();lock(0,.33,-.31,.19,.17,.16);
  lock(0,.37,-.40,.09,.09,.044,0,0xb995a4);
  strand([[0,.39,-.41],[.07,.28,-.60],[.14,.04,-.65],[.19,-.22,-.55],[.23,-.42,-.38]],.145);
  strand([[.035,.34,-.46],[.13,.13,-.59],[.19,-.10,-.58],[.20,-.31,-.46]],.074,shade(hair,1.07));
 }else if(L.hair===9){
  // Half-up style: gently curled long sides with small ribbon at the back.
  sidePart();lock(0,-.17,-.23,.35,.39,.23);
  for(const d of [-1,1])strand([[d*.30,.20,.04],[d*.40,-.08,.08],[d*.35,-.31,.08],[d*.39,-.54,.13]],.105);
  lock(0,.20,-.36,.21,.13,.10);bow(0,.22,-.46,0xc9a0bc);
 }else if(L.hair===10){
  // Twin low ponytails, two clean flowing locks and tiny ties.
  for(const d of [-1,1]){
   lock(d*.17,.255,.214,.215,.138,.149,-d*.33);
   lock(d*.355,-.055,-.095,.11,.12,.17);
   lock(d*.40,-.13,-.10,.081,.055,.08,0,0xd5a2a7);
   strand([[d*.40,-.15,-.11],[d*.49,-.29,-.08],[d*.45,-.46,.01],[d*.50,-.58,.045]],.106);
  }
  lock(0,.25,.278,.07,.127,.095,.08);
 }else{
  // Two compact buns with a wispy center fringe.
  capSides();for(const d of [-1,1]){
   lock(d*.326,.345,-.14,.17,.165,.164,-d*.22);
   lock(d*.32,.235,-.12,.123,.060,.13,0,0xc7a3b8);
   lock(d*.179,.254,.208,.211,.138,.149,-d*.25);
  }
  lock(0,.25,.282,.082,.132,.098,.14);
 }

 // Accessories sit above the hair and stay attached while walking.
 const hc=clothesColors[L.hatColor],hd=shade(hc,.82);
 if(L.hat===1){ball(head,hc,0,.41,-.055,.43,.215,.367);cyl(head,hd,0,.33,-.047,.445,.096,.365);for(let i=0;i<16;i++){const a=i*Math.PI/8;ball(head,shade(hc,1.14),Math.sin(a)*.418,.334,Math.cos(a)*.342-.047,.019,.042,.022);}ball(head,0xf5e6cf,0,.635,-.045,.10,.096,.098);}
 if(L.hat===2){const cap=ball(head,hc,-.055,.428,-.05,.459,.148,.39);cap.rotation.z=.13;cyl(head,hd,0,.343,-.06,.396,.051,.34);ball(head,hd,-.075,.576,-.06,.024,.043,.024);}
 if(L.hat===3){cyl(head,hc,0,.402,-.05,.43,.235,.37);cyl(head,hc,0,.32,-.05,.53,.07,.46);cyl(head,hd,0,.345,-.05,.435,.042,.375);}
 if(L.hat===4){ball(head,hc,0,.385,-.035,.427,.205,.363);cyl(head,hd,0,.32,-.03,.426,.044,.345);ball(head,hc,0,.29,.324,.33,.042,.28);box(head,0xf6e8d3,0,.411,.303,.106,.075,.027);}
 if(L.hat===5){
  const hat=g(head,0,.29,-.035);const trim=0xfff4df,red=0xc94f59;
  garment(hat,red,[[.045,.428,.36],[.13,.40,.34],[.24,.325,.29,.045],[.36,.245,.23,.10],[.46,.15,.16,.17],[.43,.085,.087,.25],[.35,.05,.05,.32]],{power:.94,N:36});
  const rim=ball(hat,trim,0,.052,0,.445,.105,.384);rim.rotation.z=-.045;
  ball(hat,0xfff9eb,.335,.35,-.02,.104,.101,.099);
 }
 if(L.hat===6){
  const crown=g(head,0,.36,-.025);const vine=[];for(let i=0;i<=24;i++){const a=i*Math.PI*2/24;vine.push([Math.sin(a)*.388,.022,Math.cos(a)*.326]);}line(crown,0x82a47a,vine,.017);
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9,x=Math.sin(a)*.386,z=Math.cos(a)*.325,y=.021+.023*Math.sin(i*2);const leaf=ball(crown,0x83a57e,x,y,z,.13,.042,.072);leaf.rotation.y=a+.55;
   if(i%2===0||i===7){for(let j=0;j<5;j++){const b=j*Math.PI*2/5;ball(crown,i%3===0?0xf1a9bf:0xf6d1d9,x+Math.cos(b)*.057,y+.045,z+Math.sin(b)*.044,.052,.035,.045);}ball(crown,0xf2c77e,x,y+.07,z,.027,.023,.027);}
  }
 }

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
 function update(dt,{moving=false,pet=0,sitting=false,wave=false,pose}={}){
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
 }
 return {root,update,look:L};
}
