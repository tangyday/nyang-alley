// Shared puzzle engine: every move is validated on the Worker, and rewards are
// based only on completed game state. Guest play uses the same pure functions.
export const PUZZLE_INFO={
 cafe:{title:'달콤한 카페 매치',desc:'가로·세로로 붙은 두 칸을 바꿔 같은 그림을 가로, 세로 또는 ㄱ자 모양으로 3개 이상 모아요. 15개를 모으면 주문 완료!',icon:'☕',target:15},
 snow:{title:'반짝반짝 선물 포장',desc:'같은 선물 두 개를 연결해요. 빈 칸이나 바깥 테두리로 두 번까지 꺾을 수 있어요. 8쌍을 포장하면 완료!',icon:'🎁'},
 forest:{title:'버섯 카드 짝맞추기',desc:'버섯 카드를 두 장씩 뒤집어 같은 그림 6쌍을 찾아요.',icon:'🍄'},
 cherry:{title:'꽃다발 디자인 퍼즐',desc:'주문받은 꽃 모양을 보고 아래 칸에 같은 꽃을 심어 주세요.',icon:'🌸'},
 beachCrab:{title:'아기 게의 조개 배달',desc:'아기 게 옆에 반짝이는 칸을 눌러 이동해요. 돌을 피해 조개 3개를 모은 뒤 바구니까지 도착하면 성공! 시간 제한은 없어요.',icon:'🦀'},
 beach:{title:'바닷가 조개 찾기',desc:'위에 표시된 보물과 똑같은 그림을 모래사장에서 한 번 눌러요. 5개를 찾으면 조개 2개와 코인을 얻어요!',icon:'🐚'},
 park:{title:'두근두근 인형 뽑기',desc:'목표 인형이 있는 칸을 골라요. 위에 있는 인형부터 꺼내 3개의 목표 인형을 찾으면 성공!',icon:'🧸'},
 parkBalloon:{title:'알록달록 풍선 터뜨리기',desc:'위에 표시된 색 순서대로 풍선 5개를 터뜨려요. 시간 제한 없이 천천히 해도 돼요!',icon:'🎈'},
 bakery:{title:'달콤한 케이크 주문',desc:'주문표에 맞춰 시트 두 장과 크림, 장식을 차례로 골라 케이크 2개를 완성해요.',icon:'🎂'},
 shop:{title:'알록달록 진열 정리',desc:'맨 위 상품을 같은 종류 위나 빈 선반에 옮겨, 종류별로 세 개씩 정리해요.',icon:'🛍️'}
};
export const CAFE_ICONS=['☕','🍓','🍪','🍰','🥐'],MUSHROOM_ICONS=['🍄','🌰','🌿','🍁','🫐','🌻'],FLOWER_ICONS=['🌷','🌼','🌸','🪻'],SHOP_ICONS=['🎀','👒','👟'];
export const WRAP_ICONS=['🎀','🎄','⭐','❄️','💙'],WRAP_NAMES=['분홍 리본','초록 나무','노란 별','보라 눈꽃','파란 하트'];
export const BEACH_ICONS=['🐚','🦪','🐌','🪸','⭐','🦀'],BEACH_NAMES=['소라','조개','고둥','산호','불가사리','아기 게'];
export const CLAW_ICONS=['🧸','🐱','🐰','🐶','🐼','🐥'],CLAW_NAMES=['곰인형','고양이','토끼','강아지','판다','병아리'];
export const BALLOON_ICONS=['🔴','🟡','🟢','🔵','🟣'],BALLOON_NAMES=['빨간 풍선','노란 풍선','초록 풍선','파란 풍선','보라 풍선'];
export const CAKE_STEPS=['아랫 시트','윗 시트','프로스팅','장식'];
export const CAKE_ICONS=[['🍦','🍫','🍓'],['🍦','🍫','🍓'],['🤍','💗','🤎'],['🍒','🫐','🍪']];
export const CAKE_NAMES=[['바닐라','초콜릿','딸기'],['바닐라','초콜릿','딸기'],['생크림','딸기 크림','초코 크림'],['체리','블루베리','쿠키']];
function beachBoard(target,rand){const others=[0,1,2,3,4,5].filter(v=>v!==target);return shuffle([target,...others,...Array.from({length:3},()=>others[pick(others.length,rand)])],rand);}
function beachHunt(rand){const order=shuffle([0,1,2,3,4,5],rand).slice(0,5),target=order[0];return {kind:'beach',mode:'hunt',order,target,board:beachBoard(target,rand),found:0,lastMiss:-1,moves:0,matched:[],open:[]};}
// Keep progress during upgrade; never grant a completed reward merely from migration.
export function switchBeachMode(p,legacy,rand=Math.random){
 const prev=Math.max(0,Math.floor(p.mode==='hunt'?p.found:p.matched.length/2));
 const q=puzzleStart('beach',rand,false,legacy);
 if(legacy){const n=Math.min(5,prev),types=[...new Set(q.board)].slice(0,n);q.matched=q.board.flatMap((v,i)=>types.includes(v)?[i]:[]);q.moves=Math.max(p.moves,n);}
 else{q.found=Math.min(4,prev);q.target=q.order[q.found];q.board=beachBoard(q.target,rand);q.moves=Math.max(p.moves,q.found);}
 return q;
}
// A tiny route puzzle: explore the 4×4 shore, collect all three shells, deliver to the basket.
export const CRAB_SHELL_COUNT=3;
export function crabNeighbors(i){return [i%4>0?i-1:-1,i%4<3?i+1:-1,i>=4?i-4:-1,i<12?i+4:-1].filter(x=>x>=0);}
const crabMask=(p,i,m)=>{const n=p.shells.indexOf(i);return n<0?m:m|(1<<n);};
const crabCount=m=>Number(!!(m&1))+Number(!!(m&2))+Number(!!(m&4));
export function crabRoute(p,from=p.crab,mask=p.mask){
 const q=[{i:from,m:mask,path:[]}],seen=new Set([from+':'+mask]);
 for(let k=0;k<q.length;k++){const u=q[k];if(u.i===p.basket&&u.m===7)return u.path;
  for(const i of crabNeighbors(u.i)){if(p.rocks.includes(i))continue;const m=crabMask(p,i,u.m),key=i+':'+m;if(seen.has(key))continue;seen.add(key);q.push({i,m,path:[...u.path,i]});}
 }return null;
}
function crabBoard(rand){
 for(let tries=0;tries<80;tries++){
  const corners=[0,3,12,15],start=corners[pick(4,rand)],basket=15-start;
  const free=shuffle(Array.from({length:16},(_,i)=>i).filter(i=>i!==start&&i!==basket),rand);
  const p={kind:'beachCrab',start,crab:start,basket,rocks:free.slice(0,3),shells:free.slice(3,6),mask:0,moves:0};
  const route=crabRoute(p);if(route&&route.length>=7&&route.length<=15)return {...p,best:route.length};
 }
 const p={kind:'beachCrab',start:12,crab:12,basket:3,rocks:[5,6,10],shells:[8,1,14],mask:0,moves:0};
 return {...p,best:crabRoute(p).length};
}
function clawRounds(rand){
 return shuffle([0,1,2,3,4,5],rand).slice(0,3).map((target,round)=>{
  const others=[0,1,2,3,4,5].filter(v=>v!==target);
  const stacks=Array.from({length:3},()=>Array.from({length:3},()=>others[pick(others.length,rand)]));
  stacks[pick(3,rand)][2-round]=target;return {stacks,target};
 });
}
function balloonBoard(rand){const order=shuffle([0,1,2,3,4],rand);return {order,board:shuffle([...order,...Array.from({length:4},()=>pick(5,rand))],rand)};}
function cakeOrders(rand){const a=CAKE_ICONS.map(opts=>pick(opts.length,rand));const b=CAKE_ICONS.map(opts=>pick(opts.length,rand));if(a.every((v,i)=>v===b[i]))b[3]=(b[3]+1)%CAKE_ICONS[3].length;return [a,b];}
const GIFT_COUNT=5;

