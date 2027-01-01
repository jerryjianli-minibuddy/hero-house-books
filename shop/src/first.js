// The email list, and $10 off the first order for joining it (Jian, Dec 31, 2026). The amount is `first_off` in config.json.
// The cart carries a code nobody has to type: it is worked out from the email address, so joining twice gives the same one. An order with it is
// paid under that same address (Stripe's page shows it and can't change it), and an address that has paid for an order before gets no second one.
import cfg from '../config.json';
import {DAY,now,json,stop,hmac,same,str} from './lib.js';

const LIMIT={visitor:5,day:300};
/* name+something@ and the dots in a Gmail name reach the same person */
const plain=e=>{let [n,d]=e.toLowerCase().split('@');n=n.split('+')[0];if(d==='googlemail.com')d='gmail.com';if(d==='gmail.com')n=n.replace(/\./g,'');return n+'@'+d;};
const codeOf=async(env,email)=>(await hmac(env.ORDER_KEY,'first:'+plain(email))).slice(0,24);
const leaveKey=async(env,code)=>(await hmac(env.ORDER_KEY,'leave:'+code)).slice(0,32);

async function join(env,req){
  if(!env.ORDER_KEY)stop(503,"We can't take new addresses right now.");
  const b=await req.json().catch(()=>({}))||{},email=str(b.email,200)?b.email.trim():'';
  if(!/^[^\s@<>",;:()[\]\\]+@[^\s@<>",;:()[\]\\]+\.[a-z0-9-]{2,}$/i.test(email))stop(400,"That email address doesn't look right.");
  const code=await codeOf(env,email);
  /* a box people can't see. Whoever fills it in is a machine, and isn't put on the list */
  if(b.website)return json({email,code});
  const who=(await hmac(env.ORDER_KEY,'who:'+(req.headers.get('cf-connecting-ip')||'local'))).slice(0,24),since=now()-DAY;
  const [mine,all]=await env.DB.batch([env.DB.prepare('SELECT count(*) n FROM list WHERE who=? AND at>? AND code<>?').bind(who,since,code),env.DB.prepare('SELECT count(*) n FROM list WHERE at>?').bind(since)]);
  if(mine.results[0].n>=LIMIT.visitor||all.results[0].n>=LIMIT.day)stop(429,'Too many people joined just now. Please try again tomorrow.');
  /* the answer never says whether the address was known, or has an order */
  await env.DB.prepare('INSERT INTO list (code,email,at,who) VALUES (?,?,?,?) ON CONFLICT(code) DO UPDATE SET email=excluded.email,gone=NULL').bind(code,email,now(),who).run();
  return json({email,code});}

/* the list's row behind a code, if it may still be used. Refunded orders don't count as a first order */
export async function firstOrder(env,code,except=''){
  const r=/^[0-9a-f]{24}$/.test(code||'')?await env.DB.prepare('SELECT code,email FROM list WHERE code=?').bind(code).first():null;
  if(!r)stop(409,"We couldn't use the $10 off for a first order. Please enter your email for it again.");
  if(await env.DB.prepare("SELECT 1 FROM orders WHERE id<>? AND status NOT IN ('draft','refunded') AND (code=? OR lower(email)=lower(?)) LIMIT 1").bind(except,code,r.email).first())stop(409,'The $10 off is for a first order, and this email address has one already. The price is back to normal now.');
  return r;}
export const OFF=cfg.first_off;

/* p = what comes after /api/list/ */
export async function list(env,req,p){
  if(!p.length&&req.method==='POST')return join(env,req);
  if(p[0]==='leave'&&req.method==='POST'){const b=await req.json().catch(()=>({}))||{};
    if(!str(b.code,24)||!await same(b.key||'',await leaveKey(env,b.code)))stop(404,"This link doesn't work. Please write to us and we take you off the list.");
    await env.DB.prepare('UPDATE list SET gone=? WHERE code=? AND gone IS NULL').bind(now(),b.code).run();return json({ok:true});}
  stop(404,'Not there.');}
/* for orders.html: everybody who may be written to, each with their own link to unsubscribe */
export async function listRows(env){const l=(await env.DB.prepare('SELECT code,email,at FROM list WHERE gone IS NULL ORDER BY at DESC').all()).results;
  return json(await Promise.all(l.map(async({code,email,at})=>({email,at,leave:`${env.SITE}/leave.html#${code}.${await leaveKey(env,code)}`}))));}
export async function listDaily(env,t){await env.DB.batch([env.DB.prepare('DELETE FROM list WHERE gone<?').bind(t-30*DAY),env.DB.prepare("UPDATE list SET who='' WHERE at<? AND who<>''").bind(t-2*DAY)]);}
