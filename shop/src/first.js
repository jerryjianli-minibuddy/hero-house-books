// The email list, and $10 off the first order for joining it (Jian, Dec 31, 2026). The amount is `first_off` in config.json.
// The cart carries a code nobody has to type: it is worked out from the email address, so joining twice gives the same one. An order with it is
// paid under that same address (Stripe's page shows it and can't change it), and an address that has paid for an order before gets no second one.
import cfg from '../config.json';
import {DAY,now,json,stop,hmac,same,str} from './lib.js';
import {today} from './offers.js';
import {alarm} from './mail.js';

const LIMIT={visitor:5,day:300};
/* name+something@ and the dots in a Gmail name reach the same person */
const plain=e=>{let [n,d]=e.toLowerCase().split('@');n=n.split('+')[0];if(d==='googlemail.com')d='gmail.com';if(d==='gmail.com')n=n.replace(/\./g,'');return n+'@'+d;};
const codeOf=async(env,email)=>(await hmac(env.ORDER_KEY,'first:'+plain(email))).slice(0,24);
const leaveKey=async(env,code)=>(await hmac(env.ORDER_KEY,'leave:'+code)).slice(0,32);

async function join(env,req){
  if(!env.ORDER_KEY)stop(503,"We can't take new addresses right now.");
  const b=await req.json().catch(()=>({}))||{},email=str(b.email,200)?b.email.trim():'';
  if(!/^[^\s@<>",;:()[\]\\]+@[^\s@<>",;:()[\]\\]+\.[a-z0-9-]{2,}$/i.test(email))stop(400,"That email address doesn't look right.");
  /* the months of their children's birthdays, if they like: ",3,11,". No names and no days */
  const ms=[...new Set(Array.isArray(b.months)?b.months:[])].filter(m=>Number.isInteger(m)&&m>0&&m<13).slice(0,4).sort((a,b)=>a-b),months=ms.length?`,${ms.join()},`:'';
  const code=await codeOf(env,email);
  /* a box people can't see. Whoever fills it in is a machine, and isn't put on the list */
  if(b.website)return json({email,code});
  const who=(await hmac(env.ORDER_KEY,'who:'+(req.headers.get('cf-connecting-ip')||'local'))).slice(0,24),since=now()-DAY;
  const [mine,all]=await env.DB.batch([env.DB.prepare('SELECT count(*) n FROM list WHERE who=? AND at>? AND code<>?').bind(who,since,code),env.DB.prepare('SELECT count(*) n FROM list WHERE at>?').bind(since)]);
  if(mine.results[0].n>=LIMIT.visitor||all.results[0].n>=LIMIT.day)stop(429,'Too many people joined just now. Please try again tomorrow.');
  /* the answer never says whether the address was known, or has an order */
  await env.DB.prepare("INSERT INTO list (code,email,at,who,months) VALUES (?,?,?,?,?) ON CONFLICT(code) DO UPDATE SET email=excluded.email,gone=NULL,months=CASE WHEN months='' THEN excluded.months ELSE months END").bind(code,email,now(),who,months).run();
  return json({email,code});}

/* the list's row behind a code, if it may still be used. Refunded orders don't count as a first order */
export async function firstOrder(env,code,except=''){
  const r=/^[0-9a-f]{24}$/.test(code||'')?await env.DB.prepare('SELECT code,email FROM list WHERE code=?').bind(code).first():null;
  if(!r)stop(409,"We couldn't use the $10 off for a first order. Please enter your email for it again.");
  if(await env.DB.prepare("SELECT 1 FROM orders WHERE id<>? AND status NOT IN ('draft','refunded') AND (code=? OR lower(email)=lower(?)) LIMIT 1").bind(except,code,r.email).first())stop(409,'The $10 off is for a first order, and this email address has one already. The price is back to normal now.');
  return r;}
export const OFF=cfg.first_off;

/* ---- birthday codes: made by the daily job a month ahead, one for each person and birthday month, good until that month ends ---- */
const CODE=/^B[A-HJKMNP-Z2-9]{9}$/,ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const birthdayCode=async(env,list,ym)=>{const h=await hmac(env.ORDER_KEY,`birthday:${list}:${ym}`);return 'B'+Array.from({length:9},(_,i)=>ABC[parseInt(h.slice(i*4,i*4+4),16)%ABC.length]).join('');};
/* a code that may be used now. `day` is the customer's day, or none when the order was started in time */
export async function birthday(env,code,except='',day=''){
  const c=str(code,20)?code.trim().toUpperCase():'',r=CODE.test(c)?await env.DB.prepare('SELECT code,until FROM birthdays WHERE code=?').bind(c).first():null;
  if(!r)stop(409,"We don't know that birthday code. Please check it against the email.");
  if(day&&day>r.until)stop(409,'That birthday code has ended.');
  if(await env.DB.prepare("SELECT 1 FROM orders WHERE id<>? AND status NOT IN ('draft','refunded') AND code=? LIMIT 1").bind(except,c).first())stop(409,'That birthday code has been used already.');
  return {code:c,pct:cfg.birthday_off,label:`birthday code, ${cfg.birthday_off}% off`,until:r.until};}
