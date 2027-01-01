// Sales by date and birthday codes, with a pretend Stripe. node test/sales.mjs
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import {build} from 'esbuild';import fs from 'fs';import path from 'path';import {server,state} from './pretend.mjs';
const here=path.join(import.meta.dirname,'..'),b=await build({entryPoints:[path.join(here,'src/worker.js')],bundle:true,format:'esm',write:false,loader:{'.json':'json'}});
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};
await new Promise(r=>server.listen(0,r));const base=`http://127.0.0.1:${server.address().port}`,SITE='https://shop.test';
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:b.outputFiles[0].text,compatibilityDate:'2026-12-01',d1Databases:['DB'],r2Buckets:['FILES'],bindings:{SITE,TAX:'on',TAX_HOME:JSON.stringify({city:'Fresno',city_rate:.0835,county:'Fresno',county_rate:.07975}),CODES:'on',MAIL_FROM:'',OWNER_MAIL:'',CUSTOMER_MAIL:'off',MODE:'demo',ORDER_KEY:'k'.repeat(32),ADMIN_KEY:'admin-key',STRIPE_KEY:'sk_test_1',STRIPE_API:base,CDTFA_API:base}}));
const db=await mf.getD1Database('DB'),sql=fs.readdirSync(path.join(here,'migrations')).sort().map(f=>fs.readFileSync(path.join(here,'migrations',f),'utf8')).join('\n').replace(/--.*$/gm,'');for(const s of sql.split(';').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean))await db.prepare(s).run();
const call=async(m,p,{body,key,h}={})=>{const r=await mf.dispatchFetch(SITE+'/api/'+p,{method:m,headers:{...(key?{authorization:'Bearer '+key}:{}),...h},body:body===undefined?undefined:JSON.stringify(body)});return {s:r.status,j:await r.json().catch(()=>null)};};
const ann={name:'Ann Lee',line1:'1 Main St',line2:'',city:'Fresno',state:'CA',zip:'93650'},item=(more={})=>({book:'keys-asleep',title:'T',lang:'en',copies:1,answers:{Kid:'Nora'},...more});
const start=async(items=[item()],more={})=>{await db.prepare("UPDATE orders SET who='x'").run();return call('POST','orders',{body:{adult:true,to:ann,files:[],items,...more}});},join=(email,months,ip='1.1.1.1')=>call('POST','list',{body:{email,months},h:{'cf-connecting-ip':ip}});
const line=()=>new URLSearchParams(state.asked.filter(x=>x.p==='/v1/checkout/sessions'&&x.m==='POST').at(-1).s),pay=o=>call('POST',`orders/${o.id}/pay`,{key:o.token});
const settle=async(o,email)=>{const s=Object.values(state.sessions).find(x=>x.client_reference_id===o.id);Object.assign(s,{status:'complete',payment_status:'paid'});s.customer_details={...s.customer_details,email};return (await call('GET','orders/'+o.id,{key:o.token})).j;};
const cfg=JSON.parse(fs.readFileSync(path.join(here,'config.json'),'utf8')),D=86400000;
/* the dates: none touch, and $47.99 stays the usual price (Cal. B&P 17501) */
const days=cfg.sales.flatMap(s=>{const l=[];for(let t=Date.parse(s.from);t<=Date.parse(s.to);t+=D)l.push(t);return l;});
ok(new Set(days).size===days.length,'no two sales on one day');ok(days.every(t=>days.filter(x=>x>=t&&x<t+90*D).length<=15),'at most 15 sale days in any 90');
/* the price of the day, and the edges */
const on=async(day,items,more)=>(await start(items,{day,...more})).j;
for(const [day,want] of [['2027-04-11',4799],['2027-04-12',3599],['2027-04-18',3599],['2027-04-19',4799],['2027-05-28',3839],['2027-11-29',3599],['2027-12-29',3839],['2027-12-30',4799]]){const o=await on(day);ok(o.subtotal===want&&o.shipping===690,`${day} ${JSON.stringify(o)}`);}
let o=await on('2027-04-13',[item({copies:2})]);ok(o.subtotal===3599+2599&&o.shipping===0,'two books: $10 off the second too, still shipped free '+JSON.stringify(o));
o=await on('2027-04-13',[item({book:'coach-soccer'})]);ok(o.subtotal===3990,'coach books stay out');
o=await on('2027-04-13',[item({book:'coach-soccer'}),item()]);ok(o.subtotal===3599+2990&&o.shipping===0,'a mixed order '+JSON.stringify(o));
/* what Stripe is told, and the tax */
o=await on('2027-04-13');ok((await pay(o)).s===200,'pays');let f=line();ok(f.get('line_items[0][price_data][unit_amount]')==='3599'&&/Mother's Day sale, 25% off$/.test(f.get('line_items[0][price_data][product_data][name]'))&&f.get('allow_promotion_codes')==='false'&&!f.has('customer_email'),'Stripe '+f);
let v=await settle(o,'x@example.com');ok(v.status==='paid'&&v.paid===3599+690+Math.round(3599*.0835),'paid '+JSON.stringify(v));
/* with the $10 for a first order: the bigger one wins, and the other isn't used up */
const A=(await join('ann@example.com',[3,3,99,'x',1])).j;
o=await on('2027-05-29',undefined,{first:A.code});ok(o.subtotal===3799,'20% is less than $10 on one book');o=await on('2027-05-29',[item({copies:2})],{first:A.code});ok(o.subtotal===3839+2839,'but more on two');
o=await on('2027-04-13',undefined,{first:A.code});ok(o.subtotal===3599&&(await db.prepare('SELECT code FROM orders WHERE id=?').bind(o.id).first()).code===null,'25% is more, and her code stays free');
/* birthday codes */
const rows=async()=>(await call('GET','admin/list',{key:'admin-key'})).j,w=await mf.getWorker(),makeDay=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date()),m0=+makeDay.slice(5,7),m1=m0%12+1,far=(m0+5)%12+1;
ok((await rows())[0].months.join()==='1,3','months kept clean '+JSON.stringify(await rows()));
await join('bo@example.com',[m1,m0,far]);await join('bo@example.com',[far]);await join('cy@example.com',[m1]);await w.scheduled({cron:'17 9 * * *'});await w.scheduled({cron:'17 9 * * *'});
let bo=(await rows()).find(x=>x.email==='bo@example.com');ok(bo.months.length===3&&bo.codes.length===2&&bo.codes.every(c=>/^B[A-Z2-9]{9}$/.test(c.code)&&c.link.endsWith('?code='+c.code)),'a code for this month and next, once '+JSON.stringify(bo));
const last=new Date(Date.UTC(+makeDay.slice(0,4),m0,0)).toJSON().slice(0,10);ok(bo.codes[0].until===last,'good until the month ends '+bo.codes[0].until);
ok((await db.prepare("SELECT count(*) n FROM alerts WHERE subject='Birthday codes to send'").first()).n===1,'Jian is told');
const [c1,c2]=bo.codes.map(c=>c.code),ask=(code,day)=>call('POST','list/code',{body:{code,day}});
ok((await ask(' '+c1.toLowerCase()+' ')).j.code===c1,'typed in small letters');ok((await ask('BAAAAAAAAA')).s===409&&(await ask(5)).s===409,'made up');ok((await ask(c1,'2099-01-01')).s===409,'ended');
const good=c1,day=bo.codes[0].until;
const sale=cfg.sales.find(s=>s.from<=day&&day<=s.to);
if(!sale){o=await on(day,undefined,{code:good});const o2=await on(day,undefined,{code:good});ok(o.subtotal===3839,'20% off '+JSON.stringify(o));ok((await pay(o)).s===200&&/birthday code, 20% off/.test(line().get('line_items[0][price_data][product_data][name]')),'Stripe');await settle(o,'bo@example.com');
  ok((await start(undefined,{day,code:good})).s===409&&(await pay(o2)).s===409,'works once');await db.prepare("UPDATE orders SET status='refunded' WHERE id=?").bind(o.id).run();ok((await start(undefined,{day,code:good})).s===200,'a refund gives it back');
  o=await on(day,[item({book:'coach-soccer'})],{code:good});ok(o.subtotal===3990&&(await db.prepare('SELECT code FROM orders WHERE id=?').bind(o.id).first()).code===null,'not for coach books, and not used up');}
ok((await call('POST','admin/list/sent',{key:'admin-key',body:{codes:[c1,c2,'x']}})).s===200,'marked as sent');bo=(await rows()).find(x=>x.email==='bo@example.com');ok(!bo.codes.length,'no longer on the list to send');ok((await call('POST','admin/list/sent',{body:{codes:[c1]}})).s===401,'locked');
/* the live shop has its own clock */
const src=await build({stdin:{contents:"export * from './src/offers.js'",resolveDir:here},bundle:true,format:'esm',write:false,loader:{'.json':'json'}}),off=await import('data:text/javascript,'+encodeURIComponent(src.outputFiles[0].text));
ok(off.today({MODE:'live'},'2027-04-13')===makeDay&&off.today({MODE:'demo'},'2027-04-13')==='2027-04-13','nobody picks the day in the live shop');
await mf.dispose();server.close();console.log(`${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
