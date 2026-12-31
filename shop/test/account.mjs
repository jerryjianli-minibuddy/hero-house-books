// Signing in, with a pretend Google that checks what we send it. node test/account.mjs
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import {build} from 'esbuild';import http from 'http';import crypto from 'crypto';import fs from 'fs';import path from 'path';
const here=path.join(import.meta.dirname,'..'),b=await build({entryPoints:[path.join(here,'src/worker.js')],bundle:true,format:'esm',write:false,loader:{'.json':'json'}});
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};
const SITE='https://shop.test';let who={},asked=null,status=200;
const google=http.createServer((q,r)=>{let s='';q.on('data',d=>s+=d);q.on('end',()=>{asked=new URLSearchParams(s);r.statusCode=status;r.end(JSON.stringify({id_token:'x.'+Buffer.from(JSON.stringify(who)).toString('base64url')+'.x'}));});});await new Promise(r=>google.listen(0,r));
const make=async vars=>{const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:b.outputFiles[0].text,compatibilityDate:'2026-12-01',d1Databases:['DB'],r2Buckets:['FILES'],bindings:{SITE,ORDER_KEY:'k'.repeat(32),ADMIN_KEY:'a',CUSTOMER_MAIL:'off',...vars}}));
  const db=await mf.getD1Database('DB'),sql=fs.readdirSync(path.join(here,'migrations')).sort().map(f=>fs.readFileSync(path.join(here,'migrations',f),'utf8')).join('\n').replace(/--.*$/gm,'');for(const s of sql.split(';').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean))await db.prepare(s).run();
  /* a browser: keeps its cookies */
  const browser=()=>{const jar={};return {jar,go:async(m,p,{body,h}={})=>{const r=await mf.dispatchFetch(SITE+'/api/'+p,{method:m,redirect:'manual',headers:{cookie:Object.entries(jar).map(x=>x.join('=')).join('; '),...h},body:body?JSON.stringify(body):undefined});
    const set=r.headers.getSetCookie();for(const c of set){const [kv]=c.split(';'),i=kv.indexOf('=');if(/Max-Age=0/.test(c))delete jar[kv.slice(0,i)];else jar[kv.slice(0,i)]=kv.slice(i+1);}
    const t=await r.text();let j=null;try{j=JSON.parse(t);}catch{}return {s:r.status,j,to:r.headers.get('location')||'',set};}};};
  return {mf,db,browser};};
