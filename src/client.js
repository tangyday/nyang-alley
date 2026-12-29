import {PUZZLE_INFO,CAFE_ICONS,BEACH_ICONS,BEACH_NAMES,CLAW_ICONS,CLAW_NAMES,BALLOON_ICONS,BALLOON_NAMES,CAKE_STEPS,CAKE_ICONS,CAKE_NAMES,MUSHROOM_ICONS,FLOWER_ICONS,SHOP_ICONS,GIFT_ICONS,GIFT_NAMES,giftMoves,cafeAdjacent,puzzleProgress,crabNeighbors,crabRoute} from './puzzles.js';
import {RECIPES} from './recipes.js';
import {CARD_ENTRIES,CARD_COLS,CARD_ROWS} from './cards.js';
import {safeCollected} from './treasure.js';
import {AREAS,AREA_INFO,JOBS,CROPS,FISH,SHELLS,shellCount,FISH_REEL,reelPhase,SHOP,SHOP_CATEGORIES,shopCategory,LOOK_SHOP_KEYS,saleItems,safeLife,owns,shopItem,actLife,FARM_EXPANSION_PRICE,HOME_EXPANSION_PRICE,JOB_DURATION,dailyTasks,dailyOffers,itemPrice,skillLevel,skillNames,villageWeather,lifeDay,jobPay} from './life.js';
import {T,makeSocialWorld,placeNames} from './world.js';
import {avatar,safeLook,hairNames,hairColors,clothesColors,bottomColors,defaultLook,outfitNames,hatNames,expressionNames,hairChoices,maleHairNames,shoeNames,shoeColors,shoeColorNames,accessoryNames,glassesNames} from './avatar.js';
import {safeRoom,roomKey,rugColors,bedColors,decorNames,rugNames,bedNames,towerNames,tower2Names,bowlNames,plantNames,treeNames,wallColors,floorColors,wallNames,floorNames,petNames,petTypes,sofaColors,sofaNames,tableNames,extraNames,gardenNames,ROOM_LAYOUT,defaultLayout,roomLayoutKeys,availableRoomLayoutKeys,hideRoomItem,restoreRoomItem,moveRoomItem,validateRoomLayout,sinkSidePosition,obstacleBlocks,restSlots,kitchenNames,roomFloor,homeBase,homeFloor,homeOwner,STAIRS} from './decor.js';
import {softwareRenderer} from './soft3d.js';
import {petModel} from './pet-cat.js';
(()=>{
const $=id=>document.getElementById(id),game=$('game'),stage=$('stage'),labels=$('labels'),panel=$('panel-body');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const storage='nyang.alley.v06.profile', entryStorage='nyang.entry.v19';let saved=null,entryMode='';
try{entryMode=localStorage.getItem(entryStorage)||''}catch{}
try{saved=JSON.parse(localStorage.getItem(storage)||'null')}catch{}
let collected=safeCollected(saved?.collected),life=safeLife(saved?.life,collected),drinkUntil=0,homeCoffeeReady=false;
let room=safeRoom(saved?.room),look=safeLook(saved?.look||defaultLook),nickname=typeof saved?.nickname==='string'?saved.nickname:'',mode='auto',world,hero,renderer,camera,area='snow',place='snow',active=false,preview=false,openKind='',loading=false;
let p={x:0,z:3.5,yaw:0},view=0,zoom=0,sitting=false,seatHeight=.32,seatExit=null,restSeat=null,restEpoch=0,petUntil=0,walk=null,near=null,selectedSpot=null,marks=[],remotes=new Map(),worlds=new Map();
let previewScene=null,previewHero=null,previewAngle=0,previewRoom=null,previewRoomFocus=false,previewPetActors=[],worldRoomKey='';
let petCareSpot=null,petCareCamera=null,socialPose=null,socialInvite=null,socialBreak=false,socialBusy=false,socialBanner=null;
const speechBubbles=new Map();
let key=new Set(),joy={x:0,z:0,id:null},drag=null,last=0,toastTimer,frame=0,rendered=0;
let onlineAvailable=false,account=null,token='',friends=[],blocks=[],busy=false,networkStatus='',networkErrors=0,authEpoch=0,healthPromise=null,sessionEpoch=0,allowExit=false;
try{token=sessionStorage.getItem('nyang.session.v06')||''}catch{}
const pos=new T.Vector3(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),aim=new T.Vector3(),cam=new T.Vector3();
function rememberMode(mode){entryMode=mode;try{localStorage.setItem(entryStorage,mode)}catch{}}
function save(){if(account)return;saved={look:{...look},room:safeRoom(room),nickname,collected:safeCollected(collected),life:safeLife(life,collected),area:[...AREAS,'home'].includes(area)?area:'home'};try{localStorage.setItem(storage,JSON.stringify(saved))}catch{}}
function subject(name){const n=String(name),c=n.charCodeAt(n.length-1);return n+((c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28!==0)||n.endsWith('1')?'이':'가');}
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2900);}
function safeText(parent,tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e}
function button(parent,text,fn,cls=''){const e=safeText(parent,'button',text,cls);e.type='button';e.onclick=fn;return e}
// A pre-rendered sprite sheet of the actual 3D game models; no extra renderer or
// dozens of network requests when opening a wardrobe on mobile.
const cardIndexes=new Map(CARD_ENTRIES.map(([k,v],i)=>[k+':'+v,i]));
const cardURL=new URL('item-cards.webp?v=60',document.querySelector('script[src*="game.bundle.js"]').src).href;
function pictureOption(b,k,v,label,locked=false){
 const i=cardIndexes.get(k==='tower2'&&v>0?'tower:'+(v-1):(k==='pet1'||k==='pet2'?'pet':k)+':'+v);
 if(i===undefined)return;
 b.textContent='';b.classList.add('item-card');b.setAttribute('aria-label',label+(locked?' (잠김)':''));b.title=label;
 const icon=document.createElement('span');icon.className='item-picture';icon.setAttribute('aria-hidden','true');icon.style.backgroundImage='url("'+cardURL+'")';icon.style.backgroundSize=(CARD_COLS*100)+'% '+(CARD_ROWS*100)+'%';icon.style.backgroundPosition=(i%CARD_COLS)/(CARD_COLS-1)*100+'% '+Math.floor(i/CARD_COLS)/(CARD_ROWS-1)*100+'%';b.append(icon);
 if(locked){const badge=safeText(b,'span','잠김','item-lock');badge.setAttribute('aria-hidden','true');}
}
function optionHeading(parent,title,label){
 const heading=safeText(parent,'strong',title,'item-heading');const selected=safeText(heading,'small',label||'','chosen-item');return selected;
}
function clearInput(){hidePetCare();key.clear();joy.x=joy.z=0;joy.id=null;$('knob').style.transform='';walk=null;drag=null}
function overlay(kind,title){clearInput();$('cover').inert=true;$('cover').setAttribute('aria-hidden','true');openKind=kind;$('overlay').dataset.kind=kind;panel.replaceChildren();panel.scrollTop=0;$('panel').scrollTop=0;$('overlay').classList.remove('layout-expanded','crab-active');$('overlay').classList.toggle('friends-long',kind==='friends'&&!!account);$('modal-title').textContent=title;$('overlay').hidden=false;$('overlay').classList.toggle('custom',['avatar','room'].includes(kind));return panel;}
function close(){let previous=openKind;if(previous==='ended'&&!active){openKind='';start(account?ownHome():undefined);return;}if(previous==='auth')authEpoch++;$('cover').inert=false;$('cover').removeAttribute('aria-hidden');openKind='';$('overlay').hidden=true;preview=false;game.classList.remove('customizing');$('preview-tools').hidden=true;previewScene=null;previewHero=null;disposeRoomPreview();previewRoomFocus=false;game.classList.remove('room-customizing','layout-customizing');$('overlay').classList.remove('layout-expanded');clearInput();resize();if(world)cameraPose(true);if(previous==='avatar'&&!active)$('cover').hidden=false;if(previous==='exit'&&active)installBackGuard();}
$('close').onclick=close;
function locationName(){if(area!=='home')return placeNames[area];if(place==='home:demo')return '친구 다락방 · 체험';const base=homeBase(place),floor=homeFloor(place),own=base===ownHome(),f=friends.find(x=>'home:'+x.id===base),expanded=roomFor(place).expanded;return (own?'내 다락방':(f?.name||'친구')+'의 다락방')+(expanded?' · '+floor+'층':'');}
function period(){if(mode==='day')return 'day';if(mode==='night')return 'night';const h=new Date().getHours();return h<6||h>=19?'night':'day'}
function hud(){
 $('location').textContent=locationName();$('welcome').textContent=(nickname?nickname+'님, ':'')+'반가워요!';
 $('tip-text').textContent=area==='home'?(account&&homeBase(place)!==ownHome()&&place!=='home:demo'?'친구의 집이에요. 방명록에 인사를 남겨 보세요.':roomFor(place).expanded?'계단으로 층을 오가고 펫과 함께 쉬어 보세요.':'반려동물과 놀거나 밥을 줘 보세요.'):AREA_INFO[area]?.tip||'오늘도 즐거운 산책!';
 $('wallet').textContent=life.coins.toLocaleString('ko-KR')+' 코인';
 const today=safeLife(life,collected).daily;const count=dailyTasks(today.day).filter(q=>today.progress[q.id]>=q.target).length;const b=$('daily-btn');b.textContent='✿ 오늘의 부탁 '+count+'/3';b.classList.toggle('daily-ready',count>today.claimed.length);
}
function ownHome(){return account?'home:'+account.id:'home'}
function roomFor(target){
 const base=homeBase(target);
 if(base===ownHome())return safeRoom({...room,expanded:life.homeExpanded});
 if(base==='home:demo')return safeRoom({rug:1,bed:2,tower:1,plant:2,tree:1});
 return safeRoom(friends.find(f=>'home:'+f.id===base)?.room);
}
function disposeRoomPreview(){previewPetActors=[];if(previewRoom){previewRoom.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});previewRoom=null;}}
function installWorldMarks(){world.setLife?.(life);marks=[];labels.replaceChildren();for(const spot of world.spots){const b=document.createElement('button');b.className='marker';b.textContent=spot.label;b.dataset.spot=spot.id;b.onclick=()=>choose(spot);labels.append(b);marks.push({spot,b});}}
function refreshRoom(){
 if(area!=='home'||!world||worldRoomKey===roomKey(roomFor(place)))return;
 const old=world;hero?.root.removeFromParent();removeGuests();clearInput();selectedSpot=null;sitting=false;drinkUntil=0;seatExit=null;restSeat=null;restEpoch++;near=null;petUntil=0;
 world=makeSocialWorld('home',roomFor(place),{floor:homeFloor(place)});worldRoomKey=roomKey(roomFor(place));
 if(hit(p.x,p.z)){p.x=0;p.z=3.55;}rebuildHero();installWorldMarks();updateAtmosphere();cameraPose(true);
 old.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
}
function removeGuests(){clearSpeech();for(const r of remotes.values()){r.model.root.removeFromParent();r.tag.remove()}remotes.clear()}
function rebuildHero(){if(!world)return;hero?.root.removeFromParent();hero=avatar(look);world.scene.add(hero.root);hero.root.position.set(p.x,0,p.z);hero.root.rotation.y=p.yaw;}
function enter(target,silent=false){
 if(!renderer)return;
 if(target==='home')target=ownHome();
 if(target==='friends'){friendsPanel();return;}
 if(![...AREAS,'home','home:demo'].includes(target)&&!target.startsWith('home:'))return;
 const base=homeBase(target),from=place,changingFloor=homeBase(from)===base&&homeFloor(from)!==homeFloor(target);
 if(base.startsWith('home:')&&base!=='home:demo'&&base!==ownHome()&&!friends.some(f=>'home:'+f.id===base)){toast('친구 등록 후 방문할 수 있어요.');return}
 if(homeFloor(target)===2&&!roomFor(target).expanded){toast('먼저 집을 2층으로 확장해 주세요.');return}
 if(area==='home'&&world)world.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});hero?.root.removeFromParent();removeGuests();clearInput();sitting=false;drinkUntil=0;seatExit=null;restSeat=null;restEpoch++;selectedSpot=null;petUntil=0;
 // Chat history is session-scoped, not location-scoped. Keep it when travelling.
 socialPose=null;socialInvite=null;socialBreak=false;paintSocial();place=target;area=target.startsWith('home')?'home':target;
 if(area==='home'){
  const config=roomFor(target);world=makeSocialWorld('home',config,{floor:homeFloor(target)});worldRoomKey=roomKey(config);
 }else{if(!worlds.has(area))worlds.set(area,makeSocialWorld(area));world=worlds.get(area);worldRoomKey='';}
 const guest=account&&base.startsWith('home:')&&base!==ownHome();
 p={x:guest?1.15:account&&area!=='home'?((parseInt(account.id.slice(0,4),16)%5)-2)*.55:0,z:guest?3.85:3.55,yaw:0};if(changingFloor){const landing=[[6.65,4.25],[6.65,5.2],[6.35,3.25],[5.8,5.4]].find(([x,z])=>!hit(x,z));if(landing){[p.x,p.z]=landing;p.yaw=-Math.PI/2;}}view=0;zoom=0;rebuildHero();updateAtmosphere();
 installWorldMarks();
 hud();if(!silent){toast(locationName());save();}
 cameraPose(true);if(active)renderNow();
}
const landscapeLayout=()=>game.clientWidth>=550&&game.clientWidth>game.clientHeight*1.16&&(matchMedia('(pointer:coarse)').matches||game.clientHeight<=520);
let lastLandscape=null;
function resize(){
 if(!renderer||!camera)return;
 const landscape=landscapeLayout(),w=stage.clientWidth,h=stage.clientHeight;if(w<80||h<80)return;
 if(lastLandscape!==null&&lastLandscape!==landscape)clearInput();lastLandscape=landscape;
 camera.aspect=w/h;camera.fov=w/h<.85?54:47;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
 if(world)cameraPose(true);
}
window.addEventListener('resize',resize);window.addEventListener('orientationchange',()=>{requestAnimationFrame(resize);setTimeout(resize,180);});window.visualViewport?.addEventListener('resize',resize);
function cameraPose(force=false){
 if(!camera||!world)return;
 const narrow=camera.aspect<.85;
 if(previewRoomFocus&&previewPetActors.length){const d=Math.max(2.55,2.05/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect));cam.set(0,1.25,d);aim.set(0,.38,0);}
 else if(previewRoom){const d=Math.max(15.1,13.4/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect));cam.set(Math.sin(previewAngle)*d*.44,11.1+(d-15)*.25,Math.cos(previewAngle)*d*.82);aim.set(0,.5,-1.65);}
 else if(preview){const hasHat=!!previewHero?.look.hat||previewHero?.look.outfitStyle===9,d=Math.max(hasHat?3.75:3.35,1.28/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect)),a=previewAngle;cam.set(Math.sin(a)*d,hasHat?1.44:1.29,Math.cos(a)*d);aim.set(0,hasHat?1.27:1.13,0);}
 else if(!active){cam.set(4.1,5.4,8.1);aim.set(.4,1.75,-.8);}
 else{if(petCareCamera&&performance.now()>petCareCamera.until)petCareCamera=null;const v=petCareCamera?.angle??view,rideY=world?.rideSlots?.[restSeat?.id]?seatHeight:0,d=(narrow?(area==='home'?8.1:7.6):7.65)+zoom;cam.set(p.x+Math.sin(v)*d, 1.05+d*.48+rideY,p.z+Math.cos(v)*d);aim.set(p.x-Math.sin(v)*1.1,(area==='home'?1.30:1.48)+rideY,p.z-Math.cos(v)*1.18);}
 if(force)camera.position.copy(cam);else camera.position.lerp(cam,.20);camera.lookAt(aim);camera.updateMatrixWorld();
}
function hit(x,z){return Math.abs(x)>7.25||z<-6.05||z>5.85||world.obstacles.some(o=>obstacleBlocks(o,x,z,.20))}
const cell=.4;
function route(tx,tz,r){
 const key=(i,j)=>i+','+j,dist=(i,j)=>Math.hypot(i*cell-tx,j*cell-tz),start=[Math.round(p.x/cell),Math.round(p.z/cell)];
 const list=[{i:start[0],j:start[1],g:0,parent:null}],seen=new Map([[key(...start),0]]);
 let loops=0;
 while(list.length&&loops++<1900){let best=0;for(let n=1;n<list.length;n++)if(list[n].g+dist(list[n].i,list[n].j)<list[best].g+dist(list[best].i,list[best].j))best=n;
 const v=list.splice(best,1)[0];if(dist(v.i,v.j)<=r&&!hit(v.i*cell,v.j*cell)){let q=v;const path=[];while(q.parent){path.unshift([q.i*cell,q.j*cell]);q=q.parent}return path.length?path:[[v.i*cell,v.j*cell]]}
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=v.i+dx,j=v.j+dz;if(hit(i*cell,j*cell)||dx&&dz&&(hit(i*cell,v.j*cell)||hit(v.i*cell,j*cell)))continue;const g=v.g+Math.hypot(dx,dz)*cell;if((seen.get(key(i,j))??Infinity)<=g)continue;seen.set(key(i,j),g);list.push({i,j,g,parent:v});}}
 return null;
}
function stand(quiet=false){
 if(!sitting)return;sitting=false;drinkUntil=0;restSeat=null;restEpoch++;if(seatExit){p.x=seatExit.x;p.z=seatExit.z;}else p.z+=1.4;seatExit=null;hero.root.position.y=0;if(!quiet)toast('다시 산책해 볼까요?');
}
function choose(s){
 if(socialPose){endSocial();return;}
 if(!active||openKind||s.collected)return;if(s.id==='portal'){mapPanel();return;}hidePetCare();if(sitting)stand();selectedSpot=s;world.focusPet?.(s.id);
 if(Math.hypot(p.x-s.x,p.z-s.z)<=s.range+.025){interact(s);return}
 const path=route(s.x,s.z,s.range-.10);
 if(path){walk={path,spot:s,stall:0};toast(s.label+' 가까이 가는 중이에요.');}
 else toast('다른 방향에서 가까이 다가가 주세요.');
}
function restAnchor(id,slot){return world?.rideAnchor?.(id,slot,Date.now())||(world?.seats||restSlots)[id]?.[slot];}
function applyRest(id,slot){
 const anchor=restAnchor(id,slot);if(!anchor)return false;
 sitting=true;seatHeight=anchor.y;p.x=anchor.x;p.z=anchor.z;p.yaw=anchor.yaw;
 seatExit=world?.rideExit?.(id)||{x:anchor.exitX,z:anchor.exitZ};restSeat={id,slot};walk=null;petUntil=0;return true;
}
function sitAt(s){
 if(world?.rideSlots?.[s.id]){
  const taken=new Set([...remotes.values()].filter(r=>r.rest?.id===s.id).map(r=>r.rest.slot)),slot=Array.from({length:world.rideSlots[s.id]},(_,i)=>i).find(i=>!taken.has(i));
  if(slot===undefined){toast('지금은 자리가 모두 차 있어요.');return;}restEpoch++;applyRest(s.id,slot);toast(s.id==='park-wheel'?'대관람차를 타고 마을을 내려다봐요! 🎡':'회전목마가 빙글빙글! 🎠');return;
 }
 if((area==='home'||area==='cafe'||['beach','bakery'].includes(area))&&(world?.seats||restSlots)[s.id]){
  const slots=(world?.seats||restSlots)[s.id],taken=new Set([...remotes.values()].filter(r=>r.rest?.id===s.id).map(r=>r.rest.slot));
  const available=slots.map((v,i)=>i).filter(i=>!taken.has(i)).sort((i,j)=>Math.hypot(p.x-slots[i].x,p.z-slots[i].z)-Math.hypot(p.x-slots[j].x,p.z-slots[j].z));
  if(!available.length){toast('지금은 자리가 모두 차 있어요.');return;}
  restEpoch++;applyRest(s.id,available[0]);toast(area==='cafe'?'자리에 앉았어요. 커피 한 잔 마셔 보세요!':area==='beach'?'바닷바람을 맞으며 쉬어 가요.':area==='bakery'?'달콤한 빵 냄새를 맡으며 쉬어 가요.':s.id==='bed'?'침대에 누워 잠시 쉬어요.':s.id==='desk'?'컴퓨터 앞에 앉아 쉬어요. 💻':s.id==='dining'?'식탁에 앉았어요. 🍽️':'포근한 소파에 앉았어요.');return;
 }
 sitting=true;seatHeight=.38;restSeat=null;restEpoch++;
 p.x=s.x;p.z=s.z+.30;p.yaw=0;
 seatExit={x:s.x,z:Math.min(5.8,s.z+1.45)};toast('포근한 자리에 앉았어요.');walk=null;
}
function hidePetCare(keepCamera=false){petCareSpot=null;$('pet-care').hidden=true;if(keepCamera!==true)petCareCamera=null;}
function focusCareCamera(s){const d=Math.hypot(s.x-p.x,s.z-p.z);if(d<.3)return;const dir=Math.atan2(s.x-p.x,s.z-p.z);if(Math.abs(Math.sin(angle(dir,view)))>.72)return;const candidates=[dir+Math.PI*.40,dir-Math.PI*.40].sort((a,b)=>Math.abs(angle(a,view))-Math.abs(angle(b,view)));const v=candidates.find(x=>p.z+Math.cos(x)*7.6>-5.5);if(v!==undefined)petCareCamera={angle:v,until:Infinity};}
function finishCareCamera(ms){if(petCareCamera)petCareCamera.until=performance.now()+ms;hidePetCare(true);}
function updatePetCare(){
 if(!petCareSpot)return;
 const s=petCareSpot;
 if(!active||openKind||preview||sitting||s.collected||!world?.spots.includes(s)||Math.hypot(p.x-s.x,p.z-s.z)>s.range+.18){hidePetCare();return;}
 const status=world.petCareStatus?.(s.id),note=$('pet-care-note');
 const play=$('pet-care-play'),feed=$('pet-care-feed'),stroke=$('pet-care-stroke');
 const canPlay=status?.canPlay!==false,canFeed=status?.canFeed!==false,canStroke=status?.canStroke!==false;
 if(play.disabled===canPlay)play.disabled=!canPlay;
 if(feed.disabled===canFeed)feed.disabled=!canFeed;
 if(stroke.disabled===canStroke)stroke.disabled=!canStroke;
 const reason=(!canPlay||!canFeed||!canStroke)?status?.reason||'잠시 쉬고 있어요.':'';
 if(note.textContent!==reason)note.textContent=reason;note.hidden=!reason;
}
function showPetCare(s){
 petCareSpot=s;world.focusPet?.(s.id);focusCareCamera(s);hideRotateHint();
 $('toast').hidden=true;clearTimeout(toastTimer);
 $('pet-care-title').textContent=s.label+' 돌보기';$('pet-care').hidden=false;
 $('chat-panel').hidden=true;updatePetCare();
}
function careForPet(kind){
 const s=petCareSpot;if(!s||!world?.spots.includes(s))return;
 if(Math.hypot(p.x-s.x,p.z-s.z)>s.range+.18){hidePetCare();choose(s);return;}
 const pet=world.pets.find(x=>x.id===s.id),name=pet?.name||s.label;
 p.yaw=Math.atan2(s.x-p.x,s.z-p.z);world.focusPet?.(s.id);
 if(kind==='stroke'){if(world.pet(s.id)===false){updatePetCare();return;}petUntil=performance.now()+1700;finishCareCamera(1900);toast(subject(name)+(pet?.isDog?' 꼬리를 흔들며 반가워해요. ♡':' 손에 고개를 기대요. ♡'));return;}
 const ok=kind==='play'?world.playPet(s.id):world.feedPet(s.id);
 if(!ok){toast(world.petCareStatus?.(s.id)?.reason||'조금 쉬었다 다시 해 주세요.');updatePetCare();return;}
 petUntil=performance.now()+1200;finishCareCamera(kind==='play'?3100:3600);
 toast(subject(name)+(kind==='play'?' 장난감을 가지고 신나게 놀아요!':' 맛있게 밥을 먹어요. ♡'));
}
$('drink-btn').onclick=()=>{if(sitting&&(area==='cafe'||area==='home'&&homeCoffeeReady&&restSeat?.id!=='bed')){drinkUntil=performance.now()+3600;homeCoffeeReady=false;toast('따뜻한 커피 한 잔, 잠시 쉬어 가요. ☕');}};
setInterval(()=>{if(active&&area==='farm')world?.setLife?.(life);},1000);
$('pet-care-close').onclick=hidePetCare;
$('pet-care-stroke').onclick=()=>careForPet('stroke');
$('pet-care-play').onclick=()=>careForPet('play');
$('pet-care-feed').onclick=()=>careForPet('feed');
function applyCollected(ids,merge=false){
 collected=safeCollected(merge?[...collected,...(Array.isArray(ids)?ids:[])]:ids);life=safeLife(life,collected);
}
function applyLife(value){life=safeLife(value,collected);room.expanded=life.homeExpanded;world?.setLife?.(life);if(active)hud();}
function interact(s){
 if(!s||s.collected)return;const id=s.id;
 if(s.job){jobPanel(s.job);return;}
 if(id==='shell-collect'){shellPanel();return;}
 if(id==='shell-exchange'){shellExchangePanel();return;}
 if(id==='cook-bakery'){cookPanel('bakery');return;}
 if(s.plot!==undefined){farmPanel(s.plot);return;}
 if(id==='fish'){fishPanel();return;}
 if(id.startsWith('sell:')){sellPanel();return;}
 if(s.shop){shopPanel(s.shop==='sofa'?'furniture':s.shop==='all'?'today':s.shop);return;}
 if([...AREAS,'home'].includes(id)){enter(id);return}
 if(id==='portal'){mapPanel();return}
 if(id==='friends'){friendsPanel();return}
 if(id==='guestbook'){guestbookPanel();return}
 if(id==='stairs'){enter(homeFloor(place)===1?homeBase(place)+':2F':homeBase(place));return;}
 if(id==='expand-home'){if(homeBase(place)===ownHome())homeExpandPanel();else toast('집주인이 2층을 확장하면 방문할 수 있어요.');return;}
 if(id==='coffee'){if(homeCoffeeReady){toast('만들어 둔 커피가 있어요. 소파나 식탁에 앉아 마셔요.');return;}homeCoffeeReady=true;world.react(s);toast('향긋한 커피 완성! 소파나 식탁에 앉아 마셔요. ☕');return;}
 if(id==='sink'){if(homeBase(place)!==ownHome()){toast('내 집의 미니 주방에서 요리할 수 있어요.');return;}cookPanel('home');return;}
 if(id==='fridge'){world.react(s);toast('냉장고에서 시원한 우유와 간식을 꺼냈어요. 🥛');return;}
 p.yaw=Math.atan2(s.x-p.x,s.z-p.z);
 if(id==='coco'||id==='nana'){showPetCare(s);return;}
 if(['sofa','bed','pergola','desk','dining','beach-bench','bakery-seat','park-wheel','park-carousel'].includes(id)||id.startsWith('cafe-seat-')){sitAt(s);return}
 if(id==='lamp'){toast(world.toggleLamp()?'무드등을 켰어요.':'무드등을 껐어요.');return}
 if(id==='tower'||id==='tower2'){const pet=world.towerPetFor?.(id);if(!pet){world.react(s);toast('고양이가 있는 방이라면 캣타워에서 놀 수 있어요.');return;}const goingUp=world.tower(id);if(goingUp===null){toast('고양이가 쉴 수 있게 잠시 기다려 주세요.');return;}toast(subject(pet.name)+(goingUp?' 캣타워 위로 올라가요!':' 바닥으로 내려와요.'));return}
 if(id==='foodBowl'||id==='waterBowl'){const water=id==='waterBowl',b=overlay('pet-dish',water?'💧 물그릇':'🥣 밥그릇');safeText(b,'p',water?'누구에게 물을 줄까요?':'누구에게 밥을 줄까요?','muted');
  for(const pet of world.pets){const reason=world.bowlReason(pet.id,id),e=button(b,pet.name+(reason?' · '+reason:''),()=>{if(world.useBowl(pet.id,id)){close();toast(pet.name+(water?'에게 물을 줬어요!':'에게 밥을 줬어요!'));}else toast('잠시 후 다시 불러 주세요.');},'full');e.disabled=!!reason;}return}
 const msg=world.react(s);
 if(msg){toast(msg);return;}
 const descriptions={
  books:['작은 책장','여행 사진과 좋아하는 이야기책들이 차곡차곡 놓여 있어요.'],
  snowman:['눈사람과 인사','안녕! 눈사람이 환하게 미소 짓고 있는 것 같아요.'],
  gift:['선물 상자','리본을 살짝 열어 보니 작은 크리스마스 별 장식이 들어 있어요.'],
  sleigh:['작은 선물 썰매','누군가를 위한 선물이 썰매에 가득 실려 있어요.'],
  bigtree:[area==='cherry'?'벚꽃 나무':'큰 나무',area==='cherry'?'나뭇가지 사이로 분홍 꽃잎이 흩날려요.':'바람이 불 때마다 나뭇잎이 조용히 흔들려요.'],
  flowers:['꽃밭','작고 알록달록한 꽃들이 바람에 살랑살랑 춤춰요.']
 };
 toast(descriptions[id]?.[1]||s.label+'을 살펴봤어요.');
}
function move(dt){
 if(!active||openKind||!world||preview)return false;
 let dx=joy.x+(key.has('d')||key.has('arrowright')?1:0)-(key.has('a')||key.has('arrowleft')?1:0);
 let dz=joy.z+(key.has('s')||key.has('arrowdown')?1:0)-(key.has('w')||key.has('arrowup')?1:0);
 let x=dx*Math.cos(view)+dz*Math.sin(view),z=dz*Math.cos(view)-dx*Math.sin(view);
 if(socialPose){if(Math.abs(x)+Math.abs(z)>.10)endSocial();return false;}
 if(Math.abs(x)+Math.abs(z)>.05){hidePetCare();walk=null;selectedSpot=null;if(sitting)stand();}
 if(walk){const node=walk.path[0];if(node&&Math.hypot(node[0]-p.x,node[1]-p.z)<.11)walk.path.shift();if(!walk.path.length){const spot=walk.spot;walk=null;if(spot){if(Math.hypot(p.x-spot.x,p.z-spot.z)<=spot.range+.14)interact(spot);else choose(spot);}return false;}x=walk.path[0][0]-p.x;z=walk.path[0][1]-p.z;}
 const len=Math.hypot(x,z);if(len<.015||sitting)return false;
 const step=Math.min(walk?len:Infinity,3.3*dt*Math.min(1,walk?1:len)),sx=x/len*step,sz=z/len*step;
 const oldX=p.x,oldZ=p.z;if(!hit(p.x+sx,p.z))p.x+=sx;if(!hit(p.x,p.z+sz))p.z+=sz;p.yaw+=angle(Math.atan2(x,z),p.yaw)*Math.min(1,dt*13);
 const changed=Math.abs(p.x-oldX)+Math.abs(p.z-oldZ)>.0001;
 if(walk){walk.stall=changed?0:(walk.stall||0)+dt;if(walk.stall>.70){walk=null;toast('길이 막혔어요. 다른 방향에서 다시 가까이 가 보세요.');}}
 return changed;
}
function updateLabels(){
 if(!active||preview){for(const m of marks)m.b.hidden=true;for(const r of remotes.values())r.tag.hidden=true;updateSpeech();return}
 const w=game.clientWidth,h=game.clientHeight,widePhone=landscapeLayout(),markerTop=widePhone?60:125,markerBottom=widePhone?62:100;let nearest=Infinity;near=null;
 for(const {spot:s} of marks){if(s.collected)continue;const d=Math.hypot(s.x-p.x,s.z-p.z);if(d<=s.range+.08&&d<nearest){near=s;nearest=d}}
 // Approach the seat from directly in front, not just either armrest.
 // The book on the nearby table must not steal the sofa interaction.
 if(area==='home'){const sofa=world.spots.find(s=>s.id==='sofa');if(sofa&&Math.abs(p.x-sofa.x)<=1.33&&p.z-sofa.z>=.6&&p.z-sofa.z<=1.72&&Math.hypot(p.x-sofa.x,p.z-sofa.z)<=sofa.range+.08)near=sofa;}
 if(selectedSpot&&!selectedSpot.collected&&Math.hypot(p.x-selectedSpot.x,p.z-selectedSpot.z)<=selectedSpot.range+.10)near=selectedSpot;else if(!walk)selectedSpot=null;
 for(const {spot:s,b} of marks){
  if(s.collected||s!==near||sitting||openKind){b.hidden=true;continue}
  pos.set(s.x,s.h,s.z).project(camera);const x=(pos.x+1)*w/2,y=(1-pos.y)*h/2;
  const visible=pos.z>-1&&pos.z<1&&x>0&&x<w&&y>markerTop&&y<h-markerBottom;
  b.hidden=!visible;b.classList.toggle('ready',true);b.style.transform='translate('+clamp(x,62,w-62).toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';
 }
 const action=$('interact'),cue=$('near-action');
 updatePetCare();const verb=sitting?(world?.rideSlots?.[restSeat?.id]?'내리기':'일어나기'):near?([...AREAS,'home','friends'].includes(near.id)?'이동':['coco','nana'].includes(near.id)?'돌보기':near.verb||'조사'):'조사';
 action.hidden=!near&&!sitting;action.textContent=verb;const drink=$('drink-btn');drink.hidden=!(sitting&&!openKind&&(area==='cafe'||area==='home'&&homeCoffeeReady&&restSeat?.id!=='bed'));action.setAttribute('aria-label',!sitting&&near?near.label+' '+verb:verb);
 cue.hidden=!near||sitting||!!petCareSpot;cue.textContent=near?near.label:'';

 for(const r of remotes.values()){pos.copy(r.model.root.position);pos.y+=r.rest?(r.rest.id==='bed'?.95:1.65):(r.look?.hat?2.53:2.19);if(r.rest?.id==='bed')pos.z-=1.26;pos.project(camera);const x=(pos.x+1)*w/2,y=(1-pos.y)*h/2;r.tag.hidden=pos.z>1||x<0||x>w||y<(widePhone?46:100)||y>h-(widePhone?46:70);r.tag.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';r.tag.classList.toggle('gesture-ready',!!r.socialCap&&Math.hypot(p.x-r.x,p.z-r.z)<=2.20&&!openKind);}
 updateSpeech();
}
function updateAtmosphere(){if(!world)return;const night=period()==='night';const sky=['home','cafe','shop','bakery'].includes(area)?0xe1c4ae:night?0x647a95:area==='snow'?0xa9c5e1:area==='cherry'?0xeec3cf:area==='beach'?0x9acbd0:area==='park'?0xc3d9cf:0xb9d6c3;world.scene.background.setHex(sky);world.scene.fog.color.setHex(sky);world.scene.userData.sky=night?['#35445f','#728ca0']:['home','cafe','shop','bakery'].includes(area)?['#eee1d0','#e4bdab']:area==='snow'?['#8caed0','#dbe7ec']:area==='cherry'?['#edbecf','#f9e6d8']:area==='beach'?['#91cfde','#e5f2df']:area==='park'?['#b6d5dd','#f6e9c9']:['#a9ccb9','#dfe9cb'];const weather=villageWeather(lifeDay(),area);game.dataset.weather=weather;if(weather==='보슬비'||weather==='구름'){world.scene.fog.color.setHex(night?0x697789:0xb5c2cb);world.scene.userData.sky=night?['#465570','#7d8c9b']:['#a9bcca','#d4dbd8'];}}

function renderNow(){if(!renderer||!world)return;renderer.render(preview&&previewScene?previewScene:world.scene,camera);updateLabels();}
function loop(ms){requestAnimationFrame(loop);if(!renderer||!world||document.hidden)return;const dt=last?Math.min(.14,(ms-last)/1000):.016;last=ms;if(preview&&(previewHero||previewRoom||previewPetActors.length)){if(previewHero)previewHero.update(dt);if(previewRoom)previewRoom.update(dt,false);previewPetActors.forEach((a,i)=>a.update(dt,{x:i?.60:-.60,z:0,yaw:Math.PI,speed:0}));cameraPose();if(ms-rendered>=(renderer.isCPU?40:16)){renderNow();rendered=ms;}return;}let moving=false;const steps=Math.max(1,Math.ceil(dt/.026));for(let i=0;i<steps;i++)moving=move(dt/steps)||moving;
 if(sitting&&restSeat&&world?.rideSlots?.[restSeat.id]){const anchor=restAnchor(restSeat.id,restSeat.slot);if(anchor){p.x=anchor.x;p.z=anchor.z;p.yaw=anchor.yaw;seatHeight=anchor.y;}}
 hero.root.position.set(p.x,sitting?seatHeight:0,p.z);hero.root.rotation.y=p.yaw;hero.update(dt,{moving,sitting,socialPose:socialPose?.kind,socialSide:socialPose?.side,pose:restSeat?restAnchor(restSeat.id,restSeat.slot)?.pose:(!sitting?'stand':undefined),drinking:(area==='cafe'||area==='home')&&sitting&&ms<drinkUntil,pet:ms<petUntil?Math.sin(Math.PI*clamp((petUntil-ms)/1700,0,1)):0});
 for(const r of remotes.values()){const q=r.model.root,dx=r.x-q.position.x,dz=r.z-q.position.z;let m=Math.min(1,dt*9);q.position.x+=dx*m;q.position.z+=dz*m;const anchor=r.rest&&restAnchor(r.rest.id,r.rest.slot),riding=anchor&&world?.rideSlots?.[r.rest.id];if(riding){q.position.x=anchor.x;q.position.z=anchor.z;q.rotation.y=anchor.yaw;}q.position.y=anchor?anchor.y:r.sitting?.32:0;if(!riding)q.rotation.y+=angle(r.yaw,q.rotation.y)*m;r.model.update(dt,{socialPose:r.social?.kind,socialSide:r.social?.side,moving:!r.sitting&&Math.hypot(dx,dz)>.07,sitting:r.sitting,drinking:r.drinking,pose:anchor?.pose||(!r.sitting?'stand':undefined)});}
 world.update(dt,period()==='night',camera.position);cameraPose();
 if(ms-rendered>=(renderer.isCPU?40:16)){try{renderNow()}catch(e){console.error(e);if(!renderer.isCPU)fallback();else{toast('그래픽 오류가 발생했어요. 다시 불러와 주세요.');}}rendered=ms;}
}
let switching=false;
async function fallback(){if(switching||renderer?.isCPU)return;switching=true;try{const old=renderer;renderer=await softwareRenderer(T);stage.replaceChildren(renderer.domElement);old?.dispose();resize();game.dataset.renderer='software';renderNow();}catch(e){$('boot').textContent='3D 화면을 불러올 수 없어요.';}finally{switching=false}}
async function init(){
 try{const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(context){renderer=new T.WebGLRenderer({canvas,context,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.4));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});}else renderer=await softwareRenderer(T);
 stage.replaceChildren(renderer.domElement);game.dataset.renderer=renderer.isCPU?'software':'webgl2';
 camera=new T.PerspectiveCamera(49,1,.06,48);resize();enter('snow',true);updateAtmosphere();cameraPose(true);renderNow();
 if(!renderer.isCPU){const gl=renderer.getContext(),px=new Uint8Array(4),colors=new Set();for(const [x,y] of [[.2,.2],[.5,.4],[.7,.6],[.4,.8]]){gl.readPixels(Math.floor(gl.drawingBufferWidth*x),Math.floor(gl.drawingBufferHeight*y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);colors.add(px[0]+','+px[1]+','+px[2]);}if(colors.size<2)await fallback();}
 requestAnimationFrame(loop);return true;
 }catch(e){console.error(e);$('boot').textContent='3D 화면 준비 중 오류가 발생했어요. 다시 불러와 주세요.';try{if(renderer&&!renderer.isCPU)await fallback()}catch{}}
}
let rotateHintTimer=0;
function nativeGameState(value){try{if(typeof window.NyangNative?.setGameActive==='function')window.NyangNative.setGameActive(!!value);}catch{}}
function hideRotateHint(){clearTimeout(rotateHintTimer);const hint=$('rotate-hint');if(hint)hint.hidden=true;}
function showRotateHint(){hideRotateHint();const hint=$('rotate-hint');if(!hint||!document.documentElement.classList.contains('mobile-device')||game.clientWidth>game.clientHeight)return;hint.hidden=false;rotateHintTimer=setTimeout(hideRotateHint,3600);}
window.addEventListener('orientationchange',hideRotateHint);
window.addEventListener('resize',()=>{if(game.clientWidth>game.clientHeight)hideRotateHint();});
function start(target){document.documentElement.classList.remove('restoring-session');rememberMode(account?'account':'guest');active=true;preview=false;$('cover').hidden=true;$('hud').hidden=false;$('tip').hidden=false;$('controls').hidden=false;close();enter(target||(account?ownHome():saved?.area==='home'?ownHome():saved?.area||'snow'),true);updateAtmosphere();hud();save();installBackGuard();nativeGameState(true);showRotateHint();}
function restoreGuest(){clearAccount();applyCollected(saved?.collected);applyLife(saved?.life);room=safeRoom(saved?.room);look=safeLook(saved?.look||defaultLook);nickname=typeof saved?.nickname==='string'?saved.nickname:'';rebuildHero();}
function coverReady(){hideRotateHint();nativeGameState(false);document.documentElement.classList.remove('restoring-session');for(const id of ['cover-login','cover-guest','cover-signup'])$(id).disabled=false;for(const id of ['cover-resume','cover-resume-note']){const item=$(id);if(item)item.remove();}$('boot').textContent='';}
function showCover(){rememberMode('signedout');restoreGuest();active=false;stopBackWatcher();close();$('hud').hidden=true;$('tip').hidden=true;$('controls').hidden=true;$('chat-panel').hidden=true;$('cover').hidden=false;enter('snow',true);cameraPose(true);coverReady();}
// Mobile Android back/close requests are not always exposed as history events.
// Use the native browser close-request API when supported and keep one history
// entry as a compatibility fallback for older browsers and embedded WebViews.
let backWatcher=null;
function stopBackWatcher(){try{backWatcher?.destroy();}catch{}backWatcher=null;}
function armBackWatcher(){
 if(!active||allowExit||backWatcher||openKind==='exit'||typeof window.CloseWatcher!=='function')return;
 if(!matchMedia('(pointer:coarse)').matches&&innerWidth>740)return;
 try{const watcher=new CloseWatcher();backWatcher=watcher;
  watcher.addEventListener('close',()=>{if(backWatcher===watcher)backWatcher=null;if(active&&!allowExit)exitPanel();},{once:true});
 }catch{}
}
let backGuardDepth=0;
function installBackGuard(gesture=false){
 if(!active)return;allowExit=false;
 try{
  const old=history.state||{},guarded=old.nyangGuard===true;
  backGuardDepth=guarded?(Number(old.nyangGuardDepth)||1):backGuardDepth;
  // After automatic login, a host may ignore a pre-interaction history entry.
  // A genuine touch renews that entry once, making WebView.canGoBack reliable.
  const activated=gesture&&(!navigator.userActivation||navigator.userActivation.hasBeenActive);
  const renew=guarded&&activated&&old.nyangGuardActive!==true;
  if(!guarded||renew){
   if(renew)history.replaceState({...old,nyangGuard:false,nyangBase:true},'',location.href);
   const depth=renew?backGuardDepth+1:Math.max(1,backGuardDepth);
   history.pushState({...old,nyangGuard:true,nyangGuardDepth:depth,nyangGuardActive:activated||navigator.userActivation?.hasBeenActive===true},'',location.href);
   backGuardDepth=depth;
  }
 }catch{}
 armBackWatcher();
}
// Capture actual mobile interaction even when the joystick cancels bubbling.
for(const event of ['pointerup','touchend','click','keydown'])window.addEventListener(event,e=>{
 if(e.isTrusted&&active&&!allowExit&&openKind!=='exit'){installBackGuard(true);}
},{capture:true,passive:true});
window.addEventListener('pageshow',()=>{if(active&&!allowExit)installBackGuard();});
async function logoutToCover(){
 if(busy)return;busy=true;
 try{if(account||token||entryMode==='account'){try{await api('logout')}catch(e){if(e.status!==401)throw e;}}showCover();toast('로그아웃했어요.');}
 catch(e){toast('로그아웃하지 못했어요. 연결을 확인하고 다시 시도해 주세요.');}
 finally{busy=false;}
}
window.nyangLogoutFromApp=logoutToCover;
function exitGame(){
 save();clearSpeech();$('messages').replaceChildren();$('message').value='';chatUnread(false);hideRotateHint();allowExit=true;active=false;stopBackWatcher();clearInput();close();$('hud').hidden=true;$('tip').hidden=true;$('controls').hidden=true;$('chat-panel').hidden=true;
 // Native Activity closes directly. Do not render a second game-ended popup.
 try{if(typeof window.NyangNative?.finishGame==='function'){window.NyangNative.finishGame();return;}}catch{}
 // Never show an additional "game ended" modal in a browser or embedded
 // Nyamplay WebView. Close a child window or unwind the guarded history.
 // If the host cannot close or navigate back, return to the game catalogue.
 const exitUrl=location.href;
 const fallback=setTimeout(()=>{if(allowExit&&!active&&location.href===exitUrl)location.replace('https://nyamplay.pages.dev/');},280);
 window.addEventListener('pagehide',()=>clearTimeout(fallback),{once:true});
 if(history.state?.nyangGuard&&history.length>backGuardDepth+1){try{history.go(-(backGuardDepth+1));return;}catch{}}
 try{window.close();}catch{}
}
function exitPanel(){
 if(!active||openKind==='exit')return;
 stopBackWatcher();if(openKind)close();
 const q=overlay('exit','게임을 종료하시겠습니까?');
 safeText(q,'p','종료하면 로그인 상태가 유지돼요.', 'muted');
 button(q,'로그아웃',logoutToCover,'full');
 button(q,'종료',exitGame,'primary full');
 button(q,'취소',()=>{close();installBackGuard();},'full');
}
window.nyangRequestExit=exitPanel;
window.nyangDirectNativeExit=true;
window.addEventListener('popstate',()=>{if(allowExit||!active)return;installBackGuard();exitPanel()});
function setSession(result,snapshot,nextToken=''){sessionEpoch++;account=result;applyCollected(snapshot?.profile?.collected||result.collected);applyLife(snapshot?.profile?.life||result.life);token=nextToken;nickname=result.name;room=safeRoom(result.room);look=safeLook(result.look);friends=snapshot?.friends||[];blocks=snapshot?.blocks||[];rememberMode('account');try{sessionStorage.removeItem('nyang.session.v06')}catch{}}
let resumingLogin=false;
async function reconnectSavedLogin(){
 if(resumingLogin)return;resumingLogin=true;
 document.documentElement.classList.add('restoring-session');
 $('boot').textContent='이전 로그인 정보를 확인하고 있어요…';
 try{
  let snap,fail;
  // Temporary disconnects, slow wake-ups and server restarts are not logouts.
  for(let i=0;i<2;i++){
   try{
    try{snap=await api('state',{},token);}
    catch(e){if(e.status===401&&token){token='';snap=await api('state',{},'');}else throw e;}
    break;
   }catch(e){fail=e;if([401,403,428].includes(e.status))throw e;if(i===0)await new Promise(r=>setTimeout(r,750));}
  }
  if(!snap)throw fail||Error('서버에 연결할 수 없어요.');
  let nextToken=token;
  if(token){
   // Old versions may still have a legacy sessionStorage token. Rotate only
   // this session to a persistent HttpOnly cookie; do not disturb other devices.
   const migrated=await api('remember',{},token);nextToken=migrated.token;
  }
  onlineAvailable=true;setSession(snap.profile,snap,nextToken);start(ownHome());
 }catch(e){
  if([401,403,428].includes(e.status)){
   clearAccount();rememberMode('signedout');coverReady();
   if(e.status===428)toast('새 운영정책에 동의하려면 로그인해 주세요.');
   else if(e.status===401)toast('로그인 정보가 만료됐어요. 다시 로그인해 주세요.');
   else toast(e.message||'계정을 확인해 주세요.');
  }else{
   // Keep the saved login intact; let the user retry without entering a password.
   coverReady();
   const resume=button($('cover-login').parentElement,'이전 로그인으로 다시 연결',reconnectSavedLogin,'primary');resume.id='cover-resume';
   $('cover-login').before(resume);const note=safeText(resume.parentElement,'p','서버 연결을 확인한 뒤 다시 연결해 주세요.','entry-hint');note.id='cover-resume-note';resume.after(note);
   toast('연결이 잠시 어려워요. 로그인 정보는 유지했어요.');
  }
 }finally{resumingLogin=false;}
}
async function startup(){
 if(!(await init())){document.documentElement.classList.remove('restoring-session');return;}
 if(entryMode==='guest'&&saved){restoreGuest();start();detect();return;}
 if(entryMode==='account'||(token&&entryMode!=='signedout')){await reconnectSavedLogin();return;}
 coverReady();detect();
}

