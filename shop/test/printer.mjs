// Sandbox payments, the owner's sign-in and the printer, against a pretend Stripe and a pretend RPI. node test/printer.mjs
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import {build} from 'esbuild';import fs from 'fs';import path from 'path';import {server,state} from './pretend.mjs';
const here=path.join(import.meta.dirname,'..'),b=await build({entryPoints:[path.join(here,'src/worker.js')],bundle:true,format:'esm',write:false,loader:{'.json':'json'}});
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};
await new Promise(r=>server.listen(0,r));const base=`http://127.0.0.1:${server.address().port}`,SITE='https://shop.test',PASS='a long password of Jian';
const make=async vars=>{const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:b.outputFiles[0].text,compatibilityDate:'2026-12-01',d1Databases:['DB'],r2Buckets:['FILES'],bindings:{SITE,TAX:'off',CODES:'on',MAIL_FROM:'',OWNER_MAIL:'',CUSTOMER_MAIL:'off',MODE:'demo',ORDER_KEY:'k'.repeat(32),ADMIN_KEY:'admin-key',STRIPE_API:base,RPI_API:base,RPI_AUTH:base,...vars}}));
  const db=await mf.getD1Database('DB'),sql=fs.readdirSync(path.join(here,'migrations')).sort().map(f=>fs.readFileSync(path.join(here,'migrations',f),'utf8')).join('\n').replace(/--.*$/gm,'');for(const s of sql.split(';').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean))await db.prepare(s).run();
  const call=async(m,p,{body,key,cookie,h}={})=>{const r=await mf.dispatchFetch(SITE+'/api/'+p,{method:m,headers:{...(key?{authorization:'Bearer '+key}:{}),...(cookie?{cookie}:{}),...h},body:body===undefined?undefined:body instanceof Uint8Array||typeof body==='string'?body:JSON.stringify(body)});const t=Buffer.from(await r.arrayBuffer());let j=null;try{j=JSON.parse(t.toString());}catch{}return {s:r.status,j,t:t.toString(),c:r.headers.get('set-cookie')||''};};
  const cron=async()=>{const w=await mf.getWorker();await w.scheduled({cron:'17 9 * * *'});};
  return {mf,db,call,cron};};
