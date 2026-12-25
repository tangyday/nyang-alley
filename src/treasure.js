// Static collectible configuration shared by the renderer and game server.
// Only the collected IDs are stored; a friend's objects are independent.
export const HUNTS=[
 {id:'snow',name:'별빛 산타마을',icon:'🎁',reward:'산타 모자',key:'hat',value:5},
 {id:'forest',name:'초록 숲속마을',icon:'🍄',reward:'버섯 정원 화분',key:'plant',value:3},
 {id:'cherry',name:'벚꽃 골목',icon:'🌸',reward:'벚꽃 화관',key:'hat',value:6}
];
export const TREASURES=[
 {id:'snow-ribbon',area:'snow',name:'딸기 리본 선물',hint:'눈사람이 인사하는 곳 근처를 찾아보세요.',x:3.48,z:1.35,tone:0xd993a9,accent:0xffefd9,icon:'🎁'},
 {id:'snow-flake',area:'snow',name:'눈송이 선물',hint:'선물을 실은 썰매 뒤쪽에 있어요.',x:-3.25,z:-.95,tone:0x8ebed6,accent:0xf4f8ff,icon:'🎁'},
 {id:'snow-star',area:'snow',name:'황금별 선물',hint:'커다란 트리 뒤, 두 집 사이를 살펴봐요.',x:.42,z:-4.13,tone:0xe3bd76,accent:0xfff2cc,icon:'🎁'},
 {id:'forest-rose',area:'forest',name:'장밋빛 버섯',hint:'숲속 꽃밭 옆 작은 풀밭에 있어요.',x:-3.35,z:1.36,tone:0xd99191,accent:0xffe6db,icon:'🍄'},
 {id:'forest-mint',area:'forest',name:'이슬 버섯',hint:'연못으로 이어지는 징검돌 길을 살펴봐요.',x:1.0,z:2.88,tone:0x77b8a9,accent:0xe5f7e0,icon:'🍄'},
 {id:'forest-gold',area:'forest',name:'꿀빛 버섯',hint:'마을 안쪽 조용한 숲 가장자리에 있어요.',x:-.10,z:-4.48,tone:0xd8ac55,accent:0xffedc6,icon:'🍄'},
 {id:'cherry-pink',area:'cherry',name:'첫 번째 벚꽃잎',hint:'꽃밭에서 골목길 쪽으로 조금 걸어 보세요.',x:-3.25,z:1.86,tone:0xe8a0b5,accent:0xffeddf,icon:'🌸'},
 {id:'cherry-cream',area:'cherry',name:'크림빛 벚꽃잎',hint:'꽃 그늘 벤치의 왼쪽을 살펴봐요.',x:2.98,z:.72,tone:0xf8e2d2,accent:0xe6adbc,icon:'🌸'},
 {id:'cherry-violet',area:'cherry',name:'노을빛 벚꽃잎',hint:'큰 벚꽃 나무 옆 조용한 골목에 있어요.',x:-1.60,z:-4.52,tone:0xd3a5cc,accent:0xffeadd,icon:'🌸'}
].map(t=>({...t,range:1.12}));
export const FINAL_REWARD={id:'all',name:'모든 마을',reward:'별빛 소파',key:'sofa',value:6,icon:'⭐'};
export const REWARDS=[...HUNTS,FINAL_REWARD];
const byId=new Map(TREASURES.map(t=>[t.id,t]));
export const treasureById=id=>byId.get(id);
export function safeCollected(value){const set=new Set(Array.isArray(value)?value.filter(id=>byId.has(id)):[]);return TREASURES.filter(t=>set.has(t.id)).map(t=>t.id);}
export function huntCount(ids,area){const set=new Set(ids);return TREASURES.filter(t=>(area==='all'||t.area===area)&&set.has(t.id)).length;}
export function requirement(key,value){return REWARDS.find(r=>r.key===key&&r.value===value);}
const legacyRequirements={snow:['snow-ribbon','snow-flake','snow-star'],forest:['forest-rose','forest-mint','forest-gold'],cherry:['cherry-pink','cherry-cream','cherry-violet']};
legacyRequirements.all=[...legacyRequirements.snow,...legacyRequirements.forest,...legacyRequirements.cherry];
export function unlocked(reward,ids){return !reward||(legacyRequirements[reward.id]||[]).every(id=>(ids||[]).includes(id));}
export function allowedReward(key,value,ids){return unlocked(requirement(key,value),ids);}
export function rewardHint(reward){return reward.id==='all'?'9개의 보물을 모두 찾으면 해금돼요.':reward.name+' 보물 3개를 찾으면 해금돼요.';}