$('cover-guest').onclick=async()=>{if(entryMode==='account'||token){try{await api('logout')}catch{}}restoreGuest();rememberMode('signedout');if(saved)start();else avatarPanel(true);};
$('cover-login').onclick=()=>authPanel('login',true);
$('cover-signup').onclick=()=>authPanel('signup',true);
function buildPreview(appearance){
 if(!previewScene){
  previewScene=new T.Scene();previewScene.background=new T.Color(0xe5eadf);previewScene.userData.sky=['#e2e9dc','#f6eee1'];
  const hemi=new T.HemisphereLight(0xffedd8,0xb3c2d6,1.8),key=new T.DirectionalLight(0xffe1b8,2.45),fill=new T.DirectionalLight(0xe0ecff,.85);key.position.set(-3,5,5);fill.position.set(4,3,-4);previewScene.add(hemi,key,fill);
  
  const base=new T.Mesh(new T.CylinderGeometry(.68,.72,.10,48),new T.MeshStandardMaterial({color:0xc2d8c1,roughness:.87}));base.position.y=-.055;previewScene.add(base);
 }
 if(previewHero){previewScene.remove(previewHero.root);previewHero.root.traverse(o=>{if(o.isMesh&&o.geometry.type==='TubeGeometry')o.geometry.dispose();});}
 previewHero=avatar(appearance);previewHero.root.rotation.y=0;previewScene.add(previewHero.root);
}
function avatarPanel(first=false,initialTab=0){
 $('cover').hidden=true;
 const draft={...look};const body=overlay('avatar','내 캐릭터 꾸미기');
 preview=true;previewAngle=0;game.classList.add('customizing');$('preview-tools').hidden=false;buildPreview(draft);resize();cameraPose(true);
 let nameValue=nickname;
 const tabs=document.createElement('div');tabs.className='avatar-tabs';body.append(tabs);
 const content=document.createElement('div');content.className='avatar-fields';body.append(content);
 const panelFooter=document.createElement('div');panelFooter.className='avatar-footer';body.append(panelFooter);
 const labelsByTab=['얼굴·머리','상의','하의','한벌옷','머리 장식','신발','소품'];tabs.classList.add('seven-tabs');
 const topNames=['케이블 니트','가디건','후드','반팔 티셔츠','재킷','줄무늬 티','카라 블라우스','집업 점퍼','꽃 자수 카디건','케이블 터틀넥','카페 앞치마','프릴 리본 블라우스','테디 자수 니트','트위드 재킷','스트리트 루즈핏 후드'];
 const bottomNames=['청바지','와이드 팬츠','반바지','플리츠 치마','체크 치마','조거 팬츠','롱 스커트'];
 const colorNames=['아이보리','민트','하늘색','분홍','머스타드','라벤더','모카','네이비'];
 function change(k,value){draft[k]=value;if(k==='gender'&&!hairChoices[value].includes(draft.hair))draft.hair=value==='male'?4:1;if(k==='top'||k==='bottom')draft.outfitStyle=0;if(k==='outfitStyle'&&value>=8&&value<=10)draft.hat=0;buildPreview(safeLook(draft));if(k==='hat')tab(4);if(k==='gender')tab(0);}
 function options(title,k,values){
  const selected=optionHeading(content,title,values.find(([v])=>v===draft[k])?.[1]);const wrap=document.createElement('div');wrap.className='options avatar-options item-options';content.append(wrap);
  values.forEach(([v,label])=>{const req=shopItem(k,v),locked=!owns(life,k,v);const b=button(wrap,label+(locked?' (잠김)':''),()=>{change(k,v);selected.textContent=label;[...wrap.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});pictureOption(b,k==='hair'&&v===0&&draft.gender==='male'?'maleHair':k,v,label,locked);b.setAttribute('aria-pressed',String(draft[k]===v));if(req){b.classList.add('reward-option');b.disabled=locked;b.title=locked?label+' · 아이템샵 '+itemPrice(req)+' 코인':label+' · 보유 아이템';}});
 }
 function colors(title,k,palette,names){
  safeText(content,'strong',title);const wrap=document.createElement('div');wrap.className='options avatar-swatches';content.append(wrap);
  palette.forEach((v,i)=>{const b=button(wrap,'',()=>{change(k,i);[...wrap.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));},'swatch');b.style.background='#'+v.toString(16).padStart(6,'0');b.setAttribute('aria-label',title+' '+names[i]);b.title=names[i];b.setAttribute('aria-pressed',String(draft[k]===i));});
 }
 function tab(i){
  [...tabs.children].forEach((x,n)=>x.setAttribute('aria-pressed',String(i===n)));content.replaceChildren();content.scrollTop=0;
  if(i===0){
   const row=document.createElement('div');row.className='form-row';content.append(row);
   const input=document.createElement('input');input.maxLength=18;input.placeholder='닉네임';input.value=nameValue;input.readOnly=!!account;input.setAttribute('aria-label','닉네임');input.oninput=()=>nameValue=input.value;row.append(input);
   options('캐릭터','gender',[['female','여자'],['male','남자']]);options('표정','expression',expressionNames.map((name,i)=>[i,name]));options('머리 스타일','hair',[...new Set([...hairChoices[draft.gender],draft.hair])].map(i=>[i,(draft.gender==='male'?maleHairNames:hairNames)[i]]));colors('머리 색','hairColor',hairColors,['진갈색','검정','갈색','카라멜','금발','분홍','보라','초콜릿']);
  }else if(i===1){options('상의 종류','top',topNames.map((s,i)=>[i,s]));colors('상의 색','topColor',clothesColors,colorNames);}
  else if(i===2){options('하의 종류','bottom',bottomNames.map((s,i)=>[i,s]));colors('하의 색','bottomColor',bottomColors,['진청','차콜','연청','베이지','올리브','장미','브라운','크림']);}
  else if(i===3){options('한벌옷 종류','outfitStyle',outfitNames.map((s,i)=>[i,s]));colors('원피스·상의 색','topColor',clothesColors,colorNames);colors('멜빵 색','bottomColor',bottomColors,['진청','차콜','연청','베이지','올리브','장미','브라운','크림']);safeText(content,'p','동물 잠옷은 고유 색상과 동물 귀가 있어요.','muted');}
  else if(i===4){options('모자·머리 장식','hat',hatNames.map((s,i)=>[i,s]));if([5,6,7].includes(draft.hat))safeText(content,'p','특별 모자는 고유 색상이에요.','muted');else colors('머리 장식 색','hatColor',clothesColors,colorNames);}
  else if(i===5){options('신발 종류','shoe',shoeNames.map((n,i)=>[i,n]));colors('신발 색','shoeColor',shoeColors,shoeColorNames);}
  else{options('안경·선글라스','glasses',glassesNames.map((n,i)=>[i,n]));options('액세서리','accessory',accessoryNames.map((n,i)=>[i,n]));safeText(content,'p','안경은 머리핀·모자와 함께 착용할 수 있어요.','muted');}
 }
 labelsByTab.forEach((label,i)=>button(tabs,label,()=>tab(i)));
 const saveButton=button(panelFooter,first?'마을로 출발하기':'꾸미기 저장',async()=>{
  if(busy)return;busy=true;saveButton.disabled=true;const next=safeLook(draft),session=sessionEpoch;
  try{if(account){const result=await api('look',{look:next});if(session!==sessionEpoch)return;account={...account,...result};}
   nickname=account?account.name:nameValue.trim()||nickname||'산책 친구';look=account?safeLook(account.look):next;save();rebuildHero();if(first)start();else if(openKind==='avatar'){close();hud();toast('새로운 모습으로 산책해요!');}
  }catch(e){toast(e.message);}finally{busy=false;saveButton.disabled=false;}
 },'primary full');
 tab(initialTab);
}
$('preview-left').onclick=()=>{previewAngle-=Math.PI/4;};$('preview-right').onclick=()=>{previewAngle+=Math.PI/4;};$('preview-front').onclick=()=>{previewAngle=0;};
function customizeMenu(){
 const b=overlay('customize','꾸미기');safeText(b,'p','어떤 모습을 바꿔 볼까요?','muted');
 const cards=document.createElement('div');cards.className='cards';b.append(cards);
 for(const [title,description,icon,fn] of [['내 캐릭터 꾸미기','헤어, 옷, 원피스, 모자','👚',()=>avatarPanel(false)],['내 방 1층 꾸미기','벽지, 바닥, 가구와 소품','🏡',()=>roomPanel(0,1)],...(life.homeExpanded?[['내 방 2층 꾸미기','별도의 가구와 벽지로 나만의 취미방','🪴',()=>roomPanel(0,2)]]:[['우리 집 2층 확장','800 코인으로 새로운 층을 열어요','🏡',()=>{close();enter(ownHome(),true);homeExpandPanel()}]]),['가구 배치하기','현재 층의 가구를 원하는 곳으로 옮겨요','🛋️',()=>roomPanel(5)],['내 펫 선택','고양이와 강아지 친구','🐾',()=>roomPanel(4)],['아이템샵 가기','코인으로 특별한 꾸미기 아이템 구매','🛍️',()=>{close();enter('shop')}]]){
  const el=button(cards,'',fn,'map-card');safeText(el,'span',icon,'ico');const d=document.createElement('span');el.append(d);safeText(d,'strong',title);safeText(d,'small',description);
 }
}
function homeExpandPanel(){
 const b=overlay('home-expand','🏡 우리 집 확장');
 if(life.homeExpanded){safeText(b,'p','2층이 열려 있어요! 계단을 이용하거나 2층을 꾸며 보세요.','muted');button(b,'2층 꾸미기',()=>roomPanel(0,2),'full primary');return;}
 lifeBalance(b);safeText(b,'strong','포근한 2층집 만들기');safeText(b,'p','800 코인으로 계단과 새로운 층을 열어요. 1층은 그대로 보존되고, 2층의 벽지·가구·배치는 별도로 꾸밀 수 있어요. 펫과 친구도 계단으로 오르내려요.','muted');
 const purchase=button(b,life.coins<HOME_EXPANSION_PRICE?'코인 부족 · '+HOME_EXPANSION_PRICE+' 코인':HOME_EXPANSION_PRICE+' 코인으로 확장하기',async()=>{if(await lifeAction('home-expand')&&openKind==='home-expand'){room.expanded=true;save();close();enter(ownHome(),true);toast('우리 집 2층이 열렸어요! 오른쪽 계단으로 올라가요.');}},'full primary');purchase.disabled=life.coins<HOME_EXPANSION_PRICE;
 button(b,'나중에',close,'full');
}
function roomPanel(initialTab=0,floor=homeBase(place)===ownHome()?homeFloor(place):1){
 if(floor===2&&!life.homeExpanded){homeExpandPanel();return;}
 const whole=safeRoom({...room,expanded:life.homeExpanded}),draft=floor===2?whole.upstairs:whole,b=overlay('room','내 방 '+(life.homeExpanded?floor+'층 ':'')+'꾸미기');
 preview=true;previewAngle=0;game.classList.add('customizing','room-customizing');$('preview-tools').hidden=true;
 const tabs=document.createElement('div');tabs.className='avatar-tabs';b.append(tabs);const fields=document.createElement('div');fields.className='avatar-fields';b.append(fields);
 const foot=document.createElement('div');foot.className='avatar-footer';b.append(foot);
 function previewDecor(){
  disposeRoomPreview();
  if(previewRoomFocus){
   previewScene=new T.Scene();previewScene.background=new T.Color(0xe5eadf);previewScene.userData.sky=['#e2e9dc','#f6eee1'];
   const hemi=new T.HemisphereLight(0xffedd8,0xb3c2d6,1.8),key=new T.DirectionalLight(0xffe1b8,2.45),fill=new T.DirectionalLight(0xe0ecff,.85);key.position.set(-3,5,5);fill.position.set(4,3,-4);previewScene.add(hemi,key,fill);
   const base=new T.Mesh(new T.CylinderGeometry(1.13,1.17,.10,48),new T.MeshStandardMaterial({color:0xc2d8c1,roughness:.87}));base.position.y=-.055;base.scale.z=.67;previewScene.add(base);
   previewPetActors=[draft.pet1,draft.pet2].map((id,i)=>{const a=petModel(petTypes[id]);a.root.scale.setScalar(1.2);a.update(0,{x:i?.60:-.60,z:0,yaw:Math.PI});previewScene.add(a.root);return a;});
  }else{previewRoom=makeSocialWorld('home',whole,{floor,preview:true});previewScene=previewRoom.scene;}
  resize();cameraPose(true);renderNow();
 }
 function options(title,k,names,palette){const selected=optionHeading(fields,title,names[draft[k]]);const wrap=document.createElement('div');wrap.className='options avatar-options room-options item-options';fields.append(wrap);
  names.forEach((name,i)=>{const req=shopItem(k,i),locked=!owns(life,k,i);const e=button(wrap,name+(locked?' (잠김)':''),()=>{const before=draft[k],wasHidden=draft.hiddenFurniture,wasLayout=draft.layout;draft[k]=i;if(floor===2&&(k==='pet1'||k==='pet2'))whole[k]=i;
   if(ROOM_LAYOUT[k]&&availableRoomLayoutKeys(draft).includes(k)&&(draft.hiddenFurniture.includes(k)||(ROOM_LAYOUT[k].optional&&!before))){const restored=restoreRoomItem(draft,k);if(!restored){draft[k]=before;toast('가구 배치에서 먼저 빈 공간을 만들어 주세요.');return;}Object.assign(draft,restored);}
   if(!validateRoomLayout(draft.layout,draft)){draft[k]=before;draft.hiddenFurniture=wasHidden;draft.layout=wasLayout;toast('가구 배치에서 먼저 빈 공간을 만들어 주세요.');return;}selected.textContent=name;[...wrap.children].forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));previewDecor();});pictureOption(e,k,i,name,locked);e.setAttribute('aria-pressed',String(draft[k]===i));if(req){e.classList.add('reward-option');e.disabled=locked;e.title=locked?name+(req.shellPrice?' · 바닷가 조개 '+req.shellPrice+'개':' · 아이템샵 '+itemPrice(req)+' 코인'):name+' · 보유 아이템';}});
 }
 let layoutSelected='sofa',layoutFine=false;
 function layoutEditor(){
  const previousScroll=fields.scrollTop||0;fields.replaceChildren();safeText(fields,'p','가구를 골라 이동하거나 보관해요. 세밀 이동으로 가구를 더 가까이 붙일 수 있어요.','muted');
  const available=availableRoomLayoutKeys(draft),keys=roomLayoutKeys(draft);if(!available.includes(layoutSelected))layoutSelected=available[0];const selectedHidden=!keys.includes(layoutSelected);
  const choices=document.createElement('div');choices.className='layout-options';fields.append(choices);
  available.forEach(k=>{const desc=ROOM_LAYOUT[k],stored=!keys.includes(k),e=button(choices,desc.icon+' '+desc.name+(stored?' · 보관':''),()=>{layoutSelected=k;layoutEditor();},stored?'stored-furniture':'');e.setAttribute('aria-pressed',String(layoutSelected===k));});
  const map=document.createElement('div');map.className='layout-map';fields.append(map);map.setAttribute('aria-label','가구 배치 평면도');
  const marker=(x,z)=>({left:((x+7.1)/14.2*100)+'%',top:((z+5.9)/11.6*100)+'%'});
  function moveTo(x,z){const next=selectedHidden?restoreRoomItem(draft,layoutSelected,x,z):null,layout=selectedHidden?next?.layout:moveRoomItem(draft,layoutSelected,x,z);if(!layout){toast('가구가 겹치거나 지나갈 길이 막혀요. 다른 자리를 골라 주세요.');return;}draft.layout=layout;if(next)draft.hiddenFurniture=next.hiddenFurniture;previewDecor();layoutEditor();}
  const snap=v=>Math.round(v*(layoutFine?10:2))/(layoutFine?10:2);
  map.onclick=e=>{if(e.target!==map)return;const r=map.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*14.2-7.1,z=(e.clientY-r.top)/r.height*11.6-5.9;moveTo(snap(x),snap(z));};
  for(const [x,z,icon,label] of [[-1.55,4.62,'✧','이동 포털'],[0,3.55,'•','입구'],...(life.homeExpanded?[[STAIRS.x,STAIRS.z,'↗','계단']]:[])]){const e=safeText(map,'span',icon,'layout-fixed');Object.assign(e.style,marker(x,z));e.title=label;}
  if(keys.includes('rug')){const rug=draft.layout.rug,rugMarker=safeText(map,'span','카펫','layout-rug');Object.assign(rugMarker.style,marker(rug.x,rug.z));rugMarker.onclick=e=>{e.stopPropagation();layoutSelected='rug';layoutEditor();};}
  keys.filter(k=>k!=='rug').forEach(k=>{const at=draft.layout[k],o=ROOM_LAYOUT[k],e=button(map,o.icon,()=>{layoutSelected=k;layoutEditor();},'layout-furniture'+(layoutSelected===k?' selected':''));Object.assign(e.style,marker(at.x,at.z));e.setAttribute('aria-label',o.name+' 선택');e.title=o.name;if(k==='foodBowl'||k==='waterBowl')e.classList.add('layout-small-item');let start=null;
   e.onpointerdown=ev=>{start={x:ev.clientX,y:ev.clientY};e.setPointerCapture?.(ev.pointerId);};
   e.onpointerup=ev=>{if(!start||Math.hypot(ev.clientX-start.x,ev.clientY-start.y)<5){start=null;return;}start=null;ev.preventDefault();ev.stopPropagation();layoutSelected=k;const r=map.getBoundingClientRect();moveTo(snap((ev.clientX-r.left)/r.width*14.2-7.1),snap((ev.clientY-r.top)/r.height*11.6-5.9));};
  });
  safeText(fields,'strong',ROOM_LAYOUT[layoutSelected].icon+' '+ROOM_LAYOUT[layoutSelected].name+(selectedHidden?' · 보관 중':' 위치'),'layout-current');
  const precision=safeText(fields,'div','','layout-precision');
  for(const [label,fine] of [['일반 이동',false],['세밀 이동',true]]){const e=button(precision,label,()=>{layoutFine=fine;layoutEditor();});e.setAttribute('aria-pressed',String(layoutFine===fine));}
  const arrows=document.createElement('div');arrows.className='layout-arrows';fields.append(arrows);
  const step=layoutFine?.1:.5;
  for(const [label,dx,dz] of [['←',-step,0],['↑',0,-step],['↓',0,step],['→',step,0]]){const e=button(arrows,label,()=>{const a=draft.layout[layoutSelected];moveTo(a.x+dx,a.z+dz);});e.disabled=selectedHidden;}
  if(['fridge','coffee'].includes(layoutSelected)&&keys.includes('sink')){
   const beside=safeText(fields,'div','','layout-kitchen-snap');
   for(const [label,side] of [['싱크대 왼쪽에 붙이기',-1],['싱크대 오른쪽에 붙이기',1]])button(beside,label,()=>{const to=sinkSidePosition(draft,layoutSelected,side);if(to)moveTo(to.x,to.z);},'full');
  }
  const actions=safeText(fields,'div','','layout-storage-actions');
  if(selectedHidden)button(actions,'선택한 가구 다시 놓기',()=>{const restored=restoreRoomItem(draft,layoutSelected);if(!restored){toast('빈 곳을 먼저 만들어 주세요.');return;}Object.assign(draft,restored);previewDecor();layoutEditor();},'full primary');
  else button(actions,'선택한 가구 없애기',()=>{draft.hiddenFurniture=hideRoomItem(draft,layoutSelected);previewDecor();layoutEditor();},'full');
  const removeAll=button(actions,'가구 모두 없애기',()=>{draft.hiddenFurniture=Object.keys(ROOM_LAYOUT);previewDecor();layoutEditor();},'full');removeAll.disabled=!keys.length;
  button(actions,'기본 배치로 되돌리기',()=>{draft.layout=defaultLayout();draft.hiddenFurniture=[];previewDecor();layoutEditor();},'full');
  fields.scrollTop=previousScroll;
 }
 function tab(i){game.classList.toggle('layout-customizing',i===5);$('overlay').classList.toggle('layout-expanded',i===5);fields.classList.toggle('layout-fields',i===5);[...tabs.children].forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));fields.replaceChildren();fields.scrollTop=0;const wasPet=previewRoomFocus;previewRoomFocus=i===4;if(previewScene&&wasPet!==previewRoomFocus)previewDecor();else if(previewRoom){resize();cameraPose(true);renderNow();}
  if(i===0){options('카펫 색깔','rug',rugNames,rugColors);options('침구 디자인','bed',bedNames,bedColors);options('소파 색깔','sofa',sofaNames,sofaColors);}
  else if(i===1){options('벽지 색깔','wall',wallNames,wallColors);options('바닥 색깔','floor',floorNames,floorColors);}
  else if(i===2){options('첫 번째 캣타워','tower',towerNames);options('두 번째 캣타워','tower2',tower2Names);options('밥그릇','foodBowl',bowlNames);options('물그릇','waterBowl',bowlNames);safeText(fields,'p','고양이마다 캣타워를 놓고 식기를 원하는 위치로 옮길 수 있어요.','muted');}else if(i===3){options('화분','plant',plantNames);options('나만의 미니 정원','garden',gardenNames);options('트리','tree',treeNames);options('탁자 모양','table',tableNames);options('책장 자리 가구','extra',extraNames);}else if(i===5){layoutEditor();}else if(i===6){for(const [key,names] of Object.entries(kitchenNames))options({desk:'컴퓨터 자리',dining:'식탁',sink:'싱크대',fridge:'냉장고',coffee:'홈카페'}[key],key,names);safeText(fields,'p','주방과 취미 공간을 꾸미고 가구 배치에서 위치를 옮겨 보세요.','muted');}else{options('첫 번째 펫','pet1',petNames);options('두 번째 펫','pet2',petNames);safeText(fields,'p','두 펫을 자유롭게 골라 보세요. 코코와 나나는 기본 친구예요.','muted');}}
 tabs.classList.add('room-tabs');['색상','벽·바닥','캣타워·식기','소품','펫','배치','주방·책상'].forEach((x,i)=>button(tabs,x,()=>tab(i)));tab(initialTab);
 const status=safeText(foot,'p',account?'저장하면 친구에게도 새 방이 보여요.':'이 기기에 내 방을 저장해요.','muted room-note');
 const saveButton=button(foot,'저장하고 내 방으로',async()=>{if(busy)return;busy=true;saveButton.disabled=true;const normalized=safeRoom(whole),next=floor===2?{upstairs:normalized.upstairs,pet1:draft.pet1,pet2:draft.pet2}:{...normalized,upstairs:undefined,expanded:undefined},session=sessionEpoch;try{
   if(account){for(let i=0;syncing&&i<35;i++)await new Promise(r=>setTimeout(r,70));if(session!==sessionEpoch)return;const result=await api('room',{room:next});if(session!==sessionEpoch)return;account={...account,...result};room=safeRoom(result.room);}else room=safeRoom({...room,...next,expanded:life.homeExpanded,upstairs:floor===2?next.upstairs:room.upstairs});
   save();if(openKind==='room'){close();enter(ownHome()+(floor===2?':2F':''),true);save();toast('내 방이 더 포근해졌어요!');}
  }catch(e){status.textContent=e.message;}finally{busy=false;saveButton.disabled=false;}},'primary full');
 previewDecor();
}
$('avatar-btn').onclick=customizeMenu;
// Repeatable village life. Worker applies all wallet changes after validating
// the currently occupied place and activity; no client-supplied amount is accepted.
let lifePanelTimer=0,lifeEpoch=0;
function lifeBalance(b){const header=document.createElement('div');header.className='life-wallet';b.append(header);safeText(header,'span','내 코인');safeText(header,'strong',life.coins.toLocaleString('ko-KR')+' 코인');return header;}
function lifeError(e){const msg=e.message||'잠시 후 다시 시도해 주세요.';toast(msg);if(openKind.startsWith('life-')){let note=panel.querySelector('.life-feedback');if(!note)note=safeText(panel,'p','','life-feedback');note.textContent=msg;}}
async function lifeAction(action,args={}){
 if(busy)return null;busy=true;lifeEpoch++;const session=sessionEpoch,current=place;
 try{
  let result;
  if(account){
   for(let n=0;action!=='fish-reel'&&syncing&&n<35;n++)await new Promise(r=>setTimeout(r,70));
   if(session!==sessionEpoch||place!==current)return null;
   if(action!=='fish-reel'){
   const snap=await api('move',{scene:current,x:+p.x.toFixed(2),z:+p.z.toFixed(2),yaw:p.yaw,sitting,rest:restSeat,socialCap:true,socialBreak});
   if(session!==sessionEpoch)return null;
   friends=snap.friends||friends;blocks=snap.blocks||blocks;if(place!==current){receiveChats(snap,false);return null;}syncGuests(snap.players||[]);receiveChats(snap);
   applyCollected(snap.profile?.collected,true);applyLife(snap.profile?.life);}
   result=await api('life',{...args,action});
   if(session!==sessionEpoch)return null;
   account={...account,life:result.life};
  }else result=actLife(life,collected,action,args);
  applyLife(result.life);save();if(result.message&&((action!=='job-puzzle'&&action!=='fish-reel')||result.earned))toast(result.message);return result;
 }catch(e){lifeError(e);return null;}finally{busy=false;}
}
let puzzleUi={key:'',selected:-1,piece:0,rot:0,palette:0,feedback:''};
function jobPanel(id,result=null,keepScroll=false){
 const j=JOBS[id],info=PUZZLE_INFO[id];if(!j||!info)return;
 const scrollBox=$('panel'),prevScroll=keepScroll?(scrollBox.scrollTop||0):0;const b=overlay('life-job',info.icon+' '+info.title);lifeBalance(b);
 const skillKey=id==='cafe'?'cafe':'work',pay=jobPay(j,life.skills[skillKey],life.daily.day);
 skillBadge(b,skillKey);const q=life.job?.area===id&&life.job.puzzle&&Date.now()-life.job.started<JOB_DURATION?life.job:null;
 const oldBeach=!!q&&id==='beach'&&q.puzzle.mode!=='hunt';
 if(!q||(id==='snow'&&q.puzzle.mode!=='link')||oldBeach){
  if(result?.earned){const win=document.createElement('section');win.className='puzzle-win';b.append(win);safeText(win,'div','✧ '+'★'.repeat(result.stars||1)+'☆'.repeat(3-(result.stars||1))+' ✧','puzzle-stars');safeText(win,'strong','일거리 완료!');safeText(win,'p','+'+result.earned+' 코인 · 오늘도 수고했어요.');if((id==='beach'||id==='beachCrab')&&result.message)safeText(win,'small',result.message);}
  safeText(b,'p',info.desc,'puzzle-instructions');safeText(b,'small','기본 '+pay+' 코인 · 별 2개 +5, 별 3개 +10 코인'+(id==='beachCrab'?' · 조개 3개':''),'muted');
  if(life.jobStars?.[id])safeText(b,'small','내 최고 기록 '+('★'.repeat(life.jobStars[id])),'puzzle-record');
  if(id==='cafe')safeText(b,'p',friends.some(f=>f.online&&f.scene==='cafe')?'친구랑 같이 일하면 보너스!':'친구와 같은 카페에서 함께 일하면 추가 보상이 있어요.','muted');
  if(id==='beachCrab'){const preview=safeText(b,'div','','crab-intro');safeText(preview,'span','🦀');safeText(preview,'strong','아기 게를 도와줘요!');safeText(preview,'small','🐚 🐚 🐚  →  🧺');}
  if(oldBeach)safeText(b,'p','새로운 조개 찾기 방식으로 이어서 할 수 있어요. 지금까지의 진행을 남겨 둬요.','life-success');
  const start=button(b,oldBeach?'이어서 하기':'미니게임 시작',async()=>{const r=await lifeAction('job-start',{area:id,puzzle:true,puzzleVersion:id==='beach'?61:55});if(r&&openKind==='life-job')jobPanel(id);},'primary full');return;
 }
 const pz=q.puzzle,key=id+':'+q.started;if(puzzleUi.key!==key)puzzleUi={key,selected:-1,piece:0,rot:0,palette:0,feedback:''};
 const [n,max]=puzzleProgress(pz);const stat=document.createElement('div');stat.className='puzzle-status';b.append(stat);
 safeText(stat,'strong','진행 '+n+' / '+max);safeText(stat,'small',id==='beachCrab'?'이동 '+pz.moves+'칸':'도전 '+pz.moves+'회');
 const meter=document.createElement('progress');meter.max=max;meter.value=n;stat.append(meter);
 safeText(b,'p',info.desc,'puzzle-instructions');const feedback=safeText(b,'p',puzzleUi.feedback||'천천히 해도 괜찮아요.','puzzle-feedback');
 async function play(cmd,minDisplay=0){if(busy)return;const started=performance.now(),r=await lifeAction('job-puzzle',{...cmd,area:id});if(minDisplay&&performance.now()-started<minDisplay)await new Promise(resolve=>setTimeout(resolve,Math.ceil(minDisplay-(performance.now()-started))));if(r&&openKind==='life-job'&&puzzleUi.key===key){puzzleUi.feedback=r.message||'';puzzleUi.selected=-1;jobPanel(id,r,!r.earned);}return r;}
 const board=(cols,cl='',parent=b)=>{const g=document.createElement('div');g.className='puzzle-grid '+cl;g.style.setProperty('--cols',cols);parent.append(g);return g;};
 const tile=(g,icon,fn,cls='',label='')=>{const e=button(g,icon,fn,'puzzle-tile '+cls);if(label)e.setAttribute('aria-label',label);return e;};
 const select=(value)=>{puzzleUi.selected=puzzleUi.selected===value?-1:value;jobPanel(id,null,true);};
 if(id==='cafe'){
  const g=board(5,'match-grid');let swapping=false;feedback.setAttribute('aria-live','polite');
  const choose=i=>{puzzleUi.selected=puzzleUi.selected===i?-1:i;[...g.children].forEach((el,k)=>{el.classList.toggle('selected',k===puzzleUi.selected);el.setAttribute('aria-pressed',String(k===puzzleUi.selected));});};
  pz.board.forEach((v,i)=>{
   const chosen=puzzleUi.selected===i,invalid=!pz.lastCount&&Array.isArray(pz.lastAttempt)&&pz.lastAttempt.includes(i);
   const e=tile(g,CAFE_ICONS[v],async()=>{
    if(busy||swapping)return;const a=puzzleUi.selected;
    if(a<0||a===i||!cafeAdjacent(a,i)){choose(i);return;}
    if(pz.board[a]===v){choose(i);feedback.textContent='같은 그림이에요. 옆이나 위아래의 다른 그림을 골라 주세요!';puzzleUi.feedback=feedback.textContent;return;}
    // Immediately show the adjacent swap in either direction; server still owns the actual board.
    swapping=true;const first=g.children[a],second=g.children[i],va=pz.board[a];
    first.textContent=CAFE_ICONS[v];first.classList.remove('sweet-'+va);first.classList.add('sweet-'+v);
    second.textContent=CAFE_ICONS[va];second.classList.remove('sweet-'+v);second.classList.add('sweet-'+va,'selected');
    feedback.textContent='그림을 바꿔 볼게요…';
    try{const r=await play({a,b:i},150);if(!r&&g.isConnected)feedback.textContent='잠시 후 다시 골라 주세요.';}finally{swapping=false;first.textContent=CAFE_ICONS[va];first.classList.remove('sweet-'+v);first.classList.add('sweet-'+va);second.textContent=CAFE_ICONS[v];second.classList.remove('sweet-'+va,'selected');second.classList.add('sweet-'+v);}
   },(chosen?'selected ':'')+'sweet-'+v+(pz.lastCount>0&&pz.last?.includes(i)?' popped':'')+(invalid?' cafe-returned'+(Math.abs(pz.lastAttempt[0]-pz.lastAttempt[1])===5?' cafe-vertical':''):''),(i+1)+'번 '+CAFE_ICONS[v]);
   e.setAttribute('aria-pressed',String(chosen));
  });
  if(pz.lastCount)safeText(b,'div','✦ '+pz.lastCount+'개 팡! ✦','puzzle-pop-note');
 }else if(id==='snow'&&pz.mode==='link'){
  const g=board(4,'gift-link-grid');
  pz.board.forEach((v,i)=>{
   const last=v<0&&pz.last?.includes(i),e=tile(g,'',()=>{if(v<0||busy)return;if(puzzleUi.selected<0||puzzleUi.selected===i){puzzleUi.selected=puzzleUi.selected===i?-1:i;[...g.children].forEach((el,k)=>{el.classList.toggle('selected',k===puzzleUi.selected);el.setAttribute('aria-pressed',String(k===puzzleUi.selected));});return;}play({op:'link',a:puzzleUi.selected,b:i});},(v<0?'gift-empty':'gift-wrap gift-wrap-'+v)+(puzzleUi.selected===i?' selected':'')+(last?' gift-cleared':''),v<0?'빈 칸':(i+1)+'번 '+GIFT_NAMES[v]+' 선물');
   if(v<0){e.disabled=true;if(last)safeText(e,'span','✨','gift-spark');}
   else{safeText(e,'span',GIFT_ICONS[v],'gift-symbol');safeText(e,'small',GIFT_NAMES[v],'gift-caption');e.setAttribute('aria-pressed',String(puzzleUi.selected===i));}
  });
  const tools=safeText(b,'div','','gift-link-tools');
  button(tools,'💡 힌트',()=>{if(busy)return;const pair=giftMoves(pz.board)[0];if(!pair)return;puzzleUi.selected=-1;[...g.children].forEach(e=>{e.classList.remove('gift-hint','selected');e.setAttribute('aria-pressed','false');});pair.forEach(i=>g.children[i].classList.add('gift-hint'));feedback.textContent='반짝이는 두 선물을 골라 보세요!';puzzleUi.feedback=feedback.textContent;},'full');
  safeText(tools,'small','포장한 선물 '+n+' / 8','puzzle-record');
 }else if(id==='park'){
  const title=safeText(b,'div','','claw-target');safeText(title,'small','이번에 찾을 인형');safeText(title,'strong',CLAW_ICONS[pz.target]+' '+CLAW_NAMES[pz.target]);
  const machine=safeText(b,'div','','claw-machine');safeText(machine,'div','✧  NYANG TOY  ✧','claw-marquee');const g=board(3,'claw-grid',machine);
  pz.stacks.forEach((stack,i)=>{const e=button(g,'',()=>play({column:i}),'claw-column');e.disabled=!stack.length;e.setAttribute('aria-label',(i+1)+'번 인형 뽑기');for(let k=2;k>=0;k--){const v=stack[k];const cell=safeText(e,'span',v===undefined?'·':CLAW_ICONS[v],v===undefined?'claw-empty':'claw-toy'+(v===pz.target?' claw-prize':''));if(v!==undefined)cell.title=CLAW_NAMES[v];}safeText(e,'small','여기서 뽑기');});
  if(pz.last>=0)safeText(b,'div','마지막으로 꺼낸 인형 '+CLAW_ICONS[pz.last],'puzzle-pop-note');
 }else if(id==='parkBalloon'){
  const order=safeText(b,'div','','balloon-order');pz.order.forEach((v,i)=>safeText(order,'span',BALLOON_ICONS[v],i<pz.popped?'balloon-done':i===pz.popped?'balloon-next':''));
  const g=board(3,'balloon-grid');pz.board.forEach((v,i)=>{const e=tile(g,v<0?'✧':'',()=>play({index:i}),v<0?'balloon-empty':'balloon-tile balloon-color-'+v,v<0?'터진 풍선':BALLOON_NAMES[v]);e.disabled=v<0;if(v>=0){safeText(e,'span','✧','balloon-shape');safeText(e,'small',BALLOON_NAMES[v].replace(' 풍선',''));}});
 }else if(id==='bakery'){
  const target=pz.orders[pz.cake],step=pz.parts.length;
  const order=safeText(b,'div','','cake-order');safeText(order,'small',(pz.cake+1)+'번째 주문서');const row=safeText(order,'div','','cake-order-row');target.forEach((v,i)=>{const e=safeText(row,'span',CAKE_ICONS[i][v]+' '+CAKE_NAMES[i][v],i<step?'cake-done':i===step?'cake-next':'');e.title=CAKE_STEPS[i];});
  const plate=safeText(b,'div','','cake-plate');const stack=safeText(plate,'div','','cake-stack');const layers=pz.parts.slice();if(layers.length>=3)safeText(stack,'div','', 'cake-frost cake-frost-'+layers[2]);if(layers.length>=2)safeText(stack,'div','', 'cake-layer cake-layer-'+layers[1]);if(layers.length>=1)safeText(stack,'div','', 'cake-layer cake-layer-'+layers[0]);if(!layers.length)safeText(stack,'div','케이크를 만들어 볼까요?','cake-placeholder');safeText(plate,'div','','cake-dish');
  safeText(b,'strong',CAKE_STEPS[step]+' 고르기','puzzle-section-label');const g=board(3,'cake-choices');CAKE_ICONS[step].forEach((v,i)=>{const e=tile(g,'',()=>play({choice:i}),'cake-option',CAKE_NAMES[step][i]);safeText(e,'span',v,'cake-symbol');safeText(e,'small',CAKE_NAMES[step][i]);});
 }else if(id==='beachCrab'){
  $('overlay').classList.add('crab-active');
  const count=pz.shells.filter((_,i)=>pz.mask&(1<<i)).length;
  const goal=safeText(b,'div','','crab-goal');safeText(goal,'strong',count===3?'바구니로 출발! 🧺':'조개 '+count+' / 3');const bag=safeText(goal,'div','','crab-bag');for(let i=0;i<3;i++)safeText(bag,'span',pz.mask&(1<<i)?'🐚':'·',pz.mask&(1<<i)?'crab-collected':'');
  const g=board(4,'crab-grid'),reachable=crabNeighbors(pz.crab).filter(i=>!pz.rocks.includes(i));
  feedback.setAttribute('aria-live','polite');
  for(let i=0;i<16;i++){
   const rock=pz.rocks.includes(i),shellIndex=pz.shells.indexOf(i),hasShell=shellIndex>=0&&!(pz.mask&(1<<shellIndex)),basket=i===pz.basket,crab=i===pz.crab,canGo=reachable.includes(i);
   let label=crab?'아기 게':rock?'돌':hasShell?'조개':basket?'조개 바구니':'모래';
   const e=tile(g,'',()=>{if(!canGo){feedback.textContent=rock?'돌은 피해서 가요!':'아기 게 바로 옆의 반짝이는 칸을 눌러요.';return;}return play({index:i});},'crab-tile'+(crab?' crab-current':rock?' crab-rock':basket?' crab-basket':hasShell?' crab-shell':'')+(canGo?' crab-step':''),label+(canGo?' 이동 가능':''));
   if(crab){const art=safeText(e,'span','','crab-art');safeText(art,'i','','crab-eye one');safeText(art,'i','','crab-eye two');safeText(art,'i','','crab-claw one');safeText(art,'i','','crab-claw two');safeText(art,'i','','crab-smile');}
   else safeText(e,'span',rock?'🪨':hasShell?'🐚':basket?'🧺':canGo?'·':'','crab-tile-icon');
   if(basket&&!crab)safeText(e,'small','도착','crab-tile-label');
   if(rock)safeText(e,'small','돌','crab-tile-label');
  }
  const tools=safeText(b,'div','','crab-tools');button(tools,'💡 다음 길 힌트',()=>{const next=crabRoute(pz)?.[0];if(next===undefined)return;[...g.children].forEach(e=>e.classList.remove('crab-hint'));g.children[next].classList.add('crab-hint');feedback.textContent='반짝이는 칸으로 가 보세요!';},'full');
  safeText(tools,'small','시간 제한 없음 · 이동할 수 있는 칸만 초록색으로 보여요.','muted');
 }else if(id==='beach'&&pz.mode==='hunt'){
  const target=safeText(b,'div','','beach-hunt-target');safeText(target,'small','지금 찾을 보물');const targetIcon=safeText(target,'span',BEACH_ICONS[pz.target],'beach-target-icon');targetIcon.setAttribute('aria-hidden','true');safeText(target,'strong',BEACH_NAMES[pz.target]);
  safeText(b,'p','아래 모래사장에서 위와 똑같은 그림을 한 번 눌러요!','beach-hunt-instruction');feedback.setAttribute('aria-live','polite');
  const g=board(3,'beach-hunt-grid');pz.board.forEach((v,i)=>{const e=tile(g,'',()=>play({index:i,puzzleVersion:61}),'beach-hunt-tile'+(pz.lastMiss===i?' beach-miss':''),(i+1)+'번 '+BEACH_NAMES[v]);safeText(e,'span',BEACH_ICONS[v],'beach-tile-symbol');safeText(e,'small',BEACH_NAMES[v]);});
  const bag=safeText(b,'div','','beach-hunt-bag');safeText(bag,'strong','찾은 보물 '+pz.found+' / 5');const row=safeText(bag,'div','','beach-hunt-found');for(let i=0;i<5;i++)safeText(row,'span',i<pz.found?BEACH_ICONS[pz.order[i]]+' ✓':'·',i<pz.found?'found':'');
 }else if(id==='forest'){
  const g=board(4,'memory-grid');pz.board.forEach((v,i)=>{const matched=pz.matched.includes(i),show=matched||pz.open.includes(i);const e=tile(g,show?MUSHROOM_ICONS[v]:'✿',()=>play({index:i}),matched?'matched':show?'revealed':'face-down',(i+1)+'번 카드 '+(show?MUSHROOM_ICONS[v]:'뒤집기'));e.disabled=matched||(pz.open.length===1&&pz.open.includes(i));});
 }else if(id==='cherry'){
  const workbench=safeText(b,'div','','flower-workbench'),reference=safeText(workbench,'section','','flower-reference-side'),editing=safeText(workbench,'section','','flower-edit-side');
  safeText(reference,'small','주문받은 꽃다발 모양','puzzle-section-label');const target=board(3,'flower-target',reference);pz.target.forEach(v=>safeText(target,'span',FLOWER_ICONS[v],'flower-reference flower-'+v));
  safeText(editing,'small','내 꽃다발','puzzle-section-label');const g=board(3,'flower-grid',editing);
  pz.board.forEach((v,i)=>tile(g,v<0?'·':FLOWER_ICONS[v],()=>play({index:i,value:puzzleUi.palette}),v<0?'block-empty':v===pz.target[i]?'matched flower-'+v:'flower-'+v,(i+1)+'번 꽃 자리'));
  const palette=document.createElement('div');palette.className='puzzle-palette';editing.append(palette);FLOWER_ICONS.forEach((v,i)=>tile(palette,v,()=>{puzzleUi.palette=i;[...palette.children].forEach((el,k)=>{el.classList.toggle('selected',k===i);el.setAttribute('aria-pressed',String(k===i));});},'flower-'+i+(puzzleUi.palette===i?' selected':''),'꽃 '+v).setAttribute('aria-pressed',String(puzzleUi.palette===i)));
 }else if(id==='shop'){
  const g=board(5,'shelf-grid');pz.stacks.forEach((stack,i)=>{const e=button(g,'',()=>{if(puzzleUi.selected<0){if(stack.length)select(i);return;}if(puzzleUi.selected===i){select(i);return;}play({a:puzzleUi.selected,b:i});},'shelf-column'+(puzzleUi.selected===i?' selected':''));e.setAttribute('aria-label',(i+1)+'번 진열대');for(let k=2;k>=0;k--)safeText(e,'span',stack[k]===undefined?'·':SHOP_ICONS[stack[k]],stack[k]===undefined?'shelf-blank':'shelf-cell sweet-'+stack[k]);safeText(e,'small',i+1+'번');});
 }
 const footer=document.createElement('div');footer.className='puzzle-footer';b.append(footer);
 button(footer,'다시 시작',async()=>{const r=await lifeAction('job-start',{area:id,puzzle:true,restart:true,puzzleVersion:id==='beach'?61:55});if(r&&openKind==='life-job'){puzzleUi.key='';jobPanel(id);}},'full');safeText(footer,'small','중간에 닫아도 게임을 이어서 할 수 있어요.','muted');
 if(keepScroll)scrollBox.scrollTop=prevScroll;
}
function timedStatus(node,readyAt,btn,readyLabel,waitLabel,onReady){
 const refresh=()=>{if(!node.isConnected)return false;const seconds=Math.max(0,Math.ceil((readyAt-Date.now())/1000));node.textContent=seconds?waitLabel+' '+seconds+'초':readyLabel;btn.disabled=seconds>0;if(!seconds&&onReady)onReady();return seconds>0;};
 if(refresh()){const timer=setInterval(()=>{if(!refresh())clearInterval(timer)},250);}
}
function farmPanel(i){
 const b=overlay('life-farm',(i+1)+'번 햇살 텃밭');lifeBalance(b);
 skillBadge(b,'farm');safeText(b,'small','내 텃밭 '+life.farmCapacity+' / 9곳','puzzle-record');
 if(i>=life.farmCapacity){safeText(b,'p','농장을 확장하면 텃밭 3곳을 한 번에 더 열 수 있어요. 총 9곳에 씨앗을 심을 수 있어요!','muted');const btn=button(b,'텃밭 3곳 확장 · '+FARM_EXPANSION_PRICE+' 코인',async()=>{if(await lifeAction('farm-expand',{plot:i})&&openKind==='life-farm')farmPanel(i);},'primary full');btn.disabled=life.coins<FARM_EXPANSION_PRICE;return;}
 const q=life.plots[i],crop=CROPS.find(c=>c.id===q?.crop);
 if(!crop){safeText(b,'p','씨앗은 무료예요. 시간이 지나면 열매 3개를 수확할 수 있어요. 다른 마을이나 앱을 나가도 계속 자라요.','muted');
  for(const c of CROPS){const locked=skillLevel(life.skills.farm)<(c.level||1);const btn=button(b,c.icon+' '+c.name+(locked?' · 농장 Lv.'+c.level:' 심기 · '+Math.round(c.grow/1000)+'초'),async()=>{if(await lifeAction('plant',{plot:i,crop:c.id})&&openKind==='life-farm')farmPanel(i);},'full life-choice');btn.disabled=locked;}}
 else{safeText(b,'strong',crop.icon+' '+crop.name,'life-grow');const msg=safeText(b,'p','','life-timer');const btn=button(b,'열매 수확하기',async()=>{if(await lifeAction('harvest',{plot:i})&&openKind==='life-farm')farmPanel(i);},'primary full');timedStatus(msg,q.readyAt,btn,'열매가 다 자랐어요!','자라는 중 ·',()=>world?.setLife?.(life));}
 safeText(b,'p','수확물은 농장의 판매대에서 팔아 코인으로 바꿔요.','muted');
}
function fishPanel(result=null){
 const scrollBox=$('panel'),previousScroll=result?(scrollBox.scrollTop||0):0;const b=overlay('life-fish','🎣 물빛 낚시터');lifeBalance(b);skillBadge(b,'fish');
 const f=life.fish&&Date.now()-life.fish.started<300000?life.fish:null;
 const art=safeText(b,'div','🌊  🎣  🌊','life-fish-art');
 if(!f||!f.reel){
  if(result?.message)safeText(b,'p',result.message,'life-success');
  safeText(b,'p','입질이 오면 움직이는 표시가 초록색 구간에 들어왔을 때 버튼을 눌러요. 세 번 성공하면 물고기를 낚을 수 있어요! 놓쳐도 다시 도전할 수 있어요.','muted');
  button(b,'낚싯대 던지기',async()=>{if(await lifeAction('fish-start',{reel:true})&&openKind==='life-fish')fishPanel();},'primary full');return;
 }
 const dots=safeText(b,'div','', 'fish-reel-count');for(let i=0;i<FISH_REEL.goal;i++)safeText(dots,'span',i<f.pulls?'🐟':'○',i<f.pulls?'done':'');
 safeText(b,'small','낚싯줄 감기 '+f.pulls+' / '+FISH_REEL.goal,'puzzle-record');
 const note=safeText(b,'p','','life-timer');
 const track=safeText(b,'div','','fish-reel-track');track.setAttribute('aria-label','초록 구간에 낚싯줄 표시 맞추기');
 const zone=safeText(track,'span','','fish-reel-zone');zone.style.left=(100*FISH_REEL.min/FISH_REEL.cycle)+'%';zone.style.width=(100*(FISH_REEL.max-FISH_REEL.min)/FISH_REEL.cycle)+'%';
 const cursor=safeText(track,'span','','fish-reel-cursor');
 const btn=button(b,'낚싯줄 감기!',async()=>{const r=await lifeAction('fish-reel');if(r&&openKind==='life-fish')fishPanel(r);},'primary full');
 if(result?.message)safeText(b,'p',result.message,'puzzle-feedback');
 else safeText(b,'p','초록 구간에서 눌러 주세요. 실수해도 괜찮아요!','puzzle-feedback');
 button(b,'낚싯대 다시 던지기',async()=>{if(await lifeAction('fish-reset')&&openKind==='life-fish')fishPanel();},'full');
 const update=()=>{if(!note.isConnected)return false;const now=Date.now(),phase=reelPhase(f.phaseAt,now),wait=now<f.readyAt,warm=now<f.phaseAt,expired=now-f.started>=300000;const green=phase>=FISH_REEL.min&&phase<=FISH_REEL.max;
  cursor.style.left=(100*(wait?0:phase)/FISH_REEL.cycle)+'%';btn.disabled=wait||warm||expired;
  if(expired)note.textContent='낚싯대를 다시 던져 봐요.';else if(wait){note.textContent='물결을 바라보며 기다려요…';art.textContent='🌊  🎣  🌊';}
  else{note.textContent=warm?'좋아요! 다음 감기 준비 중…':green?'지금이에요! 낚싯줄 감기!':'표시가 초록색에 들어오면 눌러요.';art.textContent=green?'✨  🐟  ✨':'🌊  🐟  🌊';}
  track.classList.toggle('in-zone',!wait&&!warm&&green);return true;};update();const t=setInterval(()=>{if(!update())clearInterval(t)},45);if(result)scrollBox.scrollTop=previousScroll;
}
function shellPanel(){jobPanel('beachCrab');}
function shellExchangePanel(){
 const b=overlay('shell-exchange','🐚 조개 교환소');safeText(b,'p','내 조개 '+shellCount(life)+'개 · 종류는 상관없어요.','life-success');
 const grid=safeText(b,'div','','life-shop-grid');for(const item of SHOP.filter(i=>i.shellPrice)){const card=safeText(grid,'div','','life-shop-card');const visual=safeText(card,'div','','shop-visual'),dummy=safeText(visual,'span','');pictureOption(dummy,item.key,item.value,item.name);if(!dummy.childElementCount)dummy.textContent=item.icon;safeText(card,'strong',item.name);const has=life.owned.includes(item.id);safeText(card,'small',has?'보유 중':'조개 '+item.shellPrice+'개');const e=button(card,has?'보유 중':shellCount(life)<item.shellPrice?'조개 부족':'교환하기',async()=>{if(await lifeAction('shell-exchange',{id:item.id})&&openKind==='shell-exchange')shellExchangePanel();},'primary');e.disabled=has||shellCount(life)<item.shellPrice;}
 safeText(b,'p','교환한 가구는 내 방 꾸미기에서 선택할 수 있어요.','muted');
}
function cookPanel(station,last=''){
 const b=overlay('life-cook',station==='bakery'?'🍰 베이커리 조리대':'🍳 우리 집 미니 주방');lifeBalance(b);if(last)safeText(b,'p',last,'life-success');
 safeText(b,'p','농장 열매나 낚시 재료로 요리를 완성해요. 만든 요리는 베이커리 판매대에서 판매하고 도감에 기록할 수 있어요.','muted');
 const ingredients=[...CROPS,...FISH],list=safeText(b,'div','','recipe-list');
 for(const r of RECIPES){const card=safeText(list,'section','','recipe-card'),badge=safeText(card,'div',r.icon,'recipe-icon'),detail=safeText(card,'div','','recipe-detail');safeText(detail,'strong',r.name);safeText(detail,'small',life.recipeCollection[r.id]?'📝 도감 발견 · '+(life.inventory[r.id]||0)+'개 보유':'새 레시피');safeText(detail,'p',r.desc,'muted');
 let ready=true;const req=safeText(detail,'div','','recipe-ingredients');for(const [id,n] of Object.entries(r.ingredients)){const item=ingredients.find(x=>x.id===id),has=life.inventory[id]||0;ready=ready&&has>=n;safeText(req,'small',(item?.icon||'')+' '+(item?.name||id)+' '+has+'/'+n,has>=n?'ready':'missing');}
 const e=button(detail,ready?'만들기 · 판매가 '+r.price+'코인':'재료 부족',async()=>{const result=await lifeAction('cook',{station,id:r.id});if(result&&openKind==='life-cook'){const spot=world?.spots.find(s=>s.id===(station==='home'?'sink':'cook-bakery'));if(spot)world.react(spot);cookPanel(station,result.message);}},'primary full');e.disabled=!ready;}
 button(b,'레시피 도감 보기',()=>collectionPanel('recipe'),'full');
}
function sellPanel(){
 const b=overlay('life-sell',area==='farm'?'🍓 수확물 판매대':area==='bakery'?'🍰 요리 판매대':'🐟 물고기 판매대');lifeBalance(b);const items=area==='farm'?CROPS:area==='bakery'?RECIPES:FISH;
 let found=false;for(const item of items){const n=life.inventory[item.id]||0;if(!n)continue;found=true;const card=document.createElement('div');card.className='life-sale';b.append(card);safeText(card,'strong',item.icon+' '+item.name+' × '+n);safeText(card,'small','개당 '+item.price+' 코인');button(card,'1개 팔기',async()=>{if(await lifeAction('sell',{id:item.id,qty:1})&&openKind==='life-sell')sellPanel();});button(card,'모두 팔기',async()=>{if(await lifeAction('sell',{id:item.id,qty:n})&&openKind==='life-sell')sellPanel();},'primary');}
 if(!found)safeText(b,'p','아직 판매할 물건이 없어요. 먼저 '+(area==='farm'?'열매를 수확':area==='bakery'?'요리를 만들어':'물고기를 낚아')+' 보세요.','muted');
}
function shopPanel(filter='today'){
 const b=overlay('life-shop','🛍️ 냥냥 아이템샵');lifeBalance(b);
 const heroShop=document.createElement('div');heroShop.className='shop-promo';b.append(heroShop);
 safeText(heroShop,'small','NYANG BOUTIQUE','shop-kicker');safeText(heroShop,'strong','오늘도 새로운 나를 만나 봐요!');
 safeText(heroShop,'span',SHOP.filter(i=>!i.shellPrice).length+'가지 아이템 · '+life.owned.length+'개 보유','shop-summary');safeText(heroShop,'small','매일 바뀌는 오늘의 추천 6종 · 10% 할인','shop-daily-note');const offers=dailyOffers();
 const filters=document.createElement('div');filters.className='life-filters';b.append(filters);
 for(const [id,label] of [['today','오늘의 추천'],SHOP_CATEGORIES[0],['new','신상품'],...SHOP_CATEGORIES.slice(1),['owned','보유']]){const f=button(filters,label,()=>shopPanel(id));f.setAttribute('aria-pressed',String(filter===id));}
 const cards=document.createElement('div');cards.className='life-shop-grid';b.append(cards);
 const items=SHOP.filter(i=>!i.shellPrice).filter(i=>filter==='today'&&offers.includes(i.id)||filter==='all'||filter==='new'&&i.new||filter==='owned'&&life.owned.includes(i.id)||filter===shopCategory(i.key)).sort((a,b)=>Number(!!b.new)-Number(!!a.new));
 const avatarTabs={top:1,outfitStyle:3,hat:4,shoe:5,accessory:6,glasses:6},roomTabs={sofa:0,bed:0,rug:0,wall:1,tower:2,plant:3,table:3,extra:3,garden:3,desk:6,dining:6,sink:6,fridge:6,coffee:6};
 for(const item of items){
  const card=document.createElement('div');card.className='life-shop-card';cards.append(card);
  if(offers.includes(item.id))safeText(card,'span','TODAY','shop-new shop-today');else if(item.new)safeText(card,'span','NEW','shop-new');const price=itemPrice(item);
  const visual=document.createElement('div');visual.className='shop-visual';card.append(visual);const dummy=document.createElement('span');visual.append(dummy);pictureOption(dummy,item.key,item.value,item.name);if(!dummy.childElementCount)dummy.textContent=item.icon;
  safeText(card,'strong',item.name);const has=life.owned.includes(item.id);safeText(card,'small',has?'보유 중':'◉ '+price+' 코인','shop-price');
  const purchase=button(card,has?'꾸미기':life.coins<price?'코인 부족':'구매하기',async()=>{
    if(has){if(LOOK_SHOP_KEYS.includes(item.key))avatarPanel(false,avatarTabs[item.key]??0);else roomPanel(roomTabs[item.key]??0);return;}
    if(await lifeAction('buy',{id:item.id})&&openKind==='life-shop')shopPanel(filter);
  },has?'shop-owned':'primary');purchase.disabled=!has&&life.coins<price;
 }
 if(!items.length)safeText(b,'p','아직 보유한 아이템이 없어요. 마음에 드는 물건을 골라 보세요.','muted');
}
const jobIcons={snow:[['🎁','🧊','📦'],['🎀','⭐','🍃'],['❄️','⭐','💗']],cafe:[['☕','🥛','🍓'],['🌸','🍃','🤍'],['🍪','🍰','🥐']],forest:[['🍄','🍄','🍄']],cherry:[['🌸','🌹','🌼'],['🩷','🤍','🩵'],['🌿','💛','🤍']],shop:[['🧢','👒','🌸'],['🛋️','🪑','📚'],['🌼','🍄','🍓']]};
function choiceIcon(area,step,i){const rows=jobIcons[area];return rows?.[step]?.[i]||rows?.[0]?.[i]||'✦';}
function skillBadge(b,key){const n=life.skills[key]||0,level=skillLevel(n),target=level===1?3:level===2?8:8;const q=document.createElement('div');q.className='skill-badge';b.append(q);safeText(q,'strong',skillNames[key]+' Lv.'+level);safeText(q,'small',level===3?'숙련도 수료!':n+' / '+target+' 경험');}
function dailyPanel(){
 life=safeLife(life,collected);const b=overlay('life-daily','🌼 오늘의 마을 수첩');lifeBalance(b);
 safeText(b,'p',life.daily.day+' · '+villageWeather(life.daily.day,area)+' · 부담 없이 원하는 부탁만 해도 좋아요.','muted');
 for(const q of dailyTasks(life.daily.day)){const row=document.createElement('section');row.className='daily-row';b.append(row);
 const n=life.daily.progress[q.id]||0,claimed=life.daily.claimed.includes(q.id);
 safeText(row,'small',q.icon+' '+q.resident+'의 부탁','daily-resident');safeText(row,'strong',q.label);
 const progress=document.createElement('progress');progress.max=q.target;progress.value=n;row.append(progress);
 safeText(row,'small',n+'/'+q.target+' · 보상 '+q.reward+' 코인','daily-count');
 if(n>=q.target){const r=button(row,claimed?'보상 받았어요 ✓':'감사 선물 받기',async()=>{if(await lifeAction('daily-claim',{id:q.id})&&openKind==='life-daily')dailyPanel();},'primary full');r.disabled=claimed;}
 else button(row,'부탁 들어주기',()=>{close();enter(q.area);},'full');
 }
 safeText(b,'h3','오늘도 조금씩 성장해요');for(const k of Object.keys(skillNames))skillBadge(b,k);button(b,'나의 수집 도감 보기',()=>collectionPanel(),'primary full');
}
function collectionPanel(kind='fish'){
 const b=overlay('life-collection','📖 나의 수집 도감'),tabs=document.createElement('div');tabs.className='life-filters';b.append(tabs);
 for(const [id,label] of [['fish','물고기'],['crop','작물'],['shell','조개'],['recipe','레시피'],['shop','꾸미기 아이템']]){const e=button(tabs,label,()=>collectionPanel(id));e.setAttribute('aria-pressed',String(kind===id));}
 const list=kind==='fish'?FISH:kind==='crop'?CROPS:kind==='shell'?SHELLS:kind==='recipe'?RECIPES:SHOP,counts=kind==='shell'?life.shellCollection:kind==='recipe'?life.recipeCollection:life.collection,found=item=>kind==='shop'?life.owned.includes(item.id):(counts[item.id]||0)>0;
 safeText(b,'p',list.filter(found).length+' / '+list.length+'종 발견 · 판매해도 기록은 남아요.','life-success');
 const grid=document.createElement('div');grid.className='collection-grid';b.append(grid);
 for(const item of list){const yes=found(item),card=document.createElement('div');card.className='collection-card'+(yes?'':' undiscovered');grid.append(card);
  const visual=safeText(card,'div',yes?item.icon:'?','collection-icon');if(yes&&kind==='shop')pictureOption(visual,item.key,item.value,item.name);
  safeText(card,'strong',yes?item.name:'아직 발견 전');safeText(card,'small',yes?(kind==='shop'?'보유 중':'발견 '+counts[item.id]+'개'):item.level?'Lv.'+item.level+' 해금':'새로운 발견을 기다려요');
 }
 button(b,'오늘의 수첩',dailyPanel,'full');
}
$('daily-btn').onclick=dailyPanel;

