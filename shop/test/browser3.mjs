// A gift without a photo, in a real browser against `npm run dev`: the giver on a phone, the parents on another phone. node test/browser3.mjs <pictures dir> [book] [desktop]
import {createRequire} from 'module';import fs from 'fs';import path from 'path';
import {fill,pick} from './fill.mjs';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),out=process.argv[2]||'/tmp/shop-gift',G=process.argv[3]||'knock-knock',S=process.env.SHOP||'http://localhost:8787',root=path.join(import.meta.dirname,'../..');fs.mkdirSync(out,{recursive:true});
import {execFileSync} from 'child_process';const big=out+'/face.jpg';execFileSync('convert',[path.join(root,'assets/img/home-grandma.webp'),'-resize','3000x3000','-quality','90',big]);
let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++;},how=process.argv[4]==='desktop'?{viewport:{width:1280,height:860}}:{...devices['iPhone 13']};
const b=await chromium.launch(),errs=[],person=async()=>{const c=await b.newContext(how),p=await c.newPage();await c.route(/fonts\.g/,r=>r.abort());p.setDefaultTimeout(12000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text())&&errs.push(m.text()));p.shot=n=>p.screenshot({path:`${out}/${n}.png`,fullPage:true});p.wide=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);return p;};
/* the giver: no photo, two taps to say so */
const p=await person();await p.goto(`${S}/start.html?gift=${G}`);await p.shot('1-photo-step');await p.locator('[data-st=ask]').click();
ok(await p.locator('#st-names [data-k]').count()===1,'only the name is asked');await p.locator('#st-names [data-k=Kid]').fill('Leo');await p.locator('#gl-line').fill('For Leo, from Aunt Rosa.');await p.shot('2-names');
await p.locator('[data-st=next]').click();await p.waitForTimeout(700);await p.locator('#st-ok').check();await p.locator('#st-go').click();ok(/your own name/i.test(await p.locator('#st-miss').textContent()),"the giver's name is needed");
await p.locator('#st-pick [data-to=by]').click();await p.locator('#gl-by').fill('Aunt Rosa');ok(await p.locator('#st-names [data-k=Kid]').inputValue()==='Leo'&&/Aunt Rosa/.test(await p.locator('#gl-line').inputValue()),'nothing typed is lost');
await p.locator('[data-st=next]').click();await p.waitForTimeout(700);ok(!await p.locator('#st-pick [data-ph],#st-pick [data-ws],#ph-panel,#xtra').count(),"nothing on the page asks for what the giver can't know");await p.shot('3-book');
await p.locator('#st-ok').check();await p.locator('#st-go').click();await p.waitForSelector('.ck');await p.waitForTimeout(300);ok(/parents add the photo/.test(await p.locator('.ck-list').textContent()),'the order says who adds the photo');await p.shot('4-checkout');ok(await p.wide()<=0,'nothing slides sideways');
await fill(p);await p.locator('#ck-ok').check();await p.locator('[data-ck=pay]').click();await p.locator('#demo').click();await p.waitForSelector('.side-acts');await p.shot('5-order');
const link=await p.locator('.side-acts').getAttribute('data-url');ok(/gift\.html#CB-/.test(link),'the link for the parents');
/* the parents, on their own phone */
const q=await person(),here=link.replace(/^https?:\/\/[^/]+/,S);await q.goto(here);await q.waitForSelector('#gl-start');await q.shot('6-parents');ok(!/\$\d/.test(await q.locator('body').innerText()),'no price on it');
await q.locator('#gl-start').click();await q.waitForSelector('.gather');ok(!await q.locator('[data-st=ask]').count(),'they are not sent on to somebody else');await q.shot('7-parents-photo');
await pick(q,q.locator('.gather [data-ph]').first(),big);await q.waitForSelector('.ph-dlg.hd [data-a=ok]:enabled',{timeout:40000});await q.locator('.ph-dlg [data-a=ok]').click();await q.waitForSelector('.gather .ga-said');await q.waitForTimeout(500);await q.locator('.gather [data-st=next]').first().click();
ok(await q.locator('#st-names [data-k=Kid]').inputValue()==='Leo','the name is in already');await q.shot('8-parents-names');
for(const f of await q.locator('#st-names input[type=text][data-k]').all())if(!await f.inputValue())await f.fill('Sam');
for(const f of await q.locator('#st-names .fld-many').all())for(let i=0;i<9&&!/That's/.test(await f.locator('.many-say').textContent());i++)await f.locator('.tapset button').nth(i).click();
await q.locator('.st-nav [data-st=next]').first().click();await q.waitForTimeout(900);ok(/Aunt Rosa/.test(await q.evaluate(()=>HHPhotos.words('ded'))),"the giver's line is in the book");
for(let i=0;i<8&&await q.locator('#st-pick:not([hidden]) [data-ws]').count();i++){await q.locator('#st-pick [data-ws]').first().click();const r=q.locator('.ws-dlg .ws-alts button').first();if(await r.count())await r.click();else await q.locator('.ws-dlg textarea').fill('Banana');await q.locator('.ws-dlg [data-a=ok]').click();await q.waitForTimeout(200);}
await q.shot('9-parents-book');await q.locator('#st-ok').check();await q.locator('#st-go').click();const miss=await q.locator('#st-miss').textContent({timeout:500}).catch(()=>'');if(miss)console.log('still missing:',miss);
await q.waitForSelector('#gl-go').catch(async e=>{console.log(await q.locator('#st-body').innerText());throw e;});await q.shot('10-parents-send');ok(!/\$\d/.test(await q.locator('#st-body').innerText()),'and no price at the end');await q.locator('#gl-go').click();ok(/tick/.test(await q.locator('.gl-say').textContent()),'the tick is needed');
await q.locator('#gl-ok').check();await q.locator('#gl-go').click();await q.waitForSelector('text=That\'s everything');await q.shot('11-parents-done');ok(await q.wide()<=0,'nothing slides sideways for them');
await q.goto('about:blank');await q.goto(here);await q.waitForSelector('text=The photo is in');ok(true,'the link says it is in');
await p.reload();await p.waitForSelector('.od-steps');ok(!await p.locator('.side-acts').count()&&/photo is in/i.test(await p.locator('#order').textContent()),"and so does the giver's order");
ok(!errs.length,'no script errors '+errs.join(' | '));await b.close();process.exit(bad?1:0);
