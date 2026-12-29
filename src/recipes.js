// Shared cooking economy. Dish IDs are permanent, and raw ingredients are
// consumed atomically before one finished dish can enter the player's bag.
// No dependency on life.js so this module works in both Worker and client.
export const RECIPES=[
 {id:'berry-jam',name:'딸기 잼',icon:'🍓',ingredients:{strawberry:2},price:36,desc:'햇살을 담은 달콤한 딸기 잼'},
 {id:'tomato-soup',name:'토마토 수프',icon:'🥣',ingredients:{tomato:2},price:48,desc:'따뜻하게 끓인 토마토 수프'},
 {id:'peach-cake',name:'복숭아 케이크',icon:'🍰',ingredients:{peach:1,strawberry:1},price:53,desc:'폭신한 케이크에 복숭아와 딸기를 듬뿍'},
 {id:'berry-tart',name:'별빛 베리 타르트',icon:'🥧',ingredients:{blueberry:1,strawberry:1},price:60,desc:'별빛처럼 반짝이는 새콤달콤 베리 타르트'},
 {id:'melon-parfait',name:'꿀 멜론 파르페',icon:'🍨',ingredients:{'honey-melon':1,peach:1},price:88,desc:'시원한 멜론과 복숭아가 가득한 파르페'},
 {id:'fish-stew',name:'물빛 생선 스튜',icon:'🍲',ingredients:{minnow:1,tomato:1},price:47,desc:'작은 피라미와 토마토를 뭉근하게 끓인 스튜'},
 {id:'grilled-crucian',name:'노릇노릇 붕어구이',icon:'🍽️',ingredients:{crucian:1,tomato:1},price:57,desc:'향긋한 토마토를 곁들인 고소한 생선구이'},
 {id:'fruit-picnic',name:'햇살 과일 바구니',icon:'🧺',ingredients:{strawberry:1,peach:1,blueberry:1,'honey-melon':1},price:145,desc:'싱그러운 농장의 과일 네 가지를 모은 피크닉 간식'}
];
const MAX_BAG=999,MAX_COLLECTION=99999;
const count=(value,max=MAX_COLLECTION)=>Number.isInteger(value)?Math.max(0,Math.min(max,value)):0;
const fail=message=>{const e=new Error(message);e.status=400;throw e;};
export function safeRecipeCollection(input){
 const out={};for(const r of RECIPES)out[r.id]=count(input?.[r.id]);return out;
}
// State must have server-sanitized inventory. Returns feedback for actLife;
// does not award coins or permit overriding recipe cost or output quantity.
export function cookRecipe(state,id){
 const r=RECIPES.find(r=>r.id===id);
 if(!r)fail('레시피를 다시 선택해 주세요.');
 if(!state?.inventory||typeof state.inventory!=='object')fail('가방을 불러오지 못했어요.');
 const bag=state.inventory;
 if(count(bag[r.id],MAX_BAG)>=MAX_BAG)fail('요리를 담을 자리가 없어요. 먼저 판매해 주세요.');
 if(!Object.entries(r.ingredients).every(([ingredient,n])=>count(bag[ingredient],MAX_BAG)>=n))fail('재료가 부족해요. 필요한 재료를 확인해 주세요.');
 const recipes=safeRecipeCollection(state.recipeCollection),first=recipes[r.id]===0;
 for(const [ingredient,n] of Object.entries(r.ingredients))bag[ingredient]=count(bag[ingredient],MAX_BAG)-n;
 bag[r.id]=count(bag[r.id],MAX_BAG)+1;
 recipes[r.id]=Math.min(MAX_COLLECTION,Math.max(recipes[r.id]+1,bag[r.id]));
 state.recipeCollection=recipes;
 // Keep general collection in sync where it already exists.
 if(state.collection&&typeof state.collection==='object')state.collection[r.id]=Math.min(MAX_COLLECTION,Math.max(count(state.collection[r.id])+1,bag[r.id]));
 return {recipe:r,first,message:r.icon+' '+r.name+' 완성!'+(first?' · 새 레시피를 기록했어요!':'')};
}