const mapPlaces=[['home',0,0],['snow',1,0],['forest',2,0],['cherry',0,1],['park',1,1],['beach',2,1],['farm',0,2],['lake',1,2],['bakery',2,2],['shop',0,3],['cafe',1,3]];
const mapArt={
 beach:'<path fill="#8bcdd1" d="M0 5H80V45H0Z"/><path fill="#f1d9ad" d="M0 32Q25 14 45 32T80 32V64H0Z"/><path d="M7 33q17-14 34-2t33 1" fill="none" stroke="#fff8e6" stroke-width="4"/><path d="M20 50q10-27 20 0Z" fill="#e1a3ae"/><path d="M20 50h20" stroke="#b28b76" stroke-width="3"/><path d="M57 53V21" stroke="#af8c73" stroke-width="4"/><path d="M40 25Q57 5 74 25Z" fill="#f4c4c6"/>',
 park:'<circle cx="40" cy="27" r="22" stroke="#b98f9a" stroke-width="3" fill="#f9e4dc"/><path d="M40 5V49M18 27H62M24 11L56 43M24 43L56 11M40 27 27 59H53Z" fill="none" stroke="#a6b8b1" stroke-width="2.5"/><g fill="#e4a9b6"><rect x="35" y="1" width="10" height="8" rx="3"/><rect x="13" y="23" width="10" height="8" rx="3"/><rect x="57" y="23" width="10" height="8" rx="3"/><rect x="35" y="45" width="10" height="8" rx="3"/></g><circle cx="40" cy="27" r="5" fill="#ebc77f"/>',
 bakery:'<ellipse cx="40" cy="55" rx="30" ry="5" fill="#c6a88f"/><rect x="17" y="29" width="46" height="23" rx="8" fill="#d9b18a"/><rect x="19" y="21" width="42" height="15" rx="7" fill="#e4a8b8"/><path d="M19 33q5 9 10 0t10 0 10 0 11 0" fill="none" stroke="#f7dfd0" stroke-width="4"/><circle cx="40" cy="16" r="7" fill="#d77e92"/><path d="M40 10q4-7 7-8" stroke="#86a67c" stroke-width="3" fill="none"/>',
 home:'<path fill="#b98e79" d="M13 25L40 5 67 25Z"/><rect x="19" y="24" width="42" height="34" rx="6" fill="#f4dec0"/><rect x="33" y="38" width="13" height="20" rx="4" fill="#82a58f"/><circle cx="51" cy="36" r="5" fill="#f4c66b"/>',
 snow:'<path d="M40 5 16 34h12L11 52h58L52 34h12Z" fill="#6e9d99"/><path d="M40 5 30 17 40 15 49 17Z" fill="#fff9ed"/><rect x="35" y="50" width="10" height="9" rx="2" fill="#a98576"/><path d="m40 5 2-4 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3Z" fill="#edca80"/><circle cx="23" cy="46" r="3" fill="#ebb0b7"/><circle cx="53" cy="35" r="3" fill="#ebcf86"/>',
 cafe:'<ellipse cx="39" cy="55" rx="29" ry="6" fill="#c7b398"/><path d="M20 23h36v15c0 16-36 16-36 0Z" fill="#f7e5cf"/><path d="M56 27c18-3 19 15 0 15" fill="none" stroke="#bc917d" stroke-width="5"/><ellipse cx="38" cy="23" rx="18" ry="6" fill="#a97d65"/><path d="M34 15q-7-6 0-12m11 12q-6-7 0-12" fill="none" stroke="#f9f1db" stroke-width="3" stroke-linecap="round"/>',
 forest:'<path d="M19 34h8v22h-8zM51 32h8v24h-8z" fill="#a78363"/><circle cx="23" cy="25" r="18" fill="#78a674"/><circle cx="54" cy="25" r="19" fill="#91b47f"/><path d="M35 57h8v-13h-8z" fill="#f0debc"/><path d="M23 44a16 12 0 0 1 32 0Z" fill="#d38f91"/><circle cx="34" cy="39" r="2.5" fill="#fff1d0"/>',
 cherry:'<path d="M39 54V29l-10-9m10 17 17-15" stroke="#b18679" stroke-width="7" stroke-linecap="round" fill="none"/><g fill="#e3a5b7"><circle cx="21" cy="26" r="15"/><circle cx="42" cy="19" r="20"/><circle cx="60" cy="30" r="15"/></g><g fill="#f4d0d9"><circle cx="23" cy="18" r="6"/><circle cx="49" cy="13" r="7"/><circle cx="59" cy="27" r="6"/></g>',
 farm:'<rect x="9" y="28" width="62" height="30" rx="12" fill="#be9a71"/><path d="M21 36v15m18-15v15m20-15v15" stroke="#e2bb8b" stroke-width="3"/><g fill="#7a9e64"><path d="M18 31q-12-26 9-21v19Z"/><path d="M39 30Q20 6 39 8q16 1 2 22Z"/><path d="M58 31Q43 6 67 14l-3 18Z"/></g><g fill="#d48388"><circle cx="25" cy="32" r="6"/><circle cx="43" cy="34" r="6"/><circle cx="61" cy="32" r="6"/></g>',
 lake:'<ellipse cx="40" cy="36" rx="35" ry="20" fill="#91c6c4"/><path d="M9 39q10-5 20 0t20 0t21 0" fill="none" stroke="#e0f3df" stroke-width="2"/><path d="M30 34q13-12 23 0-10 12-23 0l-8 8V26Z" fill="#e8b78e"/><circle cx="46" cy="32" r="2" fill="#765e56"/><path d="M40 15 69 5 62 22" stroke="#a68064" stroke-width="2" fill="none"/>',
 shop:'<rect x="17" y="22" width="48" height="34" rx="5" fill="#f6dfc3"/><path d="M14 20 20 10h42l6 10Z" fill="#c3a1b4"/><g fill="#d79ca7"><path d="M14 20h14v8H14zM40 20h14v8H40zM60 20h8v8h-8z"/></g><rect x="25" y="35" width="12" height="21" rx="2" fill="#87a591"/><rect x="43" y="34" width="15" height="12" rx="2" fill="#ebbe91"/>'};
