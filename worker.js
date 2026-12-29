import { DurableObject } from 'cloudflare:workers';
import {PARK_RIDE_SLOTS,parkRideAnchor} from './src/park-scene.js';
import {RECIPES} from './src/recipes.js';
import {safeLook} from './src/look.js';
import {safeRoom,roomSeats,cafeRestSlots,roomFloor,homeBase,homeFloor,homeOwner,roomItemVisible,ROOM_LAYOUT,expansionRestSlots} from './src/decor.js';
import {safeCollected} from './src/treasure.js';
import {AREAS,BAKERY_SELL,safeLife,owns,actLife,taskLocation,LOOK_SHOP_KEYS,ROOM_SHOP_KEYS} from './src/life.js';
import {appendBookNote,setBookArchived} from './src/guestbook.js';

const TERMS='2026-12-22-v1', RETENTION=30*86400000, SESSION_AGE=30*86400000;
const SESSION_COOKIE='__Host-nyang_session', MAX_DEVICE_SESSIONS=8;
function cookieToken(request){const raw=request.headers.get('Cookie')||'';const pair=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(SESSION_COOKIE+'='));return pair?pair.slice(SESSION_COOKIE.length+1):''}
function withCookie(response,token,maxAge=30*86400){const headers=new Headers(response.headers);headers.append('Set-Cookie',SESSION_COOKIE+'='+token+'; Path=/; Max-Age='+maxAge+'; Secure; HttpOnly; SameSite=Strict');return new Response(response.body,{status:response.status,headers})}
const THEMES=new Set(AREAS);
const enc=new TextEncoder();
const hex=buf=>Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');
const random=(n)=>hex(crypto.getRandomValues(new Uint8Array(n)));
const FRIEND_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',SHORT_CODE=/^[A-HJ-NP-Z2-9]{6}$/,OLD_CODE=/^[0-9A-F]{12}$/;
function newFriendCode(accounts){const used=new Set(Object.values(accounts).map(x=>x.code));let code;do{code=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>FRIEND_ALPHABET[b&31]).join('')}while(used.has(code));return code;}
const sha=async (s)=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const safeName=x=>typeof x==='string'?x.trim().normalize('NFKC').slice(0,18):'';
const accountLife=a=>safeLife(a.life,safeCollected(a.collected));
const allowedLook=(value,life)=>{const look=safeLook(value);for(const key of LOOK_SHOP_KEYS)if(!owns(life,key,look[key]))look[key]=0;return look;};
const allowedRoom=(value,life)=>{const room=safeRoom(value);room.expanded=life.homeExpanded===true;for(const floor of [room,room.upstairs])for(const key of ROOM_SHOP_KEYS)if(!owns(life,key,floor[key]))floor[key]=0;return room;};
const profile=a=>({id:a.id,name:a.name,look:allowedLook(a.look,accountLife(a)),room:allowedRoom(a.room,accountLife(a)),code:a.code,collected:safeCollected(a.collected),life:accountLife(a)});
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
const err=(status,message)=>reply(status,{error:message});
async function hashPassword(password,salt,iterations=100000){
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations},key,256));
}
function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0}
async function body(request){
 if(Number(request.headers.get('content-length')||0)>8192)throw new Error('large');
 const reader=request.body?.getReader();if(!reader)throw new Error('body');
 let size=0,arr=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();throw new Error('large')}arr.push(value)}
 const merged=new Uint8Array(size);let offset=0;for(const part of arr){merged.set(part,offset);offset+=part.byteLength;}
 const d=JSON.parse(new TextDecoder().decode(merged));if(!d||typeof d!=='object'||Array.isArray(d))throw new Error('body');return d;
}

export class AlleyWorld extends DurableObject {
 constructor(ctx,env){
  super(ctx,env);this.ctx=ctx;this.accounts={};this.sessions=new Map();this.rate=new Map();this.lastCleanup=0;this.reports=[];this.tickets=[];this.recent=new Map();this.env=env;
  ctx.blockConcurrencyWhile(async()=>{
   this.accounts=(await ctx.storage.get('accounts'))||{};
   this.reports=(await ctx.storage.get('reports'))||[];this.tickets=(await ctx.storage.get('tickets'))||[];
   const now=Date.now();
   if((this.reports.length||this.tickets.length)&&!(await ctx.storage.getAlarm()))await ctx.storage.setAlarm(now+86400000);
   let migratedCodes=false;
   for(const a of Object.values(this.accounts)){
    // Keep shared legacy codes valid until their owner explicitly rotates.
    if(!SHORT_CODE.test(a.code||'')){if(OLD_CODE.test(a.code||''))a.legacyCode=a.code;a.code=newFriendCode(this.accounts);migratedCodes=true;}
    // Preserve existing sign-ins during upgrade; older accounts stored one hash.
    const previous=Array.isArray(a.authSessions)?a.authSessions:a.sessionHash?[{hash:a.sessionHash,expires:a.expires}]:[];
    a.authSessions=previous.filter(t=>/^[0-9a-f]{64}$/.test(t.hash||'')&&t.expires>now).sort((x,y)=>y.expires-x.expires).slice(0,MAX_DEVICE_SESSIONS);
    delete a.sessionHash;delete a.expires;
    for(const t of a.authSessions)this.sessions.set(t.hash,this.newPresence(a.id));
   }
   if(migratedCodes)await this.persist();
  });
 }
 newPresence(id){return{id,last:0,scene:'home:'+id,x:0,z:3.8,yaw:0,queue:[],chatAt:0,sitting:false,rest:null,drinking:false,socialCap:false,social:null,invite:null}}
 async persist(){await this.ctx.storage.put('accounts',this.accounts)}
 bookKey(id){return 'guestbook:'+id}
 async readBook(id){return (await this.ctx.storage.get(this.bookKey(id)))||[];}
 async removeBookEntry(home,id){const key=this.bookKey(home);await this.ctx.storage.transaction(async tx=>{const entries=(await tx.get(key))||[];const next=entries.filter(e=>e.id!==id);if(next.length)await tx.put(key,next);else await tx.delete(key)});}
 async clearBookAuthor(home,author){const key=this.bookKey(home);await this.ctx.storage.transaction(async tx=>{const entries=(await tx.get(key))||[];const next=entries.filter(e=>e.author!==author);if(next.length!==entries.length){if(next.length)await tx.put(key,next);else await tx.delete(key)}});}
 async eraseBookData(id){
  // One bounded record per home: remove both the account's received notes and all notes it wrote.
  await this.ctx.storage.delete(this.bookKey(id));
  const records=await this.ctx.storage.list({prefix:'guestbook:'});
  for(const [key,entries] of records){if(Array.isArray(entries)&&entries.some(e=>e.author===id))await this.clearBookAuthor(key.slice('guestbook:'.length),id);}
 }

