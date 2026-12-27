// Shared finite choices for rendering and account validation; old profiles use defaults.
export const rugColors=[0x98ad99,0xc9a8b1,0xa5b9c9,0xd8c29e,0xb3a9c6,0xe2d2bb,0xeee4d5,0xdfbac2,0xddc9a8];
export const sofaColors=[0xcda9a6,0x92aa94,0x9eafbd,0xc9af87,0xb3a3be,0xe2d1b7,0x9387b0,0xaf8e76,0x94b0a6,0xddb9c4,0xa6b9ca];
export const sofaNames=['장밋빛','세이지','하늘색','허니','라벤더','크림','별빛 소파','카라멜 밀크 소파','민트 초코 소파','하트 쿠션 소파','구름 소파'];
export const tableNames=['기본 원목','둥근 티테이블','화이트 우드','꽃잎 티테이블','딸기 케이크 탁자'];
export const extraNames=['기본 책장','수납 서랍장','아기자기 진열장','작은 화장대','디저트 진열장','파스텔 옷장'];
export const bedColors=[0xa7bcb5,0xdca9b5,0x9cb8dc,0xe3c17d,0xb5a4ca,0xf0e3cb,0xd9b2b8,0xb2c5d2];
export const wallColors=[0xe9d5c5,0xf3e7d4,0xbfd3bd,0xc6dceb,0xdad0e4,0xe8c2c8,0xefe0d5,0xdce5d9];
export const wallNames=['살구 베이지','크림','세이지','하늘빛','라벤더','로즈','딸기 체크 벽지','민트 스트라이프 벽지'];
export const floorColors=[0xdec3ad,0xebd1ac,0xceb9a6,0xbc936d,0x92705d,0xd8c9b8];
export const floorNames=['따뜻한 원목','밝은 원목','애쉬 베이지','허니 우드','월넛','화이트 오크'];
export const decorNames=['세이지','장밋빛','하늘색','허니','라벤더','크림'];
export const rugNames=[...decorNames,'구름 카펫','꽃잎 카펫','발바닥 카펫'];
export const bedNames=[...decorNames,'딸기 퀼트 침구','하늘 구름 침구'];
export const towerNames=['포근한 원목','크림 스텝','분홍 고양이집','구름 캣타워','나무 요정 캣타워'];
export const plantNames=['놓지 않기','몬스테라','꽃 화분','버섯 정원 화분','딸기 화분','라벤더 한 다발','해바라기 화분','작은 분재'];
export const gardenNames=['놓지 않기','장미빛 미니 정원','초록 허브 정원'];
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
 ]
};
export function safeRoom(value){
 const p=value&&typeof value==='object'?value:{};
 const pick=(k,max,fallback=0)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=max?p[k]:fallback;
 return {sofa:pick('sofa',sofaColors.length-1),table:pick('table',tableNames.length-1),extra:pick('extra',extraNames.length-1),wall:pick('wall',wallColors.length-1),floor:pick('floor',floorColors.length-1),rug:pick('rug',rugColors.length-1),bed:pick('bed',bedColors.length-1),tower:pick('tower',towerNames.length-1),plant:pick('plant',plantNames.length-1),tree:pick('tree',treeNames.length-1),garden:pick('garden',gardenNames.length-1),pet1:pick('pet1',petTypes.length-1),pet2:pick('pet2',petTypes.length-1,1)};
}
export const roomKey=v=>JSON.stringify(safeRoom(v));

// Six cafe chairs around three tables; distinct slots shared between friend clients.
export const cafeRestSlots=Object.fromEntries([-4.25,0,4.25].flatMap((x,i)=>[
 [`cafe-seat-${i*2}`,[{x:x-1.18,z:.65,y:.55,yaw:Math.PI/2,exitX:x-1.65,exitZ:1.65,pose:'sit'}]],
 [`cafe-seat-${i*2+1}`,[{x:x+1.18,z:.65,y:.55,yaw:-Math.PI/2,exitX:x+1.65,exitZ:1.65,pose:'sit'}]]
]));
export const restSlots={...roomRestSlots,...cafeRestSlots};