function mapPanel(){
 const b=overlay('map','마을 산책 지도');lifeBalance(b);safeText(b,'p','마을 그림을 눌러 이동해요 · 현재 '+villageWeather(lifeDay(),area),'muted');
 const map=document.createElement('div');map.className='village-map expanded-village-map';b.append(map);
 const base=document.createElementNS('http://www.w3.org/2000/svg','svg');base.setAttribute('viewBox','0 0 300 400');base.setAttribute('aria-hidden','true');base.classList.add('village-map-bg');base.innerHTML='<rect width="300" height="400" rx="20" fill="#d4e4c5"/><path d="M0 185Q55 130 115 165T220 159 300 130" fill="none" stroke="#a9d5d4" stroke-width="30"/><path d="M50 50H250M50 50V350M150 50V350M250 50V250M50 150H250M50 250H250M50 350H150" fill="none" stroke="#f6ead1" stroke-width="13" stroke-linecap="round"/><path d="M50 50H250M50 50V350M150 50V350M250 50V250M50 150H250M50 250H250M50 350H150" fill="none" stroke="#d6bd93" stroke-width="2" stroke-dasharray="3 5"/><g fill="#9fbd97"><circle cx="15" cy="100" r="9"/><circle cx="284" cy="96" r="8"/><circle cx="18" cy="298" r="11"/><circle cx="283" cy="300" r="12"/></g><circle cx="250" cy="350" r="30" fill="#b7d6cb" stroke="#e9edcd" stroke-width="3"/><path d="M250 328l6 16 16 6-16 6-6 16-6-16-16-6 16-6Z" fill="#f8edcb"/><circle cx="250" cy="350" r="3" fill="#d2b894"/>';map.append(base);
 for(const [id,x,y] of mapPlaces){const info=id==='home'?{name:'내 다락방',desc:'포근한 내 방'}:AREA_INFO[id],node=button(map,'',()=>{close();enter(id);},'map-node');node.style.setProperty('--mx',((x+.5)/3*100)+'%');node.style.setProperty('--my',((y+.5)/4*100)+'%');
  node.setAttribute('aria-label',info.name+' 이동');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 80 64');svg.setAttribute('aria-hidden','true');svg.innerHTML=mapArt[id];node.append(svg);safeText(node,'strong',info.name);if(id==='home'?homeBase(place)===ownHome():area===id){node.classList.add('current');safeText(node,'small','현재 위치');}
 }
 if(area==='home'&&roomFor(place).expanded)button(b,homeFloor(place)===1?'계단으로 2층 가기':'계단으로 1층 가기',()=>{close();const stairs=world.spots.find(s=>s.id==='stairs');if(stairs)choose(stairs);},'full');button(b,'오늘의 부탁 · 수집 도감',dailyPanel,'full');button(b,'친구 집 방문',friendsPanel,'full');
 button(b,mode==='auto'?'시간: 실제 시각':mode==='day'?'시간: 낮':'시간: 밤',()=>{mode=mode==='auto'?'day':mode==='day'?'night':'auto';updateAtmosphere();hud();mapPanel()},'full map-time');
}
$('map-btn').onclick=mapPanel;
function settingsPanel(){
 const b=overlay('settings','설정'),profile=document.createElement('section');profile.className='settings-profile';b.append(profile);
 safeText(profile,'small','계정 이름');safeText(profile,'strong',account?.name||nickname||'산책 친구');safeText(profile,'span',account?'로그인 중':'게스트 이용 중','settings-status');
 const release=document.querySelector('script[src*="game.bundle.js"]')?.src.match(/[?&]v=(\d+)/);if(release)safeText(profile,'small','게임 v0.'+release[1],'settings-version');
 if(!account){
  const login=document.createElement('div');login.className='settings-actions';b.append(login);
  button(login,'로그인',()=>authPanel('login',false),'primary');button(login,'회원가입',()=>authPanel('signup',false));
 }
 const actions=document.createElement('div');actions.className='settings-actions';b.append(actions);
 button(actions,'종료',exitGame,'primary');button(actions,account?'로그아웃':'표지로 돌아가기',logoutToCover);
 safeText(b,'strong','계정 및 이용 안내','settings-heading');
 const links=document.createElement('nav');links.className='settings-links';links.setAttribute('aria-label','계정 및 이용 안내');b.append(links);
 const addLink=(id,label)=>{const a=safeText(links,'a',label,'settings-link');a.href=$(id).href;};
 addLink('privacy-link','개인정보처리방침');addLink('terms-link','이용약관·운영정책');addLink('support-link','고객 문의');
 if(account)button(b,'계정 삭제',deleteAccountPanel,'settings-delete full');else addLink('delete-link','계정 삭제');
}
$('settings-btn').onclick=settingsPanel;

