import * as T from './vendor/three.module.min.js';
import {storyEye} from './face-detail.js';
const sphereG=new T.SphereGeometry(1,36,24);
const faceG=new T.SphereGeometry(1,48,32);
const faceWidth=y=>1+.046*Math.exp(-((y+.18)**2)/.55);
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
export const hairNames=['가르마 숏컷','앞머리 단발','긴 생머리','올림 머리','내추럴 댄디','부드러운 쉐도우펌','보브 단발','긴 웨이브','포니테일','반묶음','양갈래','양쪽 번'];
export const hairColors=[0x3c2b25,0x28262b,0x86563b,0xc68842,0xdab879,0xaf788c,0x82728f,0x94694e];
export const clothesColors=[0xf2ead9,0x7da996,0x8aaacb,0xda9cae,0xd5aa66,0x978ab8,0xa48a7d,0x424b61];
export const bottomColors=[0x334b75,0x47556a,0xaebbd0,0xc6ad8f,0x636c53,0xa27f95,0x6d5145,0xe6dfd2];
export const outfitNames=['상의·하의 조합','꽃무늬 원피스','데님 멜빵바지','멜빵 원피스'];
export const hatNames=['착용 안 함','니트 비니','베레모','버킷햇','야구 모자'];
export const defaultLook={outfitStyle:0,hat:0,hatColor:2,gender:'female',hair:1,hairColor:3,top:0,topColor:0,bottom:0,bottomColor:0};
export function safeLook(p={}){
 p=p||{};const i=(k,max,d)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=max?p[k]:d;
 const migratedTop=Number.isInteger(p.outfit)?[1,0,2][p.outfit]??0:0;
 const migratedColor=Number.isInteger(p.color)?[1,2,3,4,5,6][p.color]??0:0;
 return {gender:p.gender==='male'?'male':'female',hair:i('hair',11,1),hairColor:i('hairColor',7,3),top:i('top',7,migratedTop),topColor:i('topColor',7,migratedColor),bottom:i('bottom',6,p.outfit===1&&p.gender!=='male'?3:0),bottomColor:i('bottomColor',7,0),outfitStyle:i('outfitStyle',3,0),hat:i('hat',4,0),hatColor:i('hatColor',7,2)};
}
export function avatar(input){
 const L=safeLook(input),dress=L.outfitStyle===1||L.outfitStyle===3,overalls=L.outfitStyle===2,hair=hairColors[L.hairColor],coat=clothesColors[L.topColor],pants=bottomColors[L.bottomColor];
 const skin=0xffd1ac,blush=0xeaa18d,ink=0x51342f,light=shade(coat,1.12),dark=shade(coat,.83);
 const root=g(null),body=g(root),head=g(body,0,1.595,.022),arms=[],legs=[],eyes=[];head.scale.setScalar(1.13);
 shadow(root,0,.02,.37,.24);
 // A smooth jacket/sweater torso, with a broad round head and little sneakers.
 ball(body,coat,0,.93,0,.245,.286,.180);box(body,coat,0,.765,.005,.47,.20,.32);
 const skirt=dress||(!overalls&&[3,4,6].includes(L.bottom)),short=!L.outfitStyle&&L.bottom===2,wide=!L.outfitStyle&&L.bottom===1,skirtColor=L.outfitStyle===1?coat:pants;
 if(skirt){
  const long=L.bottom===6&&!dress;const lower=mesh(body,skirtColor,0,long?.54:.615,.015,dress?.32:.305,long?.48:.34,.25,skirtG);
  for(let i=0;i<12;i++){const x=Math.sin(i*Math.PI/6),z=Math.cos(i*Math.PI/6);const m=box(body,shade(skirtColor,i%2?.94:1.05),x*.251,.56,z*.19,.048,.30,.025);m.rotation.y=i*Math.PI/6;}
  if(L.bottom===4&&!dress){for(let i=0;i<3;i++)cyl(body,shade(pants,.76),0,.51+i*.093,.015,.30-i*.032,.016,.228-i*.02);for(let i=0;i<10;i++){const t=i*Math.PI/5,c=box(body,0xb9a7a2,Math.sin(t)*.26,.59,Math.cos(t)*.205,.021,.29,.021);c.rotation.y=t;}}
 }
 for(const side of [-1,1]){
  const leg=g(body,side*.127,.65,.008);
  // Jeans have a leg seam, slacks are looser, shorts expose the knee.
  const legColor=skirt?skin:pants;
  if(short||skirt){
   if(short)box(leg,pants,0,-.12,0,.202,.263,.195);
   else ball(leg,skin,0,-.13,0,.076,.16,.083);
   ball(leg,skin,0,-.325,.006,.077,.172,.077);if(short)box(leg,shade(pants,1.12),0,-.24,.006,.197,.044,.194);
  }else{
   box(leg,pants,0,-.226,0,wide?.227:.194,.476,wide?.210:.183);
   if(L.bottom===5&&!overalls){box(leg,shade(pants,.82),0,-.43,.001,.17,.072,.174);}if(L.bottom===0||overalls){line(leg,shade(pants,1.23),[[side*.077,-.033,.067],[side*.077,-.225,.089],[side*.067,-.435,.065]],.005);box(leg,shade(pants,1.14),0,-.438,.001,.187,.037,.18);}
   if(wide)line(leg,shade(pants,1.09),[[0,-.09,.103],[0,-.30,.106],[0,-.43,.093]],.006);
  }
  box(leg,0xf3efe5,0,-.466,.005,.175,.07,.172);ball(leg,0xf7f2e8,0,-.511,.055,.116,.093,.154);box(leg,0xd9d8d3,0,-.555,.064,.221,.055,.279);
  for(let i=0;i<3;i++)box(leg,0xb6b4ad,0,-.470-i*.008,.10+i*.025,.088,.010,.011);
  legs.push(leg);
  const arm=g(body,side*.226,1.05,0);arm.rotation.z=side*.17;arms.push(arm);
  if(L.top===3||L.top===6||L.outfitStyle===1){ball(arm,coat,side*.035,-.082,0,.094,.101,.090);ball(arm,skin,side*.052,-.226,.005,.069,.142,.072);}
  else{ball(arm,coat,side*.035,-.155,0,.084,.17,.082);ball(arm,dark,side*.050,-.289,.007,.074,.046,.073);if(L.top===0)for(let k=0;k<3;k++)line(arm,light,[[side*(.01+k*.025),-.045,.073],[side*(.035+k*.025),-.165,.078],[side*(.045+k*.025),-.252,.075]],.007);if(L.top===5)for(let k=0;k<3;k++)box(arm,light,side*.040,-.09-k*.062,.071,.144,.026,.027);}
  ball(arm,skin,side*.05,-.356,.020,.077,.084,.070);
 }
 ball(body,skin,0,1.195,0,.106,.122,.106);
 if(dress||overalls){
  if(L.outfitStyle===1){
   cyl(body,shade(coat,.87),0,.758,0,.248,.055,.178);
   for(const d of [-1,1]){ball(body,0xfff0de,d*.088,1.111,.147,.089,.041,.042);for(let j=0;j<3;j++){const xx=d*(.085+j*.055);ball(body,0xf3e4cb,xx,.59+(j%2)*.07,.243,.024,.022,.014);ball(body,0xeab56b,xx,.59+(j%2)*.07,.254,.010,.010,.010);}}
  }else{
   box(body,pants,0,.918,.151,.33,.32,.078);box(body,shade(pants,1.14),0,.91,.202,.17,.12,.031);
   for(const d of [-1,1]){const strap=box(body,pants,d*.139,1.08,.144,.071,.225,.055);strap.rotation.z=d*.10;ball(body,0xeecb91,d*.128,.989,.205,.021,.021,.012);box(body,pants,d*.125,1.06,-.145,.067,.24,.055);}
   box(body,pants,0,.735,.002,.49,.23,.36);
  }
 }else if(L.top===6){
  for(const d of [-1,1]){const collar=box(body,0xfff1e2,d*.07,1.12,.15,.135,.085,.045);collar.rotation.z=-d*.48;}
  for(let j=0;j<4;j++)ball(body,0xd2aa86,0,1.02-j*.07,.185,.013,.013,.010);
 }else if(L.top===7){
  box(body,shade(coat,.77),0,.95,.18,.032,.39,.025);box(body,0xe1cb9e,0,1.04,.202,.035,.064,.022);
  for(const d of [-1,1])box(body,light,d*.14,.84,.16,.10,.075,.042);
 }else if(L.top===0){
  // Soft cable-knit sweater: ribbed hems and raised vertical braided texture.
  cyl(body,dark,0,.721,0,.224,.07,.162);cyl(body,dark,0,1.145,0,.124,.075,.101);
  for(let k=0;k<7;k++){let x=(k-3)*.061;const pt=[];for(let j=0;j<10;j++){let y=.78+j*.034;pt.push([x+Math.sin(j*1.5)*.011,y,.172*Math.sqrt(Math.max(.20,1-(x/.26)**2))+.006]);}line(body,light,pt,.009);}
 }else if(L.top===1){
  for(const side of [-1,1]){const m=box(body,0xf9efdc,side*.077,1.111,.143,.135,.075,.06);m.rotation.z=-side*.40;box(body,dark,side*.13,.827,.150,.111,.086,.045);}
  box(body,dark,0,.93,.177,.027,.36,.025);for(let i=0;i<4;i++)ball(body,0xd8b783,0,1.047-i*.077,.199,.017,.018,.012);
 }else if(L.top===2){
  ball(body,dark,0,1.142,-.111,.215,.126,.117);ball(body,coat,0,1.147,-.093,.172,.094,.09);
  box(body,dark,0,.822,.17,.285,.112,.052);for(const d of [-1,1])line(body,0xf3e4cd,[[d*.052,1.134,.152],[d*.04,1.03,.183],[d*.065,.965,.181]],.009);
 }else if(L.top===3){
  cyl(body,dark,0,1.139,0,.123,.045,.10);box(body,light,-.11,.985,.164,.085,.066,.025);
 }else if(L.top===4){
  box(body,shade(coat,1.22),0,.94,.182,.059,.36,.027);
  for(const d of [-1,1]){const m=box(body,light,d*.079,1.112,.151,.13,.082,.05);m.rotation.z=-d*.50;box(body,light,d*.131,.986,.153,.123,.078,.027);box(body,dark,d*.13,.957,.18,.116,.017,.013);ball(body,0xe6c68d,d*.13,.974,.184,.016,.016,.011);}
 }else{
  for(let i=0;i<5;i++)box(body,i%2?dark:light,0,.807+i*.065,.176,.435-(i===4?.06:0),.032,.027);
  cyl(body,dark,0,1.136,0,.126,.05,.105);
 }
 // Round storybook doll: broad cheeks, compact chin, sculpted flowing hair.
 ball(head,shade(hair,.86),0,.013,-.122,.426,.420,.322);
 ball(head,hair,0,.155,-.066,.439,.336,.345);
 const face=new T.Mesh(faceG,faceMat);face.position.set(0,-.038,.083);face.scale.set(.415,.361,.324);head.add(face);
 const surface=(x,y)=>{const yy=(y+.038)/.361,xx=x/(.415*faceWidth(yy));return .083+.324*Math.sqrt(Math.max(.014,1-xx*xx-yy*yy))*faceDepth(yy);};
 const traced=(c,pts,r)=>line(head,c,pts.map(([x,y])=>[x,y,surface(x,y)+.008]),r);
 for(const side of [-1,1]){
  ball(head,skin,side*.376,-.099,.045,.061,.071,.045);
  ball(head,0xf1a88d,side*.405,-.099,.076,.022,.035,.011);
  const e=storyEye(head,surface,side*.150,-.029,.092,.086,{side,tone:0x764b37,light:0xc09270,ink:0x482b25});eyes.push(e);
  traced(shade(hair,.93),[[side*.10,.097],[side*.142,.119],[side*.188,.111]],.009);
  if(L.gender==='female')traced(shade(hair,.78),[[side*.202,.011],[side*.226,.028]],.006);
 }
 ball(head,0xf4b994,0,-.117,surface(0,-.117),.019,.016,.013);
 traced(0xa24d40,[[-.043,-.177],[-.021,-.191],[0,-.195],[.021,-.191],[.043,-.177]],.007);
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
 let t=0,walking=0,sit=0;
 function update(dt,{moving=false,pet=0,sitting=false,wave=false}={}){
  t+=dt;walking+=(Number(moving)-walking)*Math.min(1,dt*12);sit+=(Number(sitting)-sit)*Math.min(1,dt*10);
  const c=Math.sin(t*10.3),idle=Math.sin(t*2.4);
  body.position.y=Math.abs(c)*.035*walking+idle*.004-.25*sit-.30*pet;body.rotation.x=.09*walking+.28*pet;
  head.rotation.z=.018*idle;head.rotation.x=-.06*walking+.08*pet;
  for(let j=0;j<2;j++){let d=j?1:-1;legs[j].rotation.x=c*d*.59*walking-1.17*sit-.68*pet;arms[j].rotation.x=-c*d*.55*walking-(j?1.25:.42)*pet;arms[j].rotation.z=d*(.17+(wave&&j?.85+.16*Math.sin(t*8):0));const blink=t%4.8;eyes[j].scale.y=blink<.115?Math.max(.08,Math.abs(blink-.057)/.057):1;}
 }
 return {root,update,look:L};
}
