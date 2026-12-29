// Pastel village additions. Shared world geometry and interaction helpers keep styling consistent.
const SAND=0xeecb8e,CREAM=0xfff0db,WOOD=0xbd9978,TEAL=0x83bab4,PINK=0xd8a4b1;
const pastryTones=[0xd6a374,0xe5ba84,0xf0d2a1,0xc7906d];
function shell(p,h,x,y,z,tone=0xeeada9,scale=1,rotation=0){
 const q=h.group(p,x,y,z);q.rotation.y=rotation;q.scale.setScalar(scale);
 h.ball(q,0xc18c78,0,.04,.035,.35,.08,.27);
 for(let i=0;i<7;i++){const a=(i-3)*.24;const m=h.ball(q,i%2?tone:0xffdfcb,Math.sin(a)*.125,.075,-Math.cos(a)*.10,.11,.10,.29);m.rotation.y=-a;}
 h.ball(q,0xf6ccba,0,.067,.12,.18,.07,.10);return q;
}
function starfish(p,h,x,y,z,s,tone=0xe2a68b){
 const q=h.group(p,x,y,z);q.scale.setScalar(s);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const m=h.ball(q,tone,Math.sin(a)*.13,.045,Math.cos(a)*.13,.12,.08,.26);m.rotation.y=a;}h.ball(q,tone,0,.06,0,.19,.10,.19);return q;
}
function beachPalm(p,h,x,z,scale=1){
 const q=h.group(p,x,0,z);q.scale.setScalar(scale);
 for(let j=0;j<8;j++){const t=j/7;h.round(q,j%2?0xbf9873:0xd2ad83,.43*t,.18+j*.28,0,.29-j*.012,.31,.29-j*.012);}
 for(let j=0;j<7;j++){const a=j*2*Math.PI/7;const leaf=h.ball(q,[0x9fb987,0x82ae83,0x75a48f][j%3],.43+Math.sin(a)*.64,2.32+Math.sin(j)*.07,Math.cos(a)*.64,.48,.13,1.58);leaf.rotation.y=a;leaf.rotation.x=.29;}
 for(let i=0;i<3;i++)h.ball(q,0xb08b69,.43+Math.sin(i*2.1)*.15,2.15,Math.cos(i*2.1)*.15,.22,.25,.21);
}
function parasol(p,h,x,z,colorA,colorB){
 const q=h.group(p,x,0,z);h.round(q,WOOD,0,1.40,0,.10,2.79,.10);
 for(let k=0;k<8;k++){const a=k*Math.PI/4;const v=h.ball(q,k%2?colorA:colorB,Math.sin(a)*.46,2.69,Math.cos(a)*.46,.64,.18,1.22);v.rotation.y=a;v.rotation.x=.16;}
 h.ball(q,CREAM,0,2.83,0,.31,.16,.31);
}
function bench(p,h,x,z,tone){
 const q=h.group(p,x,0,z);
 h.cushion(q,tone,0,.55,0,1.66,.17,.63);h.cushion(q,tone,0,.95,-.28,1.66,.62,.13);
 for(const x of [-.65,.65]){h.round(q,WOOD,x,.27,.21,.11,.50,.11);h.round(q,WOOD,x,.27,-.23,.11,.50,.11);}
 return q;
}
function kiosk(p,h,x,z,tone){
 const q=h.group(p,x,0,z);
 h.cushion(q,tone,0,.65,0,2.05,1.26,.96);h.cushion(q,CREAM,0,1.33,0,2.24,.17,1.12);
 for(const a of [-.91,.91]){h.round(q,WOOD,a,1.91,-.31,.10,1.15,.10);h.round(q,WOOD,a,1.91,.31,.10,1.15,.10);}
 for(let j=0;j<8;j++){h.cushion(q,j%2?tone:CREAM,(j-3.5)*.27,2.49,0,.28,.16,1.27);h.ball(q,j%2?tone:CREAM,(j-3.5)*.27,2.39,.65,.29,.25,.16);}
 for(let i=0;i<2;i++)h.cushion(q,0xf1dbb6,(i-.5)*.92,.68,.50,.81,.72,.09);
 h.star(q,0,.76,.57,.26);
 return q;
}
export function buildBeach(scene,h){
 const {box,ball,round,cone,cushion,group,bend,star,obstacle,spot,JOBS}=h;
 box(scene,SAND,0,-.13,0,42,.24,38);
 // Layered shore, turquoise horizon and white gentle wave crests.
 box(scene,0x5faebf,0,.025,-16.4,90,.10,24.2);
 box(scene,0x80c9c5,0,.09,-5.90,90,.035,3.35);
 box(scene,0xb9dfd1,0,.114,-4.77,90,.025,1.02);
 for(let i=0;i<38;i++){const x=-19+i*1.04,z=-4.37+Math.sin(i*.72)*.19;ball(scene,0xfff2dd,x,.139,z,1.28,.026,.24);if(i%2===0)ball(scene,0xd8eee1,x,.142,z-.81,.86,.023,.16);}
 for(let i=0;i<18;i++){const x=-12+i*1.41;ball(scene,0xa6d5d7,x,.143,-8.6+(i%4)*.22,1.08,.019,.15);}
 // Block water, not dry sand; walking spans the entire sandy front.
 for(let x=-8;x<=8;x+=.95)obstacle(x,-5.36,.93);
 for(const [x,z,s] of [[-6.35,-2.05,1.13],[7.65,-1.85,1.0],[-8.4,5.8,.91],[7.4,4.8,.88]]){beachPalm(scene,h,x,z,s);if(Math.abs(x)<7.25)obstacle(x,z,.33);}
 // Shell patch, laid out as collectible motifs rather than an obstructive high prop.
 const sx=-3.1,sz=0;
 ball(scene,0xe7c89e,sx,.025,sz,2.5,.03,1.88);
 for(let j=0;j<11;j++){const a=j*2.399,r=.15+(j%4)*.26;shell(scene,h,sx+Math.sin(a)*r,.043,sz+Math.cos(a)*r,[PINK,0xe9bc91,0xaabfd0][j%3],.75+(j%3)*.15,a);}
 starfish(scene,h,sx-.87,.045,sz+.42,1.15);
 starfish(scene,h,sx+.72,.045,sz-.42,.8,0xe4ba8f);
 // Little pink crab and woven shell basket mark the new route game, without blocking the path.
 const crab=group(scene,sx+.12,.06,sz+.05);ball(crab,0xea9b8c,0,.23,0,.61,.31,.48);
 for(const sign of [-1,1]){bend(crab,0xd98c7c,[sign*.21,.24,.0],[sign*.43,.21,.08],.045);ball(crab,0xe68e83,sign*.46,.23,.09,.22,.18,.19);round(crab,0xe0a091,sign*.13,.38,.02,.05,.14,.05);ball(crab,0xfff3df,sign*.13,.46,.03,.13,.14,.13);ball(crab,0x4b4038,sign*.13,.47,.086,.055,.065,.035);}
 round(scene,0xc7a17c,sx+.88,.20,sz+.20,.50,.37,.40);round(scene,0xf2d7af,sx+.88,.40,sz+.20,.54,.07,.44);bend(scene,WOOD,[sx+.66,.40,sz+.20],[sx+.88,.63,sz+.20],.035);bend(scene,WOOD,[sx+.88,.63,sz+.20],[sx+1.10,.40,sz+.20],.035);
 shell(scene,h,sx+.85,.44,sz+.18,PINK,.9,.3);
 const crabSpot=spot('shell-collect','아기 게의 조개 배달',sx,sz,.98,1.7,'게임하기');crabSpot.job='beachCrab';
 // Driftwood stepping path towards the sea and pastel striped beach towels.
 for(let j=0;j<9;j++){const z=4.1-j*.92,x=.38+.28*Math.sin(j*.6);ball(scene,j%2?0xcba37c:0xe7c39a,x,.045,z,.83,.08,.51);}
 const xx=JOBS?.beach?.x??2.5,zz=JOBS?.beach?.z??-2.8;
 const work=h.table(scene,xx,zz,1.98);
 for(let j=0;j<3;j++){const a=(j-1)*.55;round(work,[0xb6d7c1,0xe4bac4,0xedd1a6][j],a,1.02,0,.49,.11,.52);shell(work,h,a,1.10,0,[PINK,CREAM,0xadc8d0][j],.93,j);}
 obstacle(xx,zz,.88);const sp=spot('job:beach','조개 찾기 미니게임',xx,zz,1.38,JOBS?.beach?.range??1.65,'일하기');sp.job='beach';
 const booth=kiosk(scene,h,4,2.4,TEAL);for(let j=0;j<3;j++)shell(booth,h,(j-1)*.51,1.42,.04,[PINK,CREAM,0xadc8d0][j],.9,j);
 obstacle(4,2.4,.93);spot('shell-exchange','조개 교환소',4,2.4,1.65,1.8,'교환하기');
 // Open-front seaside bench: the parasol is a separate little beach
 // lounge beside it, instead of occupying the camera ray in front of a rider.
 // Keep the same seat, exit, interaction and obstacle coordinates.
 bench(scene,h,-5.1,2.05,0xd9b3a0);obstacle(-5.1,2.05,.65);
 spot('beach-bench','바닷가 벤치',-5.1,2.05,1.35,1.55,'앉기');
 const mat=(x,z,tone,id)=>{h.runner(scene,x,z+.22,1.65,1.80,tone,CREAM);
  for(const side of [-1,1])for(let i=0;i<9;i++)round(scene,CREAM,x+(i-4)*.17,.046,z+.22+side*.92,.045,.035,.10);
  cushion(scene,tone,x,.105,z,.83,.14,.63);cushion(scene,0xffedda,x,.175,z,.75,.035,.56);
  spot(id,'파라솔 돗자리',x,z,.24,1.42,'앉아 쉬기');
 };
 mat(-3.65,-2.53,0xd5a9b0,'beach-mat-pink');parasol(scene,h,-3.65,-3.41,PINK,CREAM);obstacle(-3.65,-3.41,.09);
 mat(5.90,-.15,0xa8c3cd,'beach-mat-blue');parasol(scene,h,5.90,-1.02,0xa0bbd4,CREAM);obstacle(5.90,-1.02,.09);
 shell(scene,h,-4.29,.07,-2.31,0xeebdb2,.65,.25);starfish(scene,h,-3.03,.06,-2.12,.52,0xe2a68b);
 // Picnic basket, towel and little summer drinks under the right parasol.
 const picnic=group(scene,6.88,0,.35);cushion(picnic,0xc59470,0,.25,0,.76,.45,.62);cushion(picnic,0xf1ca98,0,.47,0,.82,.095,.67);bend(picnic,WOOD,[-.30,.51,0],[0,.79,0],.045);bend(picnic,WOOD,[0,.79,0],[.30,.51,0],.045);
 for(let j=0;j<2;j++){round(scene,j?0xe9aa9e:0xa6cabc,6.30+j*.32,.20,.94,.22,.30,.22);round(scene,CREAM,6.30+j*.32,.35,.94,.21,.04,.21);bend(scene,0xd9b0a9,[6.30+j*.32,.38,.94],[6.38+j*.32,.56,.94],.018);}
 obstacle(6.88,.35,.41);
 // Wooden boardwalk and corner beach grass, low details keep the center route open.
 for(let j=0;j<8;j++){cushion(scene,j%2?0xc6a17a:0xd4ae83,-.73+j*.27,.08,-3.83,.25,.12,.78);}
 for(const [x,z] of [[-6.7,-3.8],[-6.75,1.08],[6.6,-3.8],[6.8,3.95]]){ball(scene,0xd9bb86,x,.075,z,.94,.15,.59);for(let j=-2;j<=2;j++){const a=ball(scene,0x96b58b,x+j*.11,.31,z,.10,.53,.16);a.rotation.z=j*.19;}for(let j=0;j<3;j++)shell(scene,h,x+.31+j*.08,.075,z+.29,0xe8b6a0,.53,j*.8);}
 for(let j=0;j<8;j++){const x=-7.4+j*2.12,z=5.6;const q=ball(scene,0xe2c79c,x,.045,z,.52,.095,.31);q.rotation.y=j*.7;starfish(scene,h,x+.29,.06,z-.18,.54,j%2?PINK:0xf6c493);}
 // Small lighthouse and distant sailboat create a storybook horizon.
 const l=group(scene,-7.8,0,-7.6);round(l,0xf2e4cc,0,.86,0,1.22,1.72,1.22);round(l,0xefc5b5,0,2.0,0,.91,.74,.91);round(l,CREAM,0,2.55,0,.69,.51,.69);round(l,0xa8c5c1,0,2.84,0,.82,.12,.82);cone(l,0xd7a5a9,0,3.1,0,.95,.46,.95);ball(l,0xffe5aa,0,2.53,.26,.19,.28,.17,.45);
 const boat=group(scene,3.9,.19,-7.5);cushion(boat,0xc69577,0,.14,0,1.42,.26,.48);cushion(boat,0xf4dec5,0,.28,0,1.32,.11,.52);round(boat,WOOD,-.16,.86,0,.067,1.55,.067);
 const sailGeo=new h.T.BufferGeometry();sailGeo.setAttribute('position',new h.T.Float32BufferAttribute([-.10,.38,.035,.76,.38,.035,-.10,1.54,.035],3));sailGeo.computeVertexNormals();const sail=new h.T.Mesh(sailGeo,new h.T.MeshStandardMaterial({color:0xffeaca,side:h.T.DoubleSide,roughness:.85}));boat.add(sail);
 const jibGeo=new h.T.BufferGeometry();jibGeo.setAttribute('position',new h.T.Float32BufferAttribute([-.25,.40,.04,-.79,.40,.04,-.25,1.27,.04],3));jibGeo.computeVertexNormals();boat.add(new h.T.Mesh(jibGeo,new h.T.MeshStandardMaterial({color:0xefa9b0,side:h.T.DoubleSide,roughness:.85})));boat.traverse(o=>o.userData.animated=true);
 const waves=[];for(let i=0;i<12;i++){const x=(i-5.5)*1.21,z=-4.63-(i%3)*.36;const q=ball(scene,0xffefd3,x,.158,z,.86,.034,.10);q.userData.animated=true;waves.push({q,z,x});}
 return {update(now=Date.now()){const time=now/1000;boat.position.y=.19+.035*Math.sin(time*1.5);boat.rotation.z=.045*Math.sin(time*.8);for(const [i,w] of waves.entries()){w.q.position.z=w.z+.13*Math.sin(time*1.1+i*.57);w.q.scale.x=.86+.15*Math.sin(time*1.4+i);}}};
}
function loaf(p,h,x,y,z,i=0,scale=1){
 const q=h.group(p,x,y,z);q.scale.setScalar(scale);q.rotation.y=(i%3-1)*.16;
 h.ball(q,pastryTones[i%4],0,.19,0,.60,.35,.43);
 for(let j=0;j<3;j++){const m=h.cushion(q,0xf8dcb0,(j-1)*.13,.34,0,.062,.012,.28);m.rotation.y=-.37;}
 return q;
}
function sweet(p,h,x,y,z,i=0,scale=1){
 const q=h.group(p,x,y,z);q.scale.setScalar(scale);
 if(i%3===0){h.round(q,0xd4a27b,0,.09,0,.36,.17,.36);h.round(q,0xf3ccd3,0,.23,0,.38,.11,.38);h.ball(q,0xf4e3cc,0,.316,0,.31,.16,.31);h.ball(q,0xd68c96,0,.41,0,.13,.14,.13);}
 else if(i%3===1){h.round(q,0xc89572,0,.10,0,.37,.2,.37);h.ball(q,0xf0b9b1,0,.23,0,.39,.18,.39);h.ball(q,0xffeed0,0,.32,0,.12,.10,.12);}
 else {for(let j=0;j<5;j++){const a=(j-2)*.38;const m=h.ball(q,pastryTones[j%4],Math.sin(a)*.16,.14,Math.cos(a)*.10,.17,.24,.24);m.rotation.y=-a;}}
 return q;
}
export function buildBakery(scene,h){
 const {box,ball,round,cone,cushion,group,bend,star,spot,obstacle,runner,stainedWindow,roomPlant,JOBS}=h;
 box(scene,0xe0c2a1,0,-.11,0,19,.2,16);
 for(let z=-6;z<=6;z+=.82)for(let x=-8;x<=8;x+=.82){const i=Math.round((x+8)/.82)+Math.round((z+6)/.82);box(scene,i%2?0xf0d7b4:0xdcb895,x,.008,z,.795,.018,.795);}
 box(scene,0xe8c1b5,0,1.83,-6.8,17,3.66,.18);box(scene,0xcda68a,0,.19,-6.66,17,.35,.13);
 for(const x of [-4.7,4.7]){
  stainedWindow(scene,x,2.24,-6.64,2.22,1.83,0xbd9d84,true);
  for(const side of [-1,1])for(let j=0;j<3;j++)cushion(scene,0xdeb5bd,x+side*(1.14-j*.10),2.26,-6.41,.14,1.78,.15);
  cushion(scene,CREAM,x,1.24,-6.46,2.49,.14,.39);
 }
 for(const side of [-1,1]){box(scene,0xf0d5c1,side*8.25,.68,-1.6,.15,1.34,10.8);box(scene,0xbb9d81,side*8.17,.13,-1.6,.22,.23,10.8);roomPlant(scene,side*6.78,3.45,2);obstacle(side*6.78,3.45,.43);}
 // Main bakery awning, round detail, working counter, warm lit oven.
 const cx=JOBS?.bakery?.x??0,cz=JOBS?.bakery?.z??-3.65;
 const q=group(scene,cx,0,cz-.25);cushion(q,0xcd9294,0,.60,0,4.45,1.13,1.07);cushion(q,CREAM,0,1.24,0,4.63,.17,1.25);
 for(let j=0;j<3;j++){const x=(j-1)*1.36;cushion(q,0xf8e3ce,x,.59,.55,1.17,.79,.10);star(q,x,.59,.63,.18);obstacle(cx+x,cz-.25,.70);}
 for(let j=0;j<5;j++){const x=(j-2)*.70;round(q,0xffedd3,x,1.37,.10,.59,.08,.51);sweet(q,h,x,1.42,.10,j,1.13);}
 const job=spot('job:bakery','베이커리 반죽 작업대',cx,cz,1.80,JOBS?.bakery?.range??2.0,'일하기');job.job='bakery';
 const oven=group(scene,0,0,-5.80);cushion(oven,0xb6b5bc,0,.82,0,2.35,1.52,.74);cushion(oven,0xf1dcc2,0,.76,.41,1.92,1.19,.13);cushion(oven,0x956e64,0,.83,.49,1.42,.73,.13);h.round(oven,0xf9cb91,0,.68,.57,.91,.085,.30,.30);for(let j=0;j<3;j++)ball(oven,0xdcaa77,(j-1)*.29,.79,.58,.24,.21,.10);bend(oven,0x997f73,[-.65,1.32,.46],[.65,1.32,.46],.045);
 obstacle(0,-5.80,.96);
 // Wooden pastry display shelves and individually sculpted loaves.
 for(const side of [-1,1]){const x=side*4.36,z=-4.92,sh=group(scene,x,0,z);
  cushion(sh,0xc3a084,0,1.03,0,2.48,2.05,.72);cushion(sh,0xf1d5b5,0,1.15,.34,2.38,1.87,.11);
  for(let row=0;row<3;row++){const y=.32+row*.57;cushion(sh,0xb99070,0,y,.37,2.36,.10,.56);for(let j=0;j<4;j++){const a=(j-1.5)*.52;if(side<0)loaf(sh,h,a,y+.06,.38,row+j,.72);else sweet(sh,h,a,y+.06,.38,row+j,.83);}}
  obstacle(x,z,1.12);
  cushion(sh,side<0?0xc4d1ae:0xdfb9c8,0,2.11,.04,2.52,.18,.90);
 }
 // Dough preparation counter: marble worktop, a flour bowl, rolled dough and rolling pin.
 const prep=group(scene,-4.8,0,-2.2);cushion(prep,0xb4c7ae,0,.57,0,2.15,1.12,1.03);cushion(prep,CREAM,0,1.16,0,2.30,.15,1.20);
 cushion(prep,0xe9ddd0,0,.56,.54,1.78,.75,.075);cushion(prep,0xc0a687,0,.58,.60,.10,.10,.055);
 const dough=ball(prep,0xf3d2a5,.32,1.27,.07,.62,.12,.37);dough.rotation.y=.15;
 const pin=group(prep,.23,1.40,.24);pin.rotation.y=.31;const roll=round(pin,0xbc925e,0,0,0,.19,.53,.19);roll.rotation.z=Math.PI/2;
 for(const x of [-.30,.30]){const m=round(pin,0xa57d54,x,0,0,.085,.18,.085);m.rotation.z=Math.PI/2;}
 round(prep,0xa2c0bf,-.65,1.32,-.08,.43,.18,.43);round(prep,0xf4e4cc,-.65,1.43,-.08,.37,.052,.37);
 ball(prep,0xf6ecdb,-.10,1.25,-.27,.23,.12,.19);
 obstacle(-4.8,-2.2,.84);spot('cook-bakery','빵 만들기 조리대',-4.8,-2.2,1.69,1.8,'만들기');
 // Central confectioner sign and striped scalloped trim behind counter.
 const aw=group(scene,0,0,-6.37);cushion(aw,0xc89c9b,0,3.22,0,3.72,.46,.18);for(let j=0;j<10;j++){const x=(j-4.5)*.37;cushion(aw,j%2?CREAM:PINK,x,2.92,.25,.38,.15,.88);ball(aw,j%2?CREAM:PINK,x,2.82,.68,.40,.23,.13);}star(aw,0,3.22,.16,.27);
 for(const x of [-5.7,0,5.7]){bend(scene,WOOD,[x,3.55,-1.12],[x,2.58,-1.12],.031);cone(scene,0xffdba8,x,2.50,-1.12,.63,.38,.63);ball(scene,0xffe9bf,x,2.29,-1.12,.24,.16,.24,.6);}
 // Resting seat with piled breads at left, round dessert table at right.
 runner(scene,0,3.63,5.9,1.76,0xb9aa9f,CREAM);
 runner(scene,0,.55,3.4,2.26,0xb0c6ab,CREAM);
 runner(scene,-4.55,1.62,2.65,2.45,0xd5b5b4,CREAM);
 bench(scene,h,-4.55,1.36,0xe0b8bf);obstacle(-4.55,1.36,.67);
 spot('bakery-seat','달콤한 휴식 자리',-4.55,1.36,1.38,1.55,'앉기');
 runner(scene,4.65,1.9,3.05,2.58,0xd5b1bd,CREAM);
 // Sweet sales kiosk with paper bags and glazed pastry display.
 const sales=group(scene,4.65,0,1.9);cushion(sales,0xd3a5b5,0,.57,0,2.08,1.10,1.03);cushion(sales,CREAM,0,1.16,0,2.24,.16,1.19);
 for(let i=0;i<2;i++){const x=(i-.5)*.87;cushion(sales,0xf4ddce,x,.57,.55,.72,.74,.08);}star(sales,0,.62,.60,.28);
 for(let j=0;j<3;j++){const x=(j-1)*.54;round(sales,0xf3dcc2,x,1.28,.07,.49,.075,.46);sweet(sales,h,x,1.33,.07,j,.84);}
 cushion(sales,0xbb9e82,.82,1.45,-.25,.31,.38,.21);for(const side of [-1,1])bend(sales,0x9a7b61,[.82+side*.095,1.61,-.24],[.82+side*.095,1.78,-.24],.022);
 obstacle(4.65,1.9,.85);spot('sell:bakery','빵 판매대',4.65,1.9,1.70,1.9,'판매하기');
 // A small bread-of-the-day easel with an illustrated loaf and warm framed wall details.
 const sign=group(scene,2.7,0,2.1);sign.rotation.y=-.15;for(const x of [-.26,.26])bend(sign,WOOD,[x,.04,0],[x,1.40,-.07],.038);cushion(sign,0xa88b72,0,.91,0,.96,.75,.13);cushion(sign,0x7b9d8a,0,.91,.077,.81,.62,.04);loaf(sign,h,0,.74,.18,1,.67);obstacle(2.7,2.1,.36);
 for(const side of [-1,1]){const xx=side*2.72;cushion(scene,0xb99b7c,xx,2.55,-6.61,.76,.86,.12);cushion(scene,CREAM,xx,2.55,-6.52,.63,.72,.07);loaf(scene,h,xx,2.42,-6.42,side===1?1:0,.76);}
 // Cute bread basket near the door with low silhouette.
 for(const x of [-6.2,6.2]){const basket=group(scene,x,0,4.5);round(basket,0xc69b72,0,.24,0,.73,.47,.73);round(basket,0xf2d8b2,0,.49,0,.67,.09,.67);for(let j=0;j<3;j++)loaf(basket,h,(j-1)*.19,.54,j%2*.12,j,.55);}
}

