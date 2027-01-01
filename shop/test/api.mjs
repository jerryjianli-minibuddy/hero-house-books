// The order service, start to finish, with a pretend Stripe that checks what we send it. node test/api.mjs
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import {build} from 'esbuild';import http from 'http';import crypto from 'crypto';import fs from 'fs';import path from 'path';
const here=path.join(import.meta.dirname,'..'),b=await build({entryPoints:[path.join(here,'src/worker.js')],bundle:true,format:'esm',write:false,loader:{'.json':'json'}});
const books=JSON.parse(fs.readFileSync(path.join(here,'src/books.json'))),cfg=JSON.parse(fs.readFileSync(path.join(here,'config.json')));
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};
/* ---- pretend Stripe ---- */
const sessions={};let asked=null,change=x=>x;
const stripe=http.createServer((q,r)=>{let s='';q.on('data',d=>s+=d);q.on('end',()=>{r.setHeader('content-type','application/json');
  if(q.method==='POST'){asked={h:q.headers,f:new URLSearchParams(s)};const id='cs_test_'+Object.keys(sessions).length,f=asked.f;let sub=0;for(let i=0;f.has(`line_items[${i}][quantity]`);i++)sub+=f.get(`line_items[${i}][quantity]`)*f.get(`line_items[${i}][price_data][unit_amount]`);
    const ship=+f.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]');sessions[id]={id,client_reference_id:f.get('client_reference_id'),payment_status:'paid',currency:'usd',amount_subtotal:sub,amount_total:sub+ship+300,total_details:{amount_tax:300},payment_intent:'pi_'+id,customer_details:{email:'a@example.com',name:'Ann',phone:'+15550100'},collected_information:{shipping_details:{name:'Ann Lee',address:{line1:'1 Main St',city:'Fresno',state:'CA',postal_code:'93650',country:'US'}}}};
    r.end(JSON.stringify({id,url:'https://checkout.stripe.com/c/'+id}));}
  else if(q.url.startsWith('/v1/refunds'))r.end(JSON.stringify({data:[]}));
  else{const x=sessions[q.url.split('/').pop()];r.statusCode=x?200:404;r.end(JSON.stringify(x?change({...x}):{error:{message:'none'}}));}});});
await new Promise(r=>stripe.listen(0,r));
const SITE='https://shop.test';
const make=async vars=>{const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:b.outputFiles[0].text,compatibilityDate:'2026-12-01',d1Databases:['DB'],r2Buckets:['FILES'],bindings:{SITE,TAX:'off',CODES:'on',MAIL_FROM:'',OWNER_MAIL:'',CUSTOMER_MAIL:'off',ORDER_KEY:'k'.repeat(32),ADMIN_KEY:'admin-key',...vars}}));
  const db=await mf.getD1Database('DB'),sql=fs.readdirSync(path.join(here,'migrations')).sort().map(f=>fs.readFileSync(path.join(here,'migrations',f),'utf8')).join('\n').replace(/--.*$/gm,'');for(const s of sql.split(';').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean))await db.prepare(s).run();
  const call=async(m,p,{body,key,h}={})=>{const r=await mf.dispatchFetch(SITE+'/api/'+p,{method:m,headers:{...(key?{authorization:'Bearer '+key}:{}),...h},body:body===undefined?undefined:body instanceof Uint8Array||typeof body==='string'?body:JSON.stringify(body)});const t=await r.arrayBuffer();let j=null;try{j=JSON.parse(Buffer.from(t).toString());}catch{}return {s:r.status,j,b:Buffer.from(t)};};
  return {mf,db,call};};
