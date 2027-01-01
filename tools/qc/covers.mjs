#!/usr/bin/env node
/* The big book at the top of the home page (Jian, Dec 28, 2026: "Why are the words still writing over the face? And why it says your team's face on this cover?").
   The home page sets the title of each cover itself, so a new cover in a book can leave an old one there. qc.mjs words never opened the home page.
     node tools/qc/covers.mjs [--shots dir] [--fast] [--day 2027-04-10 (the books of that day)]        exit code 2 = something is wrong
   For every book there, on two phones and a computer, with our name, a very short and a very long one, it stops when
     - the title or a small line lies on something drawn, can't be read, or leaves the cover or its badge,
     - a label stands on the cover that isn't in LABELS below,
     - the title isn't the title of the book, or the picture isn't the one on the real book,
     - a small copy in assets/covers no longer matches its big picture (python3 tools/covers/make-small.py makes it again).
   It uses a server of its own. Nothing is written into the repo. */
import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
import {gradeLines,WIDE,LOW} from './words-on-art.mjs';import {HOME,shoot} from '../mockup/home-covers.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),av=process.argv,shots=av.includes('--shots')&&av[av.indexOf('--shots')+1],fast=av.includes('--fast'),DAY=av.includes('--day')&&av[av.indexOf('--day')+1];
/* a label is fine only where the real book has a photo spot that shows our own picture, and where it covers nothing that matters */
const LABELS={'grandpas-stories':['Your photo']};
/* names on a drawn badge, looked at: they belong on the drawing */
const BADGES={'best-loser':2};
/* covers a person has looked at. right = how far the title may reach, in parts of the cover (the ladder starts there) */
const SEEN={'goat-reason':{right:.465,why:'grain of the night picture, nothing drawn there'},'youre-welcome':{low:true,why:'cream on orange, the same as on the printed book, large and bold'}};
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const U=`http://127.0.0.1:${srv.address().port}`,{chromium}=createRequire(import.meta.url)('playwright'),b=await chromium.launch(),stops=new Set();let seen=0;if(shots)fs.mkdirSync(shots,{recursive:true});
const data=f=>`data:image/${path.extname(f).slice(1)};base64,`+fs.readFileSync(f).toString('base64');
/* mean difference of two pictures, 0 to 255 */
const diff=(p,a,c)=>p.evaluate(async([a,c])=>{const g=async s=>{const i=new Image();i.src=s;await i.decode();const k=new OffscreenCanvas(480,480).getContext('2d');k.imageSmoothingQuality='high';k.fillStyle='#fff';k.fillRect(0,0,480,480);k.drawImage(i,0,0,480,480);const d=k.getImageData(0,0,480,480).data,m=new Float64Array(24*24*3);/* the mean of every 20 by 20 dots, so grain doesn't count */for(let y=0;y<480;y++)for(let x=0;x<480;x++)for(let c=0;c<3;c++)m[((y/20|0)*24+(x/20|0))*3+c]+=d[(y*480+x)*4+c]/400;return m;},[x,y]=[await g(a),await g(c)];let s=0;for(let i=0;i<x.length;i++)s+=Math.abs(x[i]-y[i]);return s/(24*24*3);},[a,c]);
const lines=()=>{const f=document.querySelector('.hs-book.mid .front'),P=f.getBoundingClientRect(),R=[];const w=document.createTreeWalker(f,4);for(let t;t=w.nextNode();){const e=t.parentElement;if(!t.data.trim())continue;const c=getComputedStyle(e),r=document.createRange(),kind=e.closest('.io-slip,.hs-stick')?'label':e.closest('u')?'badge':'words';r.selectNodeContents(t);
  for(const q of r.getClientRects())if(q.width>2)R.push({kind,t:t.data.trim().replace(/\u2060/g,'').slice(0,50),x:q.left,y:q.top+q.height*.2,w:q.width,h:q.height*.62,l:q.left,r:q.right,top:q.top+q.height*.15,b:q.bottom-q.height*.15,ink:/rgba?\(([^)]+)\)/.exec(c.color)[1].split(',').map(Number).slice(0,3),pw:P.width});}
  return {R,P:{x:P.left,y:P.top,r:P.right,b:P.bottom,w:P.width},title:(()=>{const t=f.querySelector('b').cloneNode(true);t.querySelectorAll('small').forEach(s=>s.remove());return t.textContent.replace(/\u2060/g,'');})()};};