 async persistSafety(){await this.ctx.storage.put({reports:this.reports,tickets:this.tickets});if((this.reports.length||this.tickets.length)&&!(await this.ctx.storage.getAlarm()))await this.ctx.storage.setAlarm(Date.now()+86400000)}
 async alarm(){const cutoff=Date.now()-RETENTION;this.reports=this.reports.filter(r=>r.at>cutoff);this.tickets=this.tickets.filter(r=>r.at>cutoff);await this.ctx.storage.put({reports:this.reports,tickets:this.tickets});if(this.reports.length||this.tickets.length)await this.ctx.storage.setAlarm(Date.now()+86400000)}
 blocked(a,b){return !!b&&((a.blocks||[]).includes(b.id)||(b.blocks||[]).includes(a.id))}
 unlink(a,b){a.friends=a.friends.filter(x=>x!==b.id);b.friends=b.friends.filter(x=>x!==a.id);a.pinnedFriends=(a.pinnedFriends||[]).filter(x=>x!==b.id);b.pinnedFriends=(b.pinnedFriends||[]).filter(x=>x!==a.id);for(const t of this.sessions.values()){if(t.id===a.id||t.id===b.id)t.queue=t.queue.filter(m=>m.id!== (t.id===a.id?b.id:a.id))}}
 async erase(a){for(const b of Object.values(this.accounts)){b.friends=b.friends.filter(x=>x!==a.id);b.pinnedFriends=(b.pinnedFriends||[]).filter(x=>x!==a.id);b.blocks=(b.blocks||[]).filter(x=>x!==a.id)}for(const [k,t] of this.sessions){if(t.id===a.id)this.sessions.delete(k);else t.queue=t.queue.filter(m=>m.id!==a.id)}for(const [k,m] of this.recent)if(m.id===a.id||m.recipients.includes(a.id))this.recent.delete(k);this.reports=this.reports.filter(r=>r.from!==a.id&&r.target!==a.id);this.tickets=this.tickets.filter(t=>t.account!==a.key);delete this.accounts[a.id];await this.persist();await this.eraseBookData(a.id);await this.persistSafety()}

