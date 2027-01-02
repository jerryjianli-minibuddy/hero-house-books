/* Orders every ready-made story the shortest way there is (assets/gifts.js, "The short way into a ready-made book"): only the first screen, filled in like a parent in a hurry.
   Checks on a phone: nothing on that screen can be missed, the book has every page, no name of ours is printed where the family gave none, no sentence starts small,
   nothing sticks out, every small detail shows a page it changes, the order reaches the payment step, and the print file made from that order says the same as the preview.
     python3 -m http.server 8123        (from the repo root)
     node tools/qc/short-start.mjs [--ids goat-reason,wave] [--w 390] [--out /tmp/short]
   Writes <out>/<id>.txt with every page's words. Read a new book's file yourself: a script can't hear a clumsy sentence. */
import {createRequire} from 'module';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','x.js'))('playwright');
const arg=k=>{const i=process.argv.indexOf('--'+k);return i<0?'':process.argv[i+1]||'1';},out=arg('out')||'/tmp/short',ORIGIN=arg('origin')||'http://localhost:8123',W=+(arg('w')||390);
fs.mkdirSync(out,{recursive:true});
const NAMES=['Zuri','Imani','Kofi','Priya','Anselm','Yuki','Tobias'],esc=s=>s.replace(/[^\w ]/g,'.');
const b=await chromium.launch();
/* every book is its own visit: the shop remembers a typed name, so in a shared one the next book would open with it filled in */
const visit=async()=>{const ctx=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true});
await ctx.route(u=>!u.href.startsWith(ORIGIN),r=>r.abort());
/* the shop isn't open on the test site: stand in for it, to see the order it would get */
await ctx.addInitScript(()=>{if(/start\.html/.test(location.pathname)){window.HHShop={extras:[]};window.HHOrder={mount:(el,x)=>{window.makeOrder=x.make;}};}});
return ctx;};
const open=async(ctx,u)=>{const p=await ctx.newPage();p.setDefaultTimeout(5000);p.bad=[];p.on('pageerror',e=>p.bad.push('script error: '+e.message));p.on('response',r=>r.status()>=400&&p.bad.push(r.status()+' '+r.url().split('/').pop()));await p.goto(ORIGIN+u);return p;};
const c0=await visit(),p0=await open(c0,'/start.html');let ids=await p0.evaluate(()=>HHGifts.filter(g=>g.quick).map(g=>g.id));await c0.close();if(arg('ids'))ids=arg('ids').split(',');
let failed=0;
async function one(id){const ctx=await visit();try{await order(ctx,id);}finally{await ctx.close();}}
async function order(ctx,id){const p=await open(ctx,'/start.html?gift='+id),say=[];
  const F=await p.evaluate(id=>{const g=HHGifts.find(x=>x.id===id);return g.fields.map(f=>({k:f.k,def:String(f.def),type:f.type||'',ask:g.quick.ask.includes(f.k),who:!!g.quick.who[f.k]}));},id);
  /* what stands in for a name that was left alone */
  const B=[...new Set(await p.evaluate(id=>[id,...(HHGifts.find(x=>x.id===id).parts||[]).map(x=>x.id)].map(i=>HHGifts.find(x=>x.id===i)).flatMap(g=>Object.values((g.drawnQuick||g.quick).bare).flat().filter(r=>/^\{\w+\}$/.test(r[0])&&/^[a-z]/.test(r[1])&&r[1].includes(' ')).map(r=>r[1].replace(/@\w+/,'(dog|cat|teddy bear)').replace(/\{\w+\}/,'\\w+'))),id))];
  await p.click('[data-st=next]');if(!await p.textContent('#st-miss'))say.push('goes on without a name');
  let n=0;for(const i of await p.$$('#st-names input[type=text]'))if(await i.isVisible())await i.fill(NAMES[n++%7]);
  for(const i of await p.$$('#st-names input[type=number]'))if(await i.isVisible())await i.fill('4');
  for(const f of F.filter(f=>f.ask&&f.type==='number')){const t=await p.$(`#st-names .tapset:has([data-k="${f.k}"]) button`);if(t)await t.click();}
  for(const s of await p.$$('#st-names select'))if(await s.isVisible()&&!await s.inputValue())await s.selectOption({index:1});
  for(const t of await p.$$('#st-names .tapset:not(:has([aria-checked="true"]))'))await (await t.$('button')).click();
  await p.screenshot({path:`${out}/${id}-1.png`,fullPage:true});
  await p.click('[data-st=next]');
  if(!await p.$('#st-book .spread'))say.push('stuck on the first screen: '+await p.textContent('#st-miss'));
  else{await p.waitForTimeout(300);
    /* the closed front cover, every open pair, and the back cover where there is one */
    const P=await p.evaluate(async()=>{const b=document.getElementById('st-book');for(let i=0;i<99;i++)b.onkeydown({key:'ArrowRight'});return +b.dataset.at+1;}),pages=[];
    const read=async()=>{pages.length=0;await p.evaluate(()=>{for(let i=0;i<99;i++)document.getElementById('st-book').onkeydown({key:'ArrowLeft'});});for(let i=0;i<P;i++)pages.push(await p.evaluate(()=>{const s=document.querySelector('#st-book .spread'),sn=s.querySelector('.sn-front'),q=s.querySelector('.page')||sn||s.firstElementChild,/* the closed book stands at an angle: only its words are read */r=q.getBoundingClientRect(),x={t:(sn||s).innerText.replace(/\n+/g,'\n').trim(),pic:!!q.querySelector('img,svg,.ph-slot,i'),cut:!sn&&[...q.querySelectorAll('p,h4,li')].some(c=>{const z=c.getBoundingClientRect();return z.height&&(z.right>r.right+2||z.bottom>r.bottom+2||z.top<r.top-2);})};document.getElementById('st-book').onkeydown({key:'ArrowRight'});return x;}));};await read();
    const text=pages.map((x,i)=>`[${i+1}] ${x.t}${x.pic?' (picture)':''}`).join('\n'),title=await p.textContent('#st-title'),ours=await p.textContent('#qk-ours');
    fs.writeFileSync(`${out}/${id}.txt`,`${title}\n${text}\n\n${ours}`);
    pages.forEach((x,i)=>{const at=`page ${i+1}`;if(!x.t&&!x.pic)say.push(`${at} is empty`);if(x.cut)say.push(`${at}: words stick out`);if(/undefined|\bNaN\b|\{\w|@[A-Z]/.test(x.t))say.push(`${at}: code in the words: ${x.t.slice(0,80)}`);
      if(B.length)for(const m of x.t.matchAll(new RegExp(`(^|\\n|[.!?]["”]? |[“"])(${B.join('|')})\\b`,'g')))say.push(`${at}: small letter at "${m[0].trim()}"`);});
    for(const f of F.filter(f=>!f.type&&f.def)){const re=new RegExp('\\b'+esc(f.def)+'(?!\\w)');if(!re.test(title+text))continue;if(!f.ask&&!ours.includes(f.def))say.push(`our "${f.def}" (${f.k}) is printed and nobody was told`);if(f.ask&&!f.who&&!(await p.textContent('#st-names-list')).includes(f.def))say.push(`our "${f.def}" (${f.k}) is printed though a name was typed`);}
    const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth);let w=await wide();if(w>W)say.push(`the page is ${w} wide on a ${W} phone`);
    await p.evaluate(()=>document.querySelectorAll('.qk-more details.panel').forEach(x=>x.open=true));await p.waitForTimeout(200);w=await wide();if(w>W)say.push(`with the boxes open the page is ${w} wide`);
    const dead=await p.evaluate(()=>[...document.querySelectorAll('#qk-details .fields>*')].map(f=>{const i=f.querySelector('[data-k]');i.dispatchEvent(new Event('focusin',{bubbles:true}));const g=document.getElementById('qk-page');return !g||g.hidden?i.dataset.k:'';}).filter(Boolean));if(dead.length)say.push('changes no page: '+dead.join(', '));
    await p.addStyleTag({content:'.site-head{position:static!important}'});await p.screenshot({path:`${out}/${id}-2.png`,fullPage:true});
    /* the pages that ask "did this really happen?" */
    let picked=0;for(let i=0;i<14;i++){const l=await p.$('#st-pick:not([hidden]) [data-ws]');if(!l)break;picked++;const name=await l.textContent();await p.click('#st-pick [data-ws]');const a=await p.$('dialog[open] .ws-alts button, dialog[open] [data-alt]');if(!a){say.push('nothing to tap for '+name);break;}await a.click().catch(()=>{});await p.waitForTimeout(60);const ok=await p.$('dialog[open] .btn:not(.ghost)');if(ok)await ok.click({timeout:800}).catch(()=>{}); /* it may have closed by itself */await p.waitForTimeout(80);}
    if(picked){await p.waitForTimeout(300);await read();}
    await p.check('#st-ok');await p.click('#st-go');await p.waitForTimeout(150);if(await p.$('#st-go'))say.push('does not reach the payment step: '+await p.textContent('#st-miss'));
    else{const it=await p.evaluate(()=>window.makeOrder&&makeOrder().item);if(!it)say.push('no order was made');else await print(ctx,id,it,pages.map(x=>x.t),say);}}
  say.push(...p.bad);await p.close();
  /* the same visit, a second time: the name may be filled in by now, but once it is wiped the form must ask again */
  const q=await open(ctx,'/start.html?gift='+id);for(const i of await q.$$('#st-names input[type=text]'))if(await i.isVisible())await i.fill('');
  await q.click('[data-st=next]');if(!await q.textContent('#st-miss'))say.push('goes on after the remembered name is wiped');
  if(say.length)failed++;console.log((say.length?'LOOK  ':'ok    ')+id+(say.length?'\n      '+[...new Set(say)].join('\n      '):''));}
