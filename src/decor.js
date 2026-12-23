// Shared finite choices for rendering and account validation; old profiles use defaults.
export const rugColors=[0x87ac93,0xd6a6b4,0x9ebbd5,0xdcc491,0xb5acd5,0xe2d2bb];
export const bedColors=[0xa7bcb5,0xdca9b5,0x9cb8dc,0xe3c17d,0xb5a4ca,0xf0e3cb];
export const wallColors=[0xf0d5bf,0xf3e7d4,0xbfd3bd,0xc6dceb,0xdad0e4,0xe8c2c8];
export const wallNames=['살구 베이지','크림','세이지','하늘빛','라벤더','로즈'];
export const floorColors=[0xe6bca0,0xebd1ac,0xceb9a6,0xbc936d,0x92705d,0xd8c9b8];
export const floorNames=['따뜻한 원목','밝은 원목','애쉬 베이지','허니 우드','월넛','화이트 오크'];
export const decorNames=['세이지','장밋빛','하늘색','허니','라벤더','크림'];
export const towerNames=['포근한 원목','크림 스텝','분홍 고양이집'];
export const plantNames=['놓지 않기','몬스테라','꽃 화분'];
export const treeNames=['놓지 않기','크리스마스 트리','눈꽃 미니 트리'];
export const petNames=['코코','나나','턱시도 고양이','회색 고양이','시바견','하얀 강아지'];
export const petTypes=['coco','nana','tuxedo','gray','shiba','white-dog'];
export function safeRoom(value){
 const p=value&&typeof value==='object'?value:{};
 const pick=(k,max,fallback=0)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=max?p[k]:fallback;
 return {wall:pick('wall',wallColors.length-1),floor:pick('floor',floorColors.length-1),rug:pick('rug',rugColors.length-1),bed:pick('bed',bedColors.length-1),tower:pick('tower',towerNames.length-1),plant:pick('plant',plantNames.length-1),tree:pick('tree',treeNames.length-1),pet1:pick('pet1',petTypes.length-1),pet2:pick('pet2',petTypes.length-1,1)};
}
export const roomKey=v=>JSON.stringify(safeRoom(v));
