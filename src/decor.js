// Shared finite choices for rendering and account validation; old profiles use defaults.
export const rugColors=[0x98ad99,0xc9a8b1,0xa5b9c9,0xd8c29e,0xb3a9c6,0xe2d2bb,0xeee4d5,0xdfbac2,0xddc9a8,0xbabbd9];
export const sofaColors=[0xcda9a6,0x92aa94,0x9eafbd,0xc9af87,0xb3a3be,0xe2d1b7,0x9387b0,0xaf8e76,0x94b0a6,0xddb9c4,0xa6b9ca];
export const sofaNames=['장밋빛','세이지','하늘색','허니','라벤더','크림','별빛 소파','카라멜 밀크 소파','민트 초코 소파','하트 쿠션 소파','구름 소파'];
export const tableNames=['기본 원목','둥근 티테이블','화이트 우드','꽃잎 티테이블','딸기 케이크 탁자','진주 조개 티테이블','리본 마카롱 탁자'];
export const extraNames=['기본 책장','수납 서랍장','아기자기 진열장','작은 화장대','디저트 진열장','파스텔 옷장'];
export const bedColors=[0xa7bcb5,0xdca9b5,0x9cb8dc,0xe3c17d,0xb5a4ca,0xf0e3cb,0xd9b2b8,0xb2c5d2];
export const wallColors=[0xe9d5c5,0xf3e7d4,0xbfd3bd,0xc6dceb,0xdad0e4,0xe8c2c8,0xefe0d5,0xdce5d9];
export const wallNames=['살구 베이지','크림','세이지','하늘빛','라벤더','로즈','딸기 체크 벽지','민트 스트라이프 벽지'];
export const floorColors=[0xdec3ad,0xebd1ac,0xceb9a6,0xbc936d,0x92705d,0xd8c9b8];
export const floorNames=['따뜻한 원목','밝은 원목','애쉬 베이지','허니 우드','월넛','화이트 오크'];
export const decorNames=['세이지','장밋빛','하늘색','허니','라벤더','크림'];
export const rugNames=[...decorNames,'구름 카펫','꽃잎 카펫','발바닥 카펫','달님 구름 카펫'];
export const bedNames=[...decorNames,'딸기 퀼트 침구','하늘 구름 침구'];
export const towerNames=['포근한 원목','크림 스텝','분홍 고양이집','구름 캣타워','나무 요정 캣타워'];
export const tower2Names=['놓지 않기',...towerNames];
export const bowlNames=['놓지 않기','딸기 우유','민트 크림','바닐라'];
export const kitchenNames={desk:['놓지 않기','원목 컴퓨터 책상','파스텔 게이밍 책상'],dining:['놓지 않기','원목 2인 식탁','딸기빛 라운드 식탁'],sink:['놓지 않기','크림 미니 주방','민트 미니 주방'],fridge:['놓지 않기','크림 레트로 냉장고','핑크 레트로 냉장고'],coffee:['놓지 않기','크림 홈카페','라벤더 홈카페']};
export const STAIRS={x:7.10,z:4.05,h:.95,range:2.05};
export const homeBase=place=>typeof place==='string'&&place.endsWith(':2F')?place.slice(0,-3):place;
export const homeFloor=place=>typeof place==='string'&&place.endsWith(':2F')?2:1;
export const homeOwner=place=>typeof place==='string'&&place.startsWith('home:')?homeBase(place).slice(5):null;
export const bowlColors=[0,0xe4a5b2,0xa6c6b7,0xe5cba1];
export const plantNames=['놓지 않기','몬스테라','꽃 화분','버섯 정원 화분','딸기 화분','라벤더 한 다발','해바라기 화분','작은 분재'];
export const gardenNames=['놓지 않기','장미빛 미니 정원','초록 허브 정원','파도빛 조개 정원','토끼의 꽃 정원'];
export const treeNames=['놓지 않기','크리스마스 트리','눈꽃 미니 트리'];
export const petNames=['코코','나나','턱시도 고양이','회색 고양이','시바견','하얀 강아지'];
export const petTypes=['coco','nana','tuxedo','gray','shiba','white-dog'];
// Shared fixed anchors for two friends resting together, used by server and renderer.
export const roomRestSlots={
 sofa:[
  {x:-3.82,z:-2.52,y:.86,yaw:0,exitX:-3.90,exitZ:-1.12,pose:'sit'},
  {x:-2.58,z:-2.52,y:.86,yaw:0,exitX:-2.50,exitZ:-1.12,pose:'sit'}
 ],
 bed:[
  {x:4.18,z:1.47,y:.84,yaw:0,exitX:4.18,exitZ:2.48,pose:'lie'},
  {x:5.42,z:1.47,y:.84,yaw:0,exitX:5.42,exitZ:2.48,pose:'lie'}
 ],
 desk:[{x:-4.8,z:-4.10,y:.55,yaw:Math.PI,exitX:-4.8,exitZ:-3.35,pose:'sit'}],
 dining:[{x:-1.68,z:-1.5,y:.55,yaw:Math.PI/2,exitX:-1.9,exitZ:-.55,pose:'sit'},{x:.28,z:-1.5,y:.55,yaw:-Math.PI/2,exitX:.50,exitZ:-.55,pose:'sit'}]
};
// Position editor stores world coordinates, preserving legacy layout by default.
// These circles match the collision tests in the room and leave the arrival
// point, portal and the two rest exits unobstructed.
export const ROOM_LAYOUT={
 sofa:{x:-3.20,z:-2.71,r:1.37,icon:'🛋️',name:'소파',maxZ:3.6},
 table:{x:-3.45,z:-.11,r:.63,icon:'☕',name:'탁자'},
 tower:{x:3.10,z:-2.93,r:.70,icon:'🐾',name:'캣타워 1',maxZ:3.9},
 tower2:{x:.25,z:-3.8,r:.70,icon:'🐈',name:'캣타워 2',maxZ:3.9,optional:true},
 foodBowl:{x:-4.4,z:2.4,r:.29,icon:'🥣',name:'밥그릇',optional:true},
 waterBowl:{x:-3.2,z:2.4,r:.29,icon:'💧',name:'물그릇',optional:true},
 extra:{x:-2.0,z:-5.76,r:1.25,icon:'📚',name:'책장·가구'},
 lamp:{x:-5.8,z:1.8,r:.53,icon:'💡',name:'무드등'},
 bed:{x:4.8,z:.7,r:1.40,icon:'🛏️',name:'침대',maxZ:3.45},
 plant:{x:-6.20,z:-3.85,r:.48,icon:'🪴',name:'화분',optional:true},
 tree:{x:5.7,z:-4.6,r:1.04,icon:'🎄',name:'트리',optional:true},
 garden:{x:5.15,z:4.1,r:1.0,icon:'🌷',name:'미니 정원',optional:true},
 desk:{x:-4.8,z:-4.7,r:.95,icon:'💻',name:'컴퓨터 책상',optional:true},
 dining:{x:-.7,z:-1.5,r:1.30,icon:'🍽️',name:'식탁',optional:true},
 sink:{x:1.25,z:-5.5,r:1.08,icon:'🚰',name:'싱크대',optional:true},
 fridge:{x:4.25,z:-5.8,r:.65,icon:'🧊',name:'냉장고',optional:true},
 coffee:{x:-5.75,z:-.3,r:.65,icon:'☕',name:'커피 머신',optional:true},
 rug:{x:0,z:.5,r:0,icon:'🌼',name:'카펫',decor:true}
};
// Rectangular cabinet dimensions measured from the actual room models.
// Other furniture keeps its previous safety radius; these shallow furniture
// pieces can sit next to one another without wasting a circular buffer.
export function roomFootprint(key,room={}){
 const boxes={
  sink:[-1.01,1.01,-.46,.51],fridge:[-.56,.56,-.50,.63],
  coffee:[-.61,.65,-.42,.47],desk:[-.825,.825,-.50,.94]
 };
 if(key==='extra')return [[-1.52,1.52,-.39,.39],[-1.25,1.25,-.36,.43],[-1.25,1.25,-.33,.34],[-1.30,1.30,-.34,.34],[-1.34,1.34,-.36,.37],[-1.31,1.31,-.39,.51]][room.extra||0];
 return boxes[key]||null;
}
export function roomObstacle(key,at,room={}){
 const r=ROOM_LAYOUT[key].r,box=roomFootprint(key,room);
 return {x:at.x,z:at.z,r,...(box?{box}: {})};
}
const rectDistance=(o,x,z)=>Math.hypot(Math.max(0,o.x+o.box[0]-x,x-o.x-o.box[1]),Math.max(0,o.z+o.box[2]-z,z-o.z-o.box[3]));
export function obstacleBlocks(o,x,z,margin=0){
 return o.box?rectDistance(o,x,z)<=margin:Math.hypot(x-o.x,z-o.z)<o.r+margin;
}
// Keep every previously accepted arrangement valid: only relax the old
// circle rule where the measured footprint confirms extra usable space.
function layoutPointBlocked(o,x,z,margin,strict=false){return (strict||Math.hypot(x-o.x,z-o.z)<o.r+margin)&&obstacleBlocks(o,x,z,margin);}
function layoutOverlap(a,b,strict=false){
 const legacyOverlap=Math.hypot(a.x-b.x,a.z-b.z)<a.r+b.r+.08;
 if(!strict&&!legacyOverlap)return false;
 if(!a.box&&!b.box)return legacyOverlap;
 const gap=.03;
 if(a.box&&b.box)return a.x+a.box[0]<b.x+b.box[1]+gap&&b.x+b.box[0]<a.x+a.box[1]+gap&&a.z+a.box[2]<b.z+b.box[3]+gap&&b.z+b.box[2]<a.z+a.box[3]+gap;
 const rect=a.box?a:b,circ=a.box?b:a;
 return rectDistance(rect,circ.x,circ.z)<circ.r+gap;
}
export const defaultLayout=()=>Object.fromEntries(Object.entries(ROOM_LAYOUT).map(([k,{x,z}])=>[k,{x,z}]));
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function layoutBounds(key){const o=ROOM_LAYOUT[key];if(!o)return null;
 return key==='rug'?{minX:-4.7,maxX:4.7,minZ:-3.2,maxZ:2.6}:{minX:Math.min(o.x,-7.0+o.r),maxX:Math.max(o.x,7-o.r),minZ:key==='bed'?-5.2:-5.8,maxZ:o.maxZ??Math.min(4.8,5.65-o.r)};
}
export const safeHiddenFurniture=value=>Object.keys(ROOM_LAYOUT).filter(k=>Array.isArray(value)&&value.includes(k));
export function availableRoomLayoutKeys(room){return Object.keys(ROOM_LAYOUT).filter(k=>!ROOM_LAYOUT[k].optional||room[k]>0);}
export function roomLayoutKeys(room){const hidden=safeHiddenFurniture(room.hiddenFurniture);return availableRoomLayoutKeys(room).filter(k=>!hidden.includes(k));}
export const roomItemVisible=(room,key)=>roomLayoutKeys(room).includes(key);
export function validateRoomLayout(layout,room,strictKey=null){
 const keys=roomLayoutKeys(room).filter(k=>!ROOM_LAYOUT[k].decor),ob=k=>roomObstacle(k,layout[k],room);
 for(const [k,o] of Object.entries(ROOM_LAYOUT)){const p=layout[k],b=layoutBounds(k);if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||p.x<b.minX-.01||p.x>b.maxX+.01||p.z<b.minZ-.01||p.z>b.maxZ+.01)return false;}
 for(let i=0;i<keys.length;i++){const a=keys[i],p=layout[a],r=ROOM_LAYOUT[a].r;
  if(layoutPointBlocked(ob(a),0,3.55,.54,a===strictKey)||layoutPointBlocked(ob(a),1.15,3.85,.52,a===strictKey)||layoutPointBlocked(ob(a),-1.55,4.62,.64,a===strictKey))return false;
  for(let j=i+1;j<keys.length;j++){const k=keys[j],q=layout[k];
   // Both dishes have a .59-unit diameter. Allow a true side-by-side .60
   // spacing while preserving the per-dish pet approach checks below.
   if((a==='foodBowl'&&k==='waterBowl')||(a==='waterBowl'&&k==='foodBowl')){if(Math.hypot(p.x-q.x,p.z-q.z)<.60-1e-6)return false;continue;}
   if(layoutOverlap(ob(a),ob(k),a===strictKey||k===strictKey))return false;
  }
 }
 // Check each seat exit and the tower approach against every other obstacle.
 for(const [k,offsets] of [['sofa',[[-.70,1.59],[.70,1.59]]],['bed',[[-.62,1.78],[.62,1.78]]],['tower',[[.35,1.16]]],['tower2',[[.35,1.16]]],['desk',[[0,1.35]]],['dining',[[-1.20,.95],[1.20,.95]]]]){
  if(!keys.includes(k))continue;const p=layout[k];for(const [dx,dz] of offsets){const x=p.x+dx,z=p.z+dz;if(x<-7.05||x>7.05||z>5.65||z< -5.85)return false;
   if(keys.some(j=>j!==k&&layoutPointBlocked(ob(j),x,z,.24,k===strictKey||j===strictKey)))return false;
  }
 }
 for(const k of ['foodBowl','waterBowl'])if(keys.includes(k)){const p=layout[k];if(!Array.from({length:8},(_,i)=>i*Math.PI/4).some(a=>{const x=p.x+.67*Math.cos(a),z=p.z+.67*Math.sin(a);return Math.abs(x)<6.81&&z>-5.7&&z<5.5&&!keys.some(j=>j!==k&&layoutPointBlocked(ob(j),x,z,.20,k===strictKey||j===strictKey));}))return false;}
 return true;
}
export function safeLayout(input,room){
 const layout=defaultLayout();for(const k of Object.keys(layout)){const p=input?.[k];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.z)){const b=layoutBounds(k);layout[k]={x:Math.round(clamp(p.x,b.minX,b.maxX)*100)/100,z:Math.round(clamp(p.z,b.minZ,b.maxZ)*100)/100};}}
 return validateRoomLayout(layout,room)?layout:defaultLayout();
}
export function moveRoomItem(room,key,x,z){if(!ROOM_LAYOUT[key]||!roomLayoutKeys(room).includes(key))return null;const layout=JSON.parse(JSON.stringify(room.layout||defaultLayout())),b=layoutBounds(key);
 layout[key]={x:Math.round(clamp(x,b.minX,b.maxX)*100)/100,z:Math.round(clamp(z,b.minZ,b.maxZ)*100)/100};return validateRoomLayout(layout,room,key)?layout:null;
}
// Removing furniture puts it in storage, never removes its style or purchase.
export function hideRoomItem(room,key){return safeHiddenFurniture([...safeHiddenFurniture(room.hiddenFurniture),key]);}
export function restoreRoomItem(room,key,x,z){
 if(!availableRoomLayoutKeys(room).includes(key))return null;
 const hiddenFurniture=safeHiddenFurniture(room.hiddenFurniture).filter(k=>k!==key),candidate={...room,hiddenFurniture};
 const prev=room.layout?.[key]||ROOM_LAYOUT[key],def=ROOM_LAYOUT[key],explicit=Number.isFinite(x)&&Number.isFinite(z);
 const at=explicit?[[x,z]]:[[prev.x,prev.z],[def.x,def.z]];
 if(!explicit){const b=layoutBounds(key),others=[];for(let xx=Math.ceil(b.minX*2)/2;xx<=b.maxX;xx+=.5)for(let zz=Math.ceil(b.minZ*2)/2;zz<=b.maxZ;zz+=.5)others.push([xx,zz]);others.sort((a,b)=>Math.hypot(a[0]-prev.x,a[1]-prev.z)-Math.hypot(b[0]-prev.x,b[1]-prev.z));at.push(...others);}
 for(const [xx,zz] of at){const layout=moveRoomItem(candidate,key,xx,zz);if(layout)return {layout,hiddenFurniture};}return null;
}
export function roomSeats(room){const layout=room.layout||defaultLayout();return Object.fromEntries(Object.entries(roomRestSlots).filter(([k])=>roomItemVisible(room,k)).map(([k,slots])=>{const d=ROOM_LAYOUT[k],at=layout[k],dx=at.x-d.x,dz=at.z-d.z;return [k,slots.map(s=>({...s,x:s.x+dx,z:s.z+dz,exitX:s.exitX+dx,exitZ:s.exitZ+dz}))];}));}
function safeFloor(value){
 const p=value&&typeof value==='object'?value:{};
 const pick=(k,max,fallback=0)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=max?p[k]:fallback;
 const room={sofa:pick('sofa',sofaColors.length-1),table:pick('table',tableNames.length-1),extra:pick('extra',extraNames.length-1),wall:pick('wall',wallColors.length-1),floor:pick('floor',floorColors.length-1),rug:pick('rug',rugColors.length-1),bed:pick('bed',bedColors.length-1),tower:pick('tower',towerNames.length-1),tower2:pick('tower2',tower2Names.length-1),foodBowl:pick('foodBowl',bowlNames.length-1),waterBowl:pick('waterBowl',bowlNames.length-1),plant:pick('plant',plantNames.length-1),tree:pick('tree',treeNames.length-1),garden:pick('garden',gardenNames.length-1),...Object.fromEntries(Object.keys(kitchenNames).map(k=>[k,pick(k,kitchenNames[k].length-1)])),pet1:pick('pet1',petTypes.length-1),pet2:pick('pet2',petTypes.length-1,1)};room.hiddenFurniture=safeHiddenFurniture(p.hiddenFurniture);room.layout=safeLayout(p.layout,room);return room;
}
export function safeRoom(value){
 const p=value&&typeof value==='object'?value:{};
 const main=safeFloor(p),upper=safeFloor(p.upstairs||{wall:4,floor:5,bed:1,sofa:4,rug:5,desk:1,hiddenFurniture:['table','tower','extra']});
 return {...main,expanded:p.expanded===true,upstairs:{...upper,pet1:main.pet1,pet2:main.pet2}};
}
export function roomFloor(value,floor=1){const r=safeRoom(value);return floor===2?{...r.upstairs,expanded:r.expanded,pet1:r.pet1,pet2:r.pet2}:{...r,upstairs:undefined};}
export const roomKey=v=>JSON.stringify(safeRoom(v));

