// A compact, walkable pastel amusement park. Ride timing is intentionally a
// pure shared epoch function: the Worker and every client calculate the same
// cabin/horse coordinates without depending on a scene or local frame clock.
const TAU=Math.PI*2;
const WHEEL={x:-3.82,y:3.18,z:-4.52,r:2.46,seatY:-.34,seatZ:.17,period:42000};
const CAROUSEL={x:3.82,z:-4.48,r:1.37,base:.30,seatY:.93,period:19500};
export const PARK_RIDE_SLOTS=Object.freeze({'park-wheel':8,'park-carousel':6});
const EXITS=Object.freeze({'park-wheel':{x:-1.40,z:-3.86},'park-carousel':{x:1.35,z:-3.72}});
const phase=(now,period)=>((Number.isFinite(now)?now:0)%period)/period*TAU;
const wheelAngle=(slot,now)=>phase(now,WHEEL.period)+TAU*slot/PARK_RIDE_SLOTS['park-wheel'];
const carouselAngle=(slot,now)=>phase(now,CAROUSEL.period)+TAU*slot/PARK_RIDE_SLOTS['park-carousel'];
const ponyBob=(slot,now)=>.085*Math.sin(phase(now,2400)+slot*TAU/3);
export function parkRideExit(id){if(!Object.hasOwn(EXITS,id))return null;return {...EXITS[id]};}
export function parkRideAnchor(id,slot=0,now=Date.now()){
 if(!Object.hasOwn(PARK_RIDE_SLOTS,id))return null;const count=PARK_RIDE_SLOTS[id];if(!Number.isInteger(slot)||slot<0||slot>=count)return null;
 const exit=EXITS[id];
 if(id==='park-wheel'){
  const a=wheelAngle(slot,now);
  return {x:WHEEL.x+Math.cos(a)*WHEEL.r,y:WHEEL.y+Math.sin(a)*WHEEL.r+WHEEL.seatY,z:WHEEL.z+WHEEL.seatZ,yaw:0,pose:'sit',exitX:exit.x,exitZ:exit.z};
 }
 const a=carouselAngle(slot,now);
 return {x:CAROUSEL.x+Math.sin(a)*CAROUSEL.r,y:CAROUSEL.base+CAROUSEL.seatY+ponyBob(slot,now),z:CAROUSEL.z+Math.cos(a)*CAROUSEL.r,yaw:a+Math.PI/2,pose:'sit',exitX:exit.x,exitZ:exit.z};
}

