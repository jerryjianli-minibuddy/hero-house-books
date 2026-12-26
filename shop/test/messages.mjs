// "Message us": what is taken, what is refused, and that every message reaches the shop. node test/messages.mjs
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import {build} from 'esbuild';import http from 'http';import fs from 'fs';import path from 'path';
const here=path.join(import.meta.dirname,'..'),SITE='https://shop.test',DAY=864e5;
/* the real service with a pretend mailbox: BOX=ok takes emails, BOX=broken throws, anything else has none */
const b=await build({stdin:{resolveDir:here,contents:`import w,{daily} from './src/worker.js';const box=[];let broken=false;
const E=env=>env.BOX?{...env,EMAIL:{send:async m=>{if(broken)throw new Error('down');box.push({...m,attachments:(m.attachments||[]).map(a=>({...a,content:a.content.byteLength}))});}}}:env;
export default{async fetch(q,env){const p=new URL(q.url).pathname;if(p==='/box')return Response.json(box);if(p==='/broken'){broken=!broken;return new Response('');}if(p==='/daily')return Response.json(await daily(E(env)));return w.fetch(q,E(env));}};`},bundle:true,format:'esm',write:false,loader:{'.json':'json'}});
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};
const robot=http.createServer((q,r)=>{let s='';q.on('data',d=>s+=d);q.on('end',()=>r.end(JSON.stringify({success:JSON.parse(s).response==='person'&&JSON.parse(s).secret==='tk'})));});await new Promise(r=>robot.listen(0,r));
const make=async vars=>{const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:b.outputFiles[0].text,compatibilityDate:'2026-12-01',d1Databases:['DB'],r2Buckets:['FILES'],bindings:{SITE,MODE:'demo',ORDER_KEY:'k'.repeat(32),ADMIN_KEY:'ak',MAIL_FROM:'hello@shop.test',OWNER_MAIL:'inbox@private.test',...vars}}));
  const db=await mf.getD1Database('DB'),sql=fs.readdirSync(path.join(here,'migrations')).sort().map(f=>fs.readFileSync(path.join(here,'migrations',f),'utf8')).join('\n').replace(/--.*$/gm,'');for(const s of sql.split(';').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean))await db.prepare(s).run();
  const get=async(p,h)=>{const r=await mf.dispatchFetch(SITE+p,{headers:h||{}}),t=Buffer.from(await r.arrayBuffer());let j=null;try{j=JSON.parse(t.toString());}catch{}return {s:r.status,j,b:t};};
  const post=async(o={},h={})=>{const f=new FormData();for(const [k,v] of Object.entries({email:'ann@example.com',subject:'Age 12',message:'Hello\nthere',...o}))v instanceof Blob?f.append(k,v,'x.jpg'):f.append(k,v);const q=new Request(SITE,{method:'POST',body:f}),a=new Uint8Array(await q.arrayBuffer());
    const r=await mf.dispatchFetch(SITE+'/api/messages',{method:'POST',headers:{'content-type':q.headers.get('content-type'),...h},body:a});const t=await r.text();let j=null;try{j=JSON.parse(t);}catch{}return {s:r.status,j,t};};
  return {mf,db,get,post,box:async()=>(await get('/box')).j,files:async()=>(await (await mf.getR2Bucket('FILES')).list({prefix:'messages/'})).objects.length,fresh:()=>db.prepare("UPDATE messages SET who='x',created=created-2*864e5").run()};};
const jpg=(k=3000)=>{const a=new Uint8Array(k);a.set([0xff,0xd8,0xff,0xe0]);return new Blob([a]);},AK={authorization:'Bearer ak'};