// v0.55: visible gift links; empty spaces and the outside rim are traversable.
export const GIFT_ICONS=['🎀','🎄','⭐','❄️','💙','🧸','🍬','🍪'],GIFT_NAMES=['리본','트리','별','눈꽃','하트','곰인형','사탕','쿠키'];
const GIFT_PAIRS=8;
function giftLink(b,a,z,requireMatch=true){
 if(!int(a,0,15)||!int(z,0,15)||a===z)return false;
 if(requireMatch&&(b[a]<0||b[a]!==b[z]))return false;
 const x1=a%4+1,y1=(a>>2)+1,x2=z%4+1,y2=(z>>2)+1;
 const open=(x,y)=>x===0||x===5||y===0||y===5||(x===x1&&y===y1)||(x===x2&&y===y2)||b[(y-1)*4+x-1]===-1;
 const line=(x,y,u,v)=>{if(x!==u&&y!==v)return false;const dx=Math.sign(u-x),dy=Math.sign(v-y);if(!dx&&!dy)return open(x,y);for(;;x+=dx,y+=dy){if(!open(x,y))return false;if(x===u&&y===v)return true;}};
 for(let x=0;x<6;x++)if(line(x1,y1,x,y1)&&line(x,y1,x,y2)&&line(x,y2,x2,y2))return true;
 for(let y=0;y<6;y++)if(line(x1,y1,x1,y)&&line(x1,y,x2,y)&&line(x2,y,x2,y2))return true;
 return false;
}
export function giftMoves(b){const moves=[];for(let a=0;a<16;a++)if(b[a]>=0)for(let z=a+1;z<16;z++)if(b[z]===b[a]&&giftLink(b,a,z))moves.push([a,z]);return moves;}
function freshGift(rand){
 for(let trial=0;trial<20;trial++){
  const b=Array(16).fill(-1);let ok=true;
  for(const id of shuffle(Array.from({length:GIFT_PAIRS},(_,i)=>i),rand)){
   const empty=shuffle(b.flatMap((v,i)=>v<0?[i]:[]),rand);let pair=null;
   for(const a of empty){const z=empty.find(z=>z!==a&&giftLink(b,a,z,false));if(z!==undefined){pair=[a,z];break;}}
   if(!pair){ok=false;break;}b[pair[0]]=b[pair[1]]=id;
  }
  if(ok)return b;
 }
 return shuffle(Array.from({length:GIFT_PAIRS},(_,i)=>i),rand).flatMap(v=>[v,v]);
}

