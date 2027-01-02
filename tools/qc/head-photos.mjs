// The photo window for a head: the guide comes first, and every difficult photo gets a reason and a way on. No head may be round.
// node tools/qc/head-photos.mjs <folder with the photos> <pictures dir>      photos: {"08.jpg": "hand"} in cases below; the made-up people are in the project files, coach/players/hard-photos
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import http from 'http';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),[dir,out]=process.argv.slice(2),ROOT=path.join(import.meta.dirname,'../..');fs.mkdirSync(out,{recursive:true});
const T={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.wasm':'application/wasm','.svg':'image/svg+xml'};
const sv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{r.statusCode=e?404:200;r.setHeader('content-type',T[path.extname(f)]||'application/octet-stream');r.end(b);});}).listen(0),S='http://localhost:'+sv.address().port;
/* file, what the window must say, may it go in */
const cases=[['14','A clean cut|little soft|too small',1],['08','covers part of the face',1],['15','Another head is too close',1],['28','is cut off',1],['26','looking to the side',1],['16','can’t see the whole face',0],['29','can’t find a face',0],['22','headscarf is fine|little soft',1],
  /* a cap, a cap that shades the eyes, long hair in front on one side only: hard-photos/caps-and-uneven-hair */
  ['c1','A clean cut|little soft|too small',1],['c9','shadow over the eyes',1],['u1','matched the other side|little soft|too small',1]];
let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++;},b=await chromium.launch();
async function run(view,how,id,list){const c=await b.newContext(how),p=await c.newPage(),errs=[];p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(e.message));await c.route(/fonts\.g/,r=>r.abort());
  const tag=`${view}-${id}`,f=n=>path.join(dir,n+'.jpg'),pick=async(btn,n)=>{const [fc]=await Promise.all([p.waitForEvent('filechooser'),btn.click()]);await fc.setFiles(f(n));},said=async()=>{await p.waitForFunction(()=>{const s=document.querySelector('.ph-dlg .ph-say');return s&&s.textContent&&!/Cutting/.test(s.textContent)&&!document.querySelector('.ph-now.wait');},null,{timeout:60000});await p.waitForTimeout(250);return p.locator('.ph-dlg .ph-say').innerText();};
  await p.goto(`${S}/start.html?gift=${id}`);if(id.startsWith('coach')){for(let i=0;i<4&&!await p.locator('[data-ph=f0]:visible').count();i++){await p.locator('[data-st=next]:visible').first().click();await p.waitForTimeout(500);}}
  await p.locator('main [data-ph]:visible').first().click();await p.waitForSelector('.pg-dlg[open]');await p.waitForTimeout(300);await p.screenshot({path:`${out}/${tag}-guide.png`});
  ok(await p.evaluate(()=>{const d=document.querySelector('.pg-dlg'),b=d.querySelector('[data-a=go]').getBoundingClientRect();return b.bottom<=innerHeight&&d.scrollWidth<=d.clientWidth&&[...d.querySelectorAll('img')].every(i=>i.naturalWidth);}),tag+': the guide fits, its button is in view');
  let first=true;for(const [n,say,may] of list){await pick(first?p.locator('.pg-dlg [data-a=go]'):p.locator('.ph-dlg [data-a=other]'),n);first=false;await p.waitForTimeout(150);const t=await said();ok(new RegExp(say).test(t)&&await p.locator('.ph-dlg [data-a=ok]').isEnabled()===!!may,`${tag} ${n}: ${t}`);await p.screenshot({path:`${out}/${tag}-${n}.png`});}
  await p.locator('.ph-dlg [data-a=ok]').click();await p.waitForTimeout(600);ok(!await p.locator('.ph-dlg').count(),tag+': the photo went in');ok(!errs.length,tag+': no errors '+errs.join());await c.close();}
const few=l=>l.map(n=>cases.find(x=>x[0]===n));
await Promise.all([run('phone',{...devices['iPhone 13']},'youre-welcome',few(['16','08','15','14'])),run('computer',{viewport:{width:1280,height:800}},'youre-welcome',few(['29','28','26','22','c9','c1','u1'])),run('phone',{...devices['iPhone 13']},'coach-soccer',few(['16','08','22'])),run('small',{viewport:{width:360,height:640}},'youre-welcome',few(['08']))]);
await b.close();sv.close();process.exit(bad?1:0);
