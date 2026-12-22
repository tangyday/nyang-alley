import { DurableObject } from 'cloudflare:workers';

const THEMES=new Set(['snow','forest','cherry']);
const enc=new TextEncoder();
const hex=buf=>Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');
const random=(n)=>hex(crypto.getRandomValues(new Uint8Array(n)));
const sha=async (s)=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const safeName=x=>typeof x==='string'?x.trim().normalize('NFKC').slice(0,18):'';
const safeLook=p=>{p=p||{};const i=(k,max,d)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=max?p[k]:d;return {gender:p.gender==='male'?'male':'female',hair:i('hair',11,1),hairColor:i('hairColor',7,3),top:i('top',5,0),topColor:i('topColor',7,0),bottom:i('bottom',4,0),bottomColor:i('bottomColor',7,0)}};
const profile=a=>({id:a.id,name:a.name,look:safeLook(a.look),code:a.code});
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
  super(ctx,env);this.ctx=ctx;this.accounts={};this.sessions=new Map();this.rate=new Map();this.lastCleanup=0;
  ctx.blockConcurrencyWhile(async()=>{
   this.accounts=(await ctx.storage.get('accounts'))||{};
   const now=Date.now();
   for(const a of Object.values(this.accounts)){if(a.sessionHash&&a.expires>now)this.sessions.set(a.sessionHash,this.newPresence(a.id));}
  });
 }
 newPresence(id){return{id,last:0,scene:'home:'+id,x:0,z:3.8,yaw:0,queue:[],chatAt:0,sitting:false}}
 async persist(){await this.ctx.storage.put('accounts',this.accounts)}
 cleanup(){
  const now=Date.now();if(now-this.lastCleanup<60000)return;this.lastCleanup=now;
  for(const [k,r] of this.rate)if(now-r.at>60000)this.rate.delete(k);
  for(const [k,s] of this.sessions){const a=this.accounts[s.id];if(!a||a.expires<=now||a.sessionHash!==k)this.sessions.delete(k)}
 }
 limit(key,max){const now=Date.now(),r=this.rate.get(key)||{at:now,n:0};if(now-r.at>60000){r.at=now;r.n=0}if(this.rate.size>5000&&!this.rate.has(key))return false;this.rate.set(key,r);return ++r.n<=max}
 async issue(a){
  const token=random(32),digest=await sha(token);
  if(a.sessionHash)this.sessions.delete(a.sessionHash);
  a.sessionHash=digest;a.expires=Date.now()+86400000;
  const s=this.newPresence(a.id);s.last=Date.now();this.sessions.set(digest,s);
  await this.persist();
  return {...profile(a),token};
 }
 online(id){for(const s of this.sessions.values())if(s.id===id&&Date.now()-s.last<15000)return s;return null;}
 allowed(a,scene){if(THEMES.has(scene))return true;if(typeof scene!=='string'||!scene.startsWith('home:'))return false;const id=scene.slice(5);return id===a.id||a.friends.includes(id)&&!!this.accounts[id]&&this.accounts[id].friends.includes(a.id);}
 visible(a,s,b,t){return !!t&&t.scene===s.scene&&(a.id===b.id||a.friends.includes(b.id)&&b.friends.includes(a.id))}
 snapshot(a,s){
  const players=[];for(const t of this.sessions.values()){const b=this.accounts[t.id];if(b&&t.id!==a.id&&Date.now()-t.last<15000&&this.visible(a,s,b,t))players.push({id:b.id,name:b.name,look:safeLook(b.look),x:t.x,z:t.z,yaw:t.yaw,sitting:t.sitting===true})}
  const friends=a.friends.filter(id=>this.accounts[id]).map(id=>{const b=this.accounts[id],t=this.online(id);return{id,name:b.name,online:!!t,scene:t?.scene||null}});
  const messages=s.queue.splice(0).filter(m=>m.id===a.id||a.friends.includes(m.id));return{players,friends,messages,profile:profile(a),scene:s.scene}
 }
 async fetch(request){
  try{
   this.cleanup();
   const u=new URL(request.url),op=u.pathname.slice(5);
   if(request.method!=='POST')return err(405,'지원하지 않는 요청이에요.');
   const d=await body(request),ip=request.headers.get('CF-Connecting-IP')||'local';
   if(op==='signup'||op==='login'){
    const name=safeName(d.name),pw=typeof d.password==='string'?d.password:'',key=name.toLocaleLowerCase();
    if(!this.limit('ip:'+ip,18)||!this.limit('name:'+key,10))return err(429,'잠시 후 다시 시도해 주세요.');
    if(name.length<2||pw.length<8||pw.length>128)return err(400,'이름은 2자 이상, 비밀번호는 8자 이상 입력해 주세요.');
    let a=Object.values(this.accounts).find(x=>x.key===key);
    if(op==='signup'){
     if(a)return err(409,'이미 사용 중인 이름이에요.');
     if(Object.keys(this.accounts).length>=1000)return err(503,'계정 공간이 가득 찼어요.');
     const salt=random(16),hash=await hashPassword(pw,salt);
     if(Object.values(this.accounts).some(x=>x.key===key))return err(409,'이미 사용 중인 이름이에요.');
     const id=crypto.randomUUID();let code;do{code=random(6).toUpperCase()}while(Object.values(this.accounts).some(x=>x.code===code));
     a={id,key,name,salt,hash,iterations:100000,code,look:safeLook(d.look),friends:[]};this.accounts[id]=a;
     return reply(201,await this.issue(a));
    }
    const hash=await hashPassword(pw,a?.salt||'00000000000000000000000000000000',a?.iterations||100000);
    if(!a||!equal(hash,a.hash))return err(401,'이름이나 비밀번호를 확인해 주세요.');
    return reply(200,await this.issue(a));
   }
   const token=(request.headers.get('authorization')||'').replace(/^Bearer /,'');
   if(!/^[0-9a-f]{64}$/.test(token))return err(401,'다시 로그인해 주세요.');
   const digest=await sha(token),s=this.sessions.get(digest),a=s&&this.accounts[s.id];
   if(!a||a.expires<=Date.now()||a.sessionHash!==digest){this.sessions.delete(digest);return err(401,'다시 로그인해 주세요.')}
   s.last=Date.now();
   if(op==='logout'){this.sessions.delete(digest);delete a.sessionHash;delete a.expires;await this.persist();return reply(200,{ok:true})}
   if(op==='look'){a.look=safeLook(d.look);await this.persist();return reply(200,profile(a))}
   if(op==='friend'){
    const code=typeof d.code==='string'?d.code.trim().toUpperCase():'',b=Object.values(this.accounts).find(x=>x.code===code);
    if(!b||b.id===a.id)return err(404,'친구의 초대 코드를 확인해 주세요.');
    if(a.friends.length>=50||b.friends.length>=50)return err(409,'친구 목록이 가득 찼어요.');
    if(!a.friends.includes(b.id))a.friends.push(b.id);if(!b.friends.includes(a.id))b.friends.push(a.id);await this.persist();return reply(200,{id:b.id,name:b.name});
   }
   if(op==='remove'){
    const b=this.accounts[d.id];a.friends=a.friends.filter(x=>x!==d.id);if(b)b.friends=b.friends.filter(x=>x!==a.id);await this.persist();return reply(200,{ok:true});
   }
   if(op==='rotate'){let code;do{code=random(6).toUpperCase()}while(Object.values(this.accounts).some(x=>x.code===code));a.code=code;await this.persist();return reply(200,profile(a))}
   if(op==='delete'){
    if(!this.limit('delete:'+a.id,5))return err(429,'잠시 후 다시 시도해 주세요.');
    const pw=typeof d.password==='string'?d.password:'';
    if(!pw||pw.length>128||!equal(await hashPassword(pw,a.salt,a.iterations),a.hash))return err(401,'비밀번호를 확인해 주세요.');
    if(this.accounts[a.id]!==a||a.sessionHash!==digest)return err(401,'다시 로그인해 주세요.');
    for(const b of Object.values(this.accounts))b.friends=b.friends.filter(x=>x!==a.id);
    this.sessions.delete(digest);delete this.accounts[a.id];await this.persist();return reply(200,{ok:true});
   }
   if(!this.allowed(a,s.scene)){s.scene='home:'+a.id;s.x=0;s.z=3.8;s.queue=[]}
   if(op==='move'){
    if(!this.allowed(a,d.scene))return err(403,'친구 등록 후 방문할 수 있어요.');
    const x=Number(d.x),z=Number(d.z),yaw=Number(d.yaw);
    if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(yaw))return err(400,'위치 정보를 확인해 주세요.');
    if(s.scene!==d.scene)s.queue=[];
    s.scene=d.scene;s.x=Math.max(-7.3,Math.min(7.3,x));s.z=Math.max(-6,Math.min(5.9,z));s.yaw=yaw%(Math.PI*2);s.sitting=d.sitting===true;
    return reply(200,this.snapshot(a,s));
   }
   if(op==='chat'){
    const m=typeof d.message==='string'?d.message.trim():'';
    if(!m||m.length>120)return err(400,'120자 이내로 입력해 주세요.');
    if(Date.now()-s.chatAt<500)return err(429,'잠시 후 보내 주세요.');s.chatAt=Date.now();
    const msg={name:a.name,id:a.id,message:m};
    for(const target of this.sessions.values()){const b=this.accounts[target.id];if(b&&this.visible(a,s,b,target)&&Date.now()-target.last<15000){target.queue.push(msg);if(target.queue.length>40)target.queue.shift()}}
    return reply(200,{ok:true});
   }
   if(op==='state')return reply(200,this.snapshot(a,s));
   return err(404,'지원하지 않는 기능이에요.');
  }catch(e){console.error('Alley API error',e?.name);return err(400,'요청을 처리할 수 없어요.')}
 }
}

export default {
 async fetch(request,env){
  const u=new URL(request.url);
  if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
  if(u.pathname==='/api/health'&&request.method==='GET')return reply(200,{ok:true,online:true,host:'cloudflare'});
  // Only the same site's frontend may use the JSON API from browsers.
  const origin=request.headers.get('Origin');if(origin&&origin!==u.origin)return err(403,'같은 사이트에서 접속해 주세요.');
  if(request.method!=='POST')return err(405,'지원하지 않는 요청이에요.');
  try {return await env.WORLD.get(env.WORLD.idFromName('nyang-alley-world-v1')).fetch(request);}
  catch {return err(503,'친구 서버 연결이 잠시 어려워요. 다시 시도해 주세요.');}
 }
};