const SIZE=5;
const pick=(n,r)=>Math.min(n-1,Math.max(0,Math.floor(r()*n)));
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=pick(i+1,r);[a[i],a[j]]=[a[j],a[i]];}return a;}
const clone=p=>JSON.parse(JSON.stringify(p));
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const fail=message=>{throw Object.assign(new Error(message),{status:400});};
export function cafeMatches(b){
 const found=new Set(),add=(...cells)=>{const id=b[cells[0]];if(int(id,0,4)&&cells.every(i=>b[i]===id))cells.forEach(i=>found.add(i));};
 for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
  const i=r*SIZE+c;
  if(c<=SIZE-3)add(i,i+1,i+2);
  if(r<=SIZE-3)add(i,i+SIZE,i+2*SIZE);
  if(c<SIZE-1&&r<SIZE-1){const square=[i,i+1,i+SIZE,i+SIZE+1];for(let omit=0;omit<4;omit++)add(...square.filter((_,k)=>k!==omit));}
 }return [...found];
}
export function cafeAdjacent(a,b){return int(a,0,24)&&int(b,0,24)&&Math.abs(Math.floor(a/SIZE)-Math.floor(b/SIZE))+Math.abs(a%SIZE-b%SIZE)===1;}
export function cafeMoves(b){const legal=[];for(let i=0;i<25;i++)for(const j of [i+1,i+SIZE])if(cafeAdjacent(i,j)&&b[i]!==b[j]){const q=[...b];[q[i],q[j]]=[q[j],q[i]];if(cafeMatches(q).some(k=>k===i||k===j))legal.push([i,j]);}return legal;}
function freshCafe(r){
 for(let t=0;t<50;t++){
  const b=Array(25).fill(-1);let ok=true;
  for(let i=0;i<25;i++){
   const opts=[0,1,2,3,4].filter(v=>{b[i]=v;return !cafeMatches(b).length;});
   if(!opts.length){ok=false;break;}b[i]=opts[pick(opts.length,r)];
  }
  if(ok){const moves=cafeMoves(b);if(moves.some(([a,z])=>z-a===1)&&moves.some(([a,z])=>z-a===SIZE))return b;}
 }
 return [1,1,2,3,0,3,0,0,2,3,3,2,2,0,2,0,0,1,4,2,3,2,1,0,1];
}
function refill(b,r){for(let c=0;c<5;c++){const v=[];for(let row=4;row>=0;row--)if(b[row*5+c]>=0)v.push(b[row*5+c]);for(let row=4;row>=0;row--)b[row*5+c]=v.shift()??pick(5,r);}}
const layouts=[
 ['AABB','ACCB','DDCE','DEEE'],['AABB','ACBD','CCBD','EEED'],['AAAB','CCAB','CDBB','DDEE'],
 ['ABBB','AAAC','DDCC','DEEE']
];
function normalize(cells){const x=Math.min(...cells.map(c=>c[0])),y=Math.min(...cells.map(c=>c[1]));return cells.map(([a,b])=>[a-x,b-y]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);}
export function rotatePiece(piece,k){let cells=piece.map(c=>[...c]);for(let i=0;i<(k%4+4)%4;i++)cells=cells.map(([x,y])=>[-y,x]);return normalize(cells);}
function piecesFor(rows){return [...new Set(rows.join(''))].map(a=>normalize(rows.flatMap((r,y)=>[...r].flatMap((c,x)=>c===a?[[x,y]]:[]))));}
export function puzzleStart(area,rand=Math.random,legacySnow=false,legacyBeach=false){
 if(area==='cafe')return {kind:area,board:freshCafe(rand),moves:0,cleared:0,last:[],lastCount:0};
 if(area==='snow'&&legacySnow!=='wrap'&&legacySnow!==true){return {kind:area,mode:'link',board:freshGift(rand),moves:0,last:[]};}
 if(area==='snow'&&legacySnow==='wrap'){
  const orders=shuffle([0,1,2,3,4],rand),options=orders.map(target=>shuffle([target,...shuffle([0,1,2,3,4].filter(v=>v!==target),rand).slice(0,2)],rand));
  return {kind:area,mode:'wrap',orders,options,wrapped:0,moves:0};
 }
 if(area==='snow'){const rows=layouts[pick(layouts.length,rand)];return {kind:area,board:Array(16).fill(-1),pieces:piecesFor(rows).map(x=>rotatePiece(x,pick(4,rand))),placed:[],moves:0};}
 if(area==='park'){const rounds=clawRounds(rand);return {kind:area,rounds,round:0,stacks:clone(rounds[0].stacks),target:rounds[0].target,last:-1,moves:0};}
 if(area==='parkBalloon'){const data=balloonBoard(rand);return {kind:area,...data,popped:0,moves:0,last:-1};}
 if(area==='bakery')return {kind:area,orders:cakeOrders(rand),cake:0,parts:[],moves:0};
 if(area==='beachCrab')return crabBoard(rand);
 if(area==='beach'&&!legacyBeach)return beachHunt(rand);
 if(area==='forest'||area==='beach')return {kind:area,board:shuffle([0,0,1,1,2,2,3,3,4,4,5,5],rand),matched:[],open:[],moves:0};
 if(area==='cherry'){const seed=Array.from({length:9},()=>pick(4,rand));return {kind:area,target:seed,board:Array(9).fill(-1),moves:0};}
 if(area==='shop'){const sets=[[[0,1,2],[1,2,0],[2,0,1],[],[]],[[1,0,1],[2,0,2],[0,1,2],[],[]],[[0,2,0],[1,2,1],[2,0,1],[],[]]];const map=shuffle([0,1,2],rand);return {kind:area,stacks:sets[pick(sets.length,rand)].map(s=>s.map(x=>map[x])),moves:0};}
 fail('알 수 없는 미니게임이에요.');
}
// Only persisted server/guest state is passed here, never client-supplied puzzle data.
export function safePuzzle(v,area){if(!v||v.kind!==area||!int(v.moves,0,5000))return null;
 const arr=(a,n,min,max)=>Array.isArray(a)&&a.length===n&&a.every(x=>int(x,min,max));
 if(area==='cafe'&&arr(v.board,25,0,4)&&int(v.cleared,0,10000))return clone(v);
 if(area==='snow'&&v.mode==='link'){
  if(!arr(v.board,16,-1,7))return null;const counts=Array(8).fill(0);v.board.forEach(x=>{if(x>=0)counts[x]++;});if(counts.some(c=>c!==0&&c!==2))return null;
  const n=(16-v.board.filter(x=>x>=0).length)/2;if(v.moves<n)return null;return clone(v);
 }
 if(area==='snow'&&v.mode==='wrap'){
  if(!arr(v.orders,GIFT_COUNT,0,4)||!Array.isArray(v.options)||v.options.length!==GIFT_COUNT||!int(v.wrapped,0,GIFT_COUNT)||v.moves<v.wrapped)return null;
  if(!v.options.every((a,i)=>arr(a,3,0,4)&&new Set(a).size===3&&a.includes(v.orders[i])))return null;
  return clone(v);
 }
 if(area==='snow'&&arr(v.board,16,-1,4)&&Array.isArray(v.pieces)&&v.pieces.length===5&&v.pieces.every(p=>Array.isArray(p)&&p.length>=2&&p.length<=5&&p.every(c=>arr(c,2,0,3)))&&Array.isArray(v.placed)&&v.placed.every(x=>int(x,0,4)))return clone(v);
 if(area==='park'){
  const roundOK=q=>q&&int(q.target,0,5)&&Array.isArray(q.stacks)&&q.stacks.length===3&&q.stacks.every(s=>arr(s,3,0,5))&&q.stacks.flat().filter(x=>x===q.target).length===1;
  if(!int(v.round,0,3)||!Array.isArray(v.rounds)||v.rounds.length!==3||!v.rounds.every(roundOK)||!int(v.last,-1,5)||v.moves<v.round)return null;
  const q=v.rounds[Math.min(v.round,2)];
  if(v.target!==q.target||!Array.isArray(v.stacks)||v.stacks.length!==3||!v.stacks.every((s,i)=>Array.isArray(s)&&s.length<=3&&s.every((x,j)=>x===q.stacks[i][j])))return null;
  if(v.stacks.flat().filter(x=>x===q.target).length!==(v.round===3?0:1))return null;
  return clone(v);
 }
 if(area==='parkBalloon'){
  if(!arr(v.board,9,-1,4)||!arr(v.order,5,0,4)||new Set(v.order).size!==5||!int(v.popped,0,5)||v.board.filter(x=>x<0).length!==v.popped||v.moves<v.popped||!int(v.last,-1,8))return null;
  if(!v.order.slice(v.popped).every(x=>v.board.includes(x)))return null;return clone(v);
 }
 if(area==='bakery'){
  const recipe=q=>Array.isArray(q)&&q.length===4&&q.every((x,i)=>int(x,0,CAKE_ICONS[i].length-1));
  if(!Array.isArray(v.orders)||v.orders.length!==2||!v.orders.every(recipe)||!int(v.cake,0,2)||!Array.isArray(v.parts)||v.parts.length>3||v.moves<4*v.cake+v.parts.length)return null;
  if(v.cake===2?v.parts.length!==0:!v.parts.every((x,i)=>x===v.orders[v.cake][i]))return null;return clone(v);
 }
 if(area==='beachCrab'){
  if(![0,3,12,15].includes(v.start)||v.basket!==15-v.start||!int(v.crab,0,15)||!arr(v.rocks,3,0,15)||!arr(v.shells,3,0,15)||new Set([v.start,v.basket,...v.rocks,...v.shells]).size!==8||v.rocks.includes(v.crab)||!int(v.mask,0,7)||v.moves<crabCount(v.mask)||!int(v.best,7,15))return null;
  const shell=v.shells.indexOf(v.crab);if(shell>=0&&!(v.mask&(1<<shell)))return null;
  return clone(v);
 }
 if(area==='beach'&&v.mode==='hunt'){
  if(!arr(v.order,5,0,5)||new Set(v.order).size!==5||!int(v.found,0,5)||v.moves<v.found||v.target!==v.order[Math.min(v.found,4)]||!arr(v.board,9,0,5)||v.board.filter(x=>x===v.target).length!==1||!int(v.lastMiss,-1,8))return null;
  return {...clone(v),matched:[],open:[]};
 }
 if((area==='forest'||area==='beach')&&arr(v.board,12,0,5)&&Array.isArray(v.matched)&&v.matched.every(x=>int(x,0,11))&&Array.isArray(v.open)&&v.open.length<=2&&v.open.every(x=>int(x,0,11)))return clone(v);
 if(area==='cherry'&&arr(v.target,9,0,3)&&arr(v.board,9,-1,3))return clone(v);
 if(area==='shop'&&Array.isArray(v.stacks)&&v.stacks.length===5&&v.stacks.every(x=>Array.isArray(x)&&x.length<=3&&x.every(y=>int(y,0,2)))&&v.stacks.flat().length===9)return clone(v);
 return null;
}
export function puzzleProgress(p){if(p.kind==='beachCrab')return [crabCount(p.mask)+Number(p.mask===7&&p.crab===p.basket),4];if(p.kind==='cafe')return [Math.min(15,p.cleared),15];if(p.kind==='snow'&&p.mode==='link')return [p.board.filter(x=>x<0).length/2,GIFT_PAIRS];if(p.kind==='snow')return p.mode==='wrap'?[p.wrapped,GIFT_COUNT]:[p.board.filter(x=>x>=0).length,16];if(p.kind==='beach'&&p.mode==='hunt')return [p.found,5];if(p.kind==='forest'||p.kind==='beach')return [p.matched.length/2,6];if(p.kind==='park')return [p.round,3];if(p.kind==='parkBalloon')return [p.popped,5];if(p.kind==='bakery')return [4*p.cake+p.parts.length,8];if(p.kind==='cherry')return [p.board.filter((x,i)=>x===p.target[i]).length,9];return [p.stacks.filter(s=>s.length===3&&s.every(x=>x===s[0])).length,3];}
export function puzzleStars(p){if(p.kind==='beachCrab')return p.moves<=p.best+2?3:p.moves<=p.best+6?2:1;if(p.kind==='beach'&&p.mode==='hunt')return p.moves<=7?3:p.moves<=12?2:1;if(p.kind==='snow'&&p.mode==='link')return p.moves<=10?3:p.moves<=15?2:1;if(p.kind==='snow'&&p.mode==='wrap')return p.moves<=7?3:p.moves<=11?2:1;const limits={cafe:[6,10],snow:[5,8],forest:[8,13],beach:[8,13],park:[7,11],parkBalloon:[6,10],bakery:[10,14],cherry:[9,13],shop:[10,17]},[a,b]=limits[p.kind];return p.moves<=a?3:p.moves<=b?2:1;}
export function puzzleMove(input,cmd,rand=Math.random){
 const p=clone(input),{kind}=p;let message='',changed=true;
 if(kind==='cafe'){
  const {a,b}=cmd;if(!cafeAdjacent(a,b))fail('서로 붙어 있는 두 칸을 선택해 주세요.');if(p.board[a]===p.board[b])fail('다른 그림끼리 바꿔 주세요.');
  [p.board[a],p.board[b]]=[p.board[b],p.board[a]];p.moves++;
  let hit=cafeMatches(p.board);p.lastAttempt=[a,b];if(!hit.some(i=>i===a||i===b)){[p.board[a],p.board[b]]=[p.board[b],p.board[a]];p.last=[];p.lastCount=0;message='3개가 이어지지 않아 제자리로 돌아갔어요. 가로·세로·ㄱ자를 맞춰 봐요!';}
  else {let total=0,first=[...hit];for(let n=0;hit.length&&n<12;n++){total+=hit.length;hit.forEach(i=>p.board[i]=-1);refill(p.board,rand);hit=cafeMatches(p.board);}if(hit.length||!cafeMoves(p.board).length)p.board=freshCafe(rand);p.last=first;p.lastCount=total;p.cleared+=total;message='팡! '+total+'개를 모았어요. ✨';}
 }else if(kind==='snow'&&p.mode==='link'){
  const {a,b}=cmd;if(cmd.op!=='link'||!int(a,0,15)||!int(b,0,15)||a===b||p.board[a]<0||p.board[b]<0)fail('두 개의 선물을 골라 주세요.');p.moves++;p.last=[];
  if(p.board[a]!==p.board[b])message='같은 장식의 선물을 골라 봐요!';
  else if(!giftLink(p.board,a,b))message='길이 막혔어요! 다른 선물부터 포장해 봐요.';
  else{p.board[a]=p.board[b]=-1;p.last=[a,b];message='선물 한 쌍을 포장했어요! 🎁';}
 }else if(kind==='snow'&&p.mode==='wrap'){
  if(p.wrapped>=GIFT_COUNT)fail('선물 포장이 이미 끝났어요.');
  const choices=p.options[p.wrapped],{choice}=cmd;
  if(cmd.op!=='wrap'||!int(choice,0,4)||!choices.includes(choice))fail('주문서 아래의 포장 장식을 골라 주세요.');
  p.moves++;
  if(choice===p.orders[p.wrapped]){p.wrapped++;message='예쁜 선물을 포장했어요! 🎁';}
  else message='괜찮아요! 주문서와 똑같은 장식을 다시 골라 봐요.';
 }else if(kind==='snow'){
  if(cmd.op==='undo'){const i=cmd.piece;if(!int(i,0,4)||!p.placed.includes(i))fail('놓인 선물 조각을 골라 주세요.');p.board=p.board.map(v=>v===i?-1:v);p.placed=p.placed.filter(v=>v!==i);p.moves++;message='조각을 다시 꺼냈어요.';}
  else {const {piece,rot,x,y}=cmd;if(!int(piece,0,4)||!int(rot,0,3)||!int(x,0,3)||!int(y,0,3)||p.placed.includes(piece))fail('아직 놓지 않은 조각을 선택해 주세요.');const cells=rotatePiece(p.pieces[piece],rot).map(([a,b])=>[x+a,y+b]);if(cells.some(([a,b])=>a>3||b>3||p.board[b*4+a]>=0))fail('빈 공간에 맞춰서 조각을 놓아 주세요.');cells.forEach(([a,b])=>p.board[b*4+a]=piece);p.placed.push(piece);p.moves++;message='선물을 포장했어요!';}
 }else if(kind==='park'){
  const {column}=cmd;if(p.round>=3||!int(column,0,2)||!p.stacks[column].length)fail('인형이 있는 칸을 골라 주세요.');
  const grabbed=p.stacks[column].pop();p.last=grabbed;p.moves++;
  if(grabbed===p.target){p.round++;message=CLAW_NAMES[grabbed]+' 뽑기 성공! ✨';if(p.round<3){const q=p.rounds[p.round];p.stacks=clone(q.stacks);p.target=q.target;}}
  else message=CLAW_NAMES[grabbed]+'를 꺼냈어요. 목표 인형까지 조금 더!';
 }else if(kind==='parkBalloon'){
  const {index}=cmd;if(p.popped>=5||!int(index,0,8)||p.board[index]<0)fail('아직 터지지 않은 풍선을 골라 주세요.');
  p.moves++;p.last=-1;
  if(p.board[index]===p.order[p.popped]){p.board[index]=-1;p.popped++;p.last=index;message='팡! 풍선을 터뜨렸어요! 🎈';}
  else message='순서표에서 다음 색을 확인해 봐요.';
 }else if(kind==='bakery'){
  const {choice}=cmd;if(p.cake>=2||!int(choice,0,CAKE_ICONS[p.parts.length].length-1))fail('재료를 골라 주세요.');
  p.moves++;
  if(choice!==p.orders[p.cake][p.parts.length])message='주문표에 맞는 재료를 다시 골라 봐요.';
  else {p.parts.push(choice);message='케이크가 예쁘게 쌓였어요!';if(p.parts.length===4){p.cake++;p.parts=[];message='주문 케이크 완성! 🎂';}}
 }else if(kind==='beachCrab'){
  const {index}=cmd;if(p.mask===7&&p.crab===p.basket)fail('조개 배달을 이미 마쳤어요.');
  if(!int(index,0,15)||!crabNeighbors(p.crab).includes(index))fail('아기 게 바로 옆 칸을 눌러 주세요.');
  if(p.rocks.includes(index))fail('돌이 있는 칸은 지나갈 수 없어요.');
  const oldMask=p.mask;p.crab=index;p.mask=crabMask(p,index,p.mask);p.moves++;
  if(p.mask===7&&index===p.basket)message='배달 성공! 아기 게가 기뻐해요! 🦀';
  else if(p.mask!==oldMask)message=p.mask===7?'조개를 모두 모았어요! 바구니로 가요. 🧺':'조개를 주웠어요! ('+crabCount(p.mask)+'/3) 🐚';
  else if(index===p.basket)message='아직 조개 '+(3-crabCount(p.mask))+'개가 더 필요해요.';
  else message=p.mask===7?'바구니까지 총총총!':'나머지 조개를 찾으러 가요!';
 }else if(kind==='beach'&&p.mode==='hunt'){
  const {index}=cmd;if(p.found>=5||!int(index,0,8))fail('모래사장에 있는 그림을 골라 주세요.');
  p.moves++;p.lastMiss=-1;
  if(p.board[index]!==p.target){p.lastMiss=index;message='찾을 보물은 '+BEACH_ICONS[p.target]+' '+BEACH_NAMES[p.target]+'이에요. 똑같은 그림을 눌러 봐요!';}
  else{const got=p.target;p.found++;message=BEACH_ICONS[got]+' '+BEACH_NAMES[got]+' 발견! ('+p.found+'/5)';if(p.found<5){p.target=p.order[p.found];p.board=beachBoard(p.target,rand);}}
 }else if(kind==='forest'||kind==='beach'){
  const i=cmd.index;if(!int(i,0,11)||p.matched.includes(i))fail('뒤집히지 않은 카드를 골라 주세요.');if(p.open.length===2)p.open=[];if(p.open.includes(i))fail('다른 카드를 골라 주세요.');p.open.push(i);
  if(p.open.length===2){p.moves++;if(p.board[p.open[0]]===p.board[p.open[1]]){p.matched.push(...p.open);message='짝을 찾았어요! ✨';p.open=[];}else message='다른 그림이에요. 다음 카드에서 다시 도전해요.';}
 }else if(kind==='cherry'){
  const {index,value}=cmd;if(!int(index,0,8)||!int(value,0,3))fail('꽃과 위치를 골라 주세요.');if(p.board[index]===value)fail('다른 꽃을 선택해 주세요.');p.board[index]=value;p.moves++;message=p.target[index]===value?'예쁜 꽃을 심었어요!':'꽃 주문을 한 번 더 확인해 봐요.';
 }else if(kind==='shop'){
  const {a,b}=cmd;if(!int(a,0,4)||!int(b,0,4)||a===b||!p.stacks[a].length||p.stacks[b].length>=3)fail('상품을 옮길 수 있는 칸을 골라 주세요.');const v=p.stacks[a][p.stacks[a].length-1];if(p.stacks[b].length&&p.stacks[b][p.stacks[b].length-1]!==v)fail('같은 상품 위나 빈 선반에 놓아 주세요.');p.stacks[a].pop();p.stacks[b].push(v);p.moves++;message='상품을 진열했어요!';
 }else fail('일거리를 다시 시작해 주세요.');
 const [n,max]=puzzleProgress(p);return {puzzle:p,done:n>=max,stars:n>=max?puzzleStars(p):0,message};
}