const item=t=>({book:'keys-asleep',title:t,lang:'en',copies:1,answers:{Kid:'Nora'}});
const buy=async(x,t)=>{const o=(await x.go('POST','orders',{body:{adult:true,to:{name:'Ann Lee',line1:'1 Main St',line2:'',city:'Fresno',state:'CA',zip:'93650'},items:[item(t)],files:[]}})).j;await x.go('POST',`orders/${o.id}/demo-pay`,{h:{authorization:'Bearer '+o.token}});return o;};
/* ---- Google ---- */
{const {mf,db,browser}=await make({MODE:'demo',GOOGLE_ID:'our-id',GOOGLE_SECRET:'our-secret',GOOGLE_URL:`http://localhost:${google.address().port}`});
  const signIn=async(x,person,twist={})=>{const r=await x.go('GET','account/google'),q=new URL(r.to).searchParams;who={iss:'https://accounts.google.com',aud:'our-id',exp:Date.now()/1e3+3600,nonce:q.get('nonce'),email_verified:true,given_name:'Ann',...person,...twist.claims};
    return {q,r:await x.go('GET',`account/back?code=c1&state=${twist.state??q.get('state')}`)};};
  const a=browser();let r=await a.go('GET','account');ok(r.j.in===false&&r.j.google&&!r.j.pretend,'signed out at first');
  const guest=await buy(a,'Guest book');
  let s=await signIn(a,{sub:'1',email:'ann@gmail.com'});
  ok(s.q.get('scope')==='openid email profile'&&s.q.get('redirect_uri')===SITE+'/api/account/back'&&s.q.get('client_id')==='our-id','what we ask Google for');
  ok(asked.get('client_secret')==='our-secret'&&crypto.createHash('sha256').update(asked.get('code_verifier')).digest('base64url')===s.q.get('code_challenge'),'the code comes with its proof');
  ok(s.r.s===302&&s.r.to===SITE+'/account.html'&&s.r.set.some(c=>/^__Host-hh=\w{64};.*HttpOnly.*Secure.*SameSite=Lax/.test(c)),'signed in');
  r=await a.go('GET','account');ok(r.j.in&&r.j.name==='Ann'&&r.j.email==='ann@gmail.com'&&!r.j.orders.length,'the account, no orders yet');
  ok((await a.go('POST','account/add',{body:{orders:[{id:guest.id,token:'0'.repeat(40)}]}})).j.added===0,'an order needs its private link');
  ok((await a.go('POST','account/add',{body:{orders:[{id:guest.id,token:guest.token}]}})).j.added===1,'a guest order is added');
  const mine=await buy(a,'Second book');r=await a.go('GET','account');ok(r.j.orders.length===2&&r.j.orders.some(o=>o.id===mine.id&&o.token===mine.token),'orders made while signed in');
  ok(!JSON.stringify(r.j).includes('Nora'),'no names from inside the book');
  /* another person sees nothing of it, and can't take it */
  const c=browser();await signIn(c,{sub:'2',email:'bob@gmail.com'});r=await c.go('GET','account');ok(r.j.in&&!r.j.orders.length,'somebody else sees nothing');
  ok((await c.go('POST','account/add',{body:{orders:[{id:guest.id,token:guest.token}]}})).j.added===0,'an order belongs to one account');
  await db.prepare("UPDATE orders SET email='Bob@Gmail.com' WHERE id=?").bind(mine.id).run();ok((await c.go('GET','account')).j.orders.length===1,'found by the email it was paid with');
  /* the same person on a second device, with a new email */
  const a2=browser();await signIn(a2,{sub:'1',email:'ann@new.com'});r=await a2.go('GET','account');ok(r.j.orders.length===2&&r.j.email==='ann@new.com'&&(await db.prepare('SELECT count(*) n FROM accounts').first()).n===2,'one account per person');
  const saved=JSON.stringify([(await db.prepare('SELECT * FROM accounts').all()).results,(await db.prepare('SELECT * FROM logins').all()).results]);ok(!saved.includes(a.jar['__Host-hh']),'the cookie is not in the database');
  /* everything that must not get in */
  for(const [t,twist] of [['a wrong state',{state:'nope'}],['for another site',{claims:{aud:'other'}}],['out of date',{claims:{exp:1}}],['another nonce',{claims:{nonce:'x'}}],['not from Google',{claims:{iss:'https://evil.example'}}],['unchecked email',{claims:{email_verified:false}}],['no email',{claims:{email:undefined}}]]){const x=browser(),y=await signIn(x,{sub:'9',email:'z@gmail.com'},twist);ok(/sorry=/.test(y.r.to)&&!x.jar['__Host-hh'],t);}
  status=400;const x=browser();ok(/sorry=again/.test((await signIn(x,{sub:'9',email:'z@gmail.com'})).r.to),'Google says no');status=200;
  ok(/sorry=again/.test((await browser().go('GET','account/back?code=c&state=')).to),'a link without a start');ok(/sorry=stopped/.test((await browser().go('GET','account/back?error=access_denied')).to),'stopped at Google');
  ok((await browser().go('POST','account/pretend')).s===404,'no pretending once Google is on');ok((await browser().go('DELETE','account')).s===401,'deleting needs signing in');
  ok((await a.go('POST','account/out',{h:{origin:'https://evil.example'}})).s===403,'not from another site');
  const old={...a.jar};await a.go('POST','account/out');ok(!a.jar['__Host-hh']&&!a.jar['hh-in']&&(await a.go('GET','account')).j.in===false,'logged out');
  Object.assign(a.jar,old);r=await a.go('GET','account');ok(r.j.in===false&&!a.jar['hh-in'],'the old cookie is worth nothing');ok((await a2.go('GET','account')).j.in,'the other device stays signed in');
  await a2.go('DELETE','account');ok((await db.prepare("SELECT count(*) n FROM accounts WHERE sub='google:1'").first()).n===0&&(await db.prepare('SELECT count(*) n FROM orders WHERE account IS NOT NULL').first()).n===0&&(await db.prepare('SELECT count(*) n FROM orders').first()).n===2,'deleted, the orders stay');
  ok((await a2.go('GET','orders/'+guest.id,{h:{authorization:'Bearer '+guest.token}})).s===200,'the private link still works');
  await db.prepare('UPDATE accounts SET seen=1').run();await db.prepare('UPDATE logins SET until=1').run();await (await mf.getWorker()).scheduled({cron:'17 9 * * *'});ok((await db.prepare('SELECT (SELECT count(*) FROM accounts)+(SELECT count(*) FROM logins) n').first()).n===0,'unused accounts are cleared');
  await mf.dispose();}
/* ---- the demo shop without Google, and a live one ---- */
{const {mf,browser}=await make({MODE:'demo'});const a=browser(),c=browser();ok((await a.go('GET','account')).j.pretend&&(await a.go('GET','account/google')).s===404,'pretend only');
  await buy(browser(),'Not mine');await a.go('POST','account/pretend');await buy(a,'Mine');await c.go('POST','account/pretend');
  ok((await a.go('GET','account')).j.orders.length===1&&(await c.go('GET','account')).j.orders.length===0,'pretend people see only their own');await mf.dispose();}
{const {mf,browser}=await make({MODE:'live',STRIPE_KEY:'x',STRIPE_HOOK:'x'}),a=browser();ok((await a.go('POST','account/pretend')).s===404&&(await a.go('GET','account')).j.pretend===false,'never in a live shop');await mf.dispose();}
google.close();console.log(`account: ${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
