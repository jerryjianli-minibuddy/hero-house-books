// The account behind the icon in the header: sign in with Google, see past orders, log out, delete it. Buying works without one.
// It keeps Google's number for the person, their email and first name (migrations/0004_accounts.sql), and never a book, a photo or a child's name.
// On once GOOGLE_ID and GOOGLE_SECRET are set. In the demo shop without them there is a pretend sign-in, which only sees orders made or added while using it.
import {DAY,now,json,stop,hmac,same,live} from './lib.js';

const STAY=90*DAY,UNUSED=730*DAY,SECURE='Path=/; Secure; SameSite=Lax';
const google=env=>!!(env.GOOGLE_ID&&env.GOOGLE_SECRET),pretend=env=>!live(env)&&!google(env);
export const random=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('');
export const cookie=(req,k)=>{for(const c of (req.headers.get('cookie')||'').split(/; */)){const i=c.indexOf('=');if(c.slice(0,i)===k)return c.slice(i+1);}return '';};
const hashOf=(env,t)=>hmac(env.ORDER_KEY,'login:'+t);
const backTo=env=>env.SITE+'/api/account/back';
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/* hh-in holds nothing. It only lets the header say "Your account" instead of "Sign in" */
const keep=(r,t)=>{const s=t?STAY/1000:0;r.headers.append('set-cookie',`__Host-hh=${t}; Max-Age=${s}; HttpOnly; ${SECURE}`);r.headers.append('set-cookie',`hh-in=${t?1:''}; Max-Age=${s}; ${SECURE}`);return r;};
const go=(to,cookies=[])=>{const h=new Headers({location:to,'cache-control':'no-store','referrer-policy':'no-referrer'});for(const c of cookies)h.append('set-cookie',c);return new Response(null,{status:302,headers:h});};

