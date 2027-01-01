// The shared team link: who may see and change what. node test/teams.mjs
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import {build} from 'esbuild';import fs from 'fs';import path from 'path';
const here=path.join(import.meta.dirname,'..'),b=await build({entryPoints:[path.join(here,'src/worker.js')],bundle:true,format:'esm',write:false,loader:{'.json':'json'}});
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}},SITE='https://shop.test',DAY=864e5;
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:b.outputFiles[0].text,compatibilityDate:'2026-12-01',d1Databases:['DB'],r2Buckets:['FILES'],bindings:{SITE,MODE:'demo',ORDER_KEY:'k'.repeat(32),ADMIN_KEY:'a'}}));
const db=await mf.getD1Database('DB'),files=await mf.getR2Bucket('FILES'),sql=fs.readdirSync(path.join(here,'migrations')).sort().map(f=>fs.readFileSync(path.join(here,'migrations',f),'utf8')).join('\n').replace(/--.*$/gm,'');
for(const s of sql.split(';').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean))await db.prepare(s).run();
const call=async(m,p,key,body,h)=>{const r=await mf.dispatchFetch(SITE+'/api/teams'+p,{method:m,headers:{...(key?{authorization:'Bearer '+key}:{}),...h},body:body===undefined?undefined:body instanceof Uint8Array||typeof body==='string'?body:JSON.stringify(body)}),t=Buffer.from(await r.arrayBuffer());let j=null;try{j=JSON.parse(t.toString());}catch{}return {s:r.status,j,b:t};};
const jpg=(k=2000)=>{const a=new Uint8Array(k);a.set([0xff,0xd8,0xff,0xe0]);return a;},fresh=()=>db.prepare("UPDATE teams SET who='x'").run(),stored=async()=>(await files.list()).objects.length;
const info={Coach:'Coach Mia',Team:'Comets',Sport:'Baseball',Color:'Green',Season:'Spring 2026'},make=async(more={})=>{await fresh();return (await call('POST','',null,{book:'thank-you-coach',info,names:['Ana','Ben','Cy'],...more})).j;};