/* before the payment: is the order's own discount still free? Gives back the list's row if it was the first-order one */
export async function codeOk(env,o){if(!o.code)return null;if(o.pct){await birthday(env,o.code,o.id);return null;}return firstOrder(env,o.code,o.id);}
/* this month's and next month's birthdays. 400 a day is far more than the list needs, and keeps the free plan's limits */
async function makeCodes(env,t){
  const [y,m]=today(env).split('-').map(Number);let made=0;
  for(const [Y,M] of [[y,m],m<12?[y,m+1]:[y+1,1]]){const ym=`${Y}-${String(M).padStart(2,'0')}`,until=`${ym}-${new Date(Date.UTC(Y,M,0)).getUTCDate()}`;
    const l=(await env.DB.prepare('SELECT code FROM list l WHERE gone IS NULL AND months LIKE ? AND NOT EXISTS (SELECT 1 FROM birthdays b WHERE b.list=l.code AND b.until=?) LIMIT 200').bind(`%,${M},%`,until).all()).results;if(!l.length)continue;
    await env.DB.batch(await Promise.all(l.map(async r=>env.DB.prepare('INSERT OR IGNORE INTO birthdays (code,list,until,made) VALUES (?,?,?,?)').bind(await birthdayCode(env,r.code,ym),r.code,until,t))));made+=l.length;}
  if(made)await alarm(env,'Birthday codes to send','Some people on the email list have a child with a birthday soon. Their codes are under Email list.');}
/* orders.html: these codes have been emailed */
export async function listSent(env,req){const b=await req.json().catch(()=>({}))||{},l=(Array.isArray(b.codes)?b.codes:[]).filter(c=>CODE.test(c)).slice(0,500);
  if(l.length)await env.DB.batch(l.map(c=>env.DB.prepare('UPDATE birthdays SET sent=? WHERE code=? AND sent IS NULL').bind(now(),c)));return json({ok:true});}

/* p = what comes after /api/list/ */
export async function list(env,req,p){
  if(!p.length&&req.method==='POST')return join(env,req);
  if(p[0]==='leave'&&req.method==='POST'){const b=await req.json().catch(()=>({}))||{};
    if(!str(b.code,24)||!await same(b.key||'',await leaveKey(env,b.code)))stop(404,"This link doesn't work. Please write to us and we take you off the list.");
    await env.DB.prepare('UPDATE list SET gone=? WHERE code=? AND gone IS NULL').bind(now(),b.code).run();return json({ok:true});}
  if(p[0]==='code'&&req.method==='POST'){const b=await req.json().catch(()=>({}))||{},r=await birthday(env,b.code,'',today(env,b.day));return json({code:r.code,until:r.until});}
  stop(404,'Not there.');}
/* for orders.html: everybody who may be written to, each with their own link to unsubscribe */
export async function listRows(env){const day=today(env),[l,c]=(await env.DB.batch([env.DB.prepare('SELECT code,email,at,months FROM list WHERE gone IS NULL ORDER BY at DESC'),env.DB.prepare('SELECT code,list,until,sent FROM birthdays WHERE until>=? AND sent IS NULL ORDER BY until').bind(day)])).map(r=>r.results);
  return json(await Promise.all(l.map(async({code,email,at,months})=>({email,at,months:months.split(',').filter(Boolean).map(Number),leave:`${env.SITE}/leave.html#${code}.${await leaveKey(env,code)}`,
    codes:c.filter(x=>x.list===code).map(x=>({code:x.code,until:x.until,link:`${env.SITE}/?code=${x.code}`}))}))));}
export async function listDaily(env,t){await env.DB.batch([env.DB.prepare('DELETE FROM birthdays WHERE made<? OR list IN (SELECT code FROM list WHERE gone<?)').bind(t-400*DAY,t-30*DAY),env.DB.prepare('DELETE FROM list WHERE gone<?').bind(t-30*DAY),env.DB.prepare("UPDATE list SET who='' WHERE at<? AND who<>''").bind(t-2*DAY)]);if(env.ORDER_KEY)await makeCodes(env,t);}
