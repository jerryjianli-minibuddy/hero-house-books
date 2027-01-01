// What is still missing, said above the button: You're Welcome with questions left open, In My Words with photos left out. Against `npm run dev`. node test/left.mjs <pictures dir>
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {pick} from './fill.mjs';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),out=process.argv[2]||'/tmp/shop-left',S=process.env.SHOP||'http://localhost:8787',face=path.join(import.meta.dirname,'../../assets/books/youre-welcome/eg-face.webp');fs.mkdirSync(out,{recursive:true});
let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++;},b=await chromium.launch();
for(const [view,how] of [['phone',devices['iPhone 13']],['computer',{viewport:{width:1280,height:860}}]]){
  const c=await b.newContext({...how,deviceScaleFactor:1}),p=await c.newPage(),errs=[];p.setDefaultTimeout(9000);await c.route(/fonts\.g/,r=>r.abort());p.on('pageerror',e=>errs.push(e.message));
  const next=async()=>{await p.locator('[data-st=next]').first().click();await p.waitForTimeout(500);},rows=()=>p.locator('#st-pick:visible li').allInnerTexts(),shot=n=>p.screenshot({path:`${out}/${view}-${n}.png`}),wide=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),field=k=>p.locator('#st-names .fld').filter({has:p.locator(`[data-k=${k}]`)});
  await p.goto(S+'/start.html?gift=youre-welcome');await p.waitForSelector('.gather');await next();await p.waitForSelector('#st-names');
  ok(await p.locator('.fld.need').count()===10,view+': the name and nine questions are marked as needed, '+await p.locator('.fld.need').count());await shot('1-names');
  await p.locator('#st-names [data-k=Kid]').fill('Leo');for(const k of ['New','Big','Food'])await field(k).locator('[data-fill]').first().click();await p.waitForTimeout(100);ok(await p.locator('.fld.need').count()===6,'the mark goes once it is answered');
  await next();await p.waitForSelector('#st-go');let l=await rows();ok(l.length===8,'six questions, the photo and the box: '+l.join(' | ').replace(/\n/g,' '));
  ok(await p.evaluate(()=>getComputedStyle(document.getElementById('st-go')).opacity)==='1','the button is not pale');await p.locator('#st-ok').check();ok((await rows()).length===7,'the tick takes its line away');
  await p.locator('#st-go').click();await p.waitForTimeout(700);ok(/Still missing/.test(await p.locator('#st-miss').innerText()),await p.locator('#st-miss').innerText());ok(await p.evaluate(()=>{const r=document.querySelector('#st-pick li').getBoundingClientRect();return r.top>0&&r.bottom<innerHeight;}),'and the list is in sight');await shot('2-left');ok(await wide()<=0,'nothing slides sideways');
  await p.locator('#st-pick [data-to=Month]').click();await p.waitForTimeout(700);ok(await p.evaluate(()=>document.activeElement.dataset.k==='Month'),'a line leads to its question');await shot('3-question');
  for(const k of ['Month','Smile','Small1','Small2','Small3']){const s=field(k).locator('select');if(await s.count())await s.selectOption({index:1});else await field(k).locator('.tapset button').first().click();};
  await next();await p.waitForSelector('#st-go');l=await rows();ok(l.length===2&&await p.locator('#st-ok').isChecked(),'answers from a list leave the tick alone: '+l.join(' | ').replace(/\n/g,' '));
  await p.locator('#st-pick [data-to=Friend]').click();await p.locator('#st-names [data-k=Friend]').fill('Max');await next();ok(!await p.locator('#st-ok').isChecked(),'a typed name asks for the tick again');
  await pick(p,p.locator('#st-pick [data-ph]'),face);await p.waitForSelector('.ph-dlg.hd [data-a=ok]:enabled',{timeout:40000});await p.locator('dialog[open] [data-a=ok]').first().click();await p.waitForTimeout(900);
  l=await rows();ok(l.length===1,'one thing left: '+l.join().replace(/\n/g,' '));await p.locator('#st-go').click();await p.waitForTimeout(800);ok(await p.evaluate(()=>document.activeElement.id==='st-ok'),'the button leads to the box');await shot('4-box');
  await p.locator('#st-ok').check();ok(!(await rows()).length,'nothing left, no list');await shot('5-ready');await p.locator('#st-go').click();await p.waitForSelector('.ck');await p.waitForTimeout(400);
  const t=await p.locator('.ck .st-left li').allInnerTexts();console.log('     on the last step:',t.join(' | ').replace(/\n/g,' ')||'nothing');
  /* the last step of a book made of their own answers */
  if(JSON.parse(fs.readFileSync(path.join(import.meta.dirname,'../config.json'),'utf8')).sell.includes('in-my-words')){ /* hidden since Jan 1, 2027 */
  await p.goto(S+'/start.html?gift=in-my-words');await p.waitForSelector('#st-names');await p.locator('#st-names [data-k=Kid]').fill('Leo');for(let i=0;i<4&&!await p.locator('#st-go').count();i++)await next();
  await p.locator('#st-ok').check();await p.locator('#st-go').click();await p.waitForSelector('.ck .st-left');const n=await p.locator('.ck .st-left li').count();await p.locator('.ck .st-left').scrollIntoViewIfNeeded();await shot('6-last-step');
  await p.locator('.ck .st-left [data-ws]').first().click();await p.locator('dialog[open] textarea').first().fill('Bananas are just soft sticks.');await p.locator('dialog[open] [data-a=ok]').first().click();await p.waitForTimeout(900);const m=await p.locator('.ck .st-left li').count();ok(m===n-1,`filled in from the last step: ${n} left, then ${m}`);ok(await wide()<=0,'nothing slides sideways');}
  ok(!errs.length,'no errors '+errs.join());await c.close();}
await b.close();process.exit(bad?1:0);