ok((await call('POST','',null,{book:'goat-reason',info})).s===400,'a book for one family');ok((await call('POST','',null,{book:'__proto__',info})).s===400,'odd book');
ok((await call('POST','',null,{book:'thank-you-coach',info:{}})).s===400,'no coach');ok((await call('POST','',null,'nope')).s===400,'not json');
ok((await call('POST','',null,{book:'thank-you-coach',info},{origin:'https://evil.test'})).s===403,'another site');
const t=await make({due:'2026-06-05'}),A='/'+t.id;ok(/^[0-9a-f]{20}$/.test(t.id)&&/^[0-9a-f]{32}$/.test(t.join)&&/^[0-9a-f]{40}$/.test(t.owner),'long random code and keys');
/* a family's view */
let f=(await call('GET',A,t.join)).j;ok(f.players.length===3&&f.due==='2026-06-05'&&!f.players.some(p=>p.in),'families see the names');
ok(!('join' in f)&&!JSON.stringify(f).includes(t.owner),'no keys in it');
for(const [m,p,k] of [['GET',A,null],['GET',A,'x'],['GET',A+'/all',t.join],['PUT',A,t.join],['DELETE',A,t.join],['POST',A+'/link',t.join],['GET',A+'/players/1',t.join],['DELETE',A+'/players/1',t.join],['PUT',A+'/players/1',t.join],['GET','/'+'0'.repeat(20),t.join]])ok((await call(m,p,k,m==='PUT'?{name:'X'}:undefined)).s===404,`${m} ${p.slice(21)} with the wrong key`);
ok((await call('POST',A+'/players',t.join,{n:1,words:{q:'Hi'}})).s===400,'without the tick');
const ana=(await call('POST',A+'/players',t.join,{n:1,adult:true,words:{q:'Thank\nyou  for <b>waiting</b>.',z:'no',s:'5',t:'x'.repeat(900)},look:'g3b'})).j;ok(ana.n===1&&/^[0-9a-f]{40}$/.test(ana.key),'Ana is in');
ok((await call('POST',A+'/players',t.join,{n:1,adult:true})).s===409,'nobody else can take her page');ok((await call('POST',A+'/players',t.join,{name:'ana',adult:true})).s===409,'nor by typing the name');
const ben=(await call('POST',A+'/players',t.join,{name:'ben',adult:true,look:'<x>',words:{s:'9'}})).j;ok(ben.n===2,'a typed name finds its place on the list');ok(!(await call('GET',A+'/players/2',ben.key)).j.words.s,'only the six skin colors');
const dee=(await call('POST',A+'/players',t.join,{name:'Dee',adult:true})).j;ok(dee.n===4,'a name that was not on the list');
ok((await call('POST',A+'/players',t.join,{name:'  ',adult:true})).s===400,'no name');
const P=A+'/players/1';let x=(await call('GET',P,ana.key)).j;ok(x.words.q==='Thank you for <b>waiting</b>.'&&x.words.t.length===200&&!x.words.z&&x.words.s==='5'&&x.look==='g3b','words are tidied: '+JSON.stringify(x.words.q));
for(const m of ['GET','PUT','DELETE'])ok((await call(m,P,ben.key,m==='PUT'?{name:'X'}:undefined)).s===404,`another family's key: ${m}`);
ok((await call('PUT',P+'/photo',ben.key,jpg())).s===404,'nor the photo');
/* photos */
ok((await call('PUT',P+'/photo',ana.key,new Uint8Array(500))).s===415,'not a picture');ok((await call('PUT',P+'/photo',ana.key,jpg(9*1048576))).s===413,'too big');
ok((await call('PUT',P+'/photo',ana.key,jpg(3000))).s===200,'photo in');ok((await call('GET',P+'/photo',ana.key)).b.length===3000,'and back');ok((await call('GET',P+'/photo',t.join)).s===404&&(await call('GET',P+'/photo',ben.key)).s===404&&(await call('GET',P+'/photo')).s===404,'only for her family');
ok((await call('GET',P+'/photo',t.owner)).b.length===3000,'and the team parent');ok(await stored()===1,'one file');await call('PUT',P+'/photo',ana.key,jpg(3100));ok(await stored()===1,'a new photo takes the old one\'s place');
ok((await call('PUT',P,ana.key,{name:'Anna',words:{q:'Hi',j:'#4a21'},look:'g1a'})).s===200&&(await call('GET',P,ana.key)).j.photo>0,'words change, the photo stays');
/* the team parent */
let all=(await call('GET',A+'/all',t.owner)).j;ok(all.players.length===4&&all.players.filter(p=>p.in).length===3&&all.players[0].key===ana.key&&all.players[2].key===null&&all.join===t.join,'the team parent sees everything');
await call('PUT',A+'/players/3',t.owner,{name:'Cyrus'});all=(await call('GET',A+'/all',t.owner)).j;ok(all.players[2].name==='Cyrus'&&!all.players[2].in,'fixing a name does not fill in the page');
await call('PUT',A+'/players/3',t.owner,{words:{q:'From his mom by text'}});ok((await call('GET',A+'/all',t.owner)).j.players[2].in,'the team parent can fill one in');
all=(await call('PUT',A,t.owner,{names:['anna','Eli'],info:{Color:'Red'},due:'bad'})).j;ok(all.players.length===5&&all.info.Color==='Red'&&all.info.Coach==='Coach Mia'&&all.due==='','names are added once');
ok((await call('PUT',A,t.owner,{names:Array.from({length:24},(_,i)=>'P'+i)})).s===409&&(await call('GET',A+'/all',t.owner)).j.players.length===24,'24 at most');ok((await call('POST',A+'/players',t.join,{name:'Late',adult:true})).s===409,'a full book');
/* closed */
await call('PUT',A,t.owner,{locked:true});ok((await call('PUT',P,ana.key,{words:{}})).s===409&&(await call('POST',A+'/players',t.join,{n:5,adult:true})).s===409&&(await call('PUT',P+'/photo',ana.key,jpg())).s===409,'closed to families');ok((await call('PUT',P,t.owner,{look:'g2b'})).s===200,'open to the team parent');
ok((await call('DELETE',P+'/photo',ana.key)).s===200&&await stored()===0,'a photo can always come out');await call('PUT',A,t.owner,{locked:false});
/* taking a page out */
await call('PUT',P+'/photo',ana.key,jpg());ok((await call('DELETE',P,ana.key)).s===200&&await stored()===0,'taken out, photo gone');all=(await call('GET',A+'/all',t.owner)).j;ok(all.players[0].name==='Anna'&&!all.players[0].in&&!all.players[0].words.q,'the name waits on the list');ok((await call('GET',P,ana.key)).s===404,'the old key is dead');
const again=(await call('POST',A+'/players',t.join,{n:1,adult:true})).j;ok(again.key!==ana.key,'a new key the next time');
await call('DELETE',A+'/players/4',dee.key);ok(!(await call('GET',A+'/all',t.owner)).j.players.some(p=>p.name==='Dee'),'a name the family added goes with it');
/* a new link */
all=(await call('POST',A+'/link',t.owner)).j;ok(all.join!==t.join&&(await call('GET',A,t.join)).s===404&&(await call('GET',A,all.join)).s===200&&(await call('GET',A+'/players/2',ben.key)).s===200,'a new link ends the old one, and family pages keep working');
/* many at once */
{const u=await make({names:[]}),r=await Promise.all(Array.from({length:30},(_,i)=>call('POST','/'+u.id+'/players',u.join,{name:'K'+i,adult:true})));ok(r.filter(x=>x.s===200).length===24&&new Set(r.filter(x=>x.s===200).map(x=>x.j.n)).size===24,'thirty families at the same moment, 24 pages');
 const v=await make(),q=await Promise.all([1,2,3].map(()=>call('POST','/'+v.id+'/players',v.join,{n:1,adult:true})));ok(q.filter(x=>x.s===200).length===1,'two parents of one kid at the same moment');}
/* floods, and cleaning up */
{await fresh();const r=[];for(let i=0;i<7;i++)r.push((await call('POST','',null,{book:'again',info})).s);ok(r.filter(s=>s===200).length===6&&r[6]===429,'six links a day');}
await call('PUT',A+'/players/2/photo',ben.key,jpg());const other=await make();
await db.prepare('UPDATE teams SET updated=? WHERE id=?').bind(Date.now()-61*DAY,t.id).run();const w=await mf.getWorker();await w.scheduled({cron:'17 9 * * *'});
ok((await call('GET',A+'/all',t.owner)).s===404&&await stored()===0&&(await db.prepare('SELECT count(*) n FROM players WHERE team_id=?').bind(t.id).first()).n===0,'gone after 60 quiet days, photos too');ok((await call('GET','/'+other.id,other.join)).s===200,'the others stay');
ok((await call('DELETE','/'+other.id,other.owner)).s===200&&(await call('GET','/'+other.id,other.join)).s===404,'the team parent can delete it all');
await mf.dispose();console.log(`teams: ${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