async function api(op,data={},authToken=token){let res;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);try{res=await fetch('./api/'+op,{method:'POST',credentials:'same-origin',signal:controller.signal,headers:{'Content-Type':'application/json',...(authToken?{'Authorization':'Bearer '+authToken}:{})},body:JSON.stringify(data)});}catch{throw Error('게임 서버에 연결하지 못했어요.');}finally{clearTimeout(timer)}const r=await res.json().catch(()=>({}));if(!res.ok){const e=Error(r.error||'요청을 처리하지 못했어요.');e.status=res.status;throw e;}return r}
async function detect(force=false){
 if(healthPromise&&!force)return healthPromise;
 healthPromise=(async()=>{const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),6500);try{const r=await fetch('./api/health',{cache:'no-store',signal:ctrl.signal});onlineAvailable=r.ok&&(await r.json()).online===true;}catch{onlineAvailable=false;}finally{clearTimeout(tm)}return onlineAvailable;})();
 return healthPromise;
}
function field(parent,placeholder,type='text'){const el=document.createElement('input');el.type=type;el.placeholder=placeholder;el.setAttribute('aria-label',placeholder);parent.append(el);return el;}
function friendStatus(b,text){const e=safeText(b,'p',text,'muted');return e}
const TERMS='2026-12-22-v1';
function policyLinks(parent){const n=document.createElement('nav');n.className='safety-links';parent.append(n);for(const [id,label] of [['privacy-link','개인정보처리방침'],['terms-link','이용약관·운영정책'],['delete-link','계정 탈퇴'],['support-link','고객 문의']]){const a=document.createElement('a');a.textContent=label;a.href=$(id).href;n.append(a);}return n;}
function reportPanel(f,messageId,guestbookId,returnTo){const b=overlay('report','신고하기');safeText(b,'p',f.name+'님의 부적절한 행동을 신고합니다. 신고한 내용은 운영자가 확인하며 상대에게 신고자 정보를 알리지 않아요.','muted');const select=document.createElement('select');select.setAttribute('aria-label','신고 사유');for(const reason of ['괴롭힘·욕설','성적·부적절한 내용','개인정보 요구·사기','혐오·위협','기타'])safeText(select,'option',reason);b.append(select);const detail=document.createElement('textarea');detail.maxLength=300;detail.placeholder='추가 설명 (선택, 개인정보는 적지 마세요)';detail.setAttribute('aria-label','추가 설명');b.append(detail);const status=friendStatus(b,'');button(b,'신고 접수',async()=>{if(busy)return;busy=true;try{await api('report',{id:f.id,messageId,guestbookId,reason:select.value,detail:detail.value});toast('신고가 접수됐어요.');if(returnTo)returnTo();else if(guestbookId)guestbookPanel();else friendsPanel()}catch(e){status.textContent=e.message}finally{busy=false}},'primary full');button(b,'취소',returnTo||(guestbookId?guestbookPanel:friendsPanel),'full');}
function blockPanel(f){const b=overlay('block','친구 차단');safeText(b,'p',f.name+'님을 차단하면 서로 채팅하거나 친구 추가, 집 방문을 할 수 없어요. 친구 목록에서도 삭제됩니다.');button(b,'차단하기',async()=>{try{await api('block',{id:f.id});friends=friends.filter(x=>x.id!==f.id);blocks.push({id:f.id,name:f.name});clearSpeech(f.id);for(const e of [...$('messages').children])if(e.dataset.sender===f.id)e.remove();if(homeOwner(place)===f.id)enter(ownHome(),true);friendsPanel();toast('친구를 차단했어요.')}catch(e){toast(e.message)}},'primary full');button(b,'취소',friendsPanel,'full');}
async function guestbookPanel(view='recent'){
 view=view==='archive'?'archive':'recent';
 if(area!=='home'){toast('다락방에서 방명록을 볼 수 있어요.');return;}
 const b=overlay('guestbook','방명록');
 if(!account||place==='home:demo'){
  safeText(b,'p','로그인하고 친구의 방에 놀러 가면 따뜻한 인사를 남길 수 있어요.','muted');button(b,'확인',close,'primary full');return;
 }
 const home=homeOwner(place),session=sessionEpoch,visit=place,alive=()=>openKind==='guestbook'&&sessionEpoch===session&&place===visit&&document.contains(b)&&b.dataset.book===requestId;
 const requestId=String(Date.now())+Math.random();b.dataset.book=requestId;const info=safeText(b,'p','방명록을 펼치고 있어요…','muted');const list=document.createElement('div');list.className='guestbook-list';b.append(list);
 try{
  // Synchronize the destination first, so a very fast visitor still has the correct room on the server.
  if(home!==account.id){const r=await api('move',{scene:visit,x:+p.x.toFixed(2),z:+p.z.toFixed(2),yaw:p.yaw,sitting});if(session!==sessionEpoch)return;receiveChats(r,false);if(!alive())return;}
  const r=await api('guestbook',{home});if(!alive())return;
  $('modal-title').textContent=r.owner?'내 방명록':r.name+'님의 방명록';
  info.classList.add('guestbook-guide');info.replaceChildren();
  if(r.owner){
   safeText(info,'span','친구들이 남긴 따뜻한 인사예요.');
   safeText(info,'span','받은 인사 30개, 보관함 30개까지 저장돼요.');
  }else{
   safeText(info,'span','집주인에게 따뜻한 인사를 남겨 보세요.');
   safeText(info,'span','내가 쓴 글만 볼 수 있어요.');
  }
  if(!r.owner){
   const form=document.createElement('form');form.className='guestbook-form';b.insertBefore(form,list);
   const ta=document.createElement('textarea');ta.maxLength=120;ta.required=true;ta.placeholder='오늘도 반가웠어! ♡';ta.setAttribute('aria-label','방명록 인사');form.append(ta);
   safeText(form,'small','집주인에게만 전달되며 보관할 수 있어요. 내가 쓴 글은 삭제할 수 있어요. 개인정보는 남기지 마세요.','muted');
   const status=safeText(form,'p','','muted');status.setAttribute('role','status');
   const submit=button(form,'인사 남기기',()=>{},'primary full');submit.type='submit';
   form.onsubmit=async e=>{e.preventDefault();if(busy||!ta.value.trim()||!alive())return;busy=true;submit.disabled=true;
    try{await api('guestbook-write',{home,message:ta.value,consent:true});if(alive()){toast('따뜻한 인사를 남겼어요.');guestbookPanel();}}
    catch(e){if(alive())status.textContent=e.message;}finally{busy=false;submit.disabled=false;}
   };
  }
  const recent=r.entries.filter(n=>!n.archived),archived=r.entries.filter(n=>n.archived).sort((a,b)=>(b.archivedAt||b.at)-(a.archivedAt||a.at));
  let recentTab,archiveTab;
  if(r.owner){
   const tabs=document.createElement('div');tabs.className='book-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','방명록 보관함');b.insertBefore(tabs,list);
   recentTab=button(tabs,'받은 인사 '+recent.length+'/30',()=>{view='recent';renderNotes();});
   archiveTab=button(tabs,'보관함 '+archived.length+'/30',()=>{view='archive';renderNotes();});
  }
  function renderNotes(){
   list.replaceChildren();
   if(recentTab){recentTab.setAttribute('aria-pressed',String(view==='recent'));archiveTab.setAttribute('aria-pressed',String(view==='archive'));}
   const notes=r.owner?(view==='archive'?archived:recent):r.entries;
   if(!notes.length)safeText(list,'p',r.owner?(view==='archive'?'아직 보관한 인사가 없어요.':'아직 남겨진 인사가 없어요.'):'아직 남긴 인사가 없어요.','muted');
   for(const note of notes){
    const card=document.createElement('article');card.className='guestbook-note'+(note.archived?' is-archived':'');list.append(card);
    const head=document.createElement('div');head.className='guestbook-head';card.append(head);
    safeText(head,'strong',note.name);safeText(head,'small',new Date(note.at).toLocaleDateString('ko-KR'),'muted');
    if(note.archived)safeText(card,'small','♡ 보관된 인사','book-saved');
    safeText(card,'p',note.message,'guestbook-message');
    const actions=document.createElement('div');actions.className='guestbook-actions';card.append(actions);
    if(note.canArchive)button(actions,note.archived?'꺼내기':'보관',async()=>{if(busy)return;busy=true;try{await api('guestbook-archive',{home,entryId:note.id,archived:!note.archived});if(alive()){toast(note.archived?'받은 인사로 옮겼어요.':'보관함에 소중히 저장했어요.');guestbookPanel(view)}}catch(e){if(alive())toast(e.message)}finally{busy=false}},'book-archive-action');
    if(note.canReport){button(actions,'신고',()=>reportPanel({id:note.author,name:note.name},null,note.id));button(actions,'차단',()=>blockPanel({id:note.author,name:note.name}));}
    if(note.canDelete)button(actions,'삭제',()=>{const q=overlay('book-delete','방명록 삭제');safeText(q,'p','선택한 인사를 삭제할까요?');const status=safeText(q,'p','','muted');button(q,'삭제하기',async()=>{if(busy)return;busy=true;try{await api('guestbook-delete',{home,entryId:note.id});toast('방명록을 삭제했어요.');guestbookPanel(view)}catch(e){status.textContent=e.message;}finally{busy=false;}},'primary full');button(q,'취소',()=>guestbookPanel(view),'full');});
   }
  }
  renderNotes();
 }catch(e){if(alive()){info.textContent=e.message;button(b,'다시 시도',guestbookPanel,'primary full');}}
}
function authPanel(preferred='login',entry=false){
 const b=overlay('auth',preferred==='signup'?'새 계정 만들기':'계정 로그인'),epoch=++authEpoch;
 const alive=()=>openKind==='auth'&&epoch===authEpoch;
 const desc=preferred==='signup'?'계정을 만들면 캐릭터를 저장하고 친구와 만날 수 있어요. 다른 사이트와 다른 비밀번호를 사용해 주세요.':'저장한 캐릭터와 친구 목록을 불러와요. 이 기기에서는 최대 30일간 로그인 상태가 유지돼요.';
 safeText(b,'p',desc,'muted');
 const form=document.createElement('form');form.className='auth-form';b.append(form);
 const nameLabel=safeText(form,'label','계정 이름','auth-label');nameLabel.htmlFor='auth-name';
 const name=field(form,'계정 이름');name.id='auth-name';name.maxLength=18;name.minLength=2;name.required=true;name.autocomplete='username';name.value=entry?'':nickname;
 const pwLabel=safeText(form,'label','비밀번호','auth-label');pwLabel.htmlFor='auth-password';
 const pw=field(form,'비밀번호 (8자 이상)','password');pw.id='auth-password';pw.required=true;pw.minLength=8;pw.maxLength=128;pw.autocomplete=preferred==='signup'?'new-password':'current-password';
 const agreement=document.createElement('label');agreement.className='safety-agree';const check=document.createElement('input');check.type='checkbox';agreement.append(check,document.createTextNode(' 이용약관·운영정책 및 개인정보처리방침을 확인했고, 만 14세 이상이며 동의합니다.'));form.append(agreement);
 policyLinks(form);
 const status=friendStatus(form,'');status.setAttribute('role','status');
 const go=button(form,preferred==='signup'?'회원가입':'로그인',()=>{},'primary full');go.type='submit';
 const switchMode=button(b,preferred==='signup'?'이미 계정이 있어요 · 로그인':'처음 오셨나요? · 회원가입',()=>authPanel(preferred==='signup'?'login':'signup',entry),'full auth-switch');
 const cancel=button(b,entry?'표지로 돌아가기':'취소',close,'full auth-switch');
 const resume=entry&&preferred==='login'&&(token||entryMode==='account')?button(b,'이전 로그인으로 계속',()=>authenticate(true),'full auth-switch'):null;
 let pending=false;
 async function authenticate(useSession=false){
  if(pending||!alive())return;
  if(!useSession&&!check.checked){status.textContent='정책을 확인한 후 동의해 주세요.';return;}
  pending=true;go.disabled=true;switchMode.disabled=true;if(resume)resume.disabled=true;status.textContent='연결 중…';
  let nextToken='',result=null,snapshot=null;
  try{
   if(!(await detect(true)))throw Error('온라인 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.');
   if(!alive())return;
   if(useSession){
    try{snapshot=await api('state');result=snapshot.profile;nextToken=token;}
    catch(e){if(e.status===401||e.status===428){clearAccount();if(resume)resume.hidden=true;throw Error('이전 로그인 시간이 만료되었거나 새 정책 동의가 필요해요. 계정 정보로 로그인해 주세요.');}throw e;}
   }else{
    result=await api(preferred,{name:name.value,password:pw.value,look,room,terms:TERMS});nextToken=result.token;
   }
   if(!alive())return;
   if(!snapshot){try{snapshot=await api('state',{},nextToken);}catch{}}
   if(!alive())return;
   setSession(result,snapshot,nextToken);
   rebuildHero();
   if(entry){start(ownHome());toast('반가워요, '+nickname+'님!');}
   else{close();enter(ownHome(),true);updateAtmosphere();friendsPanel();toast('계정에 접속했어요.');}
  }catch(e){if(alive())status.textContent=e.message;}
  finally{pending=false;if(alive()){go.disabled=false;switchMode.disabled=false;if(resume)resume.disabled=false;}}
 }
 form.onsubmit=e=>{e.preventDefault();authenticate(false);};
}
function deleteAccountPanel(){
 if(!account){toast('로그인한 계정이 없어요.');return;}
 const q=overlay('delete-account','계정 삭제');safeText(q,'p','계정, 캐릭터·방 설정, 방명록과 친구 목록이 삭제되어 복구할 수 없어요. 정말 삭제하려면 비밀번호를 입력해 주세요.','muted');const pw=field(q,'비밀번호','password');pw.autocomplete='current-password';const status=friendStatus(q,'');
 const del=button(q,'삭제하기',async()=>{if(busy)return;busy=true;del.disabled=true;try{await api('delete',{password:pw.value});clearAccount();nickname='';look=safeLook(defaultLook);saved=null;try{localStorage.removeItem(storage)}catch{}showCover();toast('계정이 삭제됐어요.');}catch(e){status.textContent=e.message;}finally{busy=false;del.disabled=false;}},'full');
 button(q,'취소',settingsPanel,'primary full');
}
function friendsPanel(){
 const b=overlay('friends','친구와 함께');const bottom=()=>{b.scrollTop=0;requestAnimationFrame(()=>{if(openKind==='friends')b.scrollTop=0;});};
 if(!onlineAvailable){
  safeText(b,'p','현재는 혼자 체험하는 모드예요. 친구와 실제로 만나려면 온라인 게임 서버가 필요해요.');
  button(b,'로그인 다시 시도',()=>authPanel('login',false),'primary full');button(b,'친구 집 미리보기',()=>{close();enter('home:demo');updateAtmosphere()},'full');bottom();return;
 }
 if(!account){
  safeText(b,'p','로그인하면 저장한 캐릭터로 친구와 채팅하고 집에 놀러 갈 수 있어요.','muted');
  button(b,'로그인',()=>authPanel('login',false),'primary full');
  button(b,'회원가입',()=>authPanel('signup',false),'full');bottom();return;
 }
 safeText(b,'strong',account.name+'님의 초대 코드');safeText(b,'div',account.code,'code');
 const r=document.createElement('div');r.className='form-row';b.append(r);
 button(r,'코드 복사',async()=>{try{await navigator.clipboard.writeText(account.code);toast('초대 코드를 복사했어요.')}catch{toast('코드를 길게 눌러 복사해 주세요.')}});
 button(r,'코드 바꾸기',async()=>{try{account={...account,...await api('rotate')};friendsPanel()}catch(e){toast(e.message)}});
 safeText(b,'p','6자리 초대 코드를 공유해요. 기존 코드도 사용할 수 있어요. 친구만 같은 마을과 집에서 만날 수 있어요.','muted');
 const row=document.createElement('div');row.className='form-row';b.append(row);const code=field(row,'친구 초대 코드');code.maxLength=12;code.autocapitalize='characters';code.autocomplete='off';code.spellcheck=false;
 button(row,'친구 추가',async()=>{try{const f=await api('friend',{code:code.value});const s=await api('state');friends=s.friends;blocks=s.blocks||[];account={...account,...s.profile};receiveChats(s,false);friendsPanel();toast(f.name+'님과 친구가 되었어요.');}catch(e){toast(e.message)}},'primary');
 const heading=document.createElement('div');heading.className='friends-list-heading';b.append(heading);
 safeText(heading,'strong','내 친구');safeText(heading,'span',friends.length+'명','friends-count');
 if(!friends.length)safeText(b,'p','아직 연결된 친구가 없어요.','muted');
 else{
  const list=document.createElement('div');list.className='friends-list';list.setAttribute('aria-label','친구 목록');list.setAttribute('role','region');b.append(list);
  for(const f of friends){
   const el=document.createElement('div');el.className='friend-row friend-card';list.append(el);
   const head=document.createElement('div');head.className='friend-card-head';el.append(head);
   const title=document.createElement('div');title.className='friend-title';head.append(title);safeText(title,'strong',f.name,'friend-name');
   const pin=button(title,'',async()=>{
    if(busy)return;busy=true;pin.disabled=true;const epoch=sessionEpoch;
    try{const r=await api('friend-pin',{id:f.id,pinned:!f.pinned});if(sessionEpoch!==epoch||!account)return;
     const ids=r.pinnedFriends||[];const byId=new Map(friends.map(x=>[x.id,x]));
     const order=r.friendOrder||[...ids,...friends.filter(x=>!ids.includes(x.id)).map(x=>x.id)];friends=order.filter(id=>byId.has(id)).map(id=>({...byId.get(id),pinned:ids.includes(id)}));
     if(openKind==='friends'){friendsPanel();toast(f.pinned?'친한 친구 고정을 해제했어요.':'친한 친구를 맨 위에 고정했어요.');}
    }catch(e){toast(e.message)}finally{busy=false;pin.disabled=false;}
   },'friend-pin');pin.setAttribute('aria-pressed',String(!!f.pinned));pin.setAttribute('aria-label',f.name+(f.pinned?' 친한 친구 고정 해제':' 친한 친구 고정'));pin.title=f.pinned?'친한 친구 고정 해제':'친한 친구 고정';
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   const star=document.createElementNS('http://www.w3.org/2000/svg','path');star.setAttribute('d','M12 2.8 14.9 8.8 21.5 9.7 16.7 14.4 17.9 21 12 17.9 6.1 21 7.3 14.4 2.5 9.7 9.1 8.8Z');svg.append(star);pin.append(svg);
   const status=document.createElement('div');status.className='friend-head-right';head.append(status);
   safeText(status,'span',f.online?'접속 중':'오프라인','friend-status'+(f.online?' online':''));
   if(f.online&&(AREAS.includes(f.scene)||homeOwner(f.scene)===f.id||homeBase(f.scene)===ownHome()))button(status,AREAS.includes(f.scene)?'같은 마을':'친구에게 가기',()=>{close();enter(f.scene);updateAtmosphere()},'friend-meet');
   const actions=document.createElement('div');actions.className='friend-card-actions';el.append(actions);
   button(actions,'집 방문',()=>{close();enter('home:'+f.id);updateAtmosphere()},'friend-visit');
   if(remotes.get(f.id)?.socialCap&&Math.hypot(p.x-remotes.get(f.id).x,p.z-remotes.get(f.id).z)<=2.20)button(actions,'함께 동작',()=>gesturePanel(f.id),'friend-tool');
   button(actions,'신고',()=>reportPanel(f),'friend-tool');button(actions,'차단',()=>blockPanel(f),'friend-tool');button(actions,'삭제',async()=>{try{await api('remove',{id:f.id});friends=friends.filter(x=>x.id!==f.id);friendsPanel()}catch(e){toast(e.message)}},'friend-tool');
  }
 }
 if(blocks.length){safeText(b,'strong','차단한 사용자');for(const f of blocks){const row=document.createElement('div');row.className='friend-row';b.append(row);safeText(row,'span',f.name);button(row,'차단 해제',async()=>{try{await api('unblock',{id:f.id});blocks=blocks.filter(x=>x.id!==f.id);friendsPanel();toast('차단을 해제했어요.')}catch(e){toast(e.message)}});button(row,'신고',()=>reportPanel(f));}}
 bottom();
}
$('friends-btn').onclick=friendsPanel;
function syncGuests(list){
 const ids=new Set(list.map(x=>x.id));for(const [id,r] of remotes)if(!ids.has(id)){r.model.root.removeFromParent();r.tag.remove();remotes.delete(id);clearSpeech(id);}
 for(const r of list){let m=remotes.get(r.id);if(!m||JSON.stringify(m.look)!==JSON.stringify(r.look)){if(m){m.model.root.removeFromParent();m.tag.remove();}const model=avatar(r.look);model.root.position.set(r.x,0,r.z);model.root.rotation.y=r.yaw;world.scene.add(model.root);const tag=document.createElement('button');tag.type='button';tag.className='name-tag friend-gesture-tag';tag.textContent=r.name;tag.onclick=()=>gesturePanel(r.id);tag.setAttribute('aria-label',r.name+' 함께 동작하기');labels.append(tag);m={model,tag,look:r.look};remotes.set(r.id,m);}Object.assign(m,{x:r.x,z:r.z,yaw:r.yaw,sitting:r.sitting,rest:r.rest||null,drinking:!!r.drinking,social:r.social||null,socialCap:!!r.socialCap,name:r.name});}
}
function gestureLabel(kind){return kind==='hug'?'포옹하기':'손잡기';}
function paintSocial(){
 if(!socialBanner){if(!socialPose&&!socialInvite)return;socialBanner=safeText(game,'div','','social-banner');}
 const state=socialPose||socialInvite,signature=state?state.id+':'+(socialPose?'active':socialInvite.incoming?'in':'out'):'';
 if(!state){socialBanner.hidden=true;socialBanner.dataset.signature='';return;}
 socialBanner.hidden=false;if(socialBanner.dataset.signature===signature)return;socialBanner.dataset.signature=signature;socialBanner.replaceChildren();
 if(socialPose){safeText(socialBanner,'strong',gestureLabel(socialPose.kind)+' 중 ♡');button(socialBanner,'동작 끝내기',endSocial);}
 else if(socialInvite.incoming){safeText(socialBanner,'strong',socialInvite.name+'님이 '+gestureLabel(socialInvite.kind)+'를 요청했어요.');button(socialBanner,'받아주기',()=>socialRequest('accept',{id:socialInvite?.id}),'primary');button(socialBanner,'거절',()=>socialRequest('reject',{id:socialInvite?.id}));}
 else{safeText(socialBanner,'strong',socialInvite.name+'님 응답 기다리는 중…');button(socialBanner,'취소',endSocial);}
}
function applySocial(r){
 if(!r||r.scene!==place)return;
 if(socialBreak&&r.social)return;
 const next=r.social&&r.social.endAt>Date.now()?r.social:null;
 if(next){if(socialPose?.id!==next.id){clearInput();selectedSpot=null;sitting=false;restSeat=null;seatExit=null;restEpoch++;}p.x=next.x;p.z=next.z;p.yaw=next.yaw;}
 socialPose=next;socialInvite=!next&&r.invite&&r.invite.endAt>Date.now()?r.invite:null;if(!r.social)socialBreak=false;paintSocial();
}
async function socialRequest(action,args={}){
 if(!account||socialBusy)return;socialBusy=true;const session=sessionEpoch,current=place;
 try{const r=await api('social',{action,...args});if(session!==sessionEpoch)return;if(place!==current){receiveChats(r,false);return;}syncGuests(r.players||[]);receiveChats(r);applySocial(r);if(action==='invite')toast('친구에게 요청했어요!');}
 catch(e){toast(e.message);if(action==='accept'||action==='reject'){socialInvite=null;paintSocial();}}
 finally{socialBusy=false;}
}
function endSocial(){socialBreak=true;socialPose=null;socialInvite=null;paintSocial();socialRequest('cancel');}
function gesturePanel(id){
 if(!account)return;const friend=remotes.get(id);if(!friend||!friend.socialCap||Math.hypot(p.x-friend.x,p.z-friend.z)>2.20){toast('친구에게 가까이 다가가 주세요.');return;}
 if(sitting||socialPose||socialInvite){toast('먼저 진행 중인 동작을 끝내 주세요.');return;}
 const b=overlay('friend-gesture',friend.name+'님과 함께');safeText(b,'p','친구가 받아주면 두 사람이 함께 동작해요. 언제든 끝낼 수 있어요.','muted');
 for(const [kind,label] of [['hold','🤝 손잡기'],['hug','🫶 포옹하기']])button(b,label,()=>{close();socialRequest('invite',{id,kind});},'full primary');
}
let syncing=false,nextSync=0;
function clearAccount(){socialPose=null;socialInvite=null;socialBreak=false;paintSocial();sessionEpoch++;account=null;applyCollected([]);applyLife(null);token='';friends=[];blocks=[];networkErrors=0;removeGuests();try{sessionStorage.removeItem('nyang.session.v06')}catch{}$('chat-panel').hidden=true;$('messages').replaceChildren();$('message').value='';chatUnread(false);}

