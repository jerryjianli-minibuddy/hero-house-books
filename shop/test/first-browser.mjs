// Joining the email list for $10 off, on a phone and a computer, against `npm run dev`. node test/first-browser.mjs <pictures dir>
import {createRequire} from 'module';import fs from 'fs';import {fill} from './fill.mjs';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),out=process.argv[2]||'/tmp/shop-first',S=process.env.SHOP||'http://localhost:8787';fs.mkdirSync(out,{recursive:true});
let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++;},b=await chromium.launch();
for(const [name,o] of [['phone',devices['iPhone 13']],['computer',{viewport:{width:1280,height:900}}]]){
  const c=await b.newContext(o),p=await c.newPage(),errs=[],mail=`test-${name}-${Date.now()}@example.com`;p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));await c.route(/fonts\.g/,r=>r.abort());
  await p.goto(S+'/');await p.locator('#first').scrollIntoViewIfNeeded();await p.locator('#first').screenshot({path:`${out}/${name}-home.png`});
  await p.goto(S+'/start.html?gift=goat-reason');await p.locator('#st-names [data-k=Kid]').fill('Theodora');await p.locator('.st-nav [data-st=next]').first().click();await p.waitForTimeout(500);
  await p.locator('#st-ok').check();await p.locator('#st-go').click();await p.waitForSelector('.ck');
  if(!await p.locator('.st-total').count()){await p.screenshot({path:`${out}/${name}-odd.png`,fullPage:true});throw new Error('no total');}
  const total=()=>p.locator('.st-total dd').textContent();ok(await total()==='$54.89','the normal price: '+await total());
  await p.locator('#ck-ok').check();await p.locator('#fo-email').fill('nope');await p.locator('[data-first]').click();await p.waitForFunction(()=>document.querySelector('.ck-first > .fo-say').textContent);ok(/doesn't look right/.test(await p.locator('.ck-first > .fo-say').textContent()),'a wrong address says so');
  await p.locator('.ck').screenshot({path:`${out}/${name}-before.png`});
  await p.locator('#fo-email').fill(mail);await p.locator('#fo-email').press('Enter');await p.waitForSelector('[data-first-off]');ok(await total()==='$44.89'&&await p.locator('#ck-ok').isChecked(),'$10 off, the tick stays: '+await total());
  await p.locator('.ck').screenshot({path:`${out}/${name}-after.png`});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'nothing sticks out');
  await p.locator('[data-first-off]').click();await p.waitForSelector('#fo-email');ok(await total()==='$54.89','taken off');await p.locator('#fo-email').fill(mail);await p.locator('[data-first]').click();await p.waitForSelector('[data-first-off]');
  const pay=async()=>{await fill(p);await p.locator('#ck-ok').check();await p.locator('[data-ck=pay]').click();};
  const again=p.url();await pay();await p.waitForSelector('#demo',{timeout:60000});await p.locator('#demo').click();await p.waitForSelector('.od-steps');ok(!await p.evaluate(()=>localStorage.getItem('hh-first')),'used up after paying');
  /* the same address once more */
  await p.goto(S+'/start.html?gift=goat-reason');await p.locator('#st-names [data-k=Kid]').fill('Theodora');await p.locator('.st-nav [data-st=next]').first().click();await p.waitForTimeout(500);await p.locator('#st-ok').check();await p.locator('#st-go').click();await p.waitForSelector('#fo-email');await p.locator('#fo-email').fill(mail);await p.locator('[data-first]').click();await p.waitForSelector('[data-first-off]');
  await pay();await p.waitForSelector('.ck-say.bad');ok(/has one already/.test(await p.locator('.ck-say').textContent())&&await total()==='$54.89','a second order: '+await p.locator('.ck-say').textContent());
  await p.goto(S+'/leave.html#'+'0'.repeat(24)+'.'+'0'.repeat(32));await p.locator('#leave button').click();await p.waitForFunction(()=>/doesn't work/.test(document.getElementById('leave').textContent));ok(true,'a wrong unsubscribe link says so');
  ok(!errs.length,'no errors '+errs.join());await c.close();}
await b.close();process.exit(bad?1:0);
