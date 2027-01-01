// Tells the browser which pictures stand at the top of each book page, so a slow phone fetches them together with the scripts and not after them.
// node tools/meta/make-first-pictures.mjs            opens every gifts/*.html at phone size and writes the lines into it
// node tools/meta/make-first-pictures.mjs --check    changes nothing; exits 1 if a page names a picture it no longer shows first
// --ids a,b = only these books. Run it after adding a book or changing a cover. A forgotten run breaks nothing: the page only loads as slowly as before.
import fs from 'fs';import http from 'http';import path from 'path';import {createRequire} from 'module';import {execSync} from 'child_process';import {fileURLToPath} from 'url';
const require=createRequire(import.meta.url);let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require(path.join(execSync('npm root -g').toString().trim(),'playwright')));}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),check=process.argv.includes('--check'),MOST=2;
const i=process.argv.indexOf('--ids'),ids=i>0?process.argv[i+1].split(','):fs.readdirSync(path.join(root,'gifts')).filter(f=>f.endsWith('.html')).map(f=>f.slice(0,-5));
const TYPE={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{try{const f=path.join(root,decodeURIComponent(q.url.split('?')[0])),b=fs.readFileSync(f);r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(b);}catch{r.writeHead(404);r.end();}}).listen(0);
await new Promise(d=>server.once('listening',d));
const at=`http://127.0.0.1:${server.address().port}/`,browser=await chromium.launch(),stale=[],none=[];
async function one(id){
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true});await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`${at}gifts/${id}.html`,{waitUntil:'load'});await p.waitForTimeout(400);
  /* the biggest pictures a visitor sees before scrolling; lazy ones are left to the browser */
  const top=await p.evaluate(()=>[...document.images].filter(e=>e.loading!=='lazy'&&e.naturalWidth&&e.checkVisibility()).map(e=>{const r=e.getBoundingClientRect(),w=Math.min(r.right,innerWidth)-Math.max(r.left,0),h=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);return {u:e.currentSrc,a:w>60&&h>60?w*h:0};}).filter(e=>e.a).sort((a,b)=>b.a-a.a).map(e=>e.u));
  await p.close();
  const list=[...new Set(top)].filter(u=>u.startsWith(at)).slice(0,MOST).map(u=>'../'+u.slice(at.length));if(!list.length)none.push(id);
  const file=path.join(root,'gifts',id+'.html'),s=fs.readFileSync(file,'utf8'),bare=s.replace(/<!-- first pictures -->.*\n/,'');
  const line=list.length?`<!-- first pictures -->${list.map(u=>`<link rel="preload" as="image" href="${u}">`).join('')}\n`:'';
  const next=bare.replace('<!-- /meta -->\n',m=>m+line);if(line&&next===bare)throw new Error(`gifts/${id}.html has no place for the line; run make-meta.mjs first`);
  if(next!==s){stale.push(id);if(!check)fs.writeFileSync(file,next);}
}
const todo=[...ids];await Promise.all([1,2,3].map(async()=>{while(todo.length)await one(todo.shift());}));
await browser.close();server.close();
console.log(`${ids.length} book pages, ${stale.length} ${check?'out of date':'updated'}${stale.length&&check?': '+stale.sort().join(', '):''}${none.length?`. No picture at the top: ${none.sort().join(', ')}`:''}`);
if(check&&stale.length)process.exit(1);