const jpg=(k=2000)=>{const a=new Uint8Array(k);a.set([0xff,0xd8,0xff,0xe0]);return a;};
const item=(book,more={})=>({book,title:'T',lang:'en',copies:1,answers:{Kid:'Nora'},...more}),order=(items,files=[])=>({adult:true,to:{name:'Ann Lee',line1:'1 Main St',line2:'',city:'Fresno',state:'CA',zip:'93650'},items,files});
/* ---- demo ---- */
{const {mf,db,call}=await make({MODE:'demo'});const P=async(items)=>{await db.prepare("UPDATE orders SET who='x'").run();return (await call('POST','orders',{body:order(items)})).j;};
  let r=await P([item('keys-asleep')]);ok(r.subtotal===4799&&r.shipping===690,'one book '+JSON.stringify(r));
  r=await P([item('keys-asleep',{copies:2})]);ok(r.subtotal===8598&&r.shipping===0,'two books');
  r=await P([item('keys-asleep'),item('fridge-gallery')]);ok(r.subtotal===5499+3799&&r.shipping===0,'dearest first');
  r=await P([item('keys-asleep',{copies:3})]);ok(r.subtotal===12397,'three books');
  /* an extra copy to another address: one more shipping each, also when the order ships free */
  const to=(more={})=>({n:1,name:'Grandma',line1:'2 Oak Ave',line2:'',city:'Reno',state:'NV',zip:'89501',...more}),two=(send,copies=2)=>item('keys-asleep',{copies,send});
  r=await P([two([to()])]);ok(r.subtotal===8598&&r.shipping===690,'free shipping plus one address '+JSON.stringify(r));
  r=await P([two([to(),to({line1:'9 Elm St'})],3)]);ok(r.shipping===1380,'two addresses');
  r=await P([two([to()]),item('goat-reason',{copies:2,send:[to({line1:' 2  oak ave',zip:'89501-1234'})]})]);ok(r.shipping===690,'two books to one address are one box');
  for(const [send,copies,why] of [[[to()],1,'no extra copy'],[[to({n:2})],2,'every copy sent away'],[[to({n:0})],2,'zero copies'],[[to({name:' '})],2,'no name'],[[to({state:'ZZ'})],2,'odd state'],[[to({zip:'123'})],2,'short ZIP'],[[to({line1:'x'.repeat(81)})],2,'long street'],['x',2,'not a list'],[[null],2,'empty address']])
    ok((await call('POST','orders',{body:order([two(send,copies)])})).s===400,'extra address refused: '+why);
  ok((await call('POST','orders',{body:{...order([item('keys-asleep')]),adult:false}})).s===400,'no consent');
  ok((await call('POST','orders',{body:order([item('night-shift')])})).s===400,'a book not on sale');
  ok((await call('POST','orders',{body:order([item('__proto__')])})).s===400,'odd book id');
  ok((await call('POST','orders',{body:order([item('keys-asleep',{copies:-1})])})).s===400,'minus one copies');
  ok((await call('POST','orders',{body:order([item('keys-asleep',{copies:1.5})])})).s===400,'half a copy');
  ok((await call('POST','orders',{body:order([{...item('keys-asleep'),price:1}])})).j.subtotal===4799,'a price from the browser is ignored');
  ok((await call('POST','orders',{body:order([item('keys-asleep')],[{k:'0-../x',size:9}])})).s===400,'odd photo name');
  ok((await call('POST','orders',{body:'nope'})).s===400,'not json');
  ok((await call('POST','orders',{body:order([item('keys-asleep')]),h:{origin:'https://evil.test'}})).s===403,'another site');
  await db.prepare("UPDATE orders SET who='x'").run();
  const img=jpg(),o=(await call('POST','orders',{body:order([item('goat-reason',{copies:2,send:[to()],photos:{tree:{crop:{x:0,y:0,w:1,h:1}}},words:{ded:'Hi'}})],[{k:'0-p-tree',size:img.length}])})).j,key=o.token,A='orders/'+o.id;
  ok(/^CB-[A-Z0-9]{8}$/.test(o.id)&&/^[0-9a-f]{40}$/.test(key),'id and token');
  ok((await call('GET',A,{key:'0'.repeat(40)})).s===404,'wrong link');ok((await call('GET',A)).s===404,'no link');
  ok((await call('POST',A+'/pay',{key})).s===409,'pay before the photos');
  ok((await call('PUT',A+'/photos/0-p-tree',{key,body:new Uint8Array(2000)})).s===415,'not a picture');
  ok((await call('PUT',A+'/photos/0-p-tree',{key,body:jpg(2001)})).s===400,'wrong size');
  ok((await call('PUT',A+'/photos/0-other',{key,body:img})).s===404,'a photo nobody announced');
  ok((await call('PUT',A+'/photos/0-p-tree',{key,body:img})).s===200,'photo in');
  ok((await call('POST',A+'/pay',{key})).j.url.includes('pay=demo'),'demo pay page');
  ok((await call('POST',A+'/answer',{key,body:{yes:true,rev:0}})).s===409,'yes before there are pages');
  ok((await call('POST',A+'/demo-pay',{key})).j.status==='paid','paid');ok((await call('POST',A+'/demo-pay',{key})).j.status==='paid','paid twice changes nothing');
  ok((await call('PUT',A+'/photos/0-p-tree',{key,body:img})).s===409,'photos closed after payment');
  /* the shop's side */
  const ak='admin-key',B='admin/'+o.id;
  ok((await call('GET','admin')).s===401&&(await call('GET','admin',{key:'x'})).s===401&&(await call('GET','admin',{key})).s===401,'orders list is locked');
  ok((await call('GET','admin',{key:ak})).j.length===1,'only paid orders are listed');
  const d=(await call('GET',B,{key:ak})).j;ok(d.items[0].send[0].line1==='2 Oak Ave'&&(await call('GET',A,{key})).j.items[0].send[0].name==='Grandma','the address reaches the order page and the shop');ok(d.items[0].words.ded==='Hi'&&d.files.length===1&&d.mail.subject,'order detail');
  ok((await call('GET',`${B}/photos/0-p-tree`,{key:ak})).b.equals(Buffer.from(img)),'photo comes back whole');
  ok((await call('POST',B+'/status',{key:ak,body:{to:'printing'}})).s===409,"can't print without the yes");
  ok((await call('POST',B+'/status',{key:ak,body:{to:'proof',pages:2}})).s===409,'missing pages');
  for(const i of [1,2])ok((await call('PUT',`${B}/proof/${i}`,{key:ak,body:jpg(100+i)})).s===200,'page '+i);
  ok((await call('GET',A+'/proof/1',{key})).s===404,"pages stay hidden until they're all there");
  ok((await call('POST',B+'/status',{key:ak,body:{to:'proof',pages:2}})).j.mail.text.includes(o.id),'proof ready');
  ok((await call('GET',A+'/proof/2',{key})).b.length===102,'customer sees page 2');ok((await call('GET',A+'/proof/3',{key})).s===404,'no page 3');ok((await call('GET',A+'/proof/1')).s===404,'pages need the link');
  ok((await call('POST',A+'/answer',{key,body:{change:'Fix p2',rev:1}})).j.status==='change','change asked');
  ok((await call('POST',B+'/status',{key:ak,body:{to:'printing'}})).s===409,"can't print during a change");
  ok((await call('PUT',B+'/print/1-cover.pdf',{key:ak,body:'%PDF-1'})).s===409,'no printer link without the yes');
  await call('PUT',B+'/proof/1',{key:ak,body:jpg(300)});ok((await call('POST',B+'/status',{key:ak,body:{to:'proof',pages:1}})).s===200,'new pages');
  ok((await call('POST',A+'/answer',{key,body:{yes:true,rev:1}})).s===409,'a yes to the old pages does not count');
  ok((await call('POST',A+'/answer',{key,body:{yes:true,rev:2}})).j.status==='approved','yes');
  /* the printer's private addresses */
  ok((await call('PUT',B+'/print/1-cover.pdf',{body:'%PDF-1'})).s===401&&(await call('PUT',B+'/print/1-cover.pdf',{key,body:'%PDF-1'})).s===401,'only the shop puts print files up');
  ok((await call('PUT',B+'/print/..%2Fphotos',{key:ak,body:'x'})).s===400,'odd print file name');
  const pl=(await call('PUT',B+'/print/1-cover.pdf',{key:ak,body:'%PDF-cover'})).j,pu=pl.url.split('/api/')[1],in7=pl.until-Date.now();
  ok(pl.url.startsWith(SITE+'/api/print/')&&in7>6.9*864e5&&in7<=7*864e5,'a printer link for a week');
  ok((await call('GET',pu)).b.toString()==='%PDF-cover','the printer gets the file');{const h=await mf.dispatchFetch(SITE+'/api/'+pu,{method:'HEAD'});ok(h.status===200&&h.headers.get('content-type')==='application/pdf','and may ask first');}
  ok((await call('GET',pu.replace('1-cover','1-interior'))).s===404,'the link opens one file only');ok((await call('GET',pu.slice(0,-1)+(pu.endsWith('0')?'1':'0'))).s===404,'a guessed key');
  ok((await call('GET',pu.replace(/until=\d+/,'until='+(pl.until+864e5)))).s===404,'nobody can make it last longer');ok((await call('GET',pu.split('?')[0])).s===404,'no key');
  {const old=Date.now()-1000,k=crypto.createHmac('sha256','k').update(`print:${o.id}/1-cover.pdf:${old}`).digest('hex');const oldLink=`print/${o.id}/1-cover.pdf?until=${old}&key=${k}`;ok((await call('GET',oldLink)).s===404,'an old link');}
  ok((await call('POST',A+'/answer',{key,body:{change:'wait',rev:2}})).s===409,'no change after yes');
  ok((await call('POST',B+'/status',{key:ak,body:{to:'printing'}})).s===200,'printing');
  ok((await call('POST',B+'/status',{key:ak,body:{to:'shipped',tracking:'javascript:alert(1)'}})).s===400,'odd tracking link');
  ok((await call('POST',B+'/status',{key:ak,body:{to:'shipped',tracking:'https://ups.com/1 javascript:x'}})).s===400,'one odd link of two');
  ok((await call('POST',B+'/status',{key:ak,body:{to:'shipped',tracking:'https://ups.com/1\nhttps://ups.com/2'}})).j.mail.text.includes('each box here:\nhttps://ups.com/1\nhttps://ups.com/2'),'shipped in two boxes');
  ok((await call('GET',pu)).s===200,'the print files stay a while, in case the book has to go again');
  /* cleaning up */
  const r2=await mf.getR2Bucket('FILES'),left=async()=>(await r2.list({prefix:o.id+'/'})).objects.length,cron=async()=>{const w=await mf.getWorker();await w.scheduled({cron:'17 9 * * *'});};
  await cron();ok(await left()===3,'nothing deleted early: '+await left());
  await db.prepare('UPDATE orders SET shipped=shipped-61*864e5 WHERE id=?').bind(o.id).run();
  const dr=(await call('POST','orders',{body:order([item('keys-asleep')],[{k:'0-p-x',size:2000}])})).j;await call('PUT',`orders/${dr.id}/photos/0-p-x`,{key:dr.token,body:img});await db.prepare('UPDATE orders SET created=created-4*864e5 WHERE id=?').bind(dr.id).run();
  await cron();ok(await left()===0,'photos deleted after 60 days');
  ok(!(await db.prepare('SELECT id FROM orders WHERE id=?').bind(dr.id).first())&&!(await r2.list({prefix:dr.id})).objects.length,'unpaid order deleted');
  const c=await db.prepare('SELECT items,name FROM orders WHERE id=?').bind(o.id).first();ok(!c.items.includes('Nora')&&!c.items.includes('Hi')&&!c.items.includes('Oak')&&c.name,"family's words deleted, the sale is kept: "+c.items);
  let lim=0;for(let i=0;i<14;i++)lim=(await call('POST','orders',{body:order([item('keys-asleep')]),h:{'cf-connecting-ip':'9.9.9.9'}})).s;ok(lim===429,'floods are stopped');
  await mf.dispose();}
