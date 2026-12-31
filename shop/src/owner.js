// The way into orders.html. Jian's own password is the secret OWNER_KEY; scripts use ADMIN_KEY, which opens the same list but can't approve a print or cancel one.
import {DAY,now,json,stop,hmac,same,bearer} from './lib.js';
import {cookie,random} from './account.js';

const NAME='__Host-hh-owner',STAY=30*DAY,HOUR=36e5;
/* the password is part of the mark, so changing it signs every device out */
const mark=(env,t)=>hmac(env.ORDER_KEY,`owner:${env.OWNER_KEY}:${t}`);
const set=(r,t)=>{r.headers.append('set-cookie',`${NAME}=${t}; Max-Age=${t?STAY/1000:0}; Path=/; Secure; HttpOnly; SameSite=Strict`);return r;};
const ready=env=>!!env.ORDER_KEY&&String(env.OWNER_KEY||'').length>=12;
async function owner(env,req){const t=cookie(req,NAME);return ready(env)&&/^[0-9a-f]{64}$/.test(t)&&!!await env.DB.prepare("SELECT 1 FROM logins WHERE hash=? AND account='owner' AND until>?").bind(await mark(env,t),now()).first();}
/* 'owner' for Jian, 'shop' for the scripts */
export async function admin(env,req){
  if(env.ADMIN_KEY&&bearer(req)&&await same(bearer(req),env.ADMIN_KEY))return 'shop';
  if(await owner(env,req))return 'owner';
  stop(401,'Please sign in.');}
export async function ownerDoor(env,req,p){
  if(p[0]==='in'&&req.method==='POST'){
    if(!ready(env))stop(503,env.OWNER_KEY?'The password in Cloudflare is too short. It needs at least 12 letters.':'No password is set in Cloudflare yet.');
    const who=(await hmac(env.ORDER_KEY,'who:'+(req.headers.get('cf-connecting-ip')||'local'))).slice(0,24),t=now();
    const [mine,all]=await env.DB.batch([env.DB.prepare('SELECT count(*) n FROM tries WHERE who=? AND at>?').bind(who,t-HOUR),env.DB.prepare('SELECT count(*) n FROM tries WHERE at>?').bind(t-DAY)]);
    if(mine.results[0].n>=8||all.results[0].n>=300)stop(429,'Too many wrong passwords. Please try again in an hour.');
    const b=await req.json().catch(()=>({}));
    if(typeof b.key!=='string'||!await same(b.key.trim(),env.OWNER_KEY.trim())){await env.DB.prepare('INSERT INTO tries VALUES (?,?)').bind(who,t).run();stop(401,"That password isn't right.");}
    const token=random();await env.DB.prepare('INSERT INTO logins VALUES (?,?,?)').bind(await mark(env,token),'owner',t+STAY).run();return set(json({ok:true}),token);}
  if(p[0]==='out'&&req.method==='POST'){const t=cookie(req,NAME);if(t&&env.OWNER_KEY)await env.DB.prepare('DELETE FROM logins WHERE hash=?').bind(await mark(env,t)).run();return set(json({ok:true}),'');}
  stop(404,'Not there.');}
export const ownerDaily=(env,t)=>env.DB.prepare('DELETE FROM tries WHERE at<?').bind(t-DAY).run();
