// A birthday book whose photo comes from the parents: who may see and change what, and that nothing is laid out before it's in. node test/gifts.mjs
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import {build} from 'esbuild';import fs from 'fs';import path from 'path';
const here=path.join(import.meta.dirname,'..'),b=await build({entryPoints:[path.join(here,'src/worker.js')],bundle:true,format:'esm',write:false,loader:{'.json':'json'}});
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}},SITE='https://shop.test';
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:b.outputFiles[0].text,compatibilityDate:'2026-12-01',d1Databases:['DB'],r2Buckets:['FILES'],bindings:{SITE,MODE:'demo',ORDER_KEY:'k'.repeat(32),ADMIN_KEY:'a'}}));
const db=await mf.getD1Database('DB'),files=await mf.getR2Bucket('FILES'),sql=fs.readdirSync(path.join(here,'migrations')).sort().map(f=>fs.readFileSync(path.join(here,'migrations',f),'utf8')).join('\n').replace(/--.*$/gm,'');
for(const s of sql.split(';').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean))await db.prepare(s).run();
const call=async(m,p,key,body)=>{const r=await mf.dispatchFetch(SITE+'/api/'+p,{method:m,headers:key?{authorization:'Bearer '+key}:{},body:body===undefined?undefined:body instanceof Uint8Array?body:JSON.stringify(body)});return {s:r.status,j:await r.json().catch(()=>null)};};
const jpg=(k=2000)=>{const a=new Uint8Array(k);a.set([0xff,0xd8,0xff,0xe0]);return a;},stored=async()=>(await files.list()).objects.map(o=>o.key).sort();
const item=(book,Kid,more={})=>({book,title:Kid,copies:1,fam:0,lang:'en',answers:{Kid,Friend:'Sam'},ours:['Friend'],words:{},photos:{},free:{},art:null,...more});
const crop={crop:{x:0,y:0,w:10,h:10}};