const order={adult:true,to:{name:'Ann Lee',line1:'1 Main St',line2:'',city:'Fresno',state:'CA',zip:'93650'},files:[],items:[{book:'keys-asleep',title:'Nora book',lang:'en',copies:2,answers:{Kid:'Nora'},send:[{n:1,name:'Grandma',line1:'2 Oak Ave',line2:'',city:'Reno',state:'NV',zip:'89501'}]}]};
const {mf,db,call,cron}=await make({STRIPE_KEY:'sk_test_1',RPI_TEST_ID:'test-id',RPI_TEST_SECRET:'test-secret',RPI_ID:'live-id',RPI_SECRET:'live-secret',OWNER_KEY:PASS}),ak='admin-key';
const start=async()=>{await db.prepare("UPDATE orders SET who='x'").run();const o=(await call('POST','orders',{body:order})).j;return {...o,A:'orders/'+o.id,B:'admin/'+o.id};},sess=()=>Object.values(state.sessions).at(-1),pay=()=>Object.assign(sess(),{status:'complete',payment_status:'paid'});
/* ---- Stripe's sandbox in the demo shop ---- */
let r=(await call('POST','admin/stripe',{key:ak}));ok(r.j.connected&&r.j.reports==='added'&&state.hooks[0].url===SITE+'/api/stripe/hook','Stripe knows where to report '+r.t);ok((await call('POST','admin/stripe',{key:ak})).j.reports==='was there'&&state.hooks.length===1,'only once');
let o=await start();r=await call('POST',o.A+'/pay',{key:o.token});ok(r.j.url.includes('/pay/cs_test_'),"Stripe's page");ok((await call('POST',o.A+'/demo-pay',{key:o.token})).s===404,'no pretend payment beside Stripe');
await call('POST',o.A+'/pay',{key:o.token});ok(Object.keys(state.sessions).length===1,'a second tap opens the same payment page');
ok((await call('GET',o.A,{key:o.token})).j.status==='draft','not paid yet');
state.events.evt_1={id:'evt_1',type:'checkout.session.completed',data:{object:{id:sess().id}}};
ok((await call('POST','stripe/hook',{body:{id:'evt_9',type:'checkout.session.completed',data:{object:{id:sess().id}}}})).s>=400,'an event Stripe never sent');ok((await call('POST','stripe/hook',{body:'x'})).s===400,'junk');
await call('POST','stripe/hook',{body:{id:'evt_1'}});ok((await call('GET',o.A,{key:o.token})).j.status==='draft','a message about an unpaid page changes nothing');
pay();await call('POST','stripe/hook',{body:{id:'evt_1'}});ok((await db.prepare('SELECT status FROM orders WHERE id=?').bind(o.id).first()).status==='paid',"Stripe's message marks it paid");
ok((await call('POST',o.A+'/pay',{key:o.token})).s===409,'no second payment');
{const q=await start();await call('POST',q.A+'/pay',{key:q.token});pay();ok((await call('GET',q.A,{key:q.token})).j.status==='paid','paid although the message never came');
 const w=await start();await call('POST',w.A+'/pay',{key:w.token});pay();await db.prepare('UPDATE orders SET created=created-9*864e5,updated=updated-9*864e5 WHERE id=?').bind(w.id).run();
 const open=await start();await call('POST',open.A+'/pay',{key:open.token});await db.prepare('UPDATE orders SET created=created-4*864e5,updated=updated-864e5 WHERE id=?').bind(open.id).run();
 const gone=await start();await call('POST',gone.A+'/pay',{key:gone.token});sess().status='expired';await db.prepare('UPDATE orders SET created=created-4*864e5,updated=updated-2*864e5 WHERE id=?').bind(gone.id).run();
 await cron();const st=async id=>(await db.prepare('SELECT status FROM orders WHERE id=?').bind(id).first())?.status;ok(await st(w.id)==='paid','the daily job finds a forgotten payment');ok(await st(open.id)==='draft','an open payment page keeps its order');ok(!await st(gone.id),'an expired one goes');
 state.sessions.cs_test_x={...sess(),id:'cs_test_x',client_reference_id:o.id,payment_status:'paid',amount_subtotal:6998,payment_intent:'pi_x'};state.events.evt_2={id:'evt_2',type:'checkout.session.completed',data:{object:{id:'cs_test_x'}}};await call('POST','stripe/hook',{body:{id:'evt_2'}});await call('POST','stripe/hook',{body:{id:'evt_2'}});
 state.refunds.push({id:'re_5',payment_intent:(await db.prepare('SELECT payment FROM orders WHERE id=?').bind(o.id).first()).payment,amount:500,status:'succeeded',created:Math.floor(Date.now()/1000),metadata:{}});
 state.events.evt_3={id:'evt_3',type:'charge.refunded',data:{object:{refunded:false,amount_refunded:500,payment_intent:(await db.prepare('SELECT payment FROM orders WHERE id=?').bind(o.id).first()).payment}}};await call('POST','stripe/hook',{body:{id:'evt_3'}});
 const log=(await call('GET',o.B,{key:ak})).j.log.map(l=>l.what);ok(log.filter(x=>x.startsWith('paid a second time')).length===1,'a double payment is noted once '+log);ok(log.some(x=>x.includes('$5.00')),'a part refund is noted');}