/* who is signed in, or null */
export async function whoIs(env,req){
  const t=cookie(req,'__Host-hh');if(!env.ORDER_KEY||!/^[0-9a-f]{64}$/.test(t))return null;
  return await env.DB.prepare('SELECT a.* FROM logins l JOIN accounts a ON a.id=l.account WHERE l.hash=? AND l.until>?').bind(await hashOf(env,t),now()).first();
}
async function enter(env,{sub,email,name}){
  const t=now(),token=random();
  await env.DB.prepare('INSERT INTO accounts (id,sub,email,name,created,seen) VALUES (?,?,?,?,?,?) ON CONFLICT(sub) DO UPDATE SET email=excluded.email,name=excluded.name,seen=excluded.seen').bind(random().slice(0,24),sub,email,name,t,t).run();
  const a=await env.DB.prepare('SELECT id FROM accounts WHERE sub=?').bind(sub).first();
  await env.DB.prepare('INSERT INTO logins VALUES (?,?,?)').bind(await hashOf(env,token),a.id,t+STAY).run();
  return token;
}
/* ---- Google: they press the button, choose an account on Google's page, and come back with a code only we can use ---- */
async function leave(env){
  if(!google(env))stop(404,'Not there.');
  const state=random(),nonce=random(),proof=random(),q=new URLSearchParams({client_id:env.GOOGLE_ID,response_type:'code',scope:'openid email profile',redirect_uri:backTo(env),state,nonce,prompt:'select_account',code_challenge_method:'S256',code_challenge:b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(proof)))});
  return go('https://accounts.google.com/o/oauth2/v2/auth?'+q,[`__Host-hh-go=${state}.${nonce}.${proof}; Max-Age=600; HttpOnly; ${SECURE}`]);
}
const part=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
async function arrive(env,req){
  if(!google(env))stop(404,'Not there.');
  const q=new URL(req.url).searchParams,[state,nonce,proof]=cookie(req,'__Host-hh-go').split('.'),gone=`__Host-hh-go=; Max-Age=0; HttpOnly; ${SECURE}`,no=why=>go(`${env.SITE}/account.html?sorry=${why}`,[gone]);
  if(q.get('error'))return no(q.get('error')==='access_denied'?'stopped':'again');
  if(!proof||!q.get('code')||!await same(q.get('state')||'',state))return no('again');
  try{
    const r=await fetch(env.GOOGLE_URL||'https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({code:q.get('code'),client_id:env.GOOGLE_ID,client_secret:env.GOOGLE_SECRET,redirect_uri:backTo(env),grant_type:'authorization_code',code_verifier:proof})});
    if(!r.ok)throw new Error('Google said '+r.status);
    /* it comes straight from Google over HTTPS in answer to our secret, so what is in it can be trusted once these fit */
    const c=part(String((await r.json()).id_token).split('.')[1]);
    if(!['https://accounts.google.com','accounts.google.com'].includes(c.iss)||c.aud!==env.GOOGLE_ID||!(c.exp*1000>now())||c.nonce!==nonce||!c.sub||typeof c.email!=='string')throw new Error('odd answer from Google');
    /* orders are found by email, so an address Google hasn't checked doesn't get in */
    if(c.email_verified!==true)return no('email');
    const out=keep(go(env.SITE+'/account.html',[gone]),await enter(env,{sub:'google:'+c.sub,email:c.email.slice(0,200),name:String(c.given_name||c.name||'').slice(0,60)}));return out;
  }catch(e){console.error('sign-in',e&&e.message);return no('again');}
}

/* the orders of an account: made while signed in, added by hand, or paid with the same email */
const orders=(env,a)=>env.DB.prepare("SELECT id,status,created,items FROM orders WHERE status!='draft' AND (account=? OR lower(email)=lower(?)) ORDER BY created DESC LIMIT 100").bind(a.id,a.email).all().then(r=>r.results);

export async function account(env,req,p,{getOrder,linkToken}){
  const m=req.method;
  if(p[0]==='google'&&m==='GET')return leave(env);
  if(p[0]==='back'&&m==='GET')return arrive(env,req);
  if(p[0]==='pretend'&&m==='POST'){if(!pretend(env))stop(404,'Not there.');const n=random().slice(0,12);
    if((await env.DB.prepare("SELECT count(*) n FROM accounts WHERE sub LIKE 'pretend:%'").first()).n>500)stop(429,'Too many people are trying this. Please come back tomorrow.');
    return keep(json({ok:true}),await enter(env,{sub:'pretend:'+n,email:`pretend-${n}@example.com`,name:'Sam'}));}
  const a=await whoIs(env,req);
  if(!p.length&&m==='GET'){
    if(!a){const r=json({in:false,google:google(env),pretend:pretend(env)});return cookie(req,'hh-in')?keep(r,''):r;}
    const list=await Promise.all((await orders(env,a)).map(async o=>({id:o.id,token:await linkToken(env,o.id),status:o.status,created:o.created,items:JSON.parse(o.items).map(i=>({title:i.title,copies:i.copies+(i.fam||0)}))})));
    return json({in:true,name:a.name,email:a.email,pretend:a.sub.startsWith('pretend:'),orders:list});}
  if(p[0]==='out'&&m==='POST'){const t=cookie(req,'__Host-hh');if(t)await env.DB.prepare('DELETE FROM logins WHERE hash=?').bind(await hashOf(env,t)).run();return keep(json({ok:true}),'');}
  if(!a)stop(401,'Please sign in first.');
  /* an order made on this device before signing in. Its private link is the proof */
  if(p[0]==='add'&&m==='POST'){const b=await req.json().catch(()=>null),l=b&&Array.isArray(b.orders)?b.orders.slice(0,30):[];let n=0;
    for(const x of l){const o=await getOrder(env,String(x&&x.id));if(!o||!await same(String(x.token),await linkToken(env,o.id)))continue;
      n+=(await env.DB.prepare("UPDATE orders SET account=? WHERE id=? AND (account IS NULL OR account=?)").bind(a.id,o.id,a.id).run()).meta.changes;}
    return json({ok:true,added:n});}
  if(!p.length&&m==='DELETE'){await forget(env,[a.id]);return keep(json({ok:true}),'');}
  stop(404,'Not there.');
}
/* the orders themselves stay: we need them to print, ship and do the taxes, and their private links go on working */
const forget=(env,ids)=>env.DB.batch(ids.flatMap(id=>[env.DB.prepare('UPDATE orders SET account=NULL WHERE account=?').bind(id),env.DB.prepare('DELETE FROM logins WHERE account=?').bind(id),env.DB.prepare('DELETE FROM accounts WHERE id=?').bind(id)]));
export async function accountsDaily(env,t){
  await env.DB.prepare('DELETE FROM logins WHERE until<?').bind(t).run();
  const old=(await env.DB.prepare("SELECT id FROM accounts WHERE seen<? OR (sub LIKE 'pretend:%' AND created<?) LIMIT 100").bind(t-UNUSED,t-7*DAY).all()).results.map(x=>x.id);
  if(old.length)await forget(env,old);return old.length;
}