// The world injects its usual geometry/model helpers so every park surface
// uses the same materials and batching as the rest of the game.
export function buildParkScene({T,scene,spot,obstacle,box,ball,round,ring,cone,group,bend,cushion,star,color,glowOrb,lightPool,strength}){
 const root=group(scene),cream=0xf9ead3,ivory=0xfff3de,brass=0xc9a66e,wood=0xa9846f,deep=0x786760;
 const mint=0x9fc7b2,pink=0xdfa4b5,blue=0x9dbbd2,lilac=0xbca9ce,lemon=0xe6c381,peach=0xe7b29c,palette=[pink,mint,blue,lilac,lemon,peach,0xb9d1ad,0xd6b3c6];
 const moving=o=>{o.traverse(v=>{v.userData.animated=true;});return o;};
 const torus=(p,r,tone,thickness=.045,x=0,y=0,z=0)=>{const m=new T.Mesh(new T.TorusGeometry(r,thickness,7,56),color(tone));m.position.set(x,y,z);p.add(m);return m;};
 const flatRing=(p,r,tone,y=.02)=>{const m=torus(p,r,tone,.024,0,y,0);m.rotation.x=-Math.PI/2;return m;};
 const bulbs=[],rideHalos=[];
 const bulb=(p,tone,x,y,z,s=.11)=>{const b=ball(p,tone,x,y,z,s,s,s,.20);bulbs.push({b,tone,phase:bulbs.length*.80,scale:b.scale.clone()});b.userData.animated=true;if(bulbs.length%3===1)rideHalos.push(glowOrb(p,x,y,z,.48,tone));return b;};
 // Ground opens into an uncluttered tiled plaza; keep the centre approach
 // and the shared travel portal (-1.55,4.62) completely free of colliders.
 box(root,0x85ae80,0,-.11,0,38,.20,34);
 ball(root,0xb4c49a,0,.001,0,14.2,.05,12.1);
 box(root,0xc9ad8b,0,.017,1.12,3.55,.034,9.75);
 box(root,0xc9ad8b,0,.021,-1.18,12.6,.033,2.05);
 for(let x=-3;x<=3;x++)for(let z=-10;z<=9;z++){
  const X=x*.49,Z=z*.49; if(Z<-4.8||Z>5.3)continue;
  box(root,[0xe4cdb2,0xd5bb9d,0xe0c3a6][((x+z)%3+3)%3],X,.041,Z+.5,.475,.032,.475);
 }
 for(let x=-12;x<=12;x++)for(let z=-2;z<=1;z++){
  const X=x*.49,Z=z*.49-1.03;if(Math.abs(X)<1.72)continue;
  box(root,[0xd7bfa1,0xe5cdb2,0xddc0a1][((x+z)%3+3)%3],X,.041,Z,.475,.032,.475);
 }
 // A little gold/pearl star mosaic anchors the entrance, flush with paving.
 const mosaic=group(root,0,.070,2.20);flatRing(mosaic,.66,0xc6a982,.003);
 const ms=star(mosaic,0,.009,0,.83,false);ms.rotation.x=-Math.PI/2;
 // Rear ornamental fence and soft landscaped borders.
 for(const side of [-1,1]){
  const xx=side*6.83;
  for(let i=0;i<6;i++){const z=-5.7+i*1.85;cushion(root,0xf1dfc7,xx,.35,z,.16,.70,.18);ball(root,0xd8b9a0,xx,.71,z,.18,.12,.18);if(i<5)for(const y of [.29,.52])box(root,0xf2e4d2,xx,y,z+.925,.095,.08,1.86);}
 }
 for(const [x,z,tone] of [[-6.13,-3.1,pink],[6.14,-3.0,lilac],[-6.06,.05,lemon],[6.06,.05,blue],[-5.8,4.1,pink],[5.69,4.12,mint],[-1.02,-6.40,lilac],[.98,-6.40,pink]]){
  const bed=group(root,x,0,z);ball(bed,0x8da680,0,.105,0,1.05,.21,.66);ball(bed,0xc7b6a0,0,.041,0,1.13,.075,.72);
  for(let j=0;j<7;j++){const a=j*2.4,xx=Math.cos(a)*(.15+.25*(j%3)/2),zz=Math.sin(a)*.22;round(bed,0x6f9873,xx,.24,zz,.026,.25,.026);ball(bed,j%2?tone:ivory,xx,.39,zz,.155,.13,.15);}
  // Keep the flowers as boundary decoration, not an obstacle in the travel lane.
  if(Math.abs(x)>5.7)obstacle(x,z,.42);
 }
 // Rounded park trees frame the rides in the far background.
 for(const [i,x,z,scale] of [[0,-7.35,-4.4,1.0],[1,7.35,-4.1,1.0],[2,-6.9,-7.1,.86],[3,-2.0,-7.35,.80],[4,1.9,-7.45,.84],[5,6.9,-7.35,.93],[6,-7.65,1.9,.77],[7,7.7,2.1,.78]]){
  const tree=group(root,x,0,z);tree.scale.setScalar(scale);const leaf=[0x83ac83,0x92b7a0,0xa5bd89][i%3];
  round(tree,0x987c62,0,.86,0,.22,1.72,.21);
  for(const d of [-1,1])bend(tree,0xa88a6b,[0,.79,0],[d*.30,1.33,.04],.070);
  ball(tree,leaf,0,1.93,0,1.35,1.45,1.18);
  ball(tree,leaf,-.45,1.56,.04,.80,.92,.77);ball(tree,leaf,.42,1.68,-.09,.85,.94,.79);
  ball(tree,0xb5c79a,-.15,2.32,.12,.76,.73,.67);
  for(let d=0;d<5;d++){const a=d*TAU/5+.3*i;ball(tree,0xc6b99c,Math.sin(a)*.43,1.83+.19*Math.cos(a*2),Math.cos(a)*.45,.13,.13,.13);}
 }
 // Rounded two-tone benches on the entrance perimeter, shade posts and lamps.
 function bench(x,z,turn){
  const g=group(root,x,0,z);g.rotation.y=turn;
  for(const s of [-1,1]){cushion(g,0xb5987d,s*.49,.22,0,.15,.43,.36);bend(g,0xbc9b7f,[s*.49,.34,-.17],[s*.49,.67,-.20],.043);}
  cushion(g,0xe3b3ab,0,.47,.014,1.42,.155,.47);
  for(let j=0;j<2;j++)cushion(g,0xe8ceb0,0,.70+j*.135,-.215,1.43,.11,.10);
  obstacle(x,z,.58);
 }
 bench(-5.60,2.39,.24);bench(5.60,2.39,-.24);
 const lampLights=[],lampMarkers=[],lampGlobes=[],lampHalos=[],lampPools=[];let manualLights=null,lit=false;
 function lamp(x,z,tone){
  const q=group(root,x,0,z);round(q,0xcab392,0,.09,0,.34,.18,.34);round(q,0xbea080,0,.82,0,.08,1.55,.08);
  ring(q,0xc6aa81,0,1.49,0,.27,.27,.09);
  const globe=ball(q,0xc3b197,0,1.74,0,.30,.36,.30);globe.userData.animated=true;lampGlobes.push(globe);bulb(q,tone,0,1.92,0,.12);
  round(q,0xd8b78c,0,1.56,0,.37,.10,.37);cone(q,0xdfbba2,0,2.03,0,.40,.20,.40);
  const light=new T.PointLight(tone,0,3.0,1.7);light.position.set(x,1.72,z);scene.add(light);lampLights.push(light);
  obstacle(x,z,.18);
  lampMarkers.push(spot('park-lamp-'+lampMarkers.length,'놀이동산 조명',x,z,2.07,1.50,'불 켜기'));
  lampHalos.push(glowOrb(scene,x,1.74,z,1.45,tone));
  const pool=lightPool(scene,x,z,2.8,2.8,tone);pool.position.y=.083;lampPools.push(pool);
 }
 for(const [x,z,c] of [[-5.25,.13,0xffd7a3],[5.38,.13,0xffd7a3],[-2.20,-5.82,0xffdba9],[2.20,-5.82,0xffdba9],[-3.55,3.63,0xffd7a3],[3.55,3.63,0xffd7a3]])lamp(x,z,c);
 // Park arch stays at the far end; the opening is genuinely walkable.
 const arch=group(root,0,0,-5.95);
 for(const d of [-1,1]){round(arch,0xc6a68b,d*1.05,.12,0,.38,.24,.38);round(arch,0xf5dfc3,d*1.05,1.21,0,.23,2.35,.23);ball(arch,pink,d*1.05,2.43,0,.30,.30,.29);}
 cushion(arch,0xd7a5b6,0,2.50,.035,2.42,.39,.24);cushion(arch,ivory,0,2.49,.18,1.97,.24,.043);
 for(const d of [-1,1])star(arch,d*.79,2.49,.22,.16);star(arch,0,2.49,.22,.24);

 // ─── Ferris wheel: cream A-frame, twin gold rims, pastel open-air cabins ───
 const wheel=group(root,WHEEL.x,0,WHEEL.z);
 cushion(wheel,0xc5b39b,0,.11,0,2.30,.22,1.70);
 cushion(wheel,0xefe3ca,0,.235,0,2.02,.12,1.44);
 cushion(wheel,0xccaaa9,0,.31,-.01,1.55,.09,1.2);
 for(const z of [-.43,.38])for(const side of [-1,1]){
  bend(wheel,0xc3a4a3,[side*.78,.32,z],[0,WHEEL.y,z],.10);
  round(wheel,0xe9ceb6,side*.80,.34,z,.32,.15,.32);
 }
 bend(wheel,0xcdaf99,[0,WHEEL.y,-.60],[0,WHEEL.y,.61],.15);
 const wheelDisk=group(wheel,0,WHEEL.y,0),cabins=[];
 for(const z of [-.20,.20]){
  torus(wheelDisk,WHEEL.r,0xd8b884,.075,0,0,z);
  torus(wheelDisk,WHEEL.r-.12,0xf5e3c1,.029,0,0,z);
  for(let i=0;i<8;i++){
   const a=i*TAU/8,xx=Math.cos(a)*WHEEL.r,yy=Math.sin(a)*WHEEL.r;
   bend(wheelDisk,i%2?0xe4c6a2:0xd5b0ad,[0,0,z],[xx,yy,z],.041);
  }
 }
 for(let i=0;i<32;i++){
  const a=i*TAU/32,x=Math.cos(a)*WHEEL.r,y=Math.sin(a)*WHEEL.r;
  if(i%4===0)bend(wheelDisk,0xd2ad8e,[x,y,-.25],[x,y,.25],.04);
  bulb(wheelDisk,i%2?0xffd7a7:0xf8dfe0,x,y,.28,.105);
 }
 const hub=round(wheel,ivory,0,WHEEL.y,.40,.55,.20,.55);hub.rotation.x=Math.PI/2;
 const badge=round(wheel,0xdca5b7,0,WHEEL.y,.53,.38,.085,.38);badge.rotation.x=Math.PI/2;
 star(wheel,0,WHEEL.y,.63,.30);
 moving(wheelDisk);
 for(let i=0;i<PARK_RIDE_SLOTS['park-wheel'];i++){
  const q=group(wheel),tone=palette[i];
  // Bucket gondola with plush bench, low safety rail and brass hinge. Its
  // seat is intentionally open in front and above so the player's doll is visible.
  cushion(q,0xb58d83,0,-.58,.16,1.13,.15,.79);
  cushion(q,tone,0,-.44,.16,1.18,.25,.82);
  cushion(q,ivory,0,-.365,.15,1.04,.11,.61);
  cushion(q,tone,0,-.12,-.16,1.10,.49,.14);
  for(const d of [-1,1]){
   cushion(q,tone,d*.53,-.30,.12,.13,.30,.64);
   bend(q,0xc9a97f,[d*.52,-.38,.47],[d*.52,-.12,.47],.033);
  }
  bend(q,0xeed7b6,[-.50,-.12,.48],[.50,-.12,.48],.027);
  cushion(q,ivory,0,-.45,.565,.90,.075,.03);star(q,0,-.46,.601,.17);
  bend(q,0xc29c77,[0,.08,-.17],[0,.22,-.10],.04);
  ball(q,0xf7deb4,0,.195,-.10,.13,.13,.13);
  moving(q);cabins.push(q);
 }
 obstacle(WHEEL.x,WHEEL.z,1.36);
 const boardingWheel=group(root,EXITS['park-wheel'].x,0,EXITS['park-wheel'].z);
 cushion(boardingWheel,0xe4b9b7,0,.10,0,.82,.18,.83);
 for(const d of [-1,1]){round(boardingWheel,brass,d*.36,.44,-.26,.075,.88,.075);ball(boardingWheel,ivory,d*.36,.91,-.26,.13,.13,.13);}
 cushion(boardingWheel,cream,0,.765,-.30,.67,.30,.10);star(boardingWheel,0,.765,-.227,.19);
 spot('park-wheel','별빛 대관람차',EXITS['park-wheel'].x,EXITS['park-wheel'].z,1.0,1.30,'탑승하기').ride='park-wheel';

 // ─── Carousel: striped fabric canopy, bouncing horses and unicorns ───
 const carousel=group(root,CAROUSEL.x,0,CAROUSEL.z);
 round(carousel,0xc4ab94,0,.095,0,4.00,.19,4.00);
 round(carousel,0xf0dbbd,0,.22,0,3.88,.16,3.88);
 const rotor=group(carousel,0,CAROUSEL.base,0);
 round(rotor,0xf7e2be,0,.005,0,3.75,.095,3.75);
 flatRing(rotor,1.83,0xe1a5b5,.057);flatRing(rotor,.65,0xd6b17c,.058);
 for(let i=0;i<12;i++){const a=TAU*i/12;const s=star(rotor,Math.sin(a)*1.75,.062,Math.cos(a)*1.75,.115);s.rotation.x=-Math.PI/2;}
 round(carousel,0xb99475,0,1.56,0,.27,2.58,.27);
 round(carousel,ivory,0,.39,0,.54,.16,.54);
 round(carousel,0xf0c5c4,0,2.65,0,.51,.22,.51);
 // A stitched roof with soft segmented striped panels, not a flat disc.
 const roof=group(carousel,0,0,0);
 const roofColors=[0xdda2b6,0xffedd3,0x9fc9b9,0xffedd3,0xb5aed0,0xffedd3,0xe8bc8e,0xffedd3];
 for(let k=0;k<8;k++){
  const a0=k*TAU/8,a1=(k+1)*TAU/8,positions=[],indices=[],steps=10;
  const rings=[[.06,3.76],[.43,3.67],[.87,3.48],[1.35,3.26],[1.83,3.08],[1.98,3.04]];
  for(let n=0;n<rings.length;n++){
   const [r,y]=rings[n];
   for(let j=0;j<=steps;j++){const a=a0+(a1-a0)*j/steps;const ripple=n===rings.length-1?.028*Math.sin(Math.PI*j/steps):0;positions.push(Math.sin(a)*r,y-ripple,Math.cos(a)*r);}
  }
  for(let n=0;n<rings.length-1;n++)for(let j=0;j<steps;j++){const a=n*(steps+1)+j,b=a+steps+1;indices.push(a,b,a+1,a+1,b,b+1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
  const m=new T.Mesh(geo,color(roofColors[k]));m.material=m.material.clone();m.material.side=T.DoubleSide;roof.add(m);
  const side=[];for(const [r,y] of rings)side.push([Math.sin(a0)*r,y+.018,Math.cos(a0)*r]);
  for(let i=0;i<side.length-1;i++)bend(roof,0xf1d4a5,side[i],side[i+1],.018);
 }
 const roofLip=torus(roof,1.94,0xdfb99c,.065,0,3.025,0);roofLip.rotation.x=-Math.PI/2;
 for(let k=0;k<24;k++){
  const a=TAU*k/24,x=Math.sin(a)*1.88,z=Math.cos(a)*1.88;
  cushion(roof,roofColors[Math.floor(k/3)%8],x,2.96,z,.36,.17,.11).rotation.y=a;
  bulb(roof,0xffdc9f,x,2.89,z,.105);
 }
 ball(roof,0xf2d5a4,0,3.82,0,.36,.22,.36);
 round(roof,0xc5a77a,0,3.99,0,.055,.30,.055);
 star(roof,0,4.13,.015,.31);
 const horses=[];
 function horse(p,i){
  const h=group(p),tone=palette[(i+2)%palette.length],bodyTone=i%2?0xffebd9:0xf4d8c8,mane=i%2?0xd4a4b9:0xb9a3c8;
  // Toy pony body, flowing mane, rounded muzzle; four tiny bent legs and
  // saddle pads are actual 3D primitives, visible from every angle.
  ball(h,bodyTone,0,.57,-.035,.47,.45,.88);
  ball(h,bodyTone,0,.84,.25,.34,.53,.40).rotation.x=-.32;
  ball(h,bodyTone,0,1.07,.39,.43,.36,.47);
  ball(h,ivory,0,.985,.57,.32,.22,.26);
  for(const d of [-1,1]){
   const ear=cone(h,bodyTone,d*.13,1.31,.31,.17,.26,.16);ear.rotation.z=-d*.15;
   ball(h,pink,d*.13,1.30,.375,.055,.12,.035);
   ball(h,0x594947,d*.196,1.105,.45,.043,.055,.038);
   ball(h,ivory,d*.209,1.12,.467,.019,.019,.018);
   ball(h,pink,d*.144,1.015,.59,.035,.029,.02);
   for(const j of [-1,1]){
    const z=j*.26,lead=j>0?.05:-.03;
    bend(h,bodyTone,[d*.16,.48,z],[d*.18,.25,z+lead],.071);
    bend(h,bodyTone,[d*.18,.25,z+lead],[d*.18,.12,z+lead+.055],.066);
    cushion(h,tone,d*.18,.11,z+lead+.062,.17,.12,.20);
   }
  }
  for(let n=0;n<5;n++)ball(h,mane,0,1.13-n*.095,.17-n*.045,.25,.19,.22);
  ball(h,mane,0,.51,-.52,.21,.31,.21).rotation.x=.35;
  if(i%2===0){const horn=cone(h,lemon,0,1.34,.48,.12,.29,.12);horn.rotation.x=.23;ball(h,ivory,0,1.49,.51,.072,.072,.072);}
  cushion(h,tone,0,.795,-.045,.49,.12,.51);cushion(h,0xcba681,0,.867,-.05,.37,.10,.40);
  for(const d of [-1,1]){
   cushion(h,tone,d*.236,.68,-.052,.075,.27,.37);
   ring(h,brass,d*.268,.50,-.04,.17,.20,.12).rotation.y=Math.PI/2;
  }
  // Pole follows the rotation, the horse itself bobs a little around it.
  return h;
 }
 for(let i=0;i<PARK_RIDE_SLOTS['park-carousel'];i++){
  const a=TAU*i/6,p=group(rotor,Math.sin(a)*CAROUSEL.r,0,Math.cos(a)*CAROUSEL.r);p.rotation.y=a+Math.PI/2;
  round(p,0xc6a779,0,1.44,.42,.058,2.75,.058);
  const h=horse(p,i);horses.push(h);
 }
 moving(rotor);obstacle(CAROUSEL.x,CAROUSEL.z,1.91);
 const gate=group(root,EXITS['park-carousel'].x,0,EXITS['park-carousel'].z);
 cushion(gate,0xe7c3a8,0,.10,0,.84,.18,.78);
 for(const d of [-1,1]){round(gate,brass,d*.35,.43,-.27,.075,.87,.075);ball(gate,ivory,d*.35,.90,-.27,.13,.13,.13);}
 cushion(gate,cream,0,.765,-.30,.66,.30,.10);star(gate,0,.765,-.225,.19);
 spot('park-carousel','꿈빛 회전목마',EXITS['park-carousel'].x,EXITS['park-carousel'].z,1.0,1.30,'탑승하기').ride='park-carousel';

 // ─── Claw machine, striped balloon stall and tiny colorful details ───
 const claw=group(root,-4.48,0,-1.30);claw.rotation.y=.22;
 cushion(claw,0xa98c82,0,.15,0,1.68,.25,1.03);
 cushion(claw,0xdba5b5,0,.65,0,1.60,.91,1.02);
 cushion(claw,ivory,0,.84,.532,1.35,.60,.07);
 cushion(claw,0xb8a2c9,0,.64,.592,.78,.25,.07);
 // Clear display framed in cream; front stays open/readable on the CPU backend.
 cushion(claw,0xeac6d1,0,1.13,-.04,1.67,.12,1.02);
 cushion(claw,0xe4d3bb,0,1.74,-.49,1.60,1.14,.085);
 for(const d of [-1,1])for(const z of [-.50,.48])cushion(claw,cream,d*.79,1.72,z,.092,1.21,.09);
 for(const y of [1.18,2.30])for(const z of [-.50,.48])cushion(claw,ivory,0,y,z,1.69,.085,.095);
 for(const d of [-1,1])cushion(claw,ivory,d*.80,1.73,-.014,.055,1.12,.99);
 // Small pastel toy figures in the visible glass-free front compartment.
 function plush(p,x,y,z,tone,bunny=false){
  const q=group(p,x,y,z);ball(q,tone,0,.14,0,.30,.30,.29);ball(q,tone,0,.37,0,.36,.33,.32);
  for(const d of [-1,1]){ball(q,tone,d*.135,.53,0,.13,bunny?.23:.13,.12);ball(q,0x65524e,d*.077,.39,.151,.030,.034,.023);ball(q,ivory,d*.077,.18,.115,.075,.085,.06);}
  ball(q,ivory,0,.32,.152,.13,.085,.06);ball(q,0xaa8175,0,.344,.187,.04,.033,.025);
 }
 for(let i=0;i<5;i++)plush(claw,(i-2)*.28,1.16,.10+(i%2)*.08,palette[(i+1)%8],i%2===0);
 plush(claw,-.38,1.25,-.28,cream,true);plush(claw,.31,1.26,-.25,lilac,false);
 const crane=group(claw,0,0,0);
 bend(crane,0xc5a681,[-.62,2.22,-.23],[.62,2.22,-.23],.027);
 const grip=group(crane,0,1.98,.14);bend(grip,0xb89d89,[0,.22,0],[0,0,0],.021);ball(grip,0xd1ae8b,0,0,0,.17,.13,.17);
 for(const d of [-1,1]){bend(grip,0xc4a98e,[d*.045,-.04,0],[d*.15,-.14,0],.022);bend(grip,0xc4a98e,[d*.15,-.14,0],[d*.07,-.24,.03],.022);}
 moving(grip);
 cushion(claw,mint,0,2.44,0,1.76,.31,1.06);cushion(claw,cream,0,2.44,.563,1.46,.20,.035);
 for(const d of [-1,1])star(claw,d*.51,2.44,.615,.14);star(claw,0,2.44,.615,.22);
 cushion(claw,0xf6e4cf,0,1.10,.61,1.54,.18,.43);
 round(claw,0xb08a87,-.42,1.24,.74,.08,.18,.08);ball(claw,pink,-.42,1.35,.74,.18,.18,.18);round(claw,mint,.39,1.22,.73,.21,.09,.21);round(claw,lemon,.12,1.22,.73,.17,.09,.17);
 obstacle(-4.48,-1.30,.65);
 const plaque1=group(root,-3.60,.044,-1.50);round(plaque1,0xe3bcb5,0,.012,0,.70,.045,.70);const emblem1=star(plaque1,0,.038,0,.27);emblem1.rotation.x=-Math.PI/2;
 const cs=spot('park-claw','몽글 인형뽑기',-3.60,-1.50,2.18,1.45,'게임하기');cs.job='park-claw';

 const stall=group(root,4.48,0,-1.30);stall.rotation.y=-.22;
 cushion(stall,0xd1ad91,0,.10,0,1.98,.20,1.22);
 cushion(stall,0x8eafaa,0,.59,.02,1.86,.90,1.10);
 cushion(stall,ivory,0,1.035,.05,2.02,.14,1.22);
 cushion(stall,0xdab0bd,0,1.80,-.47,1.83,1.40,.10);
 for(const d of [-1,1])for(const z of [-.50,.49])round(stall,0xbda08c,d*.91,1.63,z,.093,1.48,.093);
 // Five rows of pastel target balloons, a pinwheel-like assortment on the booth.
 const targets=[];
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){
  const x=(col-1.5)*.38,y=1.30+row*.37,tone=palette[(row*4+col)%8];
  const b=ball(stall,tone,x,y,-.374,.285,.32,.16);targets.push(b);
  ball(stall,tone,x,y-.17,-.342,.055,.05,.05);
 }
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.235,c=i%2?cream:0xdfacc0;
  const aw=cushion(stall,c,x,2.42,.07,.245,.13,1.31);aw.rotation.x=.13;
  cushion(stall,c,x,2.31,.696,.245,.20,.075);
 }
 cushion(stall,cream,0,2.62,.56,1.20,.24,.12);star(stall,0,2.62,.64,.23);
 const balloonBunch=group(stall,.90,.97,.23);
 const floatBalloons=[];
 for(let j=0;j<5;j++){
  const a=j*TAU/5,x=Math.cos(a)*.35,z=Math.sin(a)*.27,y=1.22+.12*(j%3);
  const q=group(balloonBunch,x,y,z),tone=palette[(j+4)%8];
  ball(q,tone,0,0,0,.34,.43,.32);cone(q,tone,0,-.22,0,.083,.09,.08).rotation.x=Math.PI;
  bend(q,0xb9a291,[0,-.23,0],[-x,-y+.09,-z],.011);floatBalloons.push(q);
 }
 moving(balloonBunch);
 // Toy darts on the counter and a tiny cash box.
 for(let j=0;j<3;j++){const q=group(stall,-.54+j*.17,1.13,.26);q.rotation.y=-.23;
  bend(q,0xad8a72,[0,0,-.15],[0,0,.14],.020);
  cone(q,palette[j],0,0,-.18,.10,.13,.10).rotation.x=-Math.PI/2;
 }
 cushion(stall,0xd5b79c,.38,1.15,.12,.30,.17,.29);cushion(stall,0xf3e3ce,.38,1.24,.12,.26,.055,.24);
 obstacle(4.48,-1.30,.72);
 const plaque2=group(root,3.60,.044,-1.50);round(plaque2,0xe3bcb5,0,.012,0,.70,.045,.70);const emblem2=star(plaque2,0,.038,0,.27);emblem2.rotation.x=-Math.PI/2;
 const bs=spot('park-balloon','알록달록 풍선게임',3.60,-1.50,2.22,1.45,'게임하기');bs.job='park-balloon';

 // Ground-level confetti/star lights guide the central walkway without
 // touching the portal. Subtle movement only, never distracting flash.
 const ambient=[];
 for(let i=0;i<12;i++){const x=(i%2?1:-1)*1.58,z=-3.1+Math.floor(i/2)*1.03;const q=star(root,x,.068,z,.11);q.rotation.x=-Math.PI/2;ambient.push(q);}
 function illuminate(on,seconds){
  lit=on;
  for(const q of bulbs){q.b.material=color(on?q.tone:0x968476,on?2.2+Math.round((.14*Math.sin(seconds*1.4+q.phase))*10)/10:0);q.b.scale.copy(q.scale).multiplyScalar(on?1.25:1);}
  for(const h of rideHalos)strength(h,on?.72:0);
  for(const globe of lampGlobes)globe.material=color(on?0xffe2a1:0xc3b197,on?2.2:0);
  for(const light of lampLights)light.intensity=on?4.2:0;
  for(const h of lampHalos)strength(h,on?.78:0);for(const p of lampPools)strength(p,on?.55:0);
  for(const marker of lampMarkers)marker.verb=on?'불 끄기':'불 켜기';
 }
 const update=(dt,night=false,now=Date.now())=>{
  const wa=phase(now,WHEEL.period);wheelDisk.rotation.z=wa;
  for(let i=0;i<cabins.length;i++){
   const a=wheelAngle(i,now);cabins[i].position.set(Math.cos(a)*WHEEL.r,WHEEL.y+Math.sin(a)*WHEEL.r,0);
  }
  rotor.rotation.y=phase(now,CAROUSEL.period);
  for(let i=0;i<horses.length;i++)horses[i].position.y=ponyBob(i,now);
  const seconds=now/1000;
  grip.position.x=.45*Math.sin(seconds*.8);grip.position.y=1.98+.04*Math.sin(seconds*1.24);
  balloonBunch.rotation.z=.048*Math.sin(seconds*1.48);
  balloonBunch.rotation.x=.03*Math.cos(seconds*1.72);
  // Gentle warm, consistent illumination. Only a small brightness ripple.
  illuminate(manualLights??night,seconds);
 };
 update(0,false,Date.now());
 return {update,toggleLights(){manualLights=!lit;illuminate(manualLights,Date.now()/1000);return lit;},lightsOn:()=>lit,rideAnchor:parkRideAnchor,rideSlots:PARK_RIDE_SLOTS,rideExit:parkRideExit,root};
}