// Six cafe chairs around three tables; distinct slots shared between friend clients.
export const cafeRestSlots=Object.fromEntries([-4.25,0,4.25].flatMap((x,i)=>[
 [`cafe-seat-${i*2}`,[{x:x-1.18,z:.65,y:.55,yaw:Math.PI/2,exitX:x-1.65,exitZ:1.65,pose:'sit'}]],
 [`cafe-seat-${i*2+1}`,[{x:x+1.18,z:.65,y:.55,yaw:-Math.PI/2,exitX:x+1.65,exitZ:1.65,pose:'sit'}]]
]));
export const expansionRestSlots={
 beach:{'beach-bench':[{x:-5.1,z:2.05,y:.63,yaw:0,exitX:-5.1,exitZ:3.2,pose:'sit'}], 'beach-mat-pink':[{x:-3.65,z:-2.53,y:.16,yaw:0,exitX:-4.18,exitZ:-1.60,pose:'mat'}], 'beach-mat-blue':[{x:5.90,z:-.15,y:.16,yaw:0,exitX:5.82,exitZ:1.02,pose:'mat'}]},
 bakery:{'bakery-seat':[{x:-4.55,z:1.36,y:.63,yaw:0,exitX:-4.55,exitZ:2.48,pose:'sit'}]}
};
export const restSlots={...roomRestSlots,...cafeRestSlots};
