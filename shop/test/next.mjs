// "Who's next?": after a birthday book the order shows the next child's, one book for each age. Needs only the built pages (`node build.mjs demo`, any file server on dist) or `npm run dev`. node test/next.mjs <pictures dir>
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {pick} from './fill.mjs';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),out=process.argv[2]||'/tmp/shop-next',S=process.env.SHOP||'http://localhost:8787',face=path.join(import.meta.dirname,'../../assets/books/youre-welcome/eg-face.webp');fs.mkdirSync(out,{recursive:true});
let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++;},b=await chromium.launch();
const seed=(p,l)=>p.evaluate(l=>new Promise(ok=>{const r=indexedDB.open('hh-cart',1);r.onupgradeneeded=()=>r.result.createObjectStore('b',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>{const t=r.result.transaction('b','readwrite'),s=t.objectStore('b');s.clear();l.forEach(x=>s.put({item:{book:x,title:x,copies:1,fam:0,send:[]},files:[]}));t.oncomplete=()=>{r.result.close();ok();};};}),l);
await Promise.all([['phone',devices['iPhone 13']],['computer',{viewport:{width:1280,height:860}}]].map(async([view,how])=>{
  const c=await b.newContext({...how,deviceScaleFactor:1}),p=await c.newPage(),errs=[];p.setDefaultTimeout(15000);await c.route(/fonts\.g/,r=>r.abort());p.on('pageerror',e=>errs.push(e.message));
  const say=(x,t)=>ok(x,`${view}: ${t}`),box=p.locator('.ck-next'),wide=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  await p.goto(S+'/cart.html');await seed(p,['coach-soccer']);await p.reload();await p.waitForSelector('.ck-list');say(!await box.count(),'no question when there is no birthday book');
  await seed(p,['do-it']);await p.reload();await box.waitFor();say((await box.locator('[data-age]').allInnerTexts()).join()==='1,2,3,4,5,6,7,8,9,10','ages 1 to 10');
  await p.locator('#ck-ok').check();const names=new Set();
  for(let a=1;a<=10;a++){await box.locator(`[data-age="${a}"]`).click();const t=await box.locator('.ck-nb').innerText(),h=await box.locator('.ck-nb .btn').getAttribute('href');await box.locator('img').evaluate(i=>i.decode());names.add(h);say(new RegExp(`For turning ${a}\\.`).test(t)&&/\$42\.99 in this order, instead of \$47\.99/.test(t),`${a}: ${h}`);}
  say(names.size===10,'ten different books');say(await p.locator('#ck-ok').isChecked(),'the tick stays');say(await wide()<=0,'nothing slides sideways');
  await box.locator('[data-age="6"]').click();await box.scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/${view}-cart.png`});
  await box.locator('.ck-nb .btn').click();await p.waitForURL(/start\.html\?gift=youre-welcome/);say(true,'the button starts that book');
  /* from the last step of a book: it goes into the cart first */
  await seed(p,[]);await p.goto(S+'/start.html?gift=youre-welcome');await p.waitForSelector('.gather');const next=async()=>{await p.locator('[data-st=next]').first().click();await p.waitForTimeout(400);},field=k=>p.locator('#st-names .fld').filter({has:p.locator(`[data-k=${k}]`)});
  await next();await p.locator('#st-names [data-k=Kid]').fill('Leo');for(const k of ['New','Big','Food'])await field(k).locator('[data-fill]').first().click();
  for(const k of ['Month','Smile','Small1','Small2','Small3']){const s=field(k).locator('select');if(await s.count())await s.selectOption({index:1});else await field(k).locator('.tapset button').first().click();}
  await p.locator('#st-names [data-k=Friend]').fill('Max');await next();await pick(p,p.locator('#st-pick [data-ph]'),face);await p.waitForSelector('.ph-dlg.hd [data-a=ok]:enabled',{timeout:40000});await p.locator('dialog[open] [data-a=ok]').first().click();await p.waitForTimeout(900);
  await p.locator('#st-ok').check();await p.locator('#st-go').click();await box.waitFor();await box.locator('[data-age="4"]').click();say(/goes into your cart first/.test(await box.innerText()),'says the book on the page goes into the cart first');await box.scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/${view}-last-step.png`});
  await box.locator('.ck-nb .btn').click();await p.waitForURL(/gift=kid-parade/,{timeout:30000});await p.goto(S+'/cart.html');await p.waitForSelector('.ck-row');const t=await p.locator('.ck-list').innerText();say(/Leo/.test(t),'and it is there: '+t.replace(/\s+/g,' ').slice(0,80));
  say(!errs.length,'no errors '+errs.join());await c.close();}));
await b.close();process.exit(bad?1:0);