/* the pages the printer gets, from the same order */
const flat=t=>t.replace(/\s+/g,' ').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").trim();
async function print(ctx,id,it,pages,say){const p=await ctx.newPage();p.setDefaultTimeout(40000);await p.addInitScript(o=>{window.ORDER=o;},{book:id,lang:it.lang,answers:it.answers,photos:{},words:it.words});
  await p.goto(ORIGIN+'/tools/print/story-book.html?part=interior');await p.waitForFunction('window.__report');const r=await p.evaluate(()=>({...window.__report,text:[...document.querySelectorAll('.ppg')].map(x=>x.innerText)})),all=flat(r.text.join('\n'));await p.close();
  fs.writeFileSync(`${out}/${id}.json`,JSON.stringify(it,null,1));
  /* web pictures and a stand-in font here: sharpness and fit are make-story-book.mjs's job */
  r.problems.filter(x=>!/ppi where they print|^Words don't fit/.test(x)).forEach(x=>say.push('print: '+x));if(!it.answers)say.push('the order has no answers');
  /* page 1 is the cover, 2 the name, 3 the first page's photo and words */
  pages.slice(3).forEach((t,i)=>{const w=flat(t.replace(/^\+( Your photo)?$|^Your photo$/gm,''));if(w&&!all.includes(w))say.push(`page ${i+4} prints differently: ${w.slice(0,90)}`);});}
const q=ids.slice();await Promise.all(Array.from({length:6},async()=>{while(q.length){const id=q.shift();await one(id).catch(e=>{failed++;console.log('LOOK  '+id+'\n      '+e.message.slice(0,300));});}}));
await b.close();console.log(`${ids.length-failed} of ${ids.length} passed. Words and pictures: ${out}`);process.exit(failed?1:0);