 cleanup(){
  const now=Date.now();if(now-this.lastCleanup<60000)return;this.lastCleanup=now;
  for(const [k,m] of this.recent)if(now-m.at>30*60000)this.recent.delete(k);
  for(const [k,r] of this.rate)if(now-r.at>60000)this.rate.delete(k);
  for(const [k,s] of this.sessions){const a=this.accounts[s.id];if(!a||!this.validSession(a,k,now))this.sessions.delete(k)}
 }
 limit(key,max){const now=Date.now(),r=this.rate.get(key)||{at:now,n:0};if(now-r.at>60000){r.at=now;r.n=0}if(this.rate.size>5000&&!this.rate.has(key))return false;this.rate.set(key,r);return ++r.n<=max}
 validSession(a,hash,now=Date.now()){return (a.authSessions||[]).find(t=>t.hash===hash&&t.expires>now);}
 revokeSession(a,hash){a.authSessions=(a.authSessions||[]).filter(t=>t.hash!==hash);this.sessions.delete(hash);}
 async issue(a,replaceHash=''){
  const token=random(32),digest=await sha(token),now=Date.now();
  if(this.accounts[a.id]!==a||a.suspended)throw Error('account access');
  const previous=a.authSessions||[];
  // Only replace the current device's old token. Other browsers/apps stay signed in.
  a.authSessions=[{hash:digest,expires:now+SESSION_AGE},...previous.filter(t=>t.expires>now&&t.hash!==replaceHash)].slice(0,MAX_DEVICE_SESSIONS);
  for(const t of previous)if(!a.authSessions.some(n=>n.hash===t.hash))this.sessions.delete(t.hash);
  const s=this.newPresence(a.id);s.last=now;this.sessions.set(digest,s);
  await this.persist();
  return {...profile(a),token};
 }
 online(id){let latest=null;for(const s of this.sessions.values())if(s.id===id&&Date.now()-s.last<15000&&(!latest||s.last>latest.last))latest=s;return latest;}
 allowed(a,scene){if(THEMES.has(scene))return true;if(typeof scene!=='string'||!scene.startsWith('home:'))return false;const id=homeOwner(scene),host=this.accounts[id];if(!host||homeFloor(scene)===2&&!accountLife(host).homeExpanded)return false;return id===a.id||a.friends.includes(id)&&!this.blocked(a,host)&&!host.suspended&&host.friends.includes(a.id);}
 visible(a,s,b,t){return !!t&&!b.suspended&&!this.blocked(a,b)&&t.scene===s.scene&&(a.id===b.id||a.friends.includes(b.id)&&b.friends.includes(a.id))}
 // Ephemeral, device-scoped gestures only between nearby mutual friends.
 socialPeerOk(s,t,maxAge=12000){const a=this.accounts[s.id],b=t&&this.accounts[t.id];return !!(a&&b&&s!==t&&a.id!==b.id&&s.socialCap&&t.socialCap&&Date.now()-t.last<maxAge&&Date.now()-s.last<maxAge&&[...this.sessions.values()].includes(t)&&[...this.sessions.values()].includes(s)&&this.visible(a,s,b,t)&&this.visible(b,t,a,s));}
 clearGesture(s){const pair=s.social?.pair;if(!pair){s.social=null;return;}for(const t of [pair.a,pair.b])if(t.social?.pair===pair)t.social=null;}
 clearInvite(s){const i=s.invite;if(i)for(const t of [i.from,i.to])if(t.invite===i)t.invite=null;}
 gestureState(s){const q=s.social;if(!q)return null;if(Date.now()>=q.pair.endAt||!this.socialPeerOk(s,q.peer)||q.peer.social?.pair!==q.pair){this.clearGesture(s);return null;}return {id:q.pair.id,kind:q.pair.kind,side:q.side,x:q.x,z:q.z,yaw:q.yaw,endAt:q.pair.endAt,peer:q.peer.id};}
 inviteState(s){const i=s.invite;if(!i)return null;if(Date.now()>=i.endAt||!this.socialPeerOk(i.from,i.to)||i.from.sitting||i.to.sitting||i.from.social||i.to.social||Math.hypot(i.from.x-i.to.x,i.from.z-i.to.z)>2.20){this.clearInvite(s);return null;}return {id:i.id,kind:i.kind,incoming:i.to===s,name:this.accounts[(i.to===s?i.from:i.to).id]?.name||'친구',endAt:i.endAt};}
 gestureAction(a,s,d){
  const action=d.action;
  if(action==='cancel'){this.clearGesture(s);this.clearInvite(s);return reply(200,this.snapshot(a,s));}
  if(action==='invite'){
   if(!['hold','hug'].includes(d.kind))return err(400,'함께할 동작을 골라 주세요.');
   if(s.sitting||this.gestureState(s)||this.inviteState(s))return err(409,'먼저 진행 중인 동작을 끝내 주세요.');
   const t=[...this.sessions.values()].filter(t=>t.id===d.id&&this.socialPeerOk(s,t)&&!t.sitting).sort((u,v)=>Math.hypot(s.x-u.x,s.z-u.z)-Math.hypot(s.x-v.x,s.z-v.z))[0];
   if(!t||Math.hypot(s.x-t.x,s.z-t.z)>2.20)return err(409,'같은 장소에 있는 친구에게 가까이 다가가 주세요.');
   if(this.gestureState(t)||this.inviteState(t))return err(409,'친구가 지금 다른 동작을 하고 있어요.');
   const i={id:random(8),kind:d.kind,from:s,to:t,endAt:Date.now()+20000};s.invite=t.invite=i;return reply(200,this.snapshot(a,s));
  }
  const i=s.invite,valid=this.inviteState(s);
  if(!i||!valid||i.to!==s||i.id!==d.id)return err(409,'이미 끝난 요청이에요.');
  if(action==='reject'){this.clearInvite(s);return reply(200,this.snapshot(a,s));}
  if(action!=='accept')return err(400,'함께할 동작을 확인해 주세요.');
  const u=i.from,v=i.to,dx=v.x-u.x,dz=v.z-u.z,dist=Math.hypot(dx,dz),gap=i.kind==='hold'?1.05:.72;
  if(dist<gap-.1){this.clearInvite(s);return err(409,'친구와 한 걸음 정도 떨어져 다시 요청해 주세요.');}
  const mx=(u.x+v.x)/2,mz=(u.z+v.z)/2,nx=dx/dist,nz=dz/dist,offset=Math.min(dist,gap)/2,yaw=i.kind==='hold'?Math.atan2(-nz,nx):Math.atan2(nx,nz);
  this.clearInvite(s);const pair={id:i.id,kind:i.kind,a:u,b:v,endAt:Date.now()+(i.kind==='hold'?12000:7000)};
  for(const [t,peer,side,rot] of [[u,v,1,yaw],[v,u,-1,i.kind==='hold'?yaw:yaw+Math.PI]]){
   t.social={pair,peer,side,x:mx-side*nx*offset,z:mz-side*nz*offset,yaw:rot};t.x=t.social.x;t.z=t.social.z;t.yaw=rot;t.sitting=false;t.rest=null;t.drinking=false;
  }return reply(200,this.snapshot(a,s));
 }
 snapshot(a,s){
  const latestById=new Map();for(const t of this.sessions.values()){const b=this.accounts[t.id];if(b&&t.id!==a.id&&Date.now()-t.last<15000&&this.visible(a,s,b,t)&&(!latestById.has(t.id)||latestById.get(t.id).last<t.last))latestById.set(t.id,t)}
  const players=[...latestById.values()].map(t=>{const b=this.accounts[t.id];return{id:b.id,name:b.name,look:allowedLook(b.look,accountLife(b)),x:t.x,z:t.z,yaw:t.yaw,sitting:t.sitting===true,rest:t.rest||null,drinking:!!t.drinking,socialCap:!!t.socialCap,social:this.gestureState(t)}});
  const pins=(a.pinnedFriends||[]).filter(id=>a.friends.includes(id));
  const ordered=[...pins,...a.friends.filter(id=>!pins.includes(id))];
  const friends=ordered.filter(id=>this.accounts[id]&&!this.blocked(a,this.accounts[id])&&!this.accounts[id].suspended).map(id=>{const b=this.accounts[id],t=this.online(id);return{id,name:b.name,pinned:pins.includes(id),online:!!t,scene:t?.scene||null,room:allowedRoom(b.room,accountLife(b))}});
  const messages=s.queue.splice(0).filter(m=>m.id===a.id||a.friends.includes(m.id)&&this.accounts[m.id]&&!this.blocked(a,this.accounts[m.id])&&!this.accounts[m.id].suspended).map(m=>({...m,live:m.scene===s.scene&&Date.now()-m.at<=5000}));return{players,friends,messages,blocks:(a.blocks||[]).filter(id=>this.accounts[id]).map(id=>({id,name:this.accounts[id].name})),profile:profile(a),scene:s.scene,rest:s.rest||null,social:this.gestureState(s),invite:this.inviteState(s)}
 }
 async fetch(request){
  try{
   this.cleanup();
   const u=new URL(request.url),op=u.pathname.slice(5);
   if(request.method!=='POST')return err(405,'지원하지 않는 요청이에요.');
   const d=await body(request),ip=request.headers.get('CF-Connecting-IP')||'local';
   if(op==='support'){
    if(!this.limit('support:'+ip,4))return err(429,'잠시 후 다시 시도해 주세요.');
    const email=typeof d.email==='string'?d.email.trim().slice(0,254):'',message=typeof d.message==='string'?d.message.trim().slice(0,1000):'',account=safeName(d.account).toLocaleLowerCase();
    if(d.consent!==true||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||message.length<5)return err(400,'이메일과 문의 내용을 확인해 주세요.');
    if(this.tickets.length>=20)return err(503,'문의 접수량이 많아요. 잠시 후 다시 시도해 주세요.');
    const id=random(12);this.tickets.push({id,at:Date.now(),email,account,message});await this.persistSafety();return reply(201,{ok:true,id});
   }
   if(op==='moderation'){
    const secret=this.env.MODERATION_SECRET,provided=request.headers.get('authorization')||'';
    if(!secret||secret.length<32||!this.limit('admin:'+ip,30)||!equal(await sha(provided),await sha('Bearer '+secret)))return err(403,'관리자 인증을 확인해 주세요.');
    if(d.action==='list')return reply(200,{reports:this.reports,tickets:this.tickets});
    if(d.action==='remove-guestbook'){const report=this.reports.find(r=>r.id===d.id&&r.guestbookId&&r.guestbookHome);if(!report)return err(404,'방명록 신고가 없어요.');await this.removeBookEntry(report.guestbookHome,report.guestbookId);return reply(200,{ok:true})}
    if(d.action==='resolve'){this.reports=this.reports.filter(r=>r.id!==d.id);this.tickets=this.tickets.filter(r=>r.id!==d.id);await this.persistSafety();return reply(200,{ok:true})}
    if(d.action==='suspend'||d.action==='restore'){const b=this.accounts[d.target];if(!b)return err(404,'계정이 없어요.');b.suspended=d.action==='suspend';if(b.suspended){for(const t of b.authSessions||[])this.sessions.delete(t.hash);b.authSessions=[];}await this.persist();return reply(200,{ok:true})}
    return err(400,'관리 작업을 확인해 주세요.');
   }
   if(op==='signup'||op==='login'||op==='external-delete'){
    const name=safeName(d.name),pw=typeof d.password==='string'?d.password:'',key=name.toLocaleLowerCase();
    if(!this.limit('ip:'+ip,18)||!this.limit('name:'+key,10))return err(429,'잠시 후 다시 시도해 주세요.');
    if(name.length<2||pw.length<8||pw.length>128)return err(400,'이름은 2자 이상, 비밀번호는 8자 이상 입력해 주세요.');
    let a=Object.values(this.accounts).find(x=>x.key===key);
    if(op==='signup'){
     if(d.terms!==TERMS)return err(428,'이용약관과 운영정책을 확인하고 동의해 주세요.');
     if(a)return err(409,'이미 사용 중인 이름이에요.');
     if(Object.keys(this.accounts).length>=1000)return err(503,'계정 공간이 가득 찼어요.');
     const salt=random(16),hash=await hashPassword(pw,salt);
     if(Object.values(this.accounts).some(x=>x.key===key))return err(409,'이미 사용 중인 이름이에요.');
     const id=crypto.randomUUID(),code=newFriendCode(this.accounts);
     a={id,key,name,salt,hash,iterations:100000,code,look:allowedLook(d.look,safeLife(null)),room:allowedRoom(d.room,safeLife(null)),collected:[],life:safeLife(null),friends:[],pinnedFriends:[],blocks:[],authSessions:[],terms:TERMS,consentedAt:Date.now()};this.accounts[id]=a;
     return reply(201,await this.issue(a));
    }
    const hash=await hashPassword(pw,a?.salt||'00000000000000000000000000000000',a?.iterations||100000);
    if(!a||!equal(hash,a.hash))return err(401,'이름이나 비밀번호를 확인해 주세요.');
    if(op==='external-delete'){if(d.confirm!==true)return err(400,'삭제 의사를 확인해 주세요.');if(this.accounts[a.id]!==a)return err(401,'계정을 확인해 주세요.');await this.erase(a);return reply(200,{ok:true})}
    if(a.suspended)return err(403,'이용이 제한된 계정이에요. 고객 문의를 이용해 주세요.');
    if(a.terms!==TERMS){if(d.terms!==TERMS)return err(428,'이용약관과 운영정책을 확인하고 동의해 주세요.');a.terms=TERMS;a.consentedAt=Date.now()}
    const oldCookie=cookieToken(request),oldDigest=/^[0-9a-f]{64}$/.test(oldCookie)?await sha(oldCookie):'';
    return reply(200,await this.issue(a,this.validSession(a,oldDigest)?oldDigest:''));
   }
   const token=(request.headers.get('authorization')||'').replace(/^Bearer /,'')||cookieToken(request);
   if(!/^[0-9a-f]{64}$/.test(token))return err(401,'다시 로그인해 주세요.');
   const digest=await sha(token);let s=this.sessions.get(digest),a=s&&this.accounts[s.id];
   // Rebuild from persisted auth if in-memory presence was discarded.
   if(!a||!this.validSession(a,digest)){
    a=Object.values(this.accounts).find(x=>this.validSession(x,digest));
    if(!a){this.sessions.delete(digest);return err(401,'다시 로그인해 주세요.')}
    s=this.newPresence(a.id);this.sessions.set(digest,s);
   }
   s.last=Date.now();
   if(op==='logout'){this.clearGesture(s);this.clearInvite(s);this.revokeSession(a,digest);await this.persist();return reply(200,{ok:true})}
   if(a.suspended)return err(403,'이용이 제한된 계정이에요.');
   if(a.terms!==TERMS&&op!=='delete')return err(428,'새 운영정책에 동의하려면 다시 로그인해 주세요.');
   if(op==='remember'){if(!this.limit('remember:'+a.id,4))return err(429,'잠시 후 다시 시도해 주세요.');return reply(200,await this.issue(a,digest))}
   if(op==='room'){if(!this.limit('room:'+a.id,30))return err(429,'잠시 후 다시 저장해 주세요.');const old=safeRoom(a.room),incoming=d.room||{},added=['tower2','foodBowl','waterBowl','desk','dining','sink','fridge','coffee'],hidden=Array.isArray(incoming.hiddenFurniture)?[...incoming.hiddenFurniture,...old.hiddenFurniture.filter(k=>added.includes(k)&&incoming[k]===undefined)]:old.hiddenFurniture,upper=incoming.upstairs,life=accountLife(a);if(upper&&!life.homeExpanded&&JSON.stringify(safeRoom({...old,upstairs:upper}).upstairs)!==JSON.stringify(old.upstairs))return err(403,'먼저 2층을 확장해 주세요.');const next=safeRoom({...old,...incoming,expanded:life.homeExpanded,upstairs:upper?{...old.upstairs,...upper,layout:{...old.upstairs.layout,...upper.layout}}:old.upstairs,layout:{...old.layout,...incoming.layout},hiddenFurniture:hidden});if([next,next.upstairs].some(f=>ROOM_SHOP_KEYS.some(k=>!owns(life,k,f[k]))))return err(403,'아이템샵에서 먼저 구매해 주세요.');const changed=JSON.stringify(old.layout)!==JSON.stringify(next.layout)||JSON.stringify(old.hiddenFurniture)!==JSON.stringify(next.hiddenFurniture)||JSON.stringify(old.upstairs.layout)!==JSON.stringify(next.upstairs.layout)||JSON.stringify(old.upstairs.hiddenFurniture)!==JSON.stringify(next.upstairs.hiddenFurniture);a.room=next;if(changed)for(const visitor of this.sessions.values())if(homeOwner(visitor.scene)===a.id&&visitor.rest){visitor.rest=null;visitor.sitting=false;visitor.x=0;visitor.z=3.55;}await this.persist();return reply(200,profile(a))}
   if(op==='look'){const next=safeLook({...a.look,...d.look});if(LOOK_SHOP_KEYS.some(k=>!owns(accountLife(a),k,next[k])))return err(403,'아이템샵에서 먼저 구매해 주세요.');a.look=next;await this.persist();return reply(200,profile(a))}
   if(op==='collect')return err(410,'보물찾기는 생활 활동으로 바뀌었어요. 게임을 새로고침해 주세요.');
   if(op==='life'){
    if(!this.limit('life:'+a.id,70))return err(429,'잠시 후 다시 시도해 주세요.');
    try{
     const action=d.action,loc=taskLocation(action,d);if(action==='home-expand'&&s.scene!=='home:'+a.id)return err(409,'내 집 1층에서 확장해 주세요.');
     if(action==='cook'&&d.station==='home'){if(homeOwner(s.scene)!==a.id)return err(409,'내 집의 미니 주방에서 요리해 주세요.');const floor=roomFloor(allowedRoom(a.room,accountLife(a)),homeFloor(s.scene)),at=floor.layout.sink;if(!roomItemVisible(floor,'sink')||Math.hypot(s.x-at.x,s.z-at.z)>ROOM_LAYOUT.sink.r+1.02)return err(409,'내 집 미니 주방 가까이 다가가 주세요.');}
     if(loc&&(s.scene!==loc.area||Math.hypot(s.x-loc.x,s.z-loc.z)>loc.range+.30))return err(409,'일거리나 진열대 가까이 다가가 주세요.');
     if(action==='sell'){
      const stalls={farm:{x:0,z:-4.65,range:2.0},lake:{x:5.8,z:3.55,range:2.0},bakery:BAKERY_SELL};
      if(RECIPES.some(r=>r.id===d.id)!==(s.scene==='bakery'))return err(409,'요리는 베이커리 판매대에서 판매해 주세요.');
      const st=stalls[s.scene];if(!st||Math.hypot(s.x-st.x,s.z-st.z)>st.range+.30)return err(409,'판매대 가까이 다가가 주세요.');
     }
     const friendShift=['job-step','job-puzzle'].includes(action)&&d.area==='cafe'&&s.scene==='cafe'&&a.friends.some(id=>{const b=this.accounts[id],t=this.online(id);return b&&t&&this.visible(a,s,b,t)&&Math.hypot(t.x,t.z+3.65)<=2.3&&b.life?.job?.area==='cafe'&&Date.now()-b.life.job.started<1800000;});
     const result=actLife(a.life,safeCollected(a.collected),action,{...d,friendShift});if(action!=='state'){a.life=result.life;await this.persist();}
     return reply(200,result);
    }catch(e){return err(e.status||400,e.message||'생활 활동을 다시 시도해 주세요.');}
   }
   if(['guestbook','guestbook-write','guestbook-delete','guestbook-archive'].includes(op)){
    const home=typeof d.home==='string'?this.accounts[d.home]:null;
    if(!home||home.suspended||!this.allowed(a,'home:'+home.id))return err(403,'친구의 방에서만 방명록을 이용할 수 있어요.');
    if(home.id!==a.id&&homeOwner(s.scene)!==home.id)return err(403,'친구 집으로 방문한 뒤 방명록을 열어 주세요.');
    const key=this.bookKey(home.id);
    if(op==='guestbook-write'){
     if(home.id===a.id)return err(400,'친구의 방에만 방명록을 남길 수 있어요.');
     const message=typeof d.message==='string'?d.message.trim():'';
     if(!message||message.length>120||d.consent!==true)return err(400,'120자 이내의 인사를 작성해 주세요.');
     if(!this.limit('book-write:'+a.id,5))return err(429,'잠시 후 방명록을 남겨 주세요.');
     const entry={id:random(12),author:a.id,at:Date.now(),message};
     await this.ctx.storage.transaction(async tx=>{
      if(this.accounts[home.id]!==home||this.accounts[a.id]!==a||!this.allowed(a,'home:'+home.id))throw Error('book access');
      const entries=(await tx.get(key))||[];
      if(entries.some(e=>e.author===a.id&&Date.now()-e.at<10000))throw Error('book rate');
      await tx.put(key,appendBookNote(entries,entry));
     });
    }else if(op==='guestbook-archive'){
     if(home.id!==a.id)return err(403,'내 방명록만 보관할 수 있어요.');
     if(typeof d.entryId!=='string'||typeof d.archived!=='boolean')return err(400,'보관할 인사를 확인해 주세요.');
     if(!this.limit('book-archive:'+a.id,60))return err(429,'잠시 후 다시 시도해 주세요.');
     await this.ctx.storage.transaction(async tx=>{
      if(this.accounts[home.id]!==home||this.accounts[a.id]!==a)throw Error('book access');
      const entries=(await tx.get(key))||[];
      await tx.put(key,setBookArchived(entries,d.entryId,d.archived));
     });
    }else if(op==='guestbook-delete'){
     const entries=await this.readBook(home.id),entry=entries.find(e=>e.id===d.entryId);
     if(!entry||!(home.id===a.id||entry.author===a.id))return err(404,'삭제할 수 있는 방명록이 없어요.');
     await this.removeBookEntry(home.id,entry.id);
    }
    // The room owner sees all incoming notes; visitors see only their own notes.
    const entries=await this.readBook(home.id);
    if(!this.allowed(a,'home:'+home.id)||home.id!==a.id&&homeOwner(s.scene)!==home.id)return err(403,'방문할 수 없는 공간이에요.');
    const visible=entries.filter(e=>{const writer=this.accounts[e.author];return writer&&!writer.suspended&&!this.blocked(a,writer)&&(home.id===a.id||e.author===a.id);}).map(e=>({id:e.id,author:e.author,name:this.accounts[e.author].name,message:e.message,at:e.at,archived:e.archived===true,archivedAt:e.archivedAt||null,canArchive:home.id===a.id,canDelete:home.id===a.id||e.author===a.id,canReport:home.id===a.id&&e.author!==a.id}));
    return reply(200,{home:home.id,name:home.name,owner:home.id===a.id,entries:visible});
   }
   if(op==='friend'){
    if(!this.limit('friend-code:'+a.id,10)||!this.limit('friend-code-ip:'+ip,30))return err(429,'잠시 후 다시 시도해 주세요.');
    const code=typeof d.code==='string'?d.code.trim().toUpperCase():'';
    const valid=SHORT_CODE.test(code)||OLD_CODE.test(code),b=valid?Object.values(this.accounts).find(x=>x.code===code||x.legacyCode===code):null;
    if(!b||b.id===a.id||b.suspended||this.blocked(a,b))return err(404,'친구의 초대 코드를 확인해 주세요.');
    if(a.friends.length>=50||b.friends.length>=50)return err(409,'친구 목록이 가득 찼어요.');
    if(!a.friends.includes(b.id))a.friends.push(b.id);if(!b.friends.includes(a.id))b.friends.push(a.id);await this.persist();return reply(200,{id:b.id,name:b.name});
   }
   if(op==='friend-pin'){
    if(typeof d.id!=='string'||typeof d.pinned!=='boolean')return err(400,'고정할 친구를 확인해 주세요.');
    const b=this.accounts[d.id];if(!b||b.suspended||!a.friends.includes(b.id)||!b.friends.includes(a.id)||this.blocked(a,b))return err(403,'친구만 고정할 수 있어요.');
    if(!this.limit('friend-pin:'+a.id,60))return err(429,'잠시 후 다시 시도해 주세요.');
    const pins=(a.pinnedFriends||[]).filter(id=>id!==b.id&&a.friends.includes(id));
    a.pinnedFriends=d.pinned?[b.id,...pins].slice(0,50):pins;
    await this.persist();return reply(200,{ok:true,pinnedFriends:a.pinnedFriends,friendOrder:[...a.pinnedFriends,...a.friends.filter(id=>!a.pinnedFriends.includes(id))]});
   }
   if(op==='remove'){
    const b=this.accounts[d.id];a.friends=a.friends.filter(x=>x!==d.id);a.pinnedFriends=(a.pinnedFriends||[]).filter(x=>x!==d.id);if(b){b.friends=b.friends.filter(x=>x!==a.id);b.pinnedFriends=(b.pinnedFriends||[]).filter(x=>x!==a.id);}await this.persist();return reply(200,{ok:true});
   }
   if(op==='block'||op==='unblock'){
    const b=this.accounts[d.id];if(!b||b.id===a.id)return err(404,'사용자를 찾을 수 없어요.');
    a.blocks=a.blocks||[];if(op==='block'){if(a.blocks.length>=100&&!a.blocks.includes(b.id))return err(409,'차단 목록이 가득 찼어요.');if(!a.blocks.includes(b.id))a.blocks.push(b.id);this.unlink(a,b);await this.clearBookAuthor(a.id,b.id);await this.clearBookAuthor(b.id,a.id)}else a.blocks=a.blocks.filter(id=>id!==b.id);
    await this.persist();return reply(200,{ok:true});
   }
   if(op==='report'){
    if(!this.limit('report:'+a.id,5))return err(429,'잠시 후 다시 시도해 주세요.');
    const b=this.accounts[d.id],m=this.recent.get(d.messageId);
    const note=typeof d.guestbookId==='string'?(await this.readBook(a.id)).find(e=>e.id===d.guestbookId&&e.author===d.id):null;
    const evidence=note?.message||(m&&m.id===d.id&&m.recipients.includes(a.id)&&Date.now()-m.at<30*60000?m.message:'');
    if(d.guestbookId&&!note)return err(404,'신고할 방명록을 찾지 못했어요.');
    const reasons=['괴롭힘·욕설','성적·부적절한 내용','개인정보 요구·사기','혐오·위협','기타'];
    if(!b||b.id===a.id||!reasons.includes(d.reason)||(!a.friends.includes(b.id)&&!evidence&&!(a.blocks||[]).includes(b.id)))return err(400,'신고 대상과 사유를 확인해 주세요.');
    if(this.reports.length>=45)return err(503,'신고 접수량이 많아요. 잠시 후 다시 시도해 주세요.');
    const id=random(12);this.reports.push({id,at:Date.now(),from:a.id,fromName:a.name,target:b.id,targetName:b.name,reason:d.reason,detail:typeof d.detail==='string'?d.detail.trim().slice(0,300):'',evidence,...(note?{guestbookId:note.id,guestbookHome:a.id}:{})});await this.persistSafety();return reply(201,{ok:true,id});
   }
   if(op==='rotate'){if(!this.limit('friend-rotate:'+a.id,5))return err(429,'잠시 후 다시 시도해 주세요.');a.code=newFriendCode(this.accounts);delete a.legacyCode;await this.persist();return reply(200,profile(a))}
   if(op==='delete'){
    if(!this.limit('delete:'+a.id,5))return err(429,'잠시 후 다시 시도해 주세요.');
    const pw=typeof d.password==='string'?d.password:'';
    if(!pw||pw.length>128||!equal(await hashPassword(pw,a.salt,a.iterations),a.hash))return err(401,'비밀번호를 확인해 주세요.');
    if(this.accounts[a.id]!==a||!this.validSession(a,digest))return err(401,'다시 로그인해 주세요.');
    await this.erase(a);return reply(200,{ok:true});
   }
   if(!this.allowed(a,s.scene)){s.scene='home:'+a.id;s.x=0;s.z=3.8;s.queue=[];s.rest=null;s.sitting=false;if(op==='move')return err(403,'방문할 수 없는 공간이에요.')}
   if(op==='social'){if(!this.limit('social:'+a.id,24))return err(429,'잠시 후 다시 시도해 주세요.');return this.gestureAction(a,s,d);}
   if(op==='move'){
    if(!this.allowed(a,d.scene))return err(403,'친구 등록 후 방문할 수 있어요.');
    const x=Number(d.x),z=Number(d.z),yaw=Number(d.yaw);
    if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(yaw))return err(400,'위치 정보를 확인해 주세요.');
    if(d.socialCap===true)s.socialCap=true;
    if(d.scene!==s.scene||d.socialBreak===true||d.sitting===true){this.clearGesture(s);this.clearInvite(s);}
    const gesture=this.gestureState(s);if(gesture){s.x=gesture.x;s.z=gesture.z;s.yaw=gesture.yaw;s.sitting=false;s.rest=null;return reply(200,this.snapshot(a,s));}
    s.scene=d.scene;s.x=Math.max(-7.3,Math.min(7.3,x));s.z=Math.max(-6,Math.min(5.9,z));s.yaw=yaw%(Math.PI*2);s.sitting=d.sitting===true;s.rest=null;s.drinking=false;
    // Reserve one of two fixed furniture anchors atomically per private room.
    // Older clients may send only the sitting flag, so retain their legacy pose.
    const requested=d.rest;
    if(requested!==null&&requested!==undefined){
     const id=requested.id,host=this.accounts[homeOwner(s.scene)],allSlots=host?roomSeats(roomFloor(allowedRoom(host.room,accountLife(host)),homeFloor(s.scene))):s.scene==='cafe'?cafeRestSlots:expansionRestSlots[s.scene]||{},ride=s.scene==='park'&&Object.hasOwn(PARK_RIDE_SLOTS,id),slots=ride?Array.from({length:PARK_RIDE_SLOTS[id]},(_,i)=>parkRideAnchor(id,i)):Object.prototype.hasOwnProperty.call(allSlots,id)?allSlots[id]:null;
     s.sitting=false;
     if(d.sitting===true&&(s.scene.startsWith('home:')&&['sofa','bed','desk','dining'].includes(id)||s.scene==='cafe'&&id.startsWith('cafe-seat-')||ride||!!expansionRestSlots[s.scene]?.[id])&&slots&&Number.isInteger(requested.slot)&&requested.slot>=0&&requested.slot<slots.length){
      const taken=new Set();
      for(const other of this.sessions.values())if(other!==s&&other.id!==a.id&&other.scene===s.scene&&other.rest?.id===id&&Date.now()-other.last<15000&&(!ride||this.visible(a,s,this.accounts[other.id],other)))taken.add(other.rest.slot);
      const slot=[requested.slot,...slots.map((_,i)=>i)].find(i=>!taken.has(i));
      if(slot!==undefined){const anchor=slots[slot];s.rest={id,slot};s.sitting=true;s.drinking=d.drinking===true&&id!=='bed'&&!ride;s.x=anchor.x;s.z=anchor.z;s.yaw=anchor.yaw;}
     }
    }
    return reply(200,this.snapshot(a,s));
   }
   if(op==='chat'){
    const m=typeof d.message==='string'?d.message.trim():'';
    if(!m||m.length>120)return err(400,'120자 이내로 입력해 주세요.');
    if(typeof d.scene==='string'&&d.scene!==s.scene)return err(409,'마을 연결 중이에요. 잠시 후 다시 보내 주세요.');
    if(Date.now()-s.chatAt<500)return err(429,'잠시 후 보내 주세요.');s.chatAt=Date.now();
    const msg={name:a.name,id:a.id,message:m,messageId:random(12),scene:s.scene,at:Date.now()},recipients=[];
    for(const target of this.sessions.values()){const b=this.accounts[target.id];if(b&&this.visible(a,s,b,target)&&Date.now()-target.last<15000){if(!recipients.includes(target.id))recipients.push(target.id);target.queue.push(msg);if(target.queue.length>40)target.queue.shift()}}
    this.recent.set(msg.messageId,{id:a.id,message:m,at:Date.now(),recipients});if(this.recent.size>3000)this.recent.delete(this.recent.keys().next().value);
    return reply(200,{ok:true,message:{...msg,live:true}});
   }
   if(op==='state')return reply(200,this.snapshot(a,s));
   return err(404,'지원하지 않는 기능이에요.');
  }catch(e){if(e?.message==='book rate')return err(429,'잠시 후 다시 인사를 남겨 주세요.');if(e?.message==='book access')return err(403,'방문할 수 없는 공간이에요.');if(e?.message==='book missing')return err(404,'선택한 방명록이 없어요.');if(e?.message==='book archive full')return err(409,'보관함이 가득 찼어요. 보관한 인사를 하나 꺼내거나 삭제해 주세요.');if(e?.message==='book recent full')return err(409,'받은 인사가 가득 찼어요. 먼저 인사를 하나 보관하거나 삭제해 주세요.');console.error('Alley API error',e?.name);return err(400,'요청을 처리할 수 없어요.')}
 }
}