let s=await make({BOX:'ok'}),r=await s.post({order:'cb-abcd2345',photo:jpg()});
ok(r.s===200&&r.j.ok&&r.j.demo===true,'taken '+r.t);let m=(await s.box())[0];
ok(m.to==='inbox@private.test'&&m.replyTo==='ann@example.com'&&m.from.email==='hello@shop.test','goes to the shop, answers go to the customer');
ok(m.subject==='Message: Age 12'&&m.text.startsWith('Hello\nthere')&&m.text.includes('CB-ABCD2345'),'subject, words and order number');
ok(m.attachments.length===1&&m.attachments[0].content===3000&&m.attachments[0].filename==='photo.jpg','the photo comes along');
ok(!r.t.includes('private.test')&&!(await s.get('/api/messages')).b.toString().includes('private.test'),"the shop's own address is never given out");
ok((await s.post({subject:'Hi\r\nBcc: all@evil.test',message:'x'})).s===200&&(await s.box())[1].subject==='Message: Hi Bcc: all@evil.test','no second line in a subject');
for(const [o,c,t] of [[{email:'nope'},400,'bad email'],[{email:'a@b.com,c@d.com'},400,'two emails'],[{email:'a@b.com\nBcc:x@y.com'},400,'a line in the email'],[{message:'   '},400,'empty'],[{message:'x'.repeat(4001)},400,'too long'],[{photo:new Blob(['<svg onload=1>'])},415,'not a photo'],[{photo:jpg(6*1048576+1)},413,'photo too big']])ok((await s.post(o)).s===c,t);
ok((await s.post({photo:jpg(7*1048576)})).s===413,'far too big');ok((await s.post({},{origin:'https://evil.test'})).s===403,'another site');
let c=(await s.box()).length;ok((await s.post({website:'http://spam'})).s===200&&(await s.box()).length===c&&(await s.db.prepare('SELECT count(*) n FROM messages').first()).n===c,'a machine that fills in the hidden box: nothing kept');
for(let i=c;i<5;i++)await s.post();ok((await s.post()).s===429,'five a day from one visitor');ok((await s.post({},{'cf-connecting-ip':'9.9.9.9'})).s===200,'somebody else still can');
/* the shop's list */
ok((await s.get('/api/admin/messages')).s===401&&(await s.get('/api/admin/messages',{authorization:'Bearer no'})).s===401,'the list needs the key');
let l=(await s.get('/api/admin/messages',AK)).j,w=l.find(x=>x.photo);ok(l.length===6&&w&&!('who' in w),'the list');
ok((await s.get(`/api/admin/messages/${w.id}/photo`)).s===401&&(await s.get(`/api/admin/messages/${w.id}/photo`,AK)).b.length===3000,'its photo, with the key only');
/* email down: kept, and sent the next day, once */
await s.fresh();await s.get('/broken');c=(await s.box()).length;ok((await s.post({photo:jpg()})).s===200&&(await s.box()).length===c,'taken while email is down');
await s.get('/broken');await s.get('/daily');ok((await s.box()).length===c+1&&(await s.box())[c].attachments.length===1,'sent later, photo too');await s.get('/daily');ok((await s.box()).length===c+1,'and only once');
await s.db.prepare('UPDATE messages SET created=? WHERE id!=?').bind(Date.now()-91*DAY,'').run();ok(await s.files()===2,'two photos kept');await s.get('/daily');ok(await s.files()===0&&(await s.db.prepare('SELECT count(*) n FROM messages').first()).n===0,'gone after 90 days');await s.mf.dispose();
/* a live shop without a mailbox must not pretend */
s=await make({MODE:'live',STRIPE_KEY:'x',STRIPE_HOOK:'x'});r=await s.post();ok(r.s===503&&(await s.db.prepare('SELECT count(*) n FROM messages').first()).n===0,'live without email refuses');await s.mf.dispose();
s=await make({MODE:'live',BOX:'ok',TURNSTILE_SITE:'site',TURNSTILE_KEY:'tk',TURNSTILE_URL:`http://localhost:${robot.address().port}`});
ok((await s.get('/api/messages')).j.check==='site','the page learns about the check');ok((await s.post()).s===403&&(await s.post({'cf-turnstile-response':'fake'})).s===403,'no person, no message');r=await s.post({'cf-turnstile-response':'person'});ok(r.s===200&&r.j.demo===false&&(await s.box()).length===1,'a person');await s.mf.dispose();
robot.close();console.log(`messages: ${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
