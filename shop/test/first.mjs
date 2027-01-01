// The email list and $10 off a first order, with a pretend Stripe. node test/first.mjs
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import {build} from 'esbuild';import fs from 'fs';import path from 'path';import {server,state} from './pretend.mjs';
const here=path.join(import.meta.dirname,'..'),b=await build({entryPoints:[path.join(here,'src/worker.js')],bundle:true,format:'esm',write:false,loader:{'.json':'json'}});
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};
await new Promise(r=>server.listen(0,r));const base=`http://127.0.0.1:${server.address().port}`,SITE='https://shop.test';
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:b.outputFiles[0].text,compatibilityDate:'2026-12-01',d1Databases:['DB'],r2Buckets:['FILES'],bindings:{SITE,TAX:'on',TAX_HOME:JSON.stringify({city:'Fresno',city_rate:.0835,county:'Fresno',county_rate:.07975}),CODES:'on',MAIL_FROM:'',OWNER_MAIL:'',CUSTOMER_MAIL:'off',MODE:'demo',ORDER_KEY:'k'.repeat(32),ADMIN_KEY:'admin-key',STRIPE_KEY:'sk_test_1',STRIPE_API:base,CDTFA_API:base}}));
const db=await mf.getD1Database('DB'),sql=fs.readdirSync(path.join(here,'migrations')).sort().map(f=>fs.readFileSync(path.join(here,'migrations',f),'utf8')).join('\n').replace(/--.*$/gm,'');for(const s of sql.split(';').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean))await db.prepare(s).run();
const call=async(m,p,{body,key,h}={})=>{const r=await mf.dispatchFetch(SITE+'/api/'+p,{method:m,headers:{...(key?{authorization:'Bearer '+key}:{}),...h},body:body===undefined?undefined:JSON.stringify(body)});return {s:r.status,j:await r.json().catch(()=>null)};};
const ann={name:'Ann Lee',line1:'1 Main St',line2:'',city:'Fresno',state:'CA',zip:'93650'},item=(more={})=>({book:'keys-asleep',title:'T',lang:'en',copies:1,answers:{Kid:'Nora'},...more});
const start=async(first,items=[item()])=>{await db.prepare("UPDATE orders SET who='x'").run();return call('POST','orders',{body:{adult:true,to:ann,first,files:[],items}});},join=(email,ip='1.1.1.1')=>call('POST','list',{body:{email},h:{'cf-connecting-ip':ip}});
const line=()=>new URLSearchParams(state.asked.filter(x=>x.p==='/v1/checkout/sessions'&&x.m==='POST').at(-1).s),pay=o=>call('POST',`orders/${o.id}/pay`,{key:o.token});
const settle=async(o,email)=>{const s=Object.values(state.sessions).find(x=>x.client_reference_id===o.id);Object.assign(s,{status:'complete',payment_status:'paid'});s.customer_details={...s.customer_details,email};return (await call('GET','orders/'+o.id,{key:o.token})).j;};
/* joining */
for(const e of ['','x','a@b','a b@c.de',5])ok((await join(e)).s===400,'refused: '+e);
const A=(await join('Ann.Lee@gmail.com')).j;ok(/^[0-9a-f]{24}$/.test(A.code),'joined');ok((await join('annlee+books@gmail.com')).j.code===A.code,'the same person, written differently');
ok((await call('POST','list',{body:{email:'bot@example.com',website:'x'}})).s===200&&(await call('GET','admin/list',{key:'admin-key'})).j.length===1,'a machine is not on the list');
ok((await call('GET','admin/list')).s===401,'the list is locked');
let s=0;for(let i=0;i<7;i++)s=(await join(`p${i}@example.com`,'9.9.9.9')).s;ok(s===429,'floods are stopped');
/* the price */
ok((await start('0'.repeat(24))).s===409,'a made-up code');
let o=(await start(A.code)).j;ok(o.subtotal===3799&&o.shipping===690,'one book $37.99 '+JSON.stringify(o));
o=(await start(A.code,[item({copies:2})])).j;ok(o.subtotal===3799+3799&&o.shipping===0,'two books: after the $10, and still shipped free '+JSON.stringify(o));
o=(await start(A.code,[{...item(),book:'coach-soccer',fam:2}])).j;ok(o.subtotal===2990+2*2999&&o.shipping===0,'it comes off the coach\'s copy '+JSON.stringify(o));
/* the payment */
o=(await start(A.code)).j;const late=(await start(A.code)).j;ok((await pay(o)).s===200,'pays');let f=line();
ok(f.get('line_items[0][price_data][unit_amount]')==='3799'&&f.get('customer_email')==='annlee+books@gmail.com'&&f.get('allow_promotion_codes')==='false'&&f.get('line_items[0][price_data][product_data][name]').endsWith('$10 off your first order'),'what Stripe is told '+f);
let v=await settle(o,'annlee+books@gmail.com');ok(v.status==='paid'&&v.tax===317&&v.paid===3799+690+317&&v.off===1000,'tax on the lower price '+JSON.stringify(v));
/* only once */
ok((await start(A.code)).s===409,'a second order is refused');ok((await pay(late)).s===409,'also one that was started before');
await join('ann.lee@gmail.com');ok((await start(A.code)).s===409,'joining again changes nothing');
const B=(await join('bo@example.com')).j;o=(await start()).j;await pay(o);f=line();ok(f.get('line_items[0][price_data][unit_amount]')==='4799'&&!f.has('customer_email')&&f.get('allow_promotion_codes')==='true','without it, the normal price');await settle(o,'Bo@Example.com');ok((await start(B.code)).s===409,'somebody who ordered before they joined');
await db.prepare("UPDATE orders SET status='refunded' WHERE id=?").bind(o.id).run();ok((await start(B.code)).s===200,'a refunded order was not a first order');
/* unsubscribing */
const me=(await call('GET','admin/list',{key:'admin-key'})).j.find(x=>x.email==='bo@example.com'),[code,key]=me.leave.split('#')[1].split('.');
ok((await call('POST','list/leave',{body:{code,key:'0'.repeat(32)}})).s===404,'a guessed link');ok((await call('POST','list/leave',{body:{code,key}})).s===200&&!(await call('GET','admin/list',{key:'admin-key'})).j.some(x=>x.email==='bo@example.com'),'off the list');
await db.prepare('UPDATE list SET gone=gone-31*864e5 WHERE code=?').bind(code).run();const w=await mf.getWorker();await w.scheduled({cron:'17 9 * * *'});ok(!await db.prepare('SELECT 1 FROM list WHERE code=?').bind(code).first(),'and deleted after 30 days');
await mf.dispose();server.close();console.log(`${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