export default {
 async fetch(request,env){
  const u=new URL(request.url);
  // Fresh entry for embedded WebViews. Same origin preserves logins and room data.
  // A temporary, non-cached redirect works with old Nyamplay links as well.
  if((u.pathname==='/'||u.pathname==='/index.html')&&(request.method==='GET'||request.method==='HEAD')){
   return new Response(null,{status:302,headers:{Location:'/play/','Cache-Control':'no-store, max-age=0'}});
  }
  if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
  if(u.pathname==='/api/health'&&request.method==='GET')return reply(200,{ok:true,online:true,host:'cloudflare'});
  // Only the same site's frontend may use the JSON API from browsers.
  const origin=request.headers.get('Origin');if(origin&&origin!==u.origin)return err(403,'같은 사이트에서 접속해 주세요.');
  if(request.method!=='POST')return err(405,'지원하지 않는 요청이에요.');
  const site=request.headers.get('Sec-Fetch-Site');if(site==='cross-site')return err(403,'같은 사이트에서 접속해 주세요.');
  try {
   const response=await env.WORLD.get(env.WORLD.idFromName('nyang-alley-world-v1')).fetch(request);
   const op=u.pathname.slice(5);
   if(response.ok&&['signup','login','remember'].includes(op)){const d=await response.clone().json();if(/^[0-9a-f]{64}$/.test(d.token||''))return withCookie(response,d.token);}
   // Never let a stale in-flight request's 401 erase a newer valid login cookie.
   if(response.ok&&['logout','delete','external-delete'].includes(op))return withCookie(response,'',0);
   return response;
  }
  catch {return err(503,'친구 서버 연결이 잠시 어려워요. 다시 시도해 주세요.');}
 }
};