/* ---- the owner's door ---- */
ok((await call('GET','admin')).s===401,'locked');ok((await call('POST','owner/in',{body:{key:'nope'}})).s===401,'wrong password');
r=await call('POST','owner/in',{body:{key:PASS+' '}});const cookie=r.c.split(';')[0];ok(r.s===200&&/HttpOnly/.test(r.c)&&/Secure/.test(r.c)&&/SameSite=Strict/.test(r.c)&&!r.c.includes(PASS),'signed in '+r.t);
ok((await call('GET','admin',{cookie})).j.length>=1,'the list opens');ok((await call('GET','admin',{cookie:cookie.slice(0,-1)+'x'})).s===401,'a made-up cookie');ok((await call('POST','admin/stripe',{cookie,h:{origin:'https://evil.test'}})).s===403,'another site');
ok((await call('GET','account',{cookie})).j?.in!==true,"the owner's cookie is no customer account");
/* ---- the printer ---- */
const B=o.B+'/printer',S=(c,p,body,m)=>call(m||(body?'POST':'GET'),B+p,{...c,body}),J={cookie},K={key:ak};
const rows=async()=>(await call('GET',B,J)).j.boxes,jpg=new Uint8Array(200);jpg.set([0xff,0xd8,0xff,0xe0]);
ok((await S(J,'/price')).s===409,'no price before the yes');
for(const x of ['1-cover.pdf?pages=1','1-interior.pdf?pages=36'])ok((await call('PUT',`${o.B}/print/${x}`,{...K,body:'%PDF-'+x})).s===200,'file up '+x);
await call('PUT',o.B+'/proof/1',{...K,body:jpg});await call('POST',o.B+'/status',{...K,body:{to:'proof',pages:1}});ok((await S(J,'/send',{total:1})).s===409,'no print before the yes');
ok((await call('PUT',o.B+'/print/1-cover.pdf?pages=1',{...K,body:'other'})).s===409,'files are fixed while the customer looks');
await call('POST',o.A+'/answer',{key:o.token,body:{yes:true,rev:1}});
await call('PUT',o.B+'/print/1-cover.pdf?pages=1',{...K,body:'other'});ok(await (await (await mf.getR2Bucket('FILES')).get(o.id+'/print/1-cover.pdf')).text()==='%PDF-1-cover.pdf?pages=1','and after the yes');
/* a new address */
const to={box:1,name:'Ann Lee',line1:'5 New St',line2:'',city:'Fresno',state:'ca',zip:'93650',email:'new@example.com',phone:''};
ok((await call('POST',o.B+'/address',{...J,body:{...to,zip:'1'}})).s===400&&(await call('POST',o.B+'/address',{...J,body:{...to,email:'x'}})).s===400,'odd address refused');ok((await call('POST',o.B+'/address',{...J,body:to})).s===200&&(await call('POST',o.B+'/address',{...J,body:{...to,box:2,name:'Gran',line1:'7 Elm'}})).s===200,'address changed');
{const d=(await call('GET',o.B,J)).j;ok(d.boxes[0].to.line1==='5 New St'&&d.boxes[1].to.line1==='7 Elm'&&d.items[0].send[0].n===1&&d.email==='new@example.com','both boxes '+JSON.stringify(d.boxes));}
let q=(await S(J,'/price')).j;ok(q.test&&q.boxes.length===2&&q.total===2*(1432+699+110),'price '+JSON.stringify(q));
ok((await S(K,'/send',{total:q.total})).s===403,"a script can't approve a print");ok((await S({},'/send',{total:q.total})).s===401,'nor a stranger');ok((await S(J,'/send',{total:q.total-1})).s===409,'a price nobody saw');ok(!Object.keys(state.orders).length,'nothing sent so far');
state.refuse='Bad postal';r=await S(J,'/send',{total:q.total});ok(r.s===502&&r.j.error.includes('Bad postal'),'the printer says no '+r.t);ok((await rows()).every(x=>x.status==='FAILED')&&(await call('GET',o.B,J)).j.status==='approved','still ours to fix');state.refuse=null;
state.down=true;const two=await Promise.all([S(J,'/send',{total:q.total}),S(J,'/send',{total:q.total})]);ok(two.filter(x=>x.s===200).length===1&&Object.keys(state.orders).length===2,'two taps print once '+two.map(x=>x.s+x.t));
const ids=Object.keys(state.orders),B1=state.orders[ids.find(x=>x.includes('-1-'))].body;ok(ids.every(x=>x.endsWith('-2t')&&x.length<=40),'test numbers '+ids);
ok(B1.destination.address1==='5 New St'&&B1.destination.email==='hi@chimneybooks.com'&&!JSON.stringify(state.orders).includes('Nora')&&!JSON.stringify(state.orders).includes('example.com'),"RPI sees no child's name in the order and no customer email");
ok((await call('GET',B1.orderItems[0].product.gutsUrl.split('/api/')[1])).t.startsWith('%PDF-1-interior'),'RPI can fetch the pages');
ok(state.asked.filter(x=>x.p.startsWith('/oauth2')).every(x=>Buffer.from(x.h.authorization.slice(6),'base64').toString()==='test-id:test-secret'),'the demo shop never uses the live credential');ok(state.passes===1,'one pass for many questions '+state.passes);
ok((await call('GET',o.A,{key:o.token})).j.status==='printing','the customer sees it is printing');ok((await call('POST',o.B+'/address',{...J,body:to})).s===409,'too late for a new address');ok((await S(J,'/send',{total:q.total})).s===409,'nothing left to send');
ok((await rows()).some(x=>x.status==='SENDING'),'one answer got lost');await S(J,'/ask',{});ok((await rows()).every(x=>x.status==='RECEIVED'),'and is found again');state.pass='ended';ok((await S(K,'/ask',{})).s===200&&state.passes===2,'a pass that ended is replaced '+state.passes);
const w1=state.orders[ids[0]],hookOf=x=>state.orders[x].body.webhookUrl.split('/api/')[1];w1.status='FAILED';w1.bad='The cover is too small';
ok((await call('POST',hookOf(ids[0]).replace(/key=./,'key=z'),{body:{}})).s===404,'a forged message');await call('POST',hookOf(ids[0]),{body:{data:{status:'SHIPPED'}}});r=(await rows()).find(x=>x.id===ids[0]);ok(r.status==='FAILED'&&r.problem==='The cover is too small','we ask RPI instead of believing the message');
q=(await S(J,'/price')).j;ok(q.boxes.length===1,'only the refused box goes again');ok((await S(J,'/send',{total:q.total})).s===200&&Object.keys(state.orders).length===3,'sent again');
const id3=Object.keys(state.orders).at(-1);ok((await S(K,'/cancel',{})).s===403,"a script can't cancel");
state.orders[ids[1]].status='SHIPPED';await call('POST',hookOf(ids[1]),{body:{}});ok((await call('GET',o.A,{key:o.token})).j.status==='printing','one box of two shipped');
state.orders[id3].status='SHIPPED';await cron();r=(await call('GET',o.A,{key:o.token})).j;ok(r.status==='shipped'&&r.tracking.split('\n').length===2,'shipped, found by the daily job '+r.tracking);ok((await (await mf.getR2Bucket('FILES')).list({prefix:o.id+'/print/'})).objects.length===2,'print files kept for a second copy');
/* signing out, wrong passwords */
await call('POST','owner/out',{cookie});ok((await call('GET','admin',{cookie})).s===401,'signed out');let s;for(let i=0;i<9;i++)s=(await call('POST','owner/in',{body:{key:'x'+i}})).s;ok(s===429&&(await call('POST','owner/in',{body:{key:PASS}})).s===429,'guessing is stopped');ok((await call('POST','owner/in',{body:{key:PASS},h:{'cf-connecting-ip':'8.8.8.8'}})).s===200,'but not for Jian elsewhere');
await mf.dispose();
{const x=await make({STRIPE_KEY:'sk_live_1',RPI_ID:'live-id',RPI_SECRET:'live-secret',OWNER_KEY:'short'});const o=(await x.call('POST','orders',{body:order})).j;ok((await x.call('POST',`orders/${o.id}/pay`,{key:o.token})).j.url.includes('pay=demo'),'a live key does nothing in the demo shop');ok((await x.call('POST','admin/stripe',{key:ak})).j.connected===false,'and says so');ok((await x.call('POST','owner/in',{body:{key:'short'}})).s===503,'a short password opens nothing');await x.call('POST',`orders/${o.id}/demo-pay`,{key:o.token});ok((await x.call('GET',`admin/${o.id}/printer`,{key:ak})).j.on===false,'the live printer key does nothing either');await x.mf.dispose();
 const w=await make({RPI_TEST_ID:'live-id',RPI_TEST_SECRET:'live-secret',RPI_ID:'live-id',RPI_SECRET:'live-secret'});ok((await w.call('GET','admin/keys',{key:ak})).j.printer.state.includes('both names'),'one credential under both names is refused');await w.mf.dispose();
 const y=await make({MODE:'live',STRIPE_KEY:'sk_test_1',STRIPE_HOOK:'w'});ok((await y.call('POST','orders',{body:order})).s===503,'a sandbox key opens no live shop');await y.mf.dispose();}
server.close();console.log(`printer: ${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