const flat=s=>s.replace(/[’‘']/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
for(const w of fast?[390]:[360,390,1300])for(const nm of ['','Al','Maximiliana-Ro']){
  const p=await b.newPage({viewport:{width:w,height:w<700?844:860},deviceScaleFactor:2,reducedMotion:'reduce'});await p.goto(U+'/index.html'+(DAY?'?day='+DAY:''));await p.waitForFunction(()=>{const s=document.getElementById('float-stage');return s&&s.hs&&document.getElementById('io-in');});
  await p.addStyleTag({content:'.qc-nw .hs-book .front *{color:transparent!important;text-shadow:none!important}.qc-nw .hs-book .front :is(.io-nm::after,s,.io-slip,.hs-stick){visibility:hidden!important}.qc-nw .hs-book .front .io-nm::after{display:none!important}.hs-book .front s{display:none!important}'});
  if(nm){await p.fill('#io-in',nm);}await p.evaluate(()=>document.fonts.ready);
  const ids=await p.evaluate(()=>document.getElementById('float-stage').hs.items.map(i=>i.id));
  for(let i=0;i<ids.length;i++){const id=ids[i],at=`${id} (${w} wide, ${nm||'our name'})`;await p.evaluate(i=>{const h=document.getElementById('float-stage').hs;h.go(i-h.mid());},i);
    await p.waitForFunction(()=>{const e=document.querySelector('.hs-book.mid .front i');return !e||/url/.test(getComputedStyle(e).backgroundImage);},null,{timeout:8000}).catch(()=>stops.add(`${at}: the picture never came`));
    await p.evaluate(async()=>{const e=document.querySelector('.hs-book.mid .front i'),m=e&&/url\("?([^")]+)/.exec(getComputedStyle(e).backgroundImage);if(m){const x=new Image();x.src=m[1];await x.decode().catch(()=>{});}await new Promise(ok=>setTimeout(ok,250));});
    seen++;const {R,P,title}=await p.evaluate(lines),bad=[],clip={x:Math.max(0,P.x),y:Math.max(0,P.y),width:P.w,height:P.b-P.y};
    R.filter(x=>x.kind==='label'&&!(LABELS[id]||[]).includes(x.t)).forEach(x=>bad.push(`the label "${x.t}" stands on the cover`));
    R.forEach(x=>{if(x.l<P.x-1||x.r>P.r+1||x.top<P.y-1||x.b>P.b+1)bad.push(`"${x.t}" leaves the cover`);if(x.kind==='badge'&&x.w>P.w*.135)bad.push(`"${x.t}" is wider than its badge`);});
    if(R.filter(x=>x.kind==='badge').length>(BADGES[id]||0))bad.push('a name stands on the drawing');
    await p.evaluate(()=>document.documentElement.classList.add('qc-nw'));const png=await p.screenshot({clip,animations:'disabled'});await p.evaluate(()=>document.documentElement.classList.remove('qc-nw'));
    const L=R.filter(x=>x.kind==='words');if(L.length)(await p.evaluate(gradeLines,['data:image/png;base64,'+png.toString('base64'),L,clip.x,clip.y,2])).filter(x=>{const ok=SEEN[id]||{};return ok.right?x.x+x.w>P.x+P.w*ok.right:x.wide>WIDE||!ok.low&&x.low>LOW;}).forEach(x=>bad.push(`"${x.t}" lies on the drawing (${x.wide>WIDE?Math.round(x.wide*100)+'% of the line':'too little contrast'})`));
    if(!nm&&w===390){let real;if(fs.existsSync(path.join(ROOT,'assets/books',id,'book.js'))){const q=await b.newPage({viewport:{width:1300,height:900}});await q.goto(`${U}/gifts/${id}.html`);const h=q.locator('.hb-booktitle').first();await h.waitFor({state:'attached'});real=await h.textContent();await q.close();}else real=await p.evaluate(id=>HHPrint.title(HHPrint.gift(id)),id);if(flat(real)!==flat(title))bad.push(`the title is "${title}", but the book is called "${real}"`);}
    bad.forEach(x=>stops.add(`${at}: ${x}`));if(shots&&(bad.length||av.includes('--all')))await p.screenshot({path:path.join(shots,`${id}-${w}-${nm||'x'}.png`),clip});}
  await p.close();}
