import * as T from './vendor/three.module.min.js';
import {storyEye,patch as facePatch} from './face-detail.js';
const sphereG=new T.SphereGeometry(1,36,24);
const faceG=new T.SphereGeometry(1,48,32);
const faceWidth=y=>1+.105*Math.exp(-((y+.42)**2)/.34);
const faceDepth=y=>1+.038*Math.exp(-((y+.25)**2)/.42);
const faceZ=z=>Math.sign(z)*Math.pow(Math.abs(z),.80);
const fpos=faceG.attributes.position,fc=[],skinTone=new T.Color(0xffcda9),roseTone=new T.Color(0xefad95);
for(let i=0;i<fpos.count;i++){
 const x=fpos.getX(i),y=fpos.getY(i),z=fpos.getZ(i);
 const cheek=Math.exp(-((Math.abs(x)-.58)**2/.085+(y+.42)**2/.06+(z-.70)**2/.20));
 const col=skinTone.clone().lerp(roseTone,Math.min(.36,cheek*.42));fc.push(col.r,col.g,col.b);
 fpos.setXYZ(i,x*faceWidth(y),y,faceZ(z)*faceDepth(y));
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
 if(opts.gingham){
  const N=64,key=JSON.stringify([rings,'gingham53',c]);geo=stripeCache.get(key);
  if(!geo){const dense=[];for(let i=0;i<rings.length-1;i++){const a=rings[i],b=rings[i+1],num=Math.max(1,Math.ceil((b[0]-a[0])/.024));for(let k=0;k<num;k++){const t=k/num;dense.push([a[0]+(b[0]-a[0])*t,...[1,2,3,4].map(j=>(a[j]||0)+((b[j]||0)-(a[j]||0))*t)]);}}dense.push(rings[rings.length-1]);geo=garmentGeo(dense,{power:.84,N}).clone();
   const colors=[],base=new T.Color(c),cream=new T.Color(0xfff3dc);for(const r of dense)for(let j=0;j<=N;j++){const a=Math.floor((j%N)/8)%2,b=Math.floor((r[0]+.018)/.09)%2,k=a+b,tone=base.clone().lerp(cream,k===2?.55:k===1?.30:.03);colors.push(tone.r,tone.g,tone.b);}
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));stripeCache.set(key,geo);}
  material=stripeMat;
 }else if(opts.stripes){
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
export const hairNames=['가르마 숏컷','앞머리 단발','긴 생머리','올림 머리','내추럴 댄디','부드러운 쉐도우펌','보브 중단발','긴 웨이브','포니테일','반묶음','양갈래','양쪽 번','투블럭','텍스처 크롭','리젠트','둥근 앞머리 긴 생머리','둥근 앞머리 긴 웨이브','내추럴 웨이브펌','포근한 베이비펌'];
export const maleHairNames=hairNames.map((n,i)=>i===0?'클래식 가르마':n);
export const hairChoices={female:[0,1,15,16,17,2,3,6,7,8,9,10,11],male:[0,4,5,18,12,13,14]};
export const hairColors=[0x3c2b25,0x28262b,0x86563b,0xb88452,0xcdb389,0xb08895,0x8b8096,0x94694e];
export const clothesColors=[0xf2e8dc,0x8fa89a,0x99afc0,0xd1a4ac,0xc8ad7d,0xa69ab9,0xa88c7c,0x4c5565];
export const bottomColors=[0x405576,0x57606b,0xa9b8ca,0xc4ad94,0x737b63,0xa58695,0x796053,0xe6ddd0];
export const outfitNames=['상의·하의 조합','꽃무늬 원피스','데님 멜빵바지','멜빵 원피스','니트 원피스','린넨 원피스','피크닉 체크 원피스','레이스 리본 원피스','포근한 곰돌이 잠옷','폭신한 토끼 잠옷','말랑한 고양이 잠옷','포근한 트레이닝 세트'];
export const hatNames=['착용 안 함','니트 비니','베레모','버킷햇','야구 모자','산타 모자','벚꽃핀','밀짚 햇','고양이 귀 니트 모자','리본 보닛','진주 머리핀','리본 머리띠','고양이 귀 머리띠'];
export const shoeNames=['스니커즈','메리제인','로퍼','앵클 부츠','하이탑','리본 플랫','샌들','토끼 슬리퍼','곰돌이 슬리퍼'];
export const shoeColors=[0xf2e9dc,0x574e49,0xab8b73,0xcfa3aa,0x93ac9e,0x9caec2,0xb2a4bd,0x626b7d];
export const shoeColorNames=['아이보리','차콜','모카','분홍','민트','하늘색','라벤더','네이비'];
export const accessoryNames=['착용 안 함','미니 크로스백','리본 목걸이','미니 토트백','하트 미니백'];
export const glassesNames=['착용 안 함','동글 브라운 안경','로즈골드 안경','코코아 선글라스'];
export const expressionNames=['기본 미소','활짝 웃음','수줍은 미소','놀란 얼굴','나른한 얼굴','뾰로통'];
export const defaultLook={expression:0,outfitStyle:0,hat:0,hatColor:2,gender:'female',hair:1,hairColor:3,top:0,topColor:0,bottom:0,bottomColor:0,shoe:0,shoeColor:0,accessory:0,glasses:0};
export {safeLook} from './look.js';
import {safeLook} from './look.js';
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
const hairGeometries=new Map(),hairSurfaceMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide});
function hairShell(style,color,gender,hat=0){
 const underHat=hat>0&&hat<10&&hat!==6,key=style+':'+color+':'+gender+':'+Number(underHat);if(hairGeometries.has(key))return hairGeometries.get(key);
 const long=style===2||style===7||style===9||style===15||style===16||style===17,bob=style===1||style===6,medium=style===6,wavy=style===5||style===7||style===9||style===16||style>=17,masc=gender==='male'&&[0,4,5,12,13,14,18].includes(style)||style>=12&&style<=14||style===18;
 const end=masc?([-.09,0,0,0,-.075,-.12,0,0,0,0,0,0,-.035,-.035,-.065,0,0,0,-.075][style]??-.09):[-.23,-.355,-.71,-.14,-.225,-.24,-.59,-.69,-.15,-.57,-.20,-.19,0,0,0,-.75,-.73,-.65][style]??-.22;
 const sculptedFringe=!masc;
 const N=sculptedFringe?144:112,M=34,pos=[],colors=[],idx=[],base=new T.Color(color),clamp=T.MathUtils.clamp;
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
 // Directional three-section bangs: a tapered left lock rises into a
 // narrow notch, a wide center section curves down toward the brow, and
 // the right panel sweeps out continuously toward the cheek. Interpolated
 // with monotone tangents so the edge does not turn into jagged polygons.
 const fringeEdge=[[-1.45,-.30],[-1.12,-.15],[-.88,-.045],[-.67,.075],[-.52,.155],[-.42,.258],
  [-.36,.183],[-.28,.127],[-.16,.096],[-.035,.087],[.075,.095],[.128,.116],[.152,.242],
  [.207,.189],[.30,.137],[.44,.094],[.61,.065],[.77,.040],[.91,-.006],[1.08,-.10],[1.31,-.29],[1.45,-.33]];
 function fringeAt(a,points=fringeEdge){
  if(a<points[0][0]||a>points.at(-1)[0])return null;
  let i=0;while(i<points.length-2&&a>points[i+1][0])i++;
  const l=points[Math.max(0,i-1)],p=points[i],q=points[i+1],r=points[Math.min(i+2,points.length-1)];
  const h=q[0]-p[0],u=(a-p[0])/h,m=(q[1]-p[1])/h,d0=(p[1]-l[1])/Math.max(.001,p[0]-l[0]),d1=(r[1]-q[1])/Math.max(.001,r[0]-q[0]);
  const slope=(a,b)=>a*b>0?2*a*b/(a+b):0,t0=slope(d0,m)*h,t1=slope(m,d1)*h,v=u*u,w=v*u;
  return (2*w-3*v+1)*p[1]+(w-2*v+u)*t0+(-2*w+3*v)*q[1]+(w-v)*t1;
 }
 // Seven distinct natural masculine silhouettes. Each uses the same
 // continuous shell, but the real front boundary is hand-sculpted with
 // rounded directional locks and a soft part instead of a round helmet.
 const maleEdges={
  0:[[-1.35,.030],[-1.00,.075],[-.78,.118],[-.55,.169],[-.39,.196],[-.25,.279],[-.18,.214],[-.04,.152],[.17,.107],[.35,.099],[.53,.142],[.73,.164],[.92,.080],[1.10,.018],[1.35,.035]],
  4:[[-1.35,.035],[-1.05,.074],[-.80,.114],[-.60,.097],[-.40,.093],[-.18,.110],[.05,.133],[.25,.155],[.46,.187],[.64,.226],[.82,.173],[1.02,.073],[1.35,.036]],
  5:[[-1.35,.025],[-1.03,.083],[-.78,.131],[-.60,.183],[-.42,.131],[-.28,.115],[-.12,.163],[.045,.108],[.23,.097],[.39,.147],[.57,.116],[.77,.134],[.99,.060],[1.35,.035]],
  12:[[-1.35,.106],[-1.03,.138],[-.79,.182],[-.56,.250],[-.39,.301],[-.27,.247],[-.07,.199],[.17,.181],[.38,.167],[.60,.204],[.82,.157],[1.02,.108],[1.35,.106]],
  13:[[-1.35,.092],[-1.05,.134],[-.82,.190],[-.58,.205],[-.37,.194],[-.19,.222],[.005,.190],[.19,.224],[.37,.195],[.55,.219],[.75,.190],[1.02,.119],[1.35,.092]],
  14:[[-1.35,.07],[-1.07,.104],[-.80,.153],[-.59,.206],[-.43,.257],[-.30,.276],[-.13,.244],[.05,.222],[.25,.190],[.43,.180],[.63,.193],[.84,.142],[1.07,.089],[1.35,.072]],
  18:[[-1.35,.018],[-1.05,.066],[-.78,.123],[-.58,.140],[-.40,.101],[-.22,.146],[-.06,.101],[.13,.153],[.30,.105],[.47,.139],[.66,.109],[.87,.102],[1.07,.046],[1.35,.025]]
 };
 function hairline(a){
  const q=Math.abs(a),part=style===0||style===2||style===6||style===7||style===9,up=style===3||style===8||style===10||style===11;
  let fore=part?.165+.165*Math.exp(-((a+.12)**2)/.115)+.035*Math.sin(a*2.6):up?.268+.051*Math.cos(a*3):.175+.022*Math.cos(a*5);
  // Fringe has small pointed sections and a soft directional sweep.
  if(style===1)fore=.156+.104*Math.exp(-((a-.20)**2)/.071)-.032*Math.exp(-((a+.24)**2)/.042)+.021*Math.sin(a*4.6);
  if(style===6)fore=.155+.132*Math.exp(-((a-.32)**2)/.078)+.03*Math.sin(a*3.4);
  if(style===4)fore=.177+.065*Math.sin(a*1.9)+.016*Math.cos(a*5);
  if(style===5)fore=.172+.027*Math.cos(a*5)+.018*Math.sin(a*4);
  if(masc){
   const points=maleEdges[style]||maleEdges[4],front=fringeAt(a,points);
   const ear=.123*Math.exp(-((q-1.59)**2)/.14);
   if(front!==null){const transition=T.MathUtils.smoothstep(q,1.02,1.35);return front*(1-transition)+(end+ear)*transition;}
   return end+ear;
  }
  if(sculptedFringe){
   const fringe=fringeAt(a);
   if(fringe!==null){
    const lift=([3,8,10,11].includes(style)?.045:[2,7,9].includes(style)?.024:style===0?.018:style===6?.010:0)+(style===17?.015*Math.sin(a*7):0);
    const blend=1-T.MathUtils.smoothstep(q,1.18,1.45);
    return (fringe+lift)*blend+end*(1-blend);
   }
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
  const waveFemale=long&&wavy&&!masc, waveMale=masc&&(style===5||style===18);
  const flow=a+(masc?.28:.33)*Math.sin(Math.PI*v*.9)*Math.cos(a*.5)+(waveFemale?.065*Math.sin(y*8+a*2):waveMale?.055*Math.sin(v*4+a*2):.043*Math.sin(v*4));
  const grooves=(.0075*Math.cos(flow*9+v*.8)+.0025*Math.cos(flow*20+v*.8)+.0014*Math.sin(flow*34+v*.5))*Math.sin(Math.PI*v);
  // Perm is a soft, broad S-wave following gravity through the long hair,
  // never the old deep radial ripples that looked like stacked coils.
  const bodyWave=waveFemale?(style===17?.025:.019)*Math.sin(y*13.4+a*2)*Math.sin(Math.PI*v)*T.MathUtils.smoothstep(-y,-.03,.33):0;
  const crownWave=waveMale?.012*Math.sin(a*5+v*2.3)*Math.sin(Math.PI*v):0;
  const wave=bodyWave+crownWave;
  const fullness=(style===17?.021:style===18?.026:style===5?.023:style===13?.004:masc?.019:.017)*crown;
  const frontSculpt=sculptedFringe?T.MathUtils.smoothstep(v,.16,.73)*(1-T.MathUtils.smoothstep(Math.abs(a),.94,1.37)):0;
  const div1=-.42+.23*(1-v),div2=.152-.08*(1-v);
  const divide=sculptedFringe?Math.exp(-((a-div1)**2)/.0023)+Math.exp(-((a-div2)**2)/.0019):0;
  const fringeVolume=frontSculpt*(.016-.012*divide);
  const maleFront=masc?T.MathUtils.smoothstep(v,.12,.60)*(1-T.MathUtils.smoothstep(Math.abs(a),.88,1.34)):0;
  const partA=(style===0?-.25:style===12?-.39:style===4?.64:style===14?-.30:-.26)+.18*(1-v);
  const maleGroove=masc&&[0,4,12,14].includes(style)?Math.exp(-((a-partA)**2)/.0085):0;
  const maleVolume=maleFront*(.012-.012*maleGroove+(waveMale?.004*Math.cos(a*4.0+v*2):0));
  const thick=(grooves+wave+fullness+fringeVolume+maleVolume);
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
   rx-=(style===12||style===13?.067:.043)*taper;rz-=.026*taper;
   const flatSide=.020*Math.exp(-((Math.abs(a)-1.25)**2)/.27)*crown;
   rx-=flatSide;rz+=.018*crown*Math.max(0,Math.cos(a));
  }
  if(long){rx+=.008*lower;rz-=.013*lower;
   const tip=T.MathUtils.smoothstep(v,.82,1)*T.MathUtils.smoothstep(-y,.30,.63);
   rx-=.041*tip;rz-=.021*tip;
   if(waveFemale){const fall=T.MathUtils.smoothstep(-y,.08,.57),curve=(style===17?.021:.014)*Math.sin((-y-.06)*11.1+a)*fall;rx+=curve;rz+=curve*.40;}
  }
  if(bob&&y<-.16){
   // Shoulder-length bob keeps more width at its hem than the jaw-length cut.
   const bend=T.MathUtils.smoothstep(-y,medium?.30:.16,medium?.61:.38);
   rx-=(medium?.025:.048)*bend;rz-=(medium?.010:.024)*bend;
   if(medium){const swing=T.MathUtils.smoothstep(-y,.28,.57);rx+=.018*swing;rz+=.013*swing;}
  }
  const edge=T.MathUtils.smoothstep(v,.74,1),q=Math.abs(a);
  if(!long&&!bob){const tuck=edge*T.MathUtils.smoothstep(q,.55,1.35);rx-=.040*tuck;rz-=.034*tuck;}
  else{rx-=.012*edge;rz-=.009*edge;}
  const faceClearance=.023*Math.exp(-((q-.65)**2)/.15)*T.MathUtils.smoothstep(y,-.14,.14)+(sculptedFringe?.024*T.MathUtils.smoothstep(v,.65,1)*(1-T.MathUtils.smoothstep(q,.55,1.08)):masc?.024*maleFront*(1-T.MathUtils.smoothstep(q,.50,1.07)):0);
  // Under hats, compress only the concealed crown; the bangs and long ends remain sculpted.
  const tall=style>=12&&style<=14||style===3||style===8||style===10||style===11;
  const under=underHat?T.MathUtils.smoothstep(y,tall?.15:sculptedFringe?.20:.22,tall?.36:sculptedFringe?.39:.49):0;
  rx*=1-(tall?.16:sculptedFringe?.13:.095)*under;rz*=1-(tall?.20:sculptedFringe?.16:.11)*under;
  const x=Math.sin(a)*Math.max(.001,rx-(inner?.019:0)),z=Math.cos(a)*Math.max(.001,rz-(inner?.019:0))+cz+faceClearance;
  // A tiny coherent warm sheen along the front sweep and flowing lengths.
  const sheen=.99+.035*Math.cos(a*3+v*.5)+.052*Math.cos(flow*9+v*1.15)+.012*Math.cos(flow*20+v*.8)+.065*Math.exp(-((y-.31)**2)/.024)-.055*frontSculpt*divide-.065*maleFront*maleGroove;
  const lift=(masc?(style===14?.060:style===12?.043:style===13?.016:.036):.061)*T.MathUtils.smoothstep(y,.05,.509);
  const crest=masc?T.MathUtils.smoothstep(v,.03,.19)*(1-T.MathUtils.smoothstep(v,.45,.83))*(style===14?.052:style===12?.035:style===0?.024:.012)*Math.max(0,Math.cos(a+.35)):0;
  const sweep=masc&&[0,12,14].includes(style)?(.027*Math.sin(a)*crown):.008*Math.sin(a)*crown;
  return [x,y+(lift+sweep+crest)*(1-under)-.077*under+(inner?.008:0),z,base.clone().multiplyScalar(inner?.80:sheen)];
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
// A single, welded trouser shell for the neutral standing silhouette.
// At the crotch the two leg loops share an inner bridge; their outer arcs
// continue into one common hip ring. No overlapping oval pelvis or visible
// Y seams. Separate animated fabric pieces still handle walk/sit/knee poses.
function joinedStandingPants(parent,tone,{jog=false,wide=false,short=false,overalls=false}={}){
 const N=40,p=[],indices=[],map=new Map(),pow=(v,n=.80)=>Math.sign(v)*Math.pow(Math.abs(v),n),Y=.552,W=.238,D=.137,Z=.006;
 const put=(x,y,z)=>{const k=[x,y,z].map(v=>Math.round(v*1e6)).join(',');if(map.has(k))return map.get(k);const i=p.length/3;p.push(x,y,z);map.set(k,i);return i;};
 const face=(a,b,c,flip=false)=>{if(a===b||a===c||b===c)return;indices.push(a,flip?c:b,flip?b:c);};
 const connect=(a,b,flip=false)=>{for(let i=0;i<N;i++){face(a[i],a[i+1],b[i],flip);face(a[i+1],b[i+1],b[i],flip);}};
 const radius=wide?.118:jog?.109:.104,bottom=wide?.112:jog?.085:.092;
 for(const side of [-1,1]){
  const rings=short?[[.393,.126,.098,.096,.095],[.400,.126,.104,.100,.099],[.429,.124,.106,.102,.103],[.468,.118,.112,.105,.111],[.509,.107,.122,.101,.125],[.538,.103,.123,.099,.131]]:
   [[.179,.127,.030,.030,.025],[.188,.127,bottom*.96,bottom*.96,.083],[.208,.127,bottom,bottom,.093],[.265,.127,bottom+.004,bottom,.096],[.35,.125,radius*.97,radius*.97,.105],[.42,.119,radius*1.01,Math.min(radius*1.01,.108),.111],[.474,.115,Math.max(radius*1.03,.112),.104,.118],[.509,.107,.123,.100,.125],[.538,.103,.124,.099,.131]];
  let prior=null;
  for(const [y,c,ro,ri,d] of [...rings,[Y,0,W,0,D]]){
   const row=[],blend=T.MathUtils.smoothstep(y,.477,Y);
   for(let j=0;j<=N;j++){
    const a=j/N*Math.PI*2,sa=Math.sin(a),ca=Math.cos(a),outer=sa>=0;
    const local=c+pow(sa)*(outer?ro:ri),hx=outer?W*pow(sa):0;
    const x=side*(local*(1-blend)+hx*blend),z=Z+(d*(1-blend)+D*blend)*pow(ca);
    row.push(put(x,y,z));
   }
   if(prior)connect(prior,row,side<0);prior=row;
  }
 }
 let prior=null;
 for(const [y,w,d] of [[Y,W,D],[.582,.240,.143],[.622,.242,.149],[.654,.242,.154],[.704,.238,.158],[.733,overalls?.245:.219,overalls?.166:.140],[overalls?.778:.739,.025,.025]]){
  const row=[];for(let j=0;j<=N;j++){const a=j/N*Math.PI*2;row.push(put(w*pow(Math.sin(a)),y,Z+d*pow(Math.cos(a))));}
  if(prior)connect(prior,row);prior=row;
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
 const m=new T.Mesh(geo,mat(tone));m.userData.joinedPants=true;parent.add(m);return m;
}
export function avatar(input){
 const L=safeLook(input),dress=[1,3,4,5,6,7].includes(L.outfitStyle),overalls=L.outfitStyle===2,pajama=L.outfitStyle>=8&&L.outfitStyle<=10,track=L.outfitStyle===11,loose=L.top===14&&!L.outfitStyle,hair=hairColors[L.hairColor],coat=pajama?[0xc5a58f,0xe6b9c9,0xb1c4d4][L.outfitStyle-8]:clothesColors[L.topColor],pants=pajama||track?coat:bottomColors[L.bottomColor];
 const skin=0xffcda9,blush=0xefb3a8,ink=0x51342f,light=shade(coat,1.12),dark=shade(coat,.83);
 const root=g(null),body=g(root),head=g(body,0,1.595,.022),arms=[],legs=[],eyes=[],skirtFabrics=[],skirtDecor=[];head.scale.set(1.10,1.09,1.12);
 const groundShadow=shadow(root,0,.02,.37,.24);
 const articulatedPants=[];let joinedPants=null;
 // Smooth fabric torso. Different silhouettes are cut for knitwear, blouses,
 // jackets and dresses; the existing head/hair, joints and animation are unchanged.
 const skirt=dress||(!overalls&&!pajama&&!track&&[3,4,6].includes(L.bottom)),short=!L.outfitStyle&&L.bottom===2,wide=!L.outfitStyle&&L.bottom===1,long=L.bottom===6&&!dress&&!pajama&&!track,skirtColor=L.outfitStyle===1?coat:pants;
 const tshirt=!pajama&&!track&&!loose&&(L.top===3||L.top===6||L.top===11||[1,5,6,7].includes(L.outfitStyle)),hood=pajama||track||loose||L.top===2&&!dress&&!overalls;
 const broad=loose?.267:track?.251:L.top===2?.247:L.top===4||L.top===7||L.top===13?.251:.242,hem=loose?.247:track?.244:L.top===6||L.top===11?.217:.237;
 const torsoR=[[.676,.04,.04],[.687,hem*.83,.126],[.701,hem,.151],[.74,hem,.161],[.79,loose?.248:track?.241:.225,.165],[.86,loose?.251:track?.240:.222,.166],[.93,loose?.262:track?.251:.238,.18],[1.00,broad,.181],[1.052,broad,.166],[1.091,.231,.143],[1.119,.182,.128],[1.151,.128,.111],[1.167,.102,.094],[1.171,.045,.045]];
 // One-piece floral dress has a single waist-to-hem fabric mesh.
 if([1,4,5,6,7].includes(L.outfitStyle)){
  const onepiece=[[.405,.04,.035],[.416,.30,.206],[.431,.324,.224],[.48,.316,.222],[.54,.282,.205],[.60,.245,.184],[.66,.213,.164],[.716,.204,.154],[.755,.208,.155],...torsoR.filter(r=>r[0]>.76)];
  skirtFabrics.push(garment(body,coat,onepiece,{power:.84,fold:L.outfitStyle===7?.045:0,gingham:L.outfitStyle===6}));
 }else{
  garment(body,coat,torsoR,{power:.84,stripes:L.top===5&&!dress&&!overalls&&!pajama});
 }
 if((loose||track||L.top===2)&&!dress&&!overalls&&!pajama){
  garment(body,shade(coat,.95),[[.687,.05,.04],[.691,hem*.95,.145],[.704,hem*1.008,.158],[.733,hem*1.012,.165],[.741,hem*.99,.165]],{power:.88,N:32});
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
 if(skirt&&![1,4,5,6,7].includes(L.outfitStyle)){
  const hemY=long?.33:.423,r=long?.315:.309;
  skirtFabrics.push(garment(body,skirtColor,[[hemY-.01,.045,.04],[hemY,r*.92,.221],[hemY+.012,r,.231],[hemY+.05,r*.98,.224],[.52,r*.88,.20],[.58,.258,.192],[.66,.226,.169],[.729,.213,.153],[.75,.204,.15],[.755,.04,.035]],{power:1,fold:L.bottom===3&&!dress?.055:.025}));
  // Fine check design follows fabric instead of intersecting a group of rectangular plates.
  if(L.bottom===4&&!dress){for(let i=0;i<3;i++){const yy=.475+i*.062,rx=.29-i*.022,rz=.217-i*.015;const points=[];for(let k=0;k<=36;k++){const a=k/36*Math.PI*2;points.push([Math.sin(a)*(rx+.003),yy,Math.cos(a)*(rz+.003)]);}skirtFabrics.push(line(body,shade(pants,.84),points,.003));}
   for(let k=0;k<10;k++){const a=k*Math.PI/5;skirtFabrics.push(line(body,shade(pants,1.22),[[Math.sin(a)*.296,.438,Math.cos(a)*.229],[Math.sin(a)*.266,.53,Math.cos(a)*.205],[Math.sin(a)*.226,.641,Math.cos(a)*.174]],.004));}
  }
 }else if(!skirt){
  // Smooth common pelvis under the shirt covers the moving trouser joints.
  articulatedPants.push(garment(body,pants,overalls?[[.510,.050,.037],[.522,.145,.091],[.543,.205,.110],[.573,.229,.126],[.616,.239,.145],[.655,.242,.157],[.70,.244,.170],[.74,.245,.175],[.77,.234,.165],[.779,.224,.158],[.782,.03,.03]]:[[.510,.050,.037],[.522,.145,.091],[.543,.205,.110],[.573,.229,.126],[.616,.239,.145],[.655,.242,.152],[.715,.224,.148],[.731,.207,.139],[.735,.03,.03]],{power:.76}));
  joinedPants=joinedStandingPants(body,pants,{jog:pajama||track||L.bottom===5&&!overalls,wide,short,overalls});
 }
 for(const side of [-1,1]){
  const leg=g(body,side*.127,.65,.008);
  if(short||skirt){
   // One uninterrupted skin shape from thigh to ankle (no kneecap bead).
   garment(leg,skin,[[-.488,.025,.025],[-.475,.074,.075],[-.40,.071,.075],[-.31,.075,.081],[-.235,.083,.087],[-.14,.087,.087],[-.04,.085,.088],[.04,.065,.069],[.06,.025,.025]],{power:.91,N:24});
   if(short)articulatedPants.push(garment(leg,pants,[[-.258,.03,.03],[-.251,.104,.098],[-.231,.106,.100],[-.18,.105,.104,-side*.005],[-.09,.115,.122,-side*.020],[.02,.113,.121,-side*.024],[.06,.07,.075,-side*.024],[.071,.025,.025]],{power:.85,N:24}));
  }else{
   const jog=pajama||track||L.bottom===5&&!overalls,w=pajama||track?.114:wide?.118:.102,bottom=jog?.085:wide?.112:.092;
   articulatedPants.push(garment(leg,pants,[[-.472,.03,.025],[-.462,bottom*.96,.084],[-.443,bottom,.094],[-.385,bottom+.004,.095],[-.30,w*.97,.104,-side*.003],[-.23,w*1.01,.108,-side*.008],[-.16,Math.max(w*1.05,.111),.116,-side*.017],[-.105,Math.max(w*1.08,.118),.124,-side*.024],[-.035,Math.max(w*1.04,.116),.129,-side*.027],[.025,.111,.117,-side*.027],[.069,.073,.083,-side*.027],[.08,.025,.025,-side*.027]],{power:.80,N:28}));
   if(!pajama&&!track&&(L.bottom===0||overalls))line(leg,shade(pants,1.21),[[side*.079,-.047,.068],[side*.081,-.20,.071],[side*.076,-.39,.066]],.0035);
   if(wide)line(leg,shade(pants,1.09),[[0,-.09,.105],[0,-.30,.102],[0,-.43,.099]],.004);
   if(jog)cyl(leg,shade(pants,.91),0,-.442,0,.079,.029,.091);if(track){for(const q of [.006,-.006])line(leg,0xf3e8d6,[[side*.102,-.03,.020+q],[side*.112,-.20,.022+q],[side*.093,-.44,.024+q]],.006);}
  }
  // Five distinct footwear silhouettes; every part is a direct child so
  // the seated knee hinge rotates the entire shoe rigidly.
  const shoe=shoeColors[L.shoeColor],sole=L.shoe===2||L.shoe===3?shade(shoe,.68):0xe5dfd4,detail=L.shoeColor===0?0xc7bdb0:shade(shoe,1.20);
  if(L.shoe>=7){ // Animal-faced plush slippers, with toe ears and stitched muzzle
   const bunny=L.shoe===7,fur=L.shoeColor===0?(bunny?0xf1dfd9:0xc7a38c):shoe,inner=bunny?0xe4a8b6:0xe9cbb3;
   ball(leg,fur,0,-.522,.066,.136,.079,.168);box(leg,0xe9dac8,0,-.562,.066,.238,.035,.285);
   for(const d of [-1,1]){
    const ear=ball(leg,fur,d*.066,-.454,.15,.038,bunny?.073:.041,.031);ear.rotation.z=-d*.20;
    const small=ball(leg,inner,d*.066,-.447,.169,.021,bunny?.045:.024,.012);small.rotation.z=-d*.20;
    ball(leg,0x634b43,d*.042,-.515,.20,.010,.012,.010);
   }
   ball(leg,0xf7e4d5,0,-.537,.205,.036,.021,.012);ball(leg,0x956b5d,0,-.532,.217,.012,.009,.008);
  }else if(L.shoe===0){ // rounded sneakers with laces and cream outsole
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
  }else if(L.shoe===5){ // ribbon ballet flats
   ball(leg,shoe,0,-.527,.068,.108,.057,.138);box(leg,sole,0,-.558,.064,.204,.032,.263);
   ball(leg,skin,0,-.482,.057,.068,.035,.064);
   const ribbon1=ball(leg,shade(shoe,.77),-.035,-.473,.139,.039,.018,.027);ribbon1.rotation.z=.3;
   const ribbon2=ball(leg,shade(shoe,.77),.035,-.473,.139,.039,.018,.027);ribbon2.rotation.z=-.3;
   ball(leg,0xf2d7aa,0,-.473,.14,.018,.017,.021);
  }else if(L.shoe===6){ // soft sandals, open toes and straps
   ball(leg,skin,0,-.524,.067,.099,.051,.134);box(leg,shade(shoe,.74),0,-.560,.066,.207,.034,.266);
   box(leg,shoe,0,-.472,.125,.181,.029,.050);const strap=box(leg,shoe,0,-.464,.018,.165,.029,.053);strap.rotation.z=.14;box(leg,0xe2bf86,side*.06,-.445,.024,.033,.014,.032);
  }else{ // colorful high-top sneaker with toe cap, lace and side stripe
   cyl(leg,shoe,0,-.411,-.001,.094,.148,.093);ball(leg,shoe,0,-.518,.050,.116,.083,.151);
   box(leg,sole,0,-.555,.061,.22,.048,.278);ball(leg,0xf1ece2,0,-.525,.146,.109,.056,.063);
   for(let i=0;i<4;i++)box(leg,0xf0e6d7,0,-.413-i*.021,.082+i*.012,.083,.009,.012);
   box(leg,0xf3dfc7,side*.110,-.50,.035,.008,.031,.085);
  }
  legs.push(leg);
  // Shoulder pivot is tucked into the garment's shoulder. Sleeve wraps around
  // it, tapering into the wrist; the shoulder no longer appears as a separate ball.
  const arm=g(body,side*(loose?.222:track?.215:.204),loose?1.025:1.045,0);arm.rotation.z=side*.17;arms.push(arm);
  if(tshirt){
   const blouse=(L.top===6||L.top===11||L.outfitStyle===7);
   garment(arm,coat,[[-.158,.025,.025,side*.035],[-.149,.080,.08,side*.035],[-.131,.088,.085,side*.033],[-.085,blouse?.103:.097,.092,side*.024],[-.030,.105,.096,side*.015],[.022,.091,.084],[.062,.067,.067],[.075,.021,.022]],{power:.9,N:24});
   garment(arm,skin,[[-.333,.038,.037,side*.052],[-.315,.063,.062,side*.052],[-.26,.068,.066,side*.049],[-.19,.072,.069,side*.044],[-.114,.076,.072,side*.03],[-.092,.034,.035,side*.023]],{power:.95,N:24});
  }else{
   const w=loose?.111:track?.106:hood?.098:L.top===4?.100:.091;
   garment(arm,coat,[[-.326,.025,.024,side*.045],[-.316,.069,.069,side*.048],[-.295,loose?.085:.078,loose?.082:.076,side*.045],[-.24,loose?.090:.080,loose?.086:.080,side*.043],[-.17,loose?.100:.085,loose?.090:.082,side*.033],[-.10,w,.091,side*.026],[-.035,.104,.093,side*.015],[.022,.091,.084],[.06,.061,.060],[.075,.020,.020]],{power:.92,stripes:L.top===5&&!dress&&!overalls&&!pajama,N:24});
   if(track){line(arm,0xf3e8d6,[[side*.055,-.035,.075],[side*.088,-.14,.076],[side*.098,-.29,.061]],.007);}if(L.top===0&&!overalls&&!dress&&!pajama&&!track){for(let k=0;k<3;k++)line(arm,light,[[side*(.004+k*.022),-.047,.077],[side*(.028+k*.018),-.163,.079],[side*(.035+k*.016),-.276,.068]],.0045);}
  }
  if((loose||L.top===2||track)&&!dress){
   const trim=shade(coat,.94),cx=side*.047;
   garment(arm,trim,[[-.316,.048,.050,cx],[-.309,.073,.073,cx],[-.279,.079,.078,cx],[-.273,.070,.069,cx]],{power:.91,N:24});
  }
  ball(arm,skin,side*.049,-.354,.014,.072,.077,.064);
 }
 // Neck blends into the high neckline and under the head.
 ball(body,skin,0,1.198,0,.096,.112,.096);
 if(track){
  seam(shade(coat,.76),[[0,.713],[0,.9],[0,1.14]],.005);for(const d of [-1,1]){seam(0xf5e8d8,[[d*.046,1.13],[d*.119,1.10],[d*.198,1.035]],.007);roundedPatch(shade(coat,.94),d*.12,.81,.095,.064);}
  cyl(body,coat,0,1.166,0,.119,.062,.097);
 }else if(loose){
  ball(body,coat,0,1.125,-.105,.179,.101,.099);
  patch(shade(coat,.95),[[-.155,.775],[.155,.775],[.166,.848],[.105,.903],[-.105,.903],[-.166,.848]],.008);
  for(const d of [-1,1])seam(0xf2e1d1,[[d*.039,1.13],[d*.068,1.04],[d*.058,.96]],.006);
  roundedPatch(shade(coat,1.20),-.135,.99,.083,.037,.009);
 }else if(pajama){
  // Plush one-piece with a cream oval belly, subtle zipper, round buttons and tiny paw embroidery.
  const inner=0xf7e5d6;
  const pts=Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return [Math.cos(a)*.168,.911+Math.sin(a)*.189]});patch(inner,pts,.012);
  seam(shade(coat,.80),[[0,.73],[0,.89],[0,1.063]],.004);
  for(let j=0;j<3;j++){const y=1.035-.087*j;ball(body,shade(coat,.70),0,y,surf(y,0)+.019,.014,.014,.008);}
  ball(body,coat,0,1.16,-.102,.211,.115,.124);
  // A small round tail is secured to the back instead of intersecting the hair.
  ball(body,L.outfitStyle===9?inner:shade(coat,.86),0,.72,-.194,L.outfitStyle===9?.094:.076,.076,.072);
 }else if(dress||overalls){
  if(L.outfitStyle===4){
   // Knitted one-piece: gently ribbed neck, sleeves and continuous cable stripes.
   cyl(body,coat,0,1.176,0,.119,.067,.108);
   for(let k=0;k<7;k++){
    const x=(k-3)*.049,pts=[];
    for(let j=0;j<18;j++){const y=.45+j*.037,w=.30-(y-.45)*.15;pts.push([x+Math.sin(j*1.5)*.008,y,y<.76?.21*Math.sqrt(Math.max(.25,1-(x/w)**2))+.004:surf(y,x)+.007]);}
    skirtFabrics.push(line(body,light,pts,.0045));
   }
  }else if(L.outfitStyle===5){
   // Linen: A-line silhouette, botanical stitching at the neckline, simple buttons.
   for(const d of [-1,1]){patch(0xffefdc,[[d*.016,1.15],[d*.106,1.13],[d*.085,1.066],[d*.014,1.108]],.008);seam(light,[[d*.12,.90],[d*.16,.83]],.004);}
   for(let j=0;j<4;j++){const y=.99-j*.07;ball(body,0xd7b88f,0,y,surf(y,0)+.008,.011,.011,.006);}
  }else if(L.outfitStyle===6||L.outfitStyle===7){
   const lace=0xffeddd,tone=shade(coat,.79);
   for(const d of [-1,1]){patch(lace,[[d*.012,1.15],[d*.106,1.137],[d*.139,1.082],[d*.075,1.057],[d*.015,1.10]],.008);}
   if(L.outfitStyle===6){
    // Woven gingham bands follow the skirt's flare and waist.
    for(const y of [.46,.525,.59,.655]){const w=.32-(y-.43)*.54,z=.224-(y-.43)*.22,points=[];for(let n=0;n<=36;n++){const a=n*Math.PI/18;points.push([Math.sin(a)*w,y,Math.cos(a)*z]);}skirtFabrics.push(line(body,shade(coat,1.22),points,.0045));}
    for(let i=0;i<12;i++){const a=i*Math.PI/6;skirtFabrics.push(line(body,tone,[[Math.sin(a)*.323,.432,Math.cos(a)*.227],[Math.sin(a)*.283,.54,Math.cos(a)*.208],[Math.sin(a)*.214,.66,Math.cos(a)*.17]],.004));}
    for(let i=0;i<3;i++){const y=.98-i*.083;ball(body,0xf5dfba,0,y,surf(y,0)+.008,.011,.011,.007);}
   }else{
    // Delicate lace scallops and tiny ribbon at the neckline.
    for(let i=0;i<22;i++){const a=i*Math.PI*2/22;const bead=ball(body,lace,Math.sin(a)*.318,.426,Math.cos(a)*.222,.025,.018,.025);skirtDecor.push(bead);}
    for(const d of [-1,1]){const l=ball(body,shade(coat,.8),d*.035,1.065,surf(1.065,d*.035)+.012,.04,.024,.009);l.rotation.z=d*-.45;}
    ball(body,0xf0ceaa,0,1.064,surf(1.064,0)+.020,.016,.016,.008);
    for(let i=0;i<3;i++){const y=.94-i*.066;ball(body,0xf4dfc5,0,y,surf(y,0)+.009,.010,.011,.007);}
   }
  }else if(L.outfitStyle===1){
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
 }else if(L.top===11){
  const lace=0xffeee1;for(const d of [-1,1]){
   patch(lace,[[d*.013,1.152],[d*.133,1.129],[d*.167,1.082],[d*.089,1.047],[d*.014,1.101]],.007);
   for(let k=0;k<5;k++){const x=d*(.032+k*.026),y=1.083-Math.sin(k*.7)*.025;ball(body,lace,x,y,surf(y,x)+.009,.015,.012,.005);}
   const ribbon=ball(body,shade(coat,.72),d*.036,1.027,surf(1.027,d*.036)+.013,.038,.022,.010);ribbon.rotation.z=-d*.42;
   seam(shade(coat,.78),[[d*.015,1.02],[d*.036,.963]],.004);
  }ball(body,0xe8c8a1,0,1.027,surf(1.027,0)+.019,.014,.013,.009);
  for(let k=0;k<3;k++){const y=.94-k*.069;ball(body,0xe8cfaa,0,y,surf(y,0)+.007,.010,.010,.006);}
 }else if(L.top===12){
  // Soft knit with an embroidered miniature bear motif and fine cuff/hem stitching.
  for(let i=0;i<6;i++){const x=(i-2.5)*.073;seam(shade(coat,1.11),[[x,.735],[x,.79]],.005);}
  const z=surf(.91,0)+.01;for(const d of [-1,1]){ball(body,0xb98e75,d*.063,.967,z,.037,.033,.008);ball(body,0xe7c3a0,d*.063,.967,z+.006,.022,.021,.005);}
  ball(body,0xc7a486,0,.912,z,.083,.071,.012);ball(body,0xe9d0b2,0,.889,z+.012,.042,.027,.007);
  for(const d of [-1,1])ball(body,0x765741,d*.026,.926,z+.014,.007,.009,.004);
  ball(body,0x916b59,0,.898,z+.017,.009,.007,.006);
 }else if(L.top===13){
  // Tailored cardigan jacket: contrasting facings, woven seams and pearl buttons.
  for(const d of [-1,1]){
   patch(0xf4e4d5,[[d*.015,1.153],[d*.115,1.134],[d*.159,1.078],[d*.061,.989],[d*.020,1.068]],.008);
   roundedPatch(shade(coat,1.10),d*.133,.844,.112,.072,.008);
   seam(shade(coat,.79),[[d*.078,.884],[d*.184,.884]],.004);
   for(let k=0;k<4;k++){const x=d*(.067+k*.042);seam(shade(coat,1.17),[[x,.725],[x,.792]],.003);}
  }seam(shade(coat,.79),[[0,.708],[0,.93],[0,1.04]],.004);for(let i=0;i<4;i++){const y=.99-i*.071;ball(body,0xffefd7,0,y,surf(y,0)+.008,.013,.013,.008);}
 }else if(L.top===8){
  // Tiny embroidered flowers on a soft cardigan front.
  for(const d of [-1,1]){patch(0xffefdc,[[d*.014,1.15],[d*.110,1.13],[d*.133,1.075],[d*.06,1.032],[d*.014,1.10]],.006);
   for(let j=0;j<3;j++){const x=d*(.09+.035*(j%2)),y=.81+j*.082,z=surf(y,x)+.008;for(let k=0;k<5;k++){const a=k*Math.PI*2/5;ball(body,0xf1b8b8,x+Math.cos(a)*.019,y+Math.sin(a)*.019,z,.017,.015,.005);}ball(body,0xffde92,x,y,z+.004,.008,.008,.007);}
  }
  seam(dark,[[0,.715],[0,.89],[0,1.041]],.004);for(let j=0;j<4;j++){const y=1.03-j*.075;ball(body,0xd7aa78,0,y,surf(y,0)+.01,.012,.012,.006);}
 }else if(L.top===9){
  cyl(body,coat,0,1.19,0,.115,.085,.109);
  for(let k=0;k<7;k++){const x=(k-3)*.049,pts=[];for(let j=0;j<12;j++)pts.push([x+Math.sin(j*1.3)*.008,.755+j*.031]);seam(light,pts,.0044);}
 }else if(L.top===10){
  // Cafe apron: curved cream bib, chest pocket, waist and neck straps.
  const ap=0xd8bf9f;
  patch(ap,[[-.155,.71],[.155,.71],[.15,.91],[.113,1.036],[-.113,1.036],[-.15,.91]],.014);
  roundedPatch(0xffead0,.075,.86,.095,.065,.024);for(let k=0;k<5;k++){const a=k*Math.PI*2/5;const x=.075+Math.cos(a)*.014,y=.86+Math.sin(a)*.014;ball(body,0xdca7a2,x,y,surf(y,x)+.032,.011,.011,.004);}ball(body,0xf4c981,.075,.86,surf(.86,.075)+.045,.007,.007,.005);
  for(const d of [-1,1]){patch(ap,[[d*.083,1.034],[d*.12,1.034],[d*.088,1.15],[d*.06,1.15]],.012);seam(shade(ap,.9),[[d*.15,.73],[d*.149,.89]],.004);}
  seam(shade(ap,.78),[[-.145,.755],[0,.755],[.145,.755]],.004);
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
  ball(body,coat,0,1.127,-.104,.172,.095,.096);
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
 // Soft vinyl toy face, round cheek pads, dark simplified eyes and warm complexion.
 const underHat=L.hat>0&&L.hat<10&&L.hat!==6;
 head.add(new T.Mesh(hairShell(L.hair,hair,L.gender,L.hat),hairSurfaceMaterial));
 const fx=L.gender==='male'?.368:.382,fy=L.gender==='male'?.372:.376,fcY=-.025,fz=.325,fcZ=.083;
 const face=new T.Mesh(faceG,faceMat);face.position.set(0,fcY,fcZ);face.scale.set(fx,fy,fz);head.add(face);
 const surface=(x,y)=>{const yy=(y-fcY)/fy,xx=x/(fx*faceWidth(yy));return fcZ+fz*faceZ(Math.sqrt(Math.max(.014,1-xx*xx-yy*yy)))*faceDepth(yy);};
 const traced=(c,pts,r)=>line(head,c,pts.map(([x,y])=>[x,y,surface(x,y)+.010]),r);
 const ex=L.expression,eyeInk=0x472d28,mouthInk=0x92604f;
 const faceColor=c=>()=>new T.Color(c);
 const coloredMouth=(y,w,h)=>{
  facePatch(head,surface,0,y,w,h,faceColor(0x69382d),{offset:.010});
  facePatch(head,surface,0,y-h*.31,w*.78,h*.47,faceColor(0xe98266),{offset:.013});
 };
 // v0.48 eye geometry, gaze and highlights restored exactly; current face stays.
 const iris=0x704632,irisLight=0xc9a27d,eyeTrace=(c,pts,r)=>line(head,c,pts.map(([x,y])=>[x,y,surface(x,y)+.008]),r);
 for(const side of [-1,1]){
  ball(head,skin,side*.366,-.080,.052,.061,.075,.049);
  ball(head,0xe7b394,side*.398,-.080,.080,.018,.032,.012);
  if(ex===1){
   eyeTrace(eyeInk,[[side*.061,-.026],[side*.101,.014],[side*.138,.032],[side*.175,.016],[side*.209,-.025]],.009);
   eyes.push(null);
  }else if(ex===4){
   const e=storyEye(head,surface,side*.136,-.034,.082,.050,{side,tone:iris,light:irisLight,ink:eyeInk});eyes.push(e);
   eyeTrace(eyeInk,[[side*.062,-.008],[side*.132,.003],[side*.208,-.009]],.0055);
  }else{
   const specs=ex===3?[.085,.096,.000]:ex===5?[.085,.063,-.022]:ex===2?[.085,.080,-.031]:[.088,.086,-.024];
   const e=storyEye(head,surface,side*.136,specs[2],specs[0]*(L.gender==='male'?.95:1),specs[1]*(L.gender==='male'?.91:1),{side,tone:iris,light:irisLight,ink:eyeInk});eyes.push(e);
   if(L.gender==='female'&&ex!==5)eyeTrace(shade(hair,.78),[[side*.193,.018],[side*.211,.035]],.0045);
  }
  const yy=ex===3?.131:ex===1?.110:ex===4?.075:.096;
  const mid=yy+(ex===5?.004:L.gender==='male'?.009:.018),near=yy+(ex===5?-.025:0);
  eyeTrace(shade(hair,.93),[[side*.087,near],[side*.135,mid],[side*.181,yy+.002]],L.gender==='male'?.009:.007);
  // Soft circular orange-coral blush, not a rectangular painted stripe.
  const base=new T.Color(0xffcda9),pink=new T.Color(0xec9e91);
  facePatch(head,surface,side*.229,-.131,.060,.045,(_,v,r)=>base.clone().lerp(pink,(ex===2?.92:ex===1?.84:.70)*(1-T.MathUtils.smoothstep(r,.64,1))),{offset:.007});
 }
 ball(head,0xeab18e,0,-.116,surface(0,-.116)+.005,.040,.029,.027);
 ball(head,0xf8cbb1,-.008,-.107,surface(0,-.116)+.025,.019,.010,.006);
 if(ex===1)coloredMouth(-.194,.072,.032);
 else if(ex===2)traced(mouthInk,[[-.048,-.178],[-.024,-.194],[0,-.199],[.024,-.194],[.048,-.178]],.0052);
 else if(ex===3){facePatch(head,surface,0,-.192,.034,.040,faceColor(0x743e2e),{offset:.011});facePatch(head,surface,0,-.205,.018,.012,faceColor(0xeaa073),{offset:.014});}
 else if(ex===4)traced(mouthInk,[[-.034,-.183],[0,-.197],[.034,-.183]],.005);
 else if(ex===5)traced(mouthInk,[[-.044,-.195],[-.019,-.181],[0,-.183],[.019,-.181],[.044,-.195]],.0055);
 else traced(mouthInk,[[-.060,-.173],[-.036,-.193],[0,-.202],[.036,-.193],[.060,-.173]],.0054);
 // Glasses are independent from hair ornaments and hats. Frames follow the face,
 // with slim side arms and no opaque clear lenses covering the original eyes.
 if(L.glasses){
  const darkLens=L.glasses===3,tone=L.glasses===1?0x916a53:L.glasses===2?0xc69983:0x76544b;
  const rx=darkLens?.118:.104,ry=darkLens?.087:.101,cy=-.026,cz=.445;
  for(const d of [-1,1]){
   const center=d*.138,pts=[];for(let j=0;j<=36;j++){const a=j*Math.PI/18;pts.push([center+rx*Math.cos(a),cy+ry*Math.sin(a),cz-.018*Math.abs(Math.cos(a))]);}line(head,tone,pts,L.glasses===2?.007:.010);
   if(darkLens){ball(head,0x665957,center,cy,cz-.016,rx*.94,ry*.91,.018);const hi=ball(head,0xb6a1a1,center-.026,cy+.034,cz+.005,.031,.010,.004);hi.rotation.z=-.36;}
   line(head,tone,[[d*(.138+rx),cy+.012,cz-.016],[d*.335,.006,.259],[d*.386,-.015,.10]],.008);
  }
  line(head,tone,[[-.036,cy+.009,cz-.013],[0,cy+.041,cz-.004],[.036,cy+.009,cz-.013]],.008);
 }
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
 if(L.hair===3&&!underHat){lock(0,.463,-.18,.182,.174,.166);lock(0,.368,-.18,.149,.036,.151,0,shade(hair,1.044));}
 else if(L.hair===8){
  // Swept-back ponytail, a single smooth curve.
  const lift=underHat?-.15:0;lock(0,.350+lift,-.450,.105,.055,.045,0,0xb995a4);
  strand([[0,.352+lift,-.385],[.032,.27+lift,-.50],[.098,.08+lift,-.58],[.17,-.19,-.49],[.19,-.45,-.35]],.145);
 }else if(L.hair===9){
  // The lower hair stays a flowing curtain; a small ornament keeps the
  // gathered half-up silhouette legible from the back.
  bow(0,.202,-.504,0xc9a0bc);
 }else if(L.hair===10){
  for(const d of [-1,1]){
   lock(d*.365,-.105,-.07,.078,.045,.079,0,0xd5a2a7);
   strand([[d*.365,-.10,-.075],[d*.44,-.225,-.06],[d*.46,-.405,-.015],[d*.405,-.605,.04]],.113);
  }
 }else if(L.hair===17){
  for(const d of [-1,1]){
   strand([[d*.365,.075,-.045],[d*.425,-.10,.02],[d*.462,-.26,.065],[d*.418,-.43,.035],[d*.452,-.57,.078],[d*.390,-.65,.135]],.092,hair,.24);
   strand([[d*.376,-.10,-.22],[d*.453,-.24,-.18],[d*.465,-.41,-.12],[d*.412,-.57,-.12]],.092,hair,.24);
  }
 }else if(L.hair===11&&!underHat){
  for(const d of [-1,1]){
   lock(d*.313,.397,-.16,.16,.163,.155,-d*.15);
   lock(d*.318,.292,-.15,.12,.034,.113,0,0xc7a3b8);
  }
 }

 // Accessories sit above the hair and stay attached while walking.
 const tucked=underHat&&[3,8,10,11,12,13,14].includes(L.hair);
 const hatFit=g(head,0,L.hat===6?.024:tucked?-.022:.012,0);hatFit.scale.set(L.hat===6?1.105:1.08,L.hat===6?1.035:.94,L.hat===6?1.17:1.12);
 const hc=clothesColors[L.hatColor],hd=shade(hc,.82);
 if(L.hat===1){ball(hatFit,hc,0,.41,-.055,.43,.19,.367);cyl(hatFit,hd,0,.33,-.047,.445,.055,.365);for(let i=0;i<16;i++){const a=i*Math.PI/8;ball(hatFit,shade(hc,1.14),Math.sin(a)*.418,.334,Math.cos(a)*.342-.047,.012,.027,.014);}ball(hatFit,0xf5e6cf,0,.60,-.045,.081,.077,.080);}
 if(L.hat===2){const cap=ball(hatFit,hc,-.042,.403,-.040,.452,.145,.390);cap.rotation.z=.09;ball(hatFit,hd,0,.327,-.037,.422,.034,.364);ball(hatFit,hd,-.075,.548,-.06,.019,.027,.019);}
 if(L.hat===3){garment(hatFit,hc,[[.292,.478,.413,0,-.04],[.312,.486,.419,0,-.04],[.350,.440,.384,0,-.04],[.395,.415,.36,0,-.04],[.467,.38,.328,0,-.04],[.518,.30,.266,0,-.04],[.534,.045,.043,0,-.04]],{N:48,power:.95});ball(hatFit,shade(hc,.92),0,.327,-.04,.441,.024,.38);}
 if(L.hat===4){ball(hatFit,hc,0,.385,-.035,.427,.187,.363);cyl(hatFit,hd,0,.32,-.03,.426,.026,.345);const brim=ball(hatFit,hc,0,.285,.382,.348,.025,.315);brim.rotation.x=.16;box(hatFit,0xf6e8d3,0,.411,.303,.095,.059,.013);}
 if(L.hat===5){
  const hat=g(hatFit,0,.29,-.035);const trim=0xfff4df,red=0xb96368;
  garment(hat,red,[[.045,.428,.36],[.13,.40,.34],[.24,.325,.29,.045],[.36,.245,.23,.10],[.46,.15,.16,.17],[.43,.085,.087,.25],[.35,.05,.05,.32]],{power:.94,N:36});
  const rim=ball(hat,trim,0,.052,0,.445,.060,.384);rim.rotation.z=-.045;
  ball(hat,0xfff9eb,.335,.35,-.02,.086,.083,.081);
 }

 if(L.hat===7){
  // Straw sunhat, soft woven crown and continuous broad brim.
  const straw=0xd6b68c,band=hc;
  garment(hatFit,straw,[[.29,.43,.36],[.305,.443,.37],[.36,.414,.35],[.45,.37,.324],[.53,.302,.274],[.583,.17,.15],[.602,.025,.022]],{power:.94,N:48});
  ball(hatFit,straw,0,.296,-.015,.57,.024,.48);cyl(hatFit,band,0,.33,-.022,.435,.032,.366);
  for(let j=0;j<5;j++){const r=.418+j*.029,pts=[];for(let k=0;k<=40;k++){const a=k*Math.PI*2/40;pts.push([Math.sin(a)*r,.320-j*.003,Math.cos(a)*r*.86-.015]);}line(hatFit,shade(straw,.95),pts,.004);}
  const rb=ball(hatFit,band,.36,.349,.095,.104,.045,.035);rb.rotation.z=.36;const rb2=ball(hatFit,band,.48,.338,.095,.095,.043,.035);rb2.rotation.z=-.4;
 }else if(L.hat===8){
  // Generic rounded feline-ear knit cap (no character branding).
  ball(hatFit,hc,0,.415,-.05,.445,.19,.376);cyl(hatFit,hd,0,.333,-.045,.449,.045,.370);
  for(const d of [-1,1]){
   garment(hatFit,hc,[[.475,.13,.12,d*.292,-.06],[.54,.107,.095,d*.300,-.065],[.612,.060,.055,d*.319,-.066],[.652,.008,.009,d*.327,-.065]],{power:.85,N:24});
   const inEar=ball(hatFit,0xf4c2bd,d*.305,.552,.021,.060,.059,.014);inEar.rotation.z=-d*.22;
  }
  for(let i=0;i<20;i++){const a=i*Math.PI/10;ball(hatFit,shade(hc,1.12),Math.sin(a)*.435,.332,Math.cos(a)*.35-.05,.009,.023,.009);}
 }else if(L.hat===9){
  // Soft ribbon bonnet with broad fabric sides, folded brim, chin ties.
  ball(hatFit,hc,0,.355,-.045,.436,.245,.392);
  const brim=ball(hatFit,shade(hc,1.1),0,.303,.095,.453,.045,.376);brim.rotation.x=.10;
  for(const d of [-1,1]){
   const flap=ball(hatFit,hc,d*.359,.153,-.005,.077,.205,.215);flap.rotation.z=-d*.16;
   line(head,shade(hc,.83),[[d*.35,.02,.18],[d*.26,-.22,.25],[d*.035,-.335,.28]],.009);
  }
  const bowL=ball(head,hc,-.065,-.335,.29,.062,.031,.021);bowL.rotation.z=.32;
  const bowR=ball(head,hc,.065,-.335,.29,.062,.031,.021);bowR.rotation.z=-.32;
  ball(head,hd,0,-.335,.307,.024,.024,.020);
 }

 if(L.hat===6||L.hat>=10){
  const geo=hairShell(L.hair,hair,L.gender,0),hp=geo.attributes.position,rayMesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}));
  const ray=new T.Raycaster();
  const nearest=(x,y,z)=>{let best=Infinity,point=[x,y,z];for(let i=0;i<hp.count;i++){const a=hp.getX(i),b=hp.getY(i),c=hp.getZ(i),d=(a-x)**2+(b-y)**2+(c-z)**2;if(d<best){best=d;point=[a,b,c];}}return new T.Vector3(...point);};
  const front=(x,y)=>{for(const dy of [0,.055,.09,.125]){ray.set(new T.Vector3(x,y+dy,1.3),new T.Vector3(0,0,-1));const p=ray.intersectObject(rayMesh,false)[0]?.point;if(p&&p.z>.16)return p;}return nearest(x,.34,.31);};
  const pinAt=(x,y)=>{const p=front(x,y),q=g(head,p.x,p.y,p.z+.013);q.rotation.y=.29;q.rotation.z=-.36;return q;};
  const flower=(p,x,y,scale,tone)=>{for(let j=0;j<5;j++){const a=j*Math.PI*2/5;const petal=ball(p,tone,x+Math.sin(a)*.031*scale,y+Math.cos(a)*.031*scale,.017,.022*scale,.029*scale,.012);petal.rotation.z=-a;}ball(p,0xecc68f,x,y,.032,.013*scale,.013*scale,.008);for(let j=0;j<5;j++){const a=j*Math.PI*2/5;ball(p,0xffe9cf,x+Math.sin(a)*.012*scale,y+Math.cos(a)*.012*scale,.034,.004,.004,.003);}};
  if(L.hat===6){
   const pin=pinAt(.272,.233);box(pin,0xd3a48b,0,0,0,.155,.023,.018);flower(pin,-.045,.008,1.05,0xe6a5b8);flower(pin,.043,-.012,.77,0xf6d3dc);
  }else if(L.hat===10){
   const pin=pinAt(.298,.23);box(pin,hc,0,0,0,.15,.019,.012);for(let i=0;i<4;i++)ball(pin,0xfff1df,(i-1.5)*.033,0,.012,.018,.018,.011);
  }else{
   const arch=[],origin=new T.Vector3(0,.055,.075);for(let i=0;i<=24;i++){const a=.13+ (Math.PI-.26)*i/24,dir=new T.Vector3(Math.cos(a),Math.sin(a),0);ray.set(origin.clone().addScaledVector(dir,1.15),dir.clone().negate());const p=ray.intersectObject(rayMesh,false)[0]?.point||nearest(.43*dir.x,.07+.43*dir.y,.075);p.addScaledVector(dir,.009);arch.push([p.x,p.y,p.z]);}
   const tone=new T.Color(hc).lerp(new T.Color(0xc0a19c),.23).getHex();
   line(head,tone,arch,.012);
   if(L.hat===11){
    // Petite ribbon sitting flush against the front of the upper side hair.
    const q=pinAt(.22,.316);q.rotation.z=-.20;q.rotation.y=.22;
    const loopShape=new T.Shape();loopShape.moveTo(0,0);loopShape.bezierCurveTo(.020,.021,.060,.050,.082,.037);loopShape.quadraticCurveTo(.103,.016,.088,-.020);loopShape.quadraticCurveTo(.076,-.045,.014,-.012);loopShape.lineTo(0,0);
    const loopGeo=new T.ExtrudeGeometry(loopShape,{depth:.008,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:10});
    for(const d of [-1,1]){mesh(q,tone,0,.009,.008,d,1,1,loopGeo);const end=box(q,shade(tone,.91),d*.025,-.027,.006,.037,.053,.012);end.rotation.z=d*.28;line(q,shade(tone,1.1),[[d*.015,.009,.020],[d*.044,.018,.019],[d*.068,.025,.019]],.0025);}
    box(q,shade(tone,.86),0,.006,.024,.031,.030,.021);
   }else{
    const earShape=()=>{const sh=new T.Shape();sh.moveTo(-.080,0);sh.quadraticCurveTo(-.071,.065,-.020,.132);sh.quadraticCurveTo(0,.166,.02,.132);sh.quadraticCurveTo(.072,.064,.080,0);sh.quadraticCurveTo(0,-.022,-.080,0);return new T.ExtrudeGeometry(sh,{depth:.018,bevelEnabled:true,bevelSegments:3,bevelSize:.012,bevelThickness:.011,curveSegments:12}).translate(0,0,-.009);};
    const ears=earShape();
    for(const d of [-1,1]){const pt=arch[d===1?7:17],q=g(head,pt[0],pt[1]-.002,pt[2]);q.rotation.z=-d*.24;q.rotation.y=d*.06;
     mesh(q,tone,0,0,0,1,1,1,ears);mesh(q,0xe7b4b2,0,.018,.022,.65,.64,.35,ears);
     ball(q,tone,0,-.008,0,.081,.019,.036);
    }
   }
  }
  rayMesh.material.dispose();
 }
 // Animal pajamas have soft ears on a matching fabric headband. Other hats may be worn instead.
 if(pajama&&L.hat===0){
  const type=L.outfitStyle-8,inner=0xeab5b2;
  const band=[];for(let i=0;i<=24;i++){const a=-Math.PI*.5+i*Math.PI/24;band.push([Math.sin(a)*.397,.10+Math.cos(a)*.42,-.065]);}line(head,coat,band,.027);
  for(const d of [-1,1]){
   if(type===0){ball(head,coat,d*.307,.536,-.07,.115,.115,.074);ball(head,inner,d*.307,.543,-.019,.066,.067,.021);}
   else if(type===1){const ear=ball(head,coat,d*.23,.638,-.08,.077,.252,.066);ear.rotation.z=-d*.17;const ie=ball(head,inner,d*.235,.659,-.034,.043,.183,.019);ie.rotation.z=-d*.17;}
   else{const shape=new T.Shape();shape.moveTo(-.097,0);shape.quadraticCurveTo(-.052,.125,0,.166);shape.quadraticCurveTo(.055,.125,.097,0);shape.quadraticCurveTo(0,-.037,-.097,0);const geo=new T.ExtrudeGeometry(shape,{depth:.06,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2});const q=g(head,d*.29,.485,-.08);q.rotation.z=-d*.17;mesh(q,coat,0,0,0,1,1,1,geo);mesh(q,inner,0,.012,.059,.63,.64,.18,geo);}
  }
 }
 // Three optional wearable accessories; bags are integrated to the torso or
 // wrist, never detached in walk/sit/lie poses.
 if(L.accessory===1){
  const leather=0xb58e72;line(body,0x9c7358,[[-.18,1.11,.119],[-.10,1.015,.186],[.05,.88,.194],[.23,.75,.119]],.020);
  const bag=box(body,leather,.235,.72,.096,.213,.194,.116);bag.rotation.z=.13;
  const flap=box(body,0xe5c294,.24,.773,.158,.213,.062,.028);flap.rotation.z=.13;
  ball(body,0xf8d58a,.245,.754,.178,.022,.022,.012);for(let i=0;i<4;i++)ball(body,0xf2d8b7,.166+i*.043,.66+i*.005,.157,.016,.006,.005);
 }else if(L.accessory===2){
  line(body,0xcaa978,[[-.092,1.18,.078],[-.073,1.13,.123],[0,1.080,.156],[.073,1.13,.123],[.092,1.18,.078]],.008);
  const b1=ball(body,0xe6a1a8,-.028,1.082,.169,.036,.018,.010);b1.rotation.z=.35;
  const b2=ball(body,0xe6a1a8,.028,1.082,.169,.036,.018,.010);b2.rotation.z=-.35;
  ball(body,0xc97a84,0,1.082,.177,.016,.016,.009);
 }else if(L.accessory===4){
  const tone=0xdca4ad;line(body,0xc29583,[[-.18,1.12,.12],[-.09,1.015,.19],[.06,.88,.20],[.21,.77,.13]],.016);
  const bag=g(body,.237,.733,.119);bag.rotation.z=.12;
  const sh=new T.Shape();sh.moveTo(0,-.099);sh.bezierCurveTo(-.18,.023,-.115,.15,0,.069);sh.bezierCurveTo(.115,.15,.18,.023,0,-.099);
  mesh(bag,tone,0,0,0,1,1,1,new T.ExtrudeGeometry(sh,{depth:.075,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:3}));ball(bag,0xf4d4a7,0,.036,.10,.019,.016,.008);
 }else if(L.accessory===3){
  const arm=arms[0],tone=0xd9b889;
  const tote=box(arm,tone,-.051,-.49,.021,.222,.206,.111);
  for(const d of [-1,1])line(arm,0xa4805a,[[-.13,-.40,.021+d*.036],[-.094,-.318,.021+d*.036],[-.02,-.32,.021+d*.036],[.028,-.40,.021+d*.036]],.012);
  const pocket=box(arm,0xf1d8af,-.051,-.49,.082,.128,.084,.014);
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5;ball(arm,0xe7acb1,-.051+Math.cos(a)*.015,-.49+Math.sin(a)*.015,.095,.012,.012,.004);}ball(arm,0xe7bd78,-.051,-.49,.10,.009,.009,.006);
 }
 // A small ceramic cup follows the right hand while seated. Its group is
 // kept vertical independently from the arm; the sip tilts it briefly.
 const mug=g(arms[1],.058,-.372,.082),mugTone=0xf4e6d6;
 cyl(mug,mugTone,0,.055,0,.076,.105,.070);cyl(mug,0x95694d,0,.111,0,.064,.009,.059);
 const mugHandle=mesh(mug,mugTone,.078,.057,0,.035,.040,.016,new T.TorusGeometry(1,.28,8,16));
 mug.visible=false;const cupInverse=new T.Quaternion();
 if(joinedPants)for(const m of articulatedPants)m.visible=false;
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
 function update(dt,{moving=false,pet=0,sitting=false,wave=false,pose,drinking=false,socialPose='',socialSide=1}={}){
  t+=dt;
  const social=socialPose==='hold'||socialPose==='hug';
  if(social){moving=false;pet=0;sitting=false;wave=false;pose='stand';drinking=false;walking=0;}
  head.position.x=0;head.rotation.y=0;
  for(const arm of arms)arm.scale.set(1,1,1);
  const onMat=pose==='mat',explicit=pose==='stand'||pose==='sit'||pose==='lie'||onMat,seated=pose==='sit'||onMat,lying=pose==='lie';
  const sitTarget=explicit?Number(seated):Number(sitting);
  sit=explicit||priorFurniture?sitTarget:sit+(sitTarget-sit)*Math.min(1,dt*10);priorFurniture=seated||lying;
  walking+=(Number(moving&&!seated&&!lying)-walking)*Math.min(1,dt*12);
  const c=Math.sin(t*10.3),idle=Math.sin(t*2.4);
  if(joinedPants){
   const flexing=seated||lying||walking>.045||sit>.025||pet>.02;
   joinedPants.visible=!flexing;for(const mesh of articulatedPants)mesh.visible=flexing;
  }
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
   else if(seated){legs[j].rotation.x=onMat?-1.55:-1.46;legs[j].rotation.z=d*(onMat?.13:.032);flexKnee(legs[j],onMat?.12:1.40);arms[j].rotation.x=-.57;arms[j].rotation.z=d*.035;}
   else{legs[j].rotation.x=c*d*(skirt?.42:.59)*walking-1.17*sit-.68*pet;legs[j].rotation.z=0;flexKnee(legs[j],0);arms[j].rotation.x=-c*d*.55*walking-(j?1.25:.42)*pet;arms[j].rotation.z=d*(.17+(wave&&j?.85+.16*Math.sin(t*8):0));}
   const blink=t%4.8;if(eyes[j])eyes[j].scale.y=blink<.115?Math.max(.08,Math.abs(blink-.057)/.057):1;
  }
  if(social){
   // Social actions use matched server poses. The hold reaches exactly
   // halfway across the 1.05-unit spacing; the embrace extends both
   // sleeves gently around the partner with heads turned cheek-to-cheek.
   body.position.y=0;body.rotation.x=body.rotation.z=0;
   head.rotation.x=0;head.rotation.z=0;
   if(socialPose==='hold'){
    const side=socialSide<0?-1:1,j=side<0?0:1;
    arms[j].rotation.x=-.10;arms[j].rotation.z=side*.99;
    head.rotation.z=-side*.045;
   }else{
    head.position.x=.075;head.position.z=-.075;
    head.rotation.y=.58;head.rotation.z=-.055;
    for(let j=0;j<2;j++){
     const d=j?1:-1;
     arms[j].position.z=.045;
     arms[j].rotation.x=-1.43;arms[j].rotation.z=d*.14;
     arms[j].scale.set(1,1.30,1);
    }
   }
  }
  mug.visible=drinking&&(seated||sitting)&&!lying;
  if(mug.visible){
   const phase=(1-Math.cos(t*Math.PI*.78))*.5,sip=T.MathUtils.smoothstep(phase,.18,.92);
   arms[1].rotation.x=-.84-1.55*sip;arms[1].rotation.z=-.10-.39*sip;
   cupInverse.copy(arms[1].quaternion).invert();mug.quaternion.copy(cupInverse);
   mug.rotateX(-.40*sip);head.rotation.x=.035+.09*sip;
  }
 }
 return {root,head,update,look:L};
}