/* ---- live, with pretend Stripe ---- */
{const {mf,db,call}=await make({MODE:'live',TAX:'off',STRIPE_KEY:'sk_x',STRIPE_HOOK:'whsec_x',STRIPE_API:`http://127.0.0.1:${stripe.address().port}`});
  const hook=async(e,{secret='whsec_x',t=Math.floor(Date.now()/1000)}={})=>{const raw=JSON.stringify(e);return call('POST','stripe/hook',{body:raw,h:{'stripe-signature':`t=${t},v1=${crypto.createHmac('sha256',secret).update(t+'.'+raw).digest('hex')}`}});};
  const o=(await call('POST','orders',{body:order([item('keys-asleep',{copies:2,send:[{n:1,name:'Grandma',line1:'2 Oak Ave',city:'Reno',state:'NV',zip:'89501'}]}),item('fridge-gallery')])})).j,key=o.token,A='orders/'+o.id,p=await call('POST',A+'/pay',{key});
  ok(p.j.url.startsWith('https://checkout.stripe.com/'),'goes to Stripe');ok((await call('POST',A+'/demo-pay',{key})).s===404,'no pretend payment in the live shop');
  const f=asked.f;ok(f.get('line_items[1][price_data][unit_amount]')==='5499'&&f.get('line_items[0][price_data][unit_amount]')==='3799'&&f.get('line_items[0][quantity]')==='2'&&f.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]')==='690'&&f.get('shipping_options[0][shipping_rate_data][display_name]')==='Shipping, with 1 extra address'&&f.get('payment_intent_data[shipping][address][city]')==='Fresno'&&!f.has('shipping_address_collection[allowed_countries][0]')&&!f.has('line_items[0][tax_rates][0]')&&f.get('payment_intent_data[metadata][order]')===o.id&&asked.h['stripe-version'].startsWith('2026'),'what Stripe is told '+f);
  ok(![...f.values()].some(v=>v.includes(key)||v.includes('Nora')||v.includes('Oak')),"Stripe never sees the child's name or the private link");
  const id=Object.keys(sessions).pop(),ev={type:'checkout.session.completed',data:{object:{id}}};
  ok((await hook(ev,{secret:'wrong'})).s===400,'forged message');ok((await hook(ev,{t:Math.floor(Date.now()/1000)-900})).s===400,'old message');
  change=x=>({...x,payment_status:'unpaid'});await hook(ev);ok((await call('GET',A,{key})).j.status==='draft','unpaid stays unpaid');
  change=x=>({...x,amount_subtotal:100});ok((await hook(ev)).s===500&&(await call('GET',A,{key})).j.status==='draft','wrong amount stops');
  change=x=>x;ok((await hook(ev)).s===200,'paid message');await hook(ev);const g=(await call('GET',A,{key})).j;ok(g.status==='paid'&&g.paid===9298+3799+690+300&&g.tax===300&&g.address.city==='Fresno','paid once: '+JSON.stringify(g));
  ok((await db.prepare("SELECT count(*) n FROM log WHERE order_id=? AND what='paid'").bind(o.id).first()).n===1,'the same message twice counts once');
  await hook({type:'charge.refunded',data:{object:{refunded:false,payment_intent:'pi_'+id}}});ok((await call('GET',A,{key})).j.status==='paid','part refund changes nothing');
  await hook({type:'charge.refunded',data:{object:{refunded:true,payment_intent:'pi_'+id}}});ok((await call('GET',A,{key})).j.status==='refunded','refund');
  await mf.dispose();
  const x=await make({MODE:'live'});ok((await x.call('POST','orders',{body:order([item('keys-asleep')])})).s===503,'a live shop without keys takes no orders');await x.mf.dispose();}
stripe.close();console.log(`${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