/* the front book stands in index.html, too, so it shows before the scripts have loaded: still the same cover as the birthday book of the ring? */
{const look=b=>{const f=b.querySelector('.front');return JSON.stringify([f.className,f.style.cssText,b.style.getPropertyValue('--bk'),b.style.getPropertyValue('--aw'),(/[\w-]+\.webp/.exec(f.querySelector('i').style.backgroundImage)||[])[0],f.querySelector('b').textContent.replace(/\u2060/g,'')]);},
  p=await b.newPage({reducedMotion:'reduce'}),q=await b.newPage();await q.route(/assets\/(gifts|motion)\.js/,r=>r.abort());await p.goto(U+'/index.html?day=2027-02-01');await p.waitForFunction(()=>(document.getElementById('float-stage')||{}).hs);await q.goto(U+'/index.html?day=2027-02-01');
  const real=await p.evaluate(`(${look})((h=>h.books[h.items.findIndex(i=>i.shelf==='birthday')])(document.getElementById('float-stage').hs))`),early=await q.evaluate(`(e=>e?(${look})(e):'')(document.querySelector('.hs-first .hs-book'))`);
  if(real.replace(/0\.(\d)/g,'.$1')!==early.replace(/0\.(\d)/g,'.$1'))stops.add(`the front book written in index.html (.hs-first) is not the birthday book of the ring any more: ${early} there, ${real} in assets/motion.js`);
  await q.goto(U+'/index.html?day=2027-04-10');if(await q.locator('.hs-first').count())stops.add('the front book written in index.html also shows on days when another book comes first (season.js)');await p.close();await q.close();}
/* every cartoon body in the coach books stands exactly in its own box: a rule meant for another book once pushed the body down, and the head floated above the collar (Jian, Jan 1: "Head and body are disconnected?") */
for(const id of ['thank-you-coach','coach-basketball','coach-soccer']){const p=await b.newPage({viewport:{width:390,height:844}});await p.goto(`${U}/gifts/${id}.html`);await p.waitForSelector('.pl .ly',{state:'attached'});const n=await p.evaluate(()=>[...document.querySelectorAll('.pl')].filter(e=>e.offsetHeight).flatMap(e=>[...e.querySelectorAll(':scope>.ly')].map(l=>[l.offsetTop,l.offsetLeft,l.offsetHeight-e.offsetHeight,l.offsetWidth-e.offsetWidth])));
  if(!n.length)stops.add(`${id}: no cartoon coach on the page`);else if(n.some(q=>q.some(v=>Math.abs(v)>1)))stops.add(`${id}: the cartoon bodies don't stand where the heads are (moved by ${n.find(q=>q.some(v=>Math.abs(v)>1)).join(', ')} px). Look for a new CSS rule on .pl or .ly`);await p.close();}
/* the covers photographed from the real book: has the book changed since? */
{const p=await b.newPage(),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'covers-'));for(const [id,f] of Object.entries(HOME)){const png=path.join(tmp,id+'.png');await shoot(b,U,id,png);const d=await diff(p,data(png),data(path.join(ROOT,f)));if(process.env.QC_DEBUG)console.log(id,d.toFixed(2));if(d>3)stops.add(`${id}: the cover of the book changed (difference ${d.toFixed(1)}). Run tools/mockup/home-covers.mjs and tools/covers/make-small.py`);}
  for(const s of fs.readdirSync(path.join(ROOT,'assets/covers')).filter(x=>x.endsWith('.webp'))){const big=path.join(ROOT,'assets/books',s.replace('--','/'));if(!fs.existsSync(big))continue;const d=await diff(p,data(big),data(path.join(ROOT,'assets/covers',s)));if(process.env.QC_DEBUG)console.log(s,d.toFixed(2));if(d>1.5)stops.add(`assets/covers/${s} is an old copy (difference ${d.toFixed(1)}). Run: touch assets/books/${s.replace('--','/')} && python3 tools/covers/make-small.py`);}}
await b.close();srv.close();stops.forEach(x=>console.log('STOP',x));console.log(`${seen} covers on the home page looked at, ${stops.size} to fix`);process.exit(stops.size?2:0);
