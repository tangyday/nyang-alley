// Shared virtual economy. Currency is fictional, non-transferable, never real money.
// Worker applies these transitions to saved account state; guests use the same rules locally.
import {REWARDS,unlocked as legacyUnlocked} from './treasure.js';
export const AREAS=['snow','forest','cherry','cafe','farm','lake','shop'];
export const AREA_INFO={
 snow:{name:'별빛 산타마을',icon:'❄️',desc:'선물 포장 아르바이트',tip:'선물 포장대에서 포장 일을 해 보세요.'},
 forest:{name:'초록 숲속마을',icon:'🌿',desc:'버섯 바구니 분류',tip:'버섯 작업대에서 바구니를 채워 보세요.'},
 cherry:{name:'벚꽃 골목',icon:'🌸',desc:'꽃다발 만들기',tip:'꽃 공방에서 꽃다발을 만들어 보세요.'},
 cafe:{name:'냥냥 카페',icon:'☕',desc:'커피 한 잔과 카페 아르바이트',tip:'카페에서 커피를 마시거나 주문을 받아 보세요.'},
 farm:{name:'햇살 농장',icon:'🍓',desc:'씨앗 심기·열매 수확·판매',tip:'밭에 씨앗을 심고 자란 열매를 수확해요.'},
 lake:{name:'물빛 낚시터',icon:'🎣',desc:'낚시하고 물고기 판매',tip:'낚시터에서 입질을 기다리고 물고기를 낚아요.'},
 shop:{name:'냥냥 아이템샵',icon:'🛍️',desc:'옷과 가구 쇼핑·진열 정리',tip:'진열대를 구경하고 코인으로 아이템을 사요.'}
};
export const JOBS={
 snow:{title:'선물 포장',icon:'🎁',x:1.5,z:-.6,range:1.55,pay:24,steps:[['상자 고르기',['빨간 상자','민트 상자','크림 상자']],['리본 묶기',['분홍 리본','별무늬 리본','초록 리본']],['카드 붙이기',['눈꽃 카드','별 카드','하트 카드']]]},
 forest:{title:'버섯 분류',icon:'🍄',x:-2.52,z:-.27,range:1.55,pay:22,steps:[['첫 바구니',['분홍 버섯','갈색 버섯','노란 버섯']],['두 번째 바구니',['분홍 버섯','갈색 버섯','노란 버섯']],['세 번째 바구니',['분홍 버섯','갈색 버섯','노란 버섯']]]},
 cherry:{title:'꽃다발 만들기',icon:'💐',x:-4.7,z:2.65,range:1.7,pay:22,steps:[['꽃 고르기',['벚꽃','장미','데이지']],['포장지 고르기',['분홍 종이','크림 종이','하늘색 종이']],['리본 묶기',['민트 리본','노란 리본','흰 리본']]]},
 cafe:{title:'카페 아르바이트',icon:'☕',x:0,z:-3.65,range:2.0,pay:30,steps:[['음료 만들기',['아메리카노','카페라테','딸기라테']],['컵 고르기',['분홍 컵','초록 컵','크림 컵']],['디저트 담기',['쿠키','케이크','크루아상']]]},
 shop:{title:'진열 정리',icon:'🛍️',x:0,z:-3.6,range:2.0,pay:24,steps:[['모자 진열',['비니','베레모','화관']],['가구 진열',['소파','탁자','책장']],['화분 진열',['꽃 화분','버섯 화분','딸기 화분']]]}
};
export const PLOTS=[{x:-3.4,z:-.25},{x:0,z:-.25},{x:3.4,z:-.25}];
export const CROPS=[{id:'strawberry',name:'딸기',icon:'🍓',grow:35000,price:14},{id:'tomato',name:'토마토',icon:'🍅',grow:50000,price:19},{id:'peach',name:'복숭아',icon:'🍑',grow:70000,price:28}];
export const FISH=[{id:'minnow',name:'작은 피라미',icon:'🐟',price:18},{id:'crucian',name:'붕어',icon:'🐠',price:26},{id:'goldfish',name:'금빛 물고기',icon:'🐡',price:42}];
export const FISH_SPOT={x:0,z:1.7,range:1.65};
export const MARKET_SPOT={x:0,z:-3.6,range:2};
export const SHOP=[
 {id:'santa-hat',key:'hat',value:5,name:'산타 모자',icon:'🎅',price:120,legacy:'snow'},
 {id:'cherry-crown',key:'hat',value:6,name:'벚꽃 화관',icon:'🌸',price:120,legacy:'cherry'},
 {id:'mushroom-pot',key:'plant',value:3,name:'버섯 정원 화분',icon:'🍄',price:130,legacy:'forest'},
 {id:'star-sofa',key:'sofa',value:6,name:'별빛 소파',icon:'⭐',price:250,legacy:'all'},
 {id:'caramel-sofa',key:'sofa',value:7,name:'카라멜 밀크 소파',icon:'🛋️',price:160},
 {id:'mint-sofa',key:'sofa',value:8,name:'민트 초코 소파',icon:'🛋️',price:180},
 {id:'berry-pot',key:'plant',value:4,name:'딸기 화분',icon:'🍓',price:100},
 {id:'ivory-rug',key:'rug',value:6,name:'구름 카펫',icon:'☁️',price:90}
];
export const saleItems=[...CROPS,...FISH];
const cap=(n,max=999999)=>Number.isInteger(n)?Math.max(0,Math.min(max,n)):0;
const valid=(list,id)=>list.some(o=>o.id===id);
function legacyIds(ids){return SHOP.filter(item=>item.legacy&&legacyUnlocked(REWARDS.find(r=>r.id===item.legacy),ids||[])).map(item=>item.id)}
export function safeLife(input,ids=[]){
 const p=input&&typeof input==='object'?input:{},owned=new Set([...legacyIds(ids),...(Array.isArray(p.owned)?p.owned.filter(id=>valid(SHOP,id)):[])]);
 const inventory={};for(const item of saleItems)inventory[item.id]=cap(p.inventory?.[item.id],999);
 const plots=PLOTS.map((_,i)=>{const q=p.plots?.[i];return q&&valid(CROPS,q.crop)&&Number.isFinite(q.readyAt)&&q.readyAt>0?{crop:q.crop,readyAt:q.readyAt}:null});
 const job=p.job,j=job&&JOBS[job.area],step=job?.step;
 const active=j&&Number.isFinite(job.started)&&Number.isFinite(job.nextAt)&&Array.isArray(job.order)&&job.order.length===3&&job.order.every((n,i)=>Number.isInteger(n)&&n>=0&&n<j.steps[i][1].length)&&Number.isInteger(step)&&step>=0&&step<3?{area:job.area,order:[...job.order],step,started:job.started,nextAt:job.nextAt}:null;
 const fish=p.fish&&Number.isFinite(p.fish.readyAt)&&Number.isFinite(p.fish.started)&&valid(FISH,p.fish.type)?{started:p.fish.started,readyAt:p.fish.readyAt,type:p.fish.type}:null;
 return {coins:Number.isInteger(p.coins)?cap(p.coins):100,owned:[...owned],inventory,plots,job:active,fish,jobAt:Number.isFinite(p.jobAt)?p.jobAt:0,fishAt:Number.isFinite(p.fishAt)?p.fishAt:0};
}
export const shopItem=(key,value)=>SHOP.find(i=>i.key===key&&i.value===value);
export const owns=(life,key,value)=>{const item=shopItem(key,value);return !item||life.owned.includes(item.id);};
function error(msg,status=400){const e=Error(msg);e.status=status;throw e;}
export function taskLocation(action,d){
 if(['job-start','job-step'].includes(action)){const j=JOBS[d.area];if(!j)error('일거리를 확인해 주세요.');return {area:d.area,...j};}
 if(['plant','harvest'].includes(action)){const v=PLOTS[d.plot];if(!Number.isInteger(d.plot)||!v)error('밭을 선택해 주세요.');return {area:'farm',...v,range:1.75};}
 if(['fish-start','fish-catch'].includes(action))return {area:'lake',...FISH_SPOT};
 if(action==='buy')return {area:'shop',...MARKET_SPOT,range:7}; // any of the store displays
 if(action==='sell')return null; // sell from inventory using the market menu in the shop or at the farm/lake stalls.
 return null;
}
export function actLife(input,ids,action,d={},now=Date.now(),rand=Math.random){
 const s=safeLife(input,ids);let message='',earned=0;
 const credit=n=>{s.coins=Math.min(999999,s.coins+n);earned=n;};
 if(action==='job-start'){
  const j=JOBS[d.area];if(!j)error('일거리를 확인해 주세요.');if(now-s.jobAt<1800)error('잠깐 쉬었다 다시 해 주세요.',429);
  if(!s.job||s.job.area!==d.area||now-s.job.started>300000)s.job={area:d.area,order:j.steps.map(a=>Math.floor(rand()*a[1].length)),step:0,started:now,nextAt:now+250};
  message='주문서를 확인해 주세요.';
 }else if(action==='job-step'){
  const j=JOBS[d.area],q=s.job;if(!j||!q||q.area!==d.area||now-q.started>300000)error('새 일거리를 시작해 주세요.');
  if(now<q.nextAt)error('잠깐 기다려 주세요.',429);
  if(!Number.isInteger(d.choice)||d.choice!==q.order[q.step])error('주문서를 다시 확인해 주세요.');
  q.step++;q.nextAt=now+250;if(q.step===3){s.job=null;s.jobAt=now;credit(j.pay);message='일을 마쳤어요! +'+j.pay+' 코인';}else message='잘했어요! 다음 차례예요.';
 }else if(action==='plant'){
  const i=d.plot,crop=CROPS.find(c=>c.id===d.crop);if(!Number.isInteger(i)||!PLOTS[i]||!crop)error('씨앗과 밭을 골라 주세요.');
  if(s.plots[i])error('이미 씨앗을 심었어요.');s.plots[i]={crop:crop.id,readyAt:now+crop.grow};message=crop.name+' 씨앗을 심었어요.';
 }else if(action==='harvest'){
  const i=d.plot,q=s.plots[i],crop=CROPS.find(c=>c.id===q?.crop);if(!Number.isInteger(i)||!crop)error('먼저 씨앗을 심어 주세요.');
  if(q.readyAt>now)error('열매가 아직 자라는 중이에요.');if(s.inventory[crop.id]>996)error('가방이 가득 찼어요. 먼저 판매해 주세요.');
  s.inventory[crop.id]+=3;s.plots[i]=null;message=crop.name+' 3개를 수확했어요!';
 }else if(action==='fish-start'){
  if(s.fish&&now-s.fish.started<300000){message='입질을 기다려 주세요.';}
  else {if(now-s.fishAt<1800)error('잠깐 쉬었다 낚싯대를 던져 주세요.',429);const f=rand();s.fish={type:FISH[f<.55?0:f<.9?1:2].id,started:now,readyAt:now+4000+Math.floor(rand()*3500)};message='낚싯대를 던졌어요!';}
 }else if(action==='fish-catch'){
  const q=s.fish,f=FISH.find(f=>f.id===q?.type);if(!f||now-q.started>300000)error('낚싯대를 다시 던져 주세요.');
  if(now<q.readyAt)error('아직 입질이 오지 않았어요.');if(s.inventory[f.id]>=999)error('가방에 자리가 없어요.');
  s.fish=null;s.fishAt=now;s.inventory[f.id]++;message=f.name+'을(를) 낚았어요!';
 }else if(action==='sell'){
  const f=saleItems.find(f=>f.id===d.id),n=d.qty;if(!f||!Number.isInteger(n)||n<1||n>s.inventory[f.id])error('판매할 물건을 확인해 주세요.');
  s.inventory[f.id]-=n;credit(n*f.price);message=f.name+' '+n+'개 판매! +'+earned+' 코인';
 }else if(action==='buy'){
  const item=SHOP.find(i=>i.id===d.id);if(!item)error('아이템을 찾을 수 없어요.');if(s.owned.includes(item.id))error('이미 가지고 있는 아이템이에요.');
  if(s.coins<item.price)error('코인이 부족해요.');s.coins-=item.price;s.owned.push(item.id);message=item.name+' 구매 완료!';
 }else if(action!=='state')error('지원하지 않는 생활 활동이에요.');
 return {life:s,message,earned};
}