let unreadChat=false;
function chatUnread(value){unreadChat=!!value;const b=$('chat-btn');b.classList.toggle('has-unread',unreadChat);b.setAttribute('aria-label',unreadChat?'채팅, 새 메시지 있음':'채팅');}
function chatMessageOptions(m){const b=overlay('chat-message','채팅 메시지');safeText(b,'strong',m.name);safeText(b,'p',m.message,'chat-selected-message');button(b,'신고하기',()=>reportPanel({id:m.id,name:m.name},m.messageId,undefined,close),'full');button(b,'닫기',close,'primary full');}
// Speech is an ephemeral view of a newly received chat, never a separate message.
function clearSpeech(id){if(id===undefined){for(const item of speechBubbles.values())item.el.remove();speechBubbles.clear();return;}const item=speechBubbles.get(id);if(item){item.el.remove();speechBubbles.delete(id);}}
function showSpeech(m){
 if(!active||preview||!account||m.live!==true||m.scene!==place)return;
 if(m.id!==account.id&&(!remotes.has(m.id)||blocks.some(b=>b.id===m.id)))return;
 clearSpeech(m.id);const el=document.createElement('div');el.className='speech-bubble'+(m.id===account.id?' speech-mine':'');el.setAttribute('aria-hidden','true');safeText(el,'span',m.message);el.hidden=true;labels.append(el);speechBubbles.set(m.id,{el,until:performance.now()+3000});
}
function updateSpeech(){
 const now=performance.now(),w=game.clientWidth,h=game.clientHeight,placed=[];
 for(const [id,item] of speechBubbles){
  const own=id===account?.id,r=remotes.get(id),model=own?hero:r?.model;
  if(now>=item.until||!model||blocks.some(b=>b.id===id)){clearSpeech(id);continue;}
  const el=item.el;if(!active||preview||!camera||openKind){el.hidden=true;continue;}
  model.head.getWorldPosition(pos);pos.y+=model.look.outfitStyle===9&&!model.look.hat?1.12:model.look.hat?.95:.69;pos.project(camera);
  const x=(pos.x+1)*w/2,y=(1-pos.y)*h/2-(own?4:15);
  if(pos.z<=-1||pos.z>=1||x<8||x>w-8||y<64||y>h-44){el.hidden=true;continue;}
  el.hidden=false;const half=(el.offsetWidth||150)/2,bh=el.offsetHeight||42;
  let cx=clamp(x,half+6,w-half-6),cy=y;
  // When friends talk at the same time, keep the bubbles legible and the tails near their speakers.
  const overlaps=(ox,oy)=>placed.some(b=>Math.abs(ox-b.x)<half+b.half+7&&oy> b.y-b.h-7&&oy-bh<b.y+7);
  if(overlaps(cx,cy)){
   const choices=placed.flatMap(b=>[b.x-b.half-half-8,b.x+b.half+half+8]).filter(v=>v>=half+6&&v<=w-half-6&&Math.abs(v-x)<=half+20&&!overlaps(v,cy)).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x));
   if(choices.length)cx=choices[0];else for(let n=0;n<placed.length&&overlaps(cx,cy);n++)cy=Math.min(cy,...placed.filter(b=>Math.abs(cx-b.x)<half+b.half+7&&cy>b.y-b.h-7&&cy-bh<b.y+7).map(b=>b.y-b.h-10));
  }
  if(cy-bh<10){el.hidden=true;continue;}placed.push({x:cx,y:cy,half,h:bh});
  el.style.transform='translate('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px) translate(-50%,-100%)';
  el.style.setProperty('--speech-tail',clamp(x-cx+half,12,half*2-12)+'px');el.style.opacity=String(clamp((item.until-now)/220,0,1));
 }
}
function receiveChats(snap,speech=true){for(const m of snap?.messages||[])chatMessage(m,speech&&snap.scene===place);}
function chatMessage(m,speech=true){
 if(!m||blocks.some(b=>b.id===m.id)||m.messageId&&[...$('messages').children].some(e=>e.dataset.messageId===m.messageId))return;
 const e=document.createElement('p'),name=document.createElement('strong');name.textContent=m.name+': ';e.dataset.sender=m.id;if(m.messageId)e.dataset.messageId=m.messageId;
 const incoming=account&&m.id!==account.id;
 if(incoming){const row=document.createElement('button');row.type='button';row.className='chat-message-menu';row.setAttribute('aria-label',m.name+'님의 메시지: '+m.message+' (메시지 메뉴)');row.title='메시지 메뉴';row.append(name,document.createTextNode(m.message));row.onclick=()=>chatMessageOptions(m);e.append(row);if($('chat-panel').hidden||openKind||preview)chatUnread(true);}
 else e.append(name,document.createTextNode(m.message));
 $('messages').append(e);$('messages').scrollTop=$('messages').scrollHeight;if(speech)showSpeech(m);
}
setInterval(async()=>{if(!account||!active||syncing||busy||document.hidden||Date.now()<nextSync)return;syncing=true;const current=place,session=sessionEpoch,revision=restEpoch,lifeRevision=lifeEpoch;try{const r=await api('move',{scene:place==='home:demo'?ownHome():place,x:+p.x.toFixed(2),z:+p.z.toFixed(2),yaw:p.yaw,sitting,rest:restSeat,drinking:(area==='cafe'||area==='home')&&performance.now()<drinkUntil,socialCap:true,socialBreak});if(!account||sessionEpoch!==session)return;networkErrors=0;friends=r.friends;blocks=r.blocks||[];account={...account,...r.profile,...(lifeRevision!==lifeEpoch?{life:account.life}:{})};applyCollected(r.profile?.collected,true);if(lifeRevision===lifeEpoch)applyLife(r.profile?.life);room=safeRoom(account.room);if(place===current){refreshRoom();syncGuests(r.players);receiveChats(r);applySocial(r);if(restSeat&&revision===restEpoch&&Object.prototype.hasOwnProperty.call(r,'rest')){if(!r.rest){stand(true);toast('지금은 자리가 모두 차 있어요.');}else if(r.rest.id===restSeat.id&&r.rest.slot!==restSeat.slot)applyRest(r.rest.id,r.rest.slot);}}else receiveChats(r,false);hud();}catch(e){if(!account||sessionEpoch!==session)return;if(e.status===401||e.status===428){showCover();toast(e.status===428?'새 운영정책에 동의하려면 다시 로그인해 주세요.':'로그인 시간이 만료됐어요. 다시 로그인해 주세요.');}else if(e.status===403){enter(ownHome(),true);toast('방문할 수 없는 공간이라 내 다락방으로 이동했어요.');networkErrors=0;}else{networkErrors++;nextSync=Date.now()+Math.min(10000,700*2**Math.min(networkErrors,4));if(networkErrors===3)toast('친구 연결을 다시 시도하고 있어요.');}hud();}finally{syncing=false}},650);
$('chat-btn').onclick=()=>{hidePetCare();if(!account){friendsPanel();return}$('chat-panel').hidden=!$('chat-panel').hidden;if(!$('chat-panel').hidden){chatUnread(false);$('messages').scrollTop=$('messages').scrollHeight;}};
$('chat-close').onclick=()=>$('chat-panel').hidden=true;
$('chat-form').onsubmit=async e=>{e.preventDefault();const m=$('message').value.trim();if(!m)return;const current=place,session=sessionEpoch;try{const r=await api('chat',{message:m,scene:current});if(!account||session!==sessionEpoch||!active)return;if(r.message)chatMessage(r.message,place===current);if($('message').value.trim()===m)$('message').value=''}catch(e){toast(e.message)}};
function steer(e){const r=$('stick').getBoundingClientRect(),range=r.width*.28,x=(e.clientX-r.x-r.width/2)/range,z=(e.clientY-r.y-r.height/2)/range,n=Math.max(1,Math.hypot(x,z));joy.x=x/n;joy.z=z/n;$('knob').style.transform='translate('+joy.x*range+'px,'+joy.z*range+'px)'}
$('stick').addEventListener('pointerdown',e=>{if(joy.id!==null)return;joy.id=e.pointerId;$('stick').setPointerCapture?.(e.pointerId);steer(e);e.preventDefault()});
$('stick').addEventListener('pointermove',e=>{if(joy.id===e.pointerId)steer(e)});
for(const t of ['pointerup','pointercancel','lostpointercapture'])$('stick').addEventListener(t,e=>{if(joy.id!==e.pointerId)return;joy.id=null;joy.x=joy.z=0;$('knob').style.transform=''});
stage.addEventListener('pointerdown',e=>{if(!active||openKind||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};stage.setPointerCapture?.(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;if(Math.abs(e.clientX-drag.startX)+Math.abs(e.clientY-drag.startY)>8)drag.moved=true;if(drag.moved){hidePetCare();view-=dx*.007;}drag.x=e.clientX;drag.y=e.clientY});
stage.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(d.moved||openKind)return;if(socialPose){endSocial();return;}const r=stage.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.x)/r.width*2-1,-(e.clientY-r.y)/r.height*2+1),camera);const nearbyFriend=[...remotes.entries()].filter(([id,r])=>r.socialCap&&Math.hypot(p.x-r.x,p.z-r.z)<=2.20).map(([id,r])=>({id,d:ray.ray.distanceSqToPoint(new T.Vector3(r.x,1.15,r.z))})).filter(v=>v.d<.22).sort((a,b)=>a.d-b.d)[0];if(nearbyFriend){gesturePanel(nearbyFriend.id);return;}const spot=world.pickSpot?.(ray);if(spot){choose(spot);return;}if(ray.ray.intersectPlane(plane,pos)&&!hit(pos.x,pos.z)){hidePetCare();const tx=pos.x,tz=pos.z;if(sitting)stand();const path=route(tx,tz,.32);if(path)walk={path};}});
for(const e of ['pointercancel','lostpointercapture'])stage.addEventListener(e,()=>drag=null);
stage.addEventListener('wheel',e=>{if(active&&!openKind){e.preventDefault();zoom=clamp(zoom+e.deltaY*.004,-1.8,2.6)}},{passive:false});
const keys=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']);
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='escape'&&(openKind||petCareSpot)){e.preventDefault();if(openKind)close();else hidePetCare();return}if(!active||openKind||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))return;if(keys.has(k)){e.preventDefault();key.add(k)}if(k==='e'&&!e.repeat)$('interact').click()});
window.addEventListener('keyup',e=>key.delete(e.key.toLowerCase()));window.addEventListener('blur',clearInput);
$('cam-btn').onclick=()=>{hidePetCare();if(Math.abs(view)<.05&&zoom===0){zoom=1.8;toast('넓게 둘러보기');}else{view=0;zoom=0}};$('interact').onclick=()=>{if(sitting){stand();return}if(near)choose(near);else toast('사물 이름표를 누르거나 가까이 다가가 보세요.');};
setInterval(()=>{if(active){updateAtmosphere();if(!account)applyLife(life);hud();}},30000);
startup();
})();