/* the giver */
ok((await call('POST','orders',null,{adult:true,to:{name:'Ann Lee',line1:'1 Main St',line2:'',city:'Fresno',state:'CA',zip:'93650'},items:[item('knock-knock','Leo',{ask:{from:'  '}})],files:[]})).s===400,'a gift needs the name of the giver');
const o=(await call('POST','orders',null,{adult:true,to:{name:'Ann Lee',line1:'1 Main St',line2:'',city:'Fresno',state:'CA',zip:'93650'},items:[item('knock-knock','Leo',{copies:2,words:{ded:'From Rosa'},ask:{from:'Aunt  Rosa',done:5}}),item('museum','Mia',{ask:{from:'Aunt Rosa'}}),item('crowd','Eve',{photos:{front:crop}})],files:[{k:'2-p-front',size:2000}]})).j;
ok(o&&o.id,'the order starts');await call('PUT',`orders/${o.id}/photos/2-p-front`,o.token,jpg());
let v=(await call('GET','orders/'+o.id,o.token)).j;ok(v.items[0].gift&&v.items[0].gift.link===null&&!v.items[2].gift,'no link before it is paid');
await call('POST',`orders/${o.id}/pay`,o.token);v=(await call('POST',`orders/${o.id}/demo-pay`,o.token)).j;
const L=v.items.map(i=>i.gift&&i.gift.link),part=l=>{const m=/^https:\/\/shop\.test\/gift\.html#(CB-[A-Z0-9]{8})\.(\d)\.([0-9a-f]{32})$/.exec(l);return m&&[`gifts/${m[1]}/${m[2]}`,m[3]];};
ok(v.status==='paid'&&part(L[0])&&part(L[1])&&!L[2]&&v.items[0].gift.done===false&&v.items[0].gift.from==='Aunt Rosa','two links after paying, and "done" cannot be claimed: '+JSON.stringify(v.items[0].gift));
const [A,ka]=part(L[0]),[B,kb]=part(L[1]);

/* the shop waits */
const adm=(await call('GET','admin/'+o.id,'a')).j;ok(adm.waiting===2&&/photo/i.test(JSON.stringify(adm.mail)),'the shop sees that two are waiting');ok((await call('GET','admin','a')).j[0].waiting===2,'in the list, too');
ok((await call('PUT',`admin/${o.id}/proof/1`,'a',jpg())).s===409,'no pages before the photo');

/* the parents */
const g=(await call('GET',A,ka)).j;ok(g.open&&g.book==='knock-knock'&&g.from==='Aunt Rosa'&&g.answers.Kid==='Leo'&&!('Friend' in g.answers)&&g.words.ded==='From Rosa','what the parents get');
ok(Object.keys(g).sort().join()==='answers,book,from,open,words'&&!/Mia|token|copies|paid/.test(JSON.stringify(g)),'and nothing about the order: '+Object.keys(g));
for(const [p,k] of [[A,null],[A,'x'],[A,kb],[B,ka],[A.replace(/\d$/,'2'),ka],[A.replace(/\d$/,'9'),ka],[A,o.token],['gifts/CB-AAAAAAAA/0',ka]])ok((await call('GET',p,k)).s===404,'wrong key '+p+' '+k);
ok((await call('GET','orders/'+o.id,ka)).s!==200,"the parents' key doesn't open the order");
const F=[{k:'p-front',size:3000}],mine=(more={})=>item('knock-knock','Leonard',{answers:{Kid:'Leonard',Friend:'Ana'},ours:[],photos:{front:crop},words:{ded:'From Rosa'},...more});
ok((await call('POST',A+'/photos',ka,{files:F})).s===400,'without the tick');ok((await call('POST',A+'/photos',ka,{adult:true,files:[]})).s===400,'no photos');
for(const f of [{k:'../x',size:5},{k:'rh',size:5},{k:'p-front',size:26*1048576},{k:'p-front',size:-1}])ok((await call('POST',A+'/photos',ka,{adult:true,files:[f]})).s===400,'odd file '+JSON.stringify(f));
ok((await call('POST',A,ka,{adult:true,item:mine()})).s===400,'not without a photo');
await call('POST',A+'/photos',ka,{adult:true,files:[{k:'p-front',size:2500}]});ok((await call('PUT',A+'/photos/p-front',ka,jpg(2500))).s===200,'a first try');
ok((await call('POST',A+'/photos',ka,{adult:true,files:F})).s===200&&!(await stored()).some(k=>/\/0-/.test(k))&&(await stored()).length===1,'a second try starts clean, the other books keep theirs');
ok((await call('POST',A,ka,{adult:true,item:mine()})).s===409,'a photo that has not arrived');
ok((await call('PUT',A+'/photos/p-front',ka,jpg(2999))).s===400,'another size');ok((await call('PUT',A+'/photos/p-front',ka,new Uint8Array(3000))).s===415,'not a picture');ok((await call('PUT',B+'/photos/p-front',kb,jpg(3000))).s===404,"another book's list");
ok((await call('PUT',A+'/photos/p-front',ka,jpg(3000))).s===200,'the photo arrives');
ok((await call('POST',A,ka,{item:mine()})).s===400,'the tick again');ok((await call('POST',A,ka,{adult:true,item:mine({photos:{}})})).s===400,'an order that names no photo');ok((await call('POST',A,ka,{adult:true,item:mine({photos:{front:crop,more:crop}})})).s===409,'one that names a photo we do not have');ok((await call('POST',A,ka,{adult:true,item:mine({answers:{Kid:' '}})})).s===400,'no name');
/* both parents tap at once, and the other family at the same moment */
await call('POST',B+'/photos',kb,{adult:true,files:F});await call('PUT',B+'/photos/p-front',kb,jpg(3000));
const r=await Promise.all([call('POST',A,ka,{adult:true,item:mine({copies:9,book:'keys-asleep',free:{big:'1'},send:[{n:1}]})}),call('POST',A,ka,{adult:true,item:mine()}),call('POST',B,kb,{adult:true,item:item('museum','Mia',{photos:{front:crop}})})]);
ok(r.map(x=>x.s).slice(0,2).sort().join()==='200,409'&&r[2].s===200,'one of the two counts, and the other family is not lost: '+r.map(x=>x.s));
const all=(await call('GET','admin/'+o.id,'a')).j;ok(all.items[0].book==='knock-knock'&&all.items[0].copies===2&&!all.items[0].free.big&&all.items[0].answers.Kid==='Leonard'&&all.items[0].photos.front&&all.items[0].ask.done>1e12,'the book and the copies stay as the giver paid for them');
ok(all.items[1].ask.done&&all.items[2].answers.Kid==='Eve'&&all.waiting===0&&all.files.length===3&&all.paid===adm.paid,'everything is in');
const d=(await call('GET',A,ka)).j;ok(!d.open&&d.done&&!d.answers&&!d.words,'the link shows only that it is done');ok((await call('POST',A+'/photos',ka,{adult:true,files:F})).s===409&&(await stored()).length===3,'and changes nothing any more');
v=(await call('GET','orders/'+o.id,o.token)).j;ok(v.items[0].gift.done&&!v.items[0].gift.link,'the giver sees it is in');ok((await call('PUT',`admin/${o.id}/proof/1`,'a',jpg())).s===200,'pages can go up now');
/* a shower gift: nobody has a name yet. The empty name passes, the order says so, and the parents can't send the book in without one */
const n0=(await call('POST','orders',null,{adult:true,to:{name:'Ann Lee',line1:'1 Main St',line2:'',city:'Fresno',state:'CA',zip:'93650'},items:[item('knock-knock','',{ask:{from:'Aunt Rosa'}})],files:[]})).j;ok(n0&&n0.id,'an order without a name starts');
await call('POST',`orders/${n0.id}/pay`,n0.token);const w0=(await call('POST',`orders/${n0.id}/demo-pay`,n0.token)).j.items[0].gift;ok(w0&&w0.kid===''&&w0.link,'the order page knows there is no name yet');
const [Z,kz]=part(w0.link);await call('POST',Z+'/photos',kz,{adult:true,files:[{k:'p-front',size:2000}]});await call('PUT',Z+'/photos/p-front',kz,jpg());
ok((await call('POST',Z,kz,{adult:true,item:item('knock-knock','',{photos:{front:crop}})})).s===400,'no name, no book');
ok((await call('POST',Z,kz,{adult:true,item:item('knock-knock','Mateo',{photos:{front:crop}})})).s===200&&(await call('GET','orders/'+n0.id,n0.token)).j.items[0].gift.kid==='Mateo','the parents bring the name');
await mf.dispose();console.log(`gifts: ${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
