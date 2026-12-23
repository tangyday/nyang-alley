// Shared finite choices for rendering and account validation; old profiles use defaults.
export const rugColors=[0x87ac93,0xd6a6b4,0x9ebbd5,0xdcc491,0xb5acd5,0xe2d2bb];
export const bedColors=[0xa7bcb5,0xdca9b5,0x9cb8dc,0xe3c17d,0xb5a4ca,0xf0e3cb];
export const decorNames=['세이지','장밋빛','하늘색','허니','라벤더','크림'];
export const towerNames=['포근한 원목','크림 스텝','분홍 고양이집'];
export const plantNames=['놓지 않기','몬스테라','꽃 화분'];
export const treeNames=['놓지 않기','크리스마스 트리','눈꽃 미니 트리'];
export function safeRoom(value){
 const p=value&&typeof value==='object'?value:{};
 const pick=(k,max)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=max?p[k]:0;
 return {rug:pick('rug',rugColors.length-1),bed:pick('bed',bedColors.length-1),tower:pick('tower',towerNames.length-1),plant:pick('plant',plantNames.length-1),tree:pick('tree',treeNames.length-1)};
}
export const roomKey=v=>JSON.stringify(safeRoom(v));
