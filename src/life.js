// Shared virtual economy. Currency is fictional, non-transferable, never real money.
// Worker applies these transitions to saved account state; guests use the same rules locally.
import {puzzleStart,safePuzzle,puzzleMove,switchBeachMode} from './puzzles.js';
import {RECIPES,safeRecipeCollection,cookRecipe} from './recipes.js';
import {REWARDS,unlocked as legacyUnlocked} from './treasure.js';
export const AREAS=['snow','forest','cherry','cafe','farm','lake','shop','beach','park','bakery'];
export const AREA_INFO={
 snow:{name:'별빛 산타마을',icon:'❄️',desc:'선물 포장 아르바이트',tip:'선물 포장대에서 포장 일을 해 보세요.'},
 forest:{name:'초록 숲속마을',icon:'🌿',desc:'버섯 바구니 분류',tip:'버섯 작업대에서 바구니를 채워 보세요.'},
 cherry:{name:'벚꽃 골목',icon:'🌸',desc:'꽃다발 만들기',tip:'꽃 공방에서 꽃다발을 만들어 보세요.'},
 cafe:{name:'냥냥 카페',icon:'☕',desc:'커피 한 잔과 카페 아르바이트',tip:'카페에서 커피를 마시거나 주문을 받아 보세요.'},
 farm:{name:'햇살 농장',icon:'🍓',desc:'씨앗 심기·열매 수확·판매',tip:'밭에 씨앗을 심고 자란 열매를 수확해요.'},
 lake:{name:'물빛 낚시터',icon:'🎣',desc:'낚시하고 물고기 판매',tip:'낚시터에서 입질을 기다리고 물고기를 낚아요.'},
 shop:{name:'냥냥 아이템샵',icon:'🛍️',desc:'옷과 가구 쇼핑·진열 정리',tip:'진열대를 구경하고 코인으로 아이템을 사요.'},
 beach:{name:'파도빛 바닷가',icon:'🐚',desc:'아기 게 조개 배달·조개 찾기',tip:'아기 게를 도와 조개를 모아 특별한 가구로 교환해요.'},
 park:{name:'냥냥 놀이공원',icon:'🎡',desc:'대관람차·회전목마·미니게임',tip:'대관람차와 회전목마를 타거나 인형 뽑기와 풍선 놀이를 즐겨요.'},
 bakery:{name:'달콤한 베이커리',icon:'🍰',desc:'케이크 꾸미기·요리·판매',tip:'케이크 주문을 만들고 수확한 재료로 요리도 해 봐요.'}
};
export const JOBS={
 snow:{title:'선물 포장',icon:'🎁',x:1.5,z:-.6,range:1.55,pay:24,steps:[['상자 고르기',['빨간 상자','민트 상자','크림 상자']],['리본 묶기',['분홍 리본','별무늬 리본','초록 리본']],['카드 붙이기',['눈꽃 카드','별 카드','하트 카드']]]},
 forest:{title:'버섯 분류',icon:'🍄',x:-2.52,z:-.27,range:1.55,pay:22,steps:[['첫 바구니',['분홍 버섯','갈색 버섯','노란 버섯']],['두 번째 바구니',['분홍 버섯','갈색 버섯','노란 버섯']],['세 번째 바구니',['분홍 버섯','갈색 버섯','노란 버섯']]]},
 cherry:{title:'꽃다발 만들기',icon:'💐',x:-3.45,z:2.65,range:1.7,pay:22,steps:[['꽃 고르기',['벚꽃','장미','데이지']],['포장지 고르기',['분홍 종이','크림 종이','하늘색 종이']],['리본 묶기',['민트 리본','노란 리본','흰 리본']]]},
 cafe:{title:'카페 아르바이트',icon:'☕',x:0,z:-3.65,range:2.0,pay:30,steps:[['음료 만들기',['아메리카노','카페라테','딸기라테']],['컵 고르기',['분홍 컵','초록 컵','크림 컵']],['디저트 담기',['쿠키','케이크','크루아상']]]},
 shop:{title:'진열 정리',icon:'🛍️',x:0,z:-3.6,range:2.0,pay:24,steps:[['모자 진열',['비니','베레모','벚꽃핀']],['가구 진열',['소파','탁자','책장']],['화분 진열',['꽃 화분','버섯 화분','딸기 화분']]]},
 beach:{title:'조개 찾기',icon:'🐚',x:2.5,z:-2.8,range:1.7,pay:24},
 beachCrab:{area:'beach',title:'아기 게의 조개 배달',icon:'🦀',x:-3.1,z:0,range:1.7,pay:22,bonusOnly:true},
 park:{title:'인형 뽑기',icon:'🧸',x:-3.6,z:-1.5,range:1.85,pay:28},
 parkBalloon:{area:'park',title:'풍선 터뜨리기',icon:'🎈',x:3.6,z:-1.5,range:1.85,pay:26},
 bakery:{title:'케이크 꾸미기',icon:'🍰',x:0,z:-3.65,range:2,pay:30}
};
export const PLOTS=[-.25,2.25,-2.75].flatMap(z=>[-3.4,0,3.4].map(x=>({x,z})));
export const FARM_EXPANSION_PRICE=150;
export const HOME_EXPANSION_PRICE=800;
export const JOB_DURATION=30*60000;
export const CROPS=[{id:'strawberry',name:'딸기',icon:'🍓',grow:35000,price:14},{id:'tomato',name:'토마토',icon:'🍅',grow:50000,price:19},{id:'peach',name:'복숭아',icon:'🍑',grow:70000,price:28},{id:'blueberry',name:'블루베리',icon:'🫐',grow:80000,price:33,level:2},{id:'honey-melon',name:'꿀 멜론',icon:'🍈',grow:95000,price:42,level:3}];
export const FISH=[{id:'minnow',name:'작은 피라미',icon:'🐟',price:18},{id:'crucian',name:'붕어',icon:'🐠',price:26},{id:'goldfish',name:'금빛 물고기',icon:'🐡',price:42},{id:'pink-koi',name:'꽃빛 비단잉어',icon:'🐠',price:65,level:2},{id:'moon-fish',name:'달빛 물고기',icon:'🐟',price:105,level:3}];
// Three calm timing catches. The wide green zone repeats indefinitely during the attempt.
export const FISH_REEL={cycle:3400,min:700,max:2350,goal:3,grace:350};
export const reelPhase=(phaseAt,now=Date.now())=>Math.max(0,now-phaseAt)%FISH_REEL.cycle;
export const FISH_SPOT={x:0,z:1.7,range:1.65};
export const SHELLS=[{id:'pink-shell',name:'분홍 조개',icon:'🐚'},{id:'blue-shell',name:'파도빛 조개',icon:'🌊'},{id:'pearl-shell',name:'진주 조개',icon:'🦪'}];
export const SHELL_SPOT={x:-3.1,z:0,range:1.7},SHELL_EXCHANGE={x:4,z:2.4,range:1.8},SHELL_COOLDOWN=8000;
export const BAKERY_KITCHEN={x:-4.8,z:-2.2,range:1.8},BAKERY_SELL={x:4.65,z:1.9,range:1.9};
export const shellCount=life=>SHELLS.reduce((n,item)=>n+(life.shells?.[item.id]||0),0);
export const MARKET_SPOT={x:0,z:-4.65,range:2};
export const SHOP=[
 {id:'santa-hat',key:'hat',value:5,name:'산타 모자',icon:'🎅',price:120,legacy:'snow'},
 {id:'cherry-crown',key:'hat',value:6,name:'벚꽃핀',icon:'🌸',price:120,legacy:'cherry'},
 {id:'mushroom-pot',key:'plant',value:3,name:'버섯 정원 화분',icon:'🍄',price:130,legacy:'forest'},
 {id:'star-sofa',key:'sofa',value:6,name:'별빛 소파',icon:'⭐',price:250,legacy:'all'},
 {id:'caramel-sofa',key:'sofa',value:7,name:'카라멜 밀크 소파',icon:'🛋️',price:160},
 {id:'mint-sofa',key:'sofa',value:8,name:'민트 초코 소파',icon:'🛋️',price:180},
 {id:'berry-pot',key:'plant',value:4,name:'딸기 화분',icon:'🍓',price:100},
 {id:'ivory-rug',key:'rug',value:6,name:'구름 카펫',icon:'☁️',price:90},
 // v0.49 boutique collection: add only, never recycle earlier IDs.
 {id:'straw-sunhat',key:'hat',value:7,name:'밀짚 햇',icon:'👒',price:110,new:true},
 {id:'cat-knit-hat',key:'hat',value:8,name:'고양이 귀 니트 모자',icon:'🐱',price:140,new:true},
 {id:'ribbon-bonnet',key:'hat',value:9,name:'리본 보닛',icon:'🎀',price:130,new:true},
 {id:'flower-cardigan',key:'top',value:8,name:'꽃 자수 카디건',icon:'🌼',price:160,new:true},
 {id:'cable-turtleneck',key:'top',value:9,name:'케이블 터틀넥',icon:'🧶',price:145,new:true},
 {id:'cafe-apron',key:'top',value:10,name:'카페 앞치마',icon:'☕',price:100,new:true},
 {id:'knit-dress',key:'outfitStyle',value:4,name:'니트 원피스',icon:'👗',price:190,new:true},
 {id:'linen-dress',key:'outfitStyle',value:5,name:'린넨 원피스',icon:'👗',price:185,new:true},
 {id:'ribbon-flats',key:'shoe',value:5,name:'리본 플랫',icon:'🩰',price:95,new:true},
 {id:'summer-sandals',key:'shoe',value:6,name:'샌들',icon:'👡',price:85,new:true},
 {id:'mini-crossbody',key:'accessory',value:1,name:'미니 크로스백',icon:'👜',price:125,new:true},
 {id:'ribbon-pendant',key:'accessory',value:2,name:'리본 목걸이',icon:'🎀',price:75,new:true},
 {id:'little-tote',key:'accessory',value:3,name:'미니 토트백',icon:'👜',price:110,new:true},
 {id:'heart-sofa',key:'sofa',value:9,name:'하트 쿠션 소파',icon:'💗',price:230,new:true},
 {id:'cloud-sofa',key:'sofa',value:10,name:'구름 소파',icon:'☁️',price:245,new:true},
 {id:'petal-rug',key:'rug',value:7,name:'꽃잎 카펫',icon:'🌸',price:125,new:true},
 {id:'paw-rug',key:'rug',value:8,name:'발바닥 카펫',icon:'🐾',price:120,new:true},
 {id:'strawberry-bed',key:'bed',value:6,name:'딸기 퀼트 침구',icon:'🍓',price:185,new:true},
 {id:'cloud-bed',key:'bed',value:7,name:'하늘 구름 침구',icon:'☁️',price:180,new:true},
 {id:'flower-table',key:'table',value:3,name:'꽃잎 티테이블',icon:'🌼',price:150,new:true},
 {id:'cake-table',key:'table',value:4,name:'딸기 케이크 탁자',icon:'🍰',price:165,new:true},
 {id:'dessert-cabinet',key:'extra',value:4,name:'디저트 진열장',icon:'🧁',price:190,new:true},
 {id:'pastel-wardrobe',key:'extra',value:5,name:'파스텔 옷장',icon:'🪞',price:210,new:true},
 {id:'lavender-pot',key:'plant',value:5,name:'라벤더 한 다발',icon:'🪻',price:90,new:true},
 {id:'sunflower-pot',key:'plant',value:6,name:'해바라기 화분',icon:'🌻',price:105,new:true},
 {id:'bonsai-pot',key:'plant',value:7,name:'작은 분재',icon:'🌳',price:135,new:true},
 {id:'cloud-tower',key:'tower',value:3,name:'구름 캣타워',icon:'☁️',price:240,new:true},
 {id:'forest-tower',key:'tower',value:4,name:'나무 요정 캣타워',icon:'🌿',price:250,new:true},
 {id:'berry-wall',key:'wall',value:6,name:'딸기 체크 벽지',icon:'🍓',price:90,new:true},
 {id:'mint-wall',key:'wall',value:7,name:'민트 스트라이프 벽지',icon:'🌿',price:90,new:true},
 {id:'pearl-hairpin',key:'hat',value:10,name:'진주 머리핀',icon:'📎',price:45,new:true},
 {id:'ribbon-headband',key:'hat',value:11,name:'리본 머리띠',icon:'🎀',price:65,new:true},
 {id:'cat-ear-headband',key:'hat',value:12,name:'고양이 귀 머리띠',icon:'🐱',price:80,new:true},
 {id:'garden-rose',key:'garden',value:1,name:'장미빛 미니 정원',icon:'🌷',price:320},
 {id:'garden-herb',key:'garden',value:2,name:'초록 허브 정원',icon:'🌿',price:320},
 {id:'frill-ribbon-blouse',key:'top',value:11,name:'프릴 리본 블라우스',icon:'🎀',price:135,new:true,series:'v53'},
 {id:'teddy-knit',key:'top',value:12,name:'테디 자수 니트',icon:'🧸',price:145,new:true,series:'v53'},
 {id:'tweed-jacket',key:'top',value:13,name:'트위드 재킷',icon:'🧥',price:165,new:true,series:'v53'},
 {id:'picnic-check-dress',key:'outfitStyle',value:6,name:'피크닉 체크 원피스',icon:'👗',price:195,new:true,series:'v53'},
 {id:'lace-ribbon-dress',key:'outfitStyle',value:7,name:'레이스 리본 원피스',icon:'👗',price:210,new:true,series:'v53'},
 {id:'bear-pajama',key:'outfitStyle',value:8,name:'포근한 곰돌이 잠옷',icon:'🧸',price:180,new:true,series:'v58'},
 {id:'rabbit-pajama',key:'outfitStyle',value:9,name:'폭신한 토끼 잠옷',icon:'🐰',price:180,new:true,series:'v58'},
 {id:'cat-pajama',key:'outfitStyle',value:10,name:'말랑한 고양이 잠옷',icon:'🐱',price:180,new:true,series:'v58'},
 {id:'bunny-slippers',key:'shoe',value:7,name:'토끼 슬리퍼',icon:'🐰',price:95,new:true,series:'v58'},
 {id:'bear-slippers',key:'shoe',value:8,name:'곰돌이 슬리퍼',icon:'🧸',price:95,new:true,series:'v58'},
 {id:'heart-bag',key:'accessory',value:4,name:'하트 미니백',icon:'💗',price:140,new:true,series:'v58'},
 {id:'pastel-desk',key:'desk',value:2,name:'파스텔 게이밍 책상',icon:'💻',price:220,new:true,series:'v58'},
 {id:'berry-dining',key:'dining',value:2,name:'딸기빛 라운드 식탁',icon:'🍽️',price:170,new:true,series:'v58'},
 {id:'mint-sink',key:'sink',value:2,name:'민트 싱크대',icon:'🚰',price:180,new:true,series:'v58'},
 {id:'pink-fridge',key:'fridge',value:2,name:'핑크 레트로 냉장고',icon:'🧊',price:200,new:true,series:'v58'},
 {id:'lavender-coffee',key:'coffee',value:2,name:'라벤더 홈카페',icon:'☕',price:160,new:true,series:'v58'},
 {id:'round-glasses',key:'glasses',value:1,name:'동글 브라운 안경',icon:'👓',price:75,new:true,series:'v58'},
 {id:'gold-glasses',key:'glasses',value:2,name:'로즈골드 안경',icon:'👓',price:90,new:true,series:'v58'},
 {id:'sunglasses',key:'glasses',value:3,name:'코코아 선글라스',icon:'🕶️',price:110,new:true,series:'v58'},
 {id:'loose-hoodie',key:'top',value:14,name:'스트리트 루즈핏 후드',icon:'🧥',price:150,new:true,series:'v58'},
 {id:'track-set',key:'outfitStyle',value:11,name:'포근한 트레이닝 세트',icon:'👟',price:175,new:true,series:'v58'},
 {id:'sea-shell-table',key:'table',value:5,name:'진주 조개 티테이블',icon:'🐚',price:0,shellPrice:8,new:true,series:'v60'},
 {id:'sea-shell-garden',key:'garden',value:3,name:'파도빛 조개 정원',icon:'🌊',price:0,shellPrice:14,new:true,series:'v60'},
 {id:'moon-cloud-rug',key:'rug',value:9,name:'달님 구름 카펫',icon:'🌙',price:145,new:true,series:'v66'},
 {id:'ribbon-macaron-table',key:'table',value:6,name:'리본 마카롱 탁자',icon:'🎀',price:195,new:true,series:'v66'},
 {id:'bunny-flower-garden',key:'garden',value:4,name:'토끼의 꽃 정원',icon:'🐰',price:350,new:true,series:'v66'}
];
export const LOOK_SHOP_KEYS=['hat','top','outfitStyle','shoe','accessory','glasses'];
export const ROOM_SHOP_KEYS=['sofa','plant','rug','bed','table','extra','tower','tower2','wall','garden','desk','dining','sink','fridge','coffee'];
export const SHOP_CATEGORIES=[['all','전체'],['fashion','의류'],['hat','모자·머리 장식'],['shoe','신발'],['accessory','액세서리'],['furniture','가구'],['decor','인테리어'],['plant','화분']];
export function shopCategory(key){if(key==='glasses')return 'accessory';return ['top','outfitStyle'].includes(key)?'fashion':['sofa','bed','table','extra','tower','desk','dining','sink','fridge','coffee'].includes(key)?'furniture':['rug','wall','garden'].includes(key)?'decor':key;}
export const saleItems=[...CROPS,...FISH,...RECIPES];
const cap=(n,max=999999)=>Number.isInteger(n)?Math.max(0,Math.min(max,n)):0;
const valid=(list,id)=>list.some(o=>o.id===id);
function legacyIds(ids){return SHOP.filter(item=>item.legacy&&legacyUnlocked(REWARDS.find(r=>r.id===item.legacy),ids||[])).map(item=>item.id)}
// Calendar days are shared by guest and account players, reset at Korean midnight.
export const lifeDay=(now=Date.now())=>new Date(now+9*3600000).toISOString().slice(0,10);
const dayIndex=day=>Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
export function dailyTasks(day=lifeDay()){
 const d=dayIndex(day),jobs=Object.keys(JOBS).filter(id=>!JOBS[id].bonusOnly&&(day>='2026-12-30'||JOBS[id].steps)),job=jobs[((d%jobs.length)+jobs.length)%jobs.length],area=JOBS[job].area||job;
 const residents=['코코','나나','모모','루루','별이'];
 return [
  {id:'job',area,job,icon:JOBS[job].icon,resident:residents[d%5],label:AREA_INFO[area].name+'에서 '+JOBS[job].title+' '+(1+d%2)+'회',target:1+d%2,reward:35+10*(d%2)},
  {id:'fish',area:'lake',icon:'🎣',resident:residents[(d+1)%5],label:'물고기 '+(2+d%2)+'마리 낚기',target:2+d%2,reward:40+10*(d%2)},
  {id:'farm',area:'farm',icon:'🌱',resident:residents[(d+2)%5],label:'텃밭에서 열매 '+(1+(d+1)%2)+'번 수확하기',target:1+(d+1)%2,reward:35+10*((d+1)%2)}
 ];
}
export function dailyOffers(day=lifeDay()){
 const d=dayIndex(day),eligible=SHOP.filter(i=>!i.legacy&&!i.shellPrice);
 const start=((d*5)%eligible.length+eligible.length)%eligible.length;
 return Array.from({length:6},(_,i)=>eligible[(start+i)%eligible.length].id);
}
export function itemPrice(item,now=Date.now()){return dailyOffers(lifeDay(now)).includes(item.id)?Math.max(1,Math.floor(item.price*.9)):item.price;}
export function villageWeather(day=lifeDay(),area='forest'){const d=dayIndex(day);if(area==='snow')return '눈';if(['home','cafe','shop','bakery'].includes(area))return '실내';return ['맑음','구름','산들바람','보슬비'][(d+Math.max(0,AREAS.indexOf(area)))%4];}
export const skillLevel=x=>x>=8?3:x>=3?2:1;
export const skillNames={farm:'농장',fish:'낚시',cafe:'카페',work:'마을 일'};
export function jobPay(j,skill,day=lifeDay()){return j.pay+(skillLevel(skill)-1)*5+(dayIndex(day)%4===0?5:0);}
export function safeLife(input,ids=[],now=Date.now()){
 const p=input&&typeof input==='object'?input:{},owned=new Set([...legacyIds(ids),...(Array.isArray(p.owned)?p.owned.filter(id=>valid(SHOP,id)):[])]);
 const inventory={};for(const item of saleItems)inventory[item.id]=cap(p.inventory?.[item.id],999);
 const plots=PLOTS.map((_,i)=>{const q=p.plots?.[i];return q&&valid(CROPS,q.crop)&&Number.isFinite(q.readyAt)&&q.readyAt>0?{crop:q.crop,readyAt:q.readyAt}:null});
 const job=p.job,j=job&&JOBS[job.area],step=job?.step;
 const puzzle=j?safePuzzle(job.puzzle,job.area):null;
 const legacyActive=j?.steps&&Number.isFinite(job.started)&&Number.isFinite(job.nextAt)&&Array.isArray(job.order)&&job.order.length===3&&job.order.every((n,i)=>Number.isInteger(n)&&n>=0&&n<j.steps[i][1].length)&&Number.isInteger(step)&&step>=0&&step<3?{area:job.area,order:[...job.order],step,started:job.started,nextAt:job.nextAt}:null;
 const active=puzzle&&Number.isFinite(job.started)&&Number.isFinite(job.nextAt)?{area:job.area,puzzle,started:job.started,nextAt:job.nextAt}:legacyActive;
 const fish=p.fish&&Number.isFinite(p.fish.readyAt)&&Number.isFinite(p.fish.started)&&valid(FISH,p.fish.type)?{started:p.fish.started,readyAt:p.fish.readyAt,type:p.fish.type,...(p.fish.reel===true?{reel:true,pulls:cap(p.fish.pulls,FISH_REEL.goal-1),phaseAt:Number.isFinite(p.fish.phaseAt)?Math.max(p.fish.readyAt,p.fish.phaseAt):p.fish.readyAt}: {})}:null;
 const day=lifeDay(now),daily={day,progress:{},claimed:[]},skills={},collection={};
 for(const k of Object.keys(skillNames))skills[k]=cap(p.skills?.[k],99999);
 const shells={},shellCollection={};for(const item of SHELLS){shells[item.id]=cap(p.shells?.[item.id],999);shellCollection[item.id]=Math.max(shells[item.id],cap(p.shellCollection?.[item.id],99999));}
 const recipeCollection=safeRecipeCollection(p.recipeCollection);for(const item of RECIPES)recipeCollection[item.id]=Math.max(recipeCollection[item.id],inventory[item.id],cap(p.collection?.[item.id],99999));
 for(const i of saleItems)collection[i.id]=Math.max(inventory[i.id],cap(p.collection?.[i.id],99999));
 for(const q of dailyTasks(day))daily.progress[q.id]=p.daily?.day===day?cap(p.daily.progress?.[q.id],q.target):0;
 if(p.daily?.day===day&&Array.isArray(p.daily.claimed))daily.claimed=[...new Set(p.daily.claimed.filter(id=>dailyTasks(day).some(q=>q.id===id&&daily.progress[id]>=q.target)))];
 const farmCapacity=p.farmCapacity===9||plots.slice(6).some(Boolean)?9:6,jobStars={};for(const k of Object.keys(JOBS))jobStars[k]=cap(p.jobStars?.[k],3);
 return {shells,shellCollection,shellAt:Number.isFinite(p.shellAt)?Math.min(now,Math.max(0,p.shellAt)):0,recipeCollection,farmCapacity,homeExpanded:p.homeExpanded===true,jobStars,coins:Number.isInteger(p.coins)?cap(p.coins):100,owned:[...owned],inventory,plots,job:active,fish,jobAt:Number.isFinite(p.jobAt)?p.jobAt:0,fishAt:Number.isFinite(p.fishAt)?p.fishAt:0,skills,collection,daily};
}
export const shopItem=(key,value)=>key==='tower2'?(value>0?SHOP.find(i=>i.key==='tower'&&i.value===value-1):undefined):SHOP.find(i=>i.key===key&&i.value===value);
export const owns=(life,key,value)=>{const item=shopItem(key,value);return !item||life.owned.includes(item.id);};
function error(msg,status=400){const e=Error(msg);e.status=status;throw e;}
export function taskLocation(action,d){
 if(['job-start','job-step','job-puzzle'].includes(action)){const j=JOBS[d.area];if(!j)error('일거리를 확인해 주세요.');return {area:d.area,...j};}
 if(['plant','harvest','farm-expand'].includes(action)){const v=PLOTS[d.plot];if(!Number.isInteger(d.plot)||!v)error('밭을 선택해 주세요.');return {area:'farm',...v,range:1.75};}
 if(['fish-start','fish-catch','fish-reel','fish-reset'].includes(action))return {area:'lake',...FISH_SPOT};
 if(action==='shell-collect')return {area:'beach',...SHELL_SPOT};
 if(action==='shell-exchange')return {area:'beach',...SHELL_EXCHANGE};
 if(action==='cook'&&d.station==='bakery')return {area:'bakery',...BAKERY_KITCHEN};
 if(action==='buy')return {area:'shop',x:0,z:0,range:10}; // any of the store displays
 if(action==='sell')return null; // sell from inventory using the market menu in the shop or at the farm/lake stalls.
 return null;
}
export function actLife(input,ids,action,d={},now=Date.now(),rand=Math.random){
 const s=safeLife(input,ids,now);let message='',earned=0,stars=0;
 const credit=n=>{s.coins=Math.min(999999,s.coins+n);earned=n;};
 const add=(type,area)=>{const q=dailyTasks(s.daily.day).find(q=>q.id===type&&(q.job||q.area)===area);if(q)s.daily.progress[q.id]=Math.min(q.target,s.daily.progress[q.id]+1);};
 const xp=key=>{s.skills[key]=Math.min(99999,s.skills[key]+1);};
 const addShell=()=>{const v=rand(),item=SHELLS[v<.58?0:v<.88?1:2];if(s.shells[item.id]>=999)return null;s.shells[item.id]++;s.shellCollection[item.id]=Math.min(99999,s.shellCollection[item.id]+1);return item;};
 const finish=(j,area,n=1)=>{s.job=null;s.jobAt=now;const key=area==='cafe'?'cafe':'work',bonus=area==='cafe'&&d.friendShift===true?8:0;stars=n;s.jobStars[area]=Math.max(s.jobStars[area],n);credit(jobPay(j,s.skills[key],s.daily.day)+bonus+([0,0,5,10][n]||0));xp(key);add('job',area);message='일을 마쳤어요! '+('★'.repeat(n))+' +'+earned+' 코인'+(bonus?' · 친구와 함께 일하기 보너스!':'');if(area==='beach'||area==='beachCrab'){let count=0;for(let i=0;i<(area==='beachCrab'?3:2);i++)count+=Number(!!addShell());if(count)message+=' · 조개 '+count+'개!';}};
 const collect=(id,n)=>{s.collection[id]=Math.min(99999,s.collection[id]+n);};
 if(action==='job-start'){
  const j=JOBS[d.area];if(!j)error('일거리를 확인해 주세요.');if(now-s.jobAt<1800)error('잠깐 쉬었다 다시 해 주세요.',429);
  if(d.puzzle===true||!j.steps){
   const snowMode=d.puzzleVersion===55?'link':d.puzzleVersion===54?'wrap':undefined,beachLegacy=d.puzzleVersion!==61;
   const fresh=!s.job||s.job.area!==d.area||!s.job.puzzle||now-s.job.started>JOB_DURATION||d.restart===true;
   if(!fresh&&d.area==='beach'&&((s.job.puzzle.mode==='hunt')===beachLegacy))s.job={area:d.area,puzzle:switchBeachMode(s.job.puzzle,beachLegacy,rand),started:now,nextAt:now+130};
   else if(fresh||(d.area==='snow'&&s.job.puzzle.mode!==snowMode))s.job={area:d.area,puzzle:puzzleStart(d.area,rand,d.area==='snow'?(snowMode==='link'?false:snowMode==='wrap'?'wrap':true):false,d.area==='beach'&&beachLegacy),started:now,nextAt:now+130};
   message='미니게임을 시작해요!';
  }
  else if(!s.job||s.job.area!==d.area||s.job.puzzle||now-s.job.started>300000)s.job={area:d.area,order:j.steps.map(a=>Math.floor(rand()*a[1].length)),step:0,started:now,nextAt:now+250};
  if(!message)message='주문서를 확인해 주세요.';
 }else if(action==='job-puzzle'){
  const j=JOBS[d.area],q=s.job;if(!j||!q?.puzzle||q.area!==d.area||now-q.started>JOB_DURATION)error('새 일거리를 시작해 주세요.');if(now<q.nextAt)error('잠시 기다려 주세요.',429);
  if(d.area==='beach'&&((q.puzzle.mode==='hunt')===(d.puzzleVersion!==61))){q.puzzle=switchBeachMode(q.puzzle,d.puzzleVersion!==61,rand);q.started=now;q.nextAt=now+100;message='조개 찾기 게임을 이어서 할 수 있어요.';}else{const result=puzzleMove(q.puzzle,d,rand);q.puzzle=result.puzzle;q.nextAt=now+100;if(result.done)finish(j,d.area,result.stars);else message=result.message;}
 }else if(action==='job-step'){
  const j=JOBS[d.area],q=s.job;if(!j||!q||q.puzzle||q.area!==d.area||now-q.started>300000)error('새 일거리를 시작해 주세요.');
  if(now<q.nextAt)error('잠깐 기다려 주세요.',429);
  if(!Number.isInteger(d.choice)||d.choice!==q.order[q.step])error('주문서를 다시 확인해 주세요.');
  q.step++;q.nextAt=now+250;if(q.step===3)finish(j,d.area,1);else message='잘했어요! 다음 차례예요.';
 }else if(action==='shell-collect'){
  if(now-s.shellAt<SHELL_COOLDOWN)error('파도가 밀려오는 동안 잠깐 기다려 주세요.',429);
  const item=addShell();if(!item)error('조개 가방이 가득 찼어요.');s.shellAt=now;message=item.icon+' '+item.name+'을(를) 주웠어요!';
 }else if(action==='shell-exchange'){
  const item=SHOP.find(i=>i.id===d.id&&i.shellPrice);if(!item)error('교환할 아이템을 선택해 주세요.');if(s.owned.includes(item.id))error('이미 가지고 있는 아이템이에요.');if(shellCount(s)<item.shellPrice)error('조개가 부족해요.');
  let left=item.shellPrice;for(const shell of SHELLS){const n=Math.min(left,s.shells[shell.id]);s.shells[shell.id]-=n;left-=n;}s.owned.push(item.id);message=item.name+' 교환 완료! 🐚';
 }else if(action==='cook'){
  if(!['home','bakery'].includes(d.station))error('조리대를 선택해 주세요.');message=cookRecipe(s,d.id).message;
 }else if(action==='home-expand'){
  if(s.homeExpanded)error('이미 2층을 확장했어요.');if(s.coins<HOME_EXPANSION_PRICE)error('코인이 부족해요.');s.coins-=HOME_EXPANSION_PRICE;s.homeExpanded=true;message='우리 집 2층이 열렸어요! 🏡';
 }else if(action==='farm-expand'){
  if(s.farmCapacity>=9)error('이미 농장을 확장했어요.');if(!Number.isInteger(d.plot)||d.plot<6||d.plot>=9)error('확장할 텃밭을 선택해 주세요.');if(s.coins<FARM_EXPANSION_PRICE)error('코인이 부족해요.');s.coins-=FARM_EXPANSION_PRICE;s.farmCapacity=9;message='새 텃밭 3곳이 열렸어요! 🌱';
 }else if(action==='plant'){
  const i=d.plot,crop=CROPS.find(c=>c.id===d.crop);if(!Number.isInteger(i)||!PLOTS[i]||i>=s.farmCapacity||!crop)error('씨앗과 밭을 골라 주세요.');
  if(skillLevel(s.skills.farm)<(crop.level||1))error('농장 숙련도를 올리면 이 씨앗을 심을 수 있어요.');
  if(s.plots[i])error('이미 씨앗을 심었어요.');s.plots[i]={crop:crop.id,readyAt:now+crop.grow};message=crop.name+' 씨앗을 심었어요.';
 }else if(action==='harvest'){
  const i=d.plot,q=s.plots[i],crop=CROPS.find(c=>c.id===q?.crop);if(!Number.isInteger(i)||!crop)error('먼저 씨앗을 심어 주세요.');
  if(q.readyAt>now)error('열매가 아직 자라는 중이에요.');if(s.inventory[crop.id]>996)error('가방이 가득 찼어요. 먼저 판매해 주세요.');
  s.inventory[crop.id]+=3;collect(crop.id,3);xp('farm');add('farm','farm');s.plots[i]=null;message=crop.name+' 3개를 수확했어요!';
 }else if(action==='fish-start'){
  if(s.fish&&now-s.fish.started<300000&&!(d.reel===true&&!s.fish.reel)){message='입질을 기다려 주세요.';}
  else {if(now-s.fishAt<1800)error('잠깐 쉬었다 낚싯대를 던져 주세요.',429);const f=rand(),lv=skillLevel(s.skills.fish),type=f<.035&&lv>=3?4:f<.13&&lv>=2?3:f<.46?0:f<.85?1:2;
   const readyAt=now+ (d.reel===true?1800+Math.floor(rand()*1600):4000+Math.floor(rand()*3500));
   s.fish={type:FISH[type].id,started:now,readyAt,...(d.reel===true?{reel:true,pulls:0,phaseAt:readyAt}:{})};message='낚싯대를 던졌어요!';}
 }else if(action==='fish-reset'){
  s.fish=null;message='다시 낚싯대를 던져 봐요.';
 }else if(action==='fish-catch'||action==='fish-reel'){
  const q=s.fish,f=FISH.find(f=>f.id===q?.type);if(!f||now-q.started>300000)error('낚싯대를 다시 던져 주세요.');
  if(now<q.readyAt)error('아직 입질이 오지 않았어요.');
  if(q.reel&&action!=='fish-reel')error('낚시 미니게임을 이어서 해 주세요.');
  if(!q.reel&&action==='fish-reel')error('낚싯대를 다시 던져 주세요.');
  let landed=false;
  if(q.reel){
   const phase=reelPhase(q.phaseAt,now),{min,max,grace,goal}=FISH_REEL;
   if(now<q.phaseAt||phase<min-grace||phase>max+grace){message='괜찮아요! 초록색 구간에서 다시 눌러 봐요.';}
   else{q.pulls++;landed=q.pulls>=goal;if(!landed){q.phaseAt=now+350;message='좋아요! '+q.pulls+' / '+goal+'번 감았어요.';}}
  }else if(now>q.readyAt+8500){s.fish=null;s.fishAt=0;message='물고기가 살짝 도망갔어요. 다시 도전해 봐요!';}
  else landed=true;
  if(landed){if(s.inventory[f.id]>=999)error('가방에 자리가 없어요.');s.fish=null;s.fishAt=now;s.inventory[f.id]++;const first=!s.collection[f.id];collect(f.id,1);xp('fish');add('fish','lake');message=f.name+'을(를) 낚았어요!'+(first?' · 새 도감 기록!':'');}
 }else if(action==='sell'){
  const f=saleItems.find(f=>f.id===d.id),n=d.qty;if(!f||!Number.isInteger(n)||n<1||n>s.inventory[f.id])error('판매할 물건을 확인해 주세요.');
  s.inventory[f.id]-=n;credit(n*f.price);message=f.name+' '+n+'개 판매! +'+earned+' 코인';
 }else if(action==='buy'){
  const item=SHOP.find(i=>i.id===d.id);if(!item)error('아이템을 찾을 수 없어요.');if(item.shellPrice)error('바닷가 조개 교환소에서 교환해 주세요.');if(s.owned.includes(item.id))error('이미 가지고 있는 아이템이에요.');
  const price=itemPrice(item,now);if(s.coins<price)error('코인이 부족해요.');s.coins-=price;s.owned.push(item.id);message=item.name+' 구매 완료!';
 }else if(action==='daily-claim'){
  const q=dailyTasks(s.daily.day).find(q=>q.id===d.id);if(!q||s.daily.progress[q.id]<q.target)error('부탁을 먼저 완료해 주세요.');if(s.daily.claimed.includes(q.id))error('이미 받은 보상이에요.');s.daily.claimed.push(q.id);credit(q.reward);message=q.resident+'의 감사 선물! +'+earned+' 코인';
 }else if(action!=='state')error('지원하지 않는 생활 활동이에요.');
 return {life:s,message,earned,stars};
}
