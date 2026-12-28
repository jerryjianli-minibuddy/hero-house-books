// The rest of the order: the customer looks through the pages, asks for a change, says yes; the shop's list follows. Run after browser.mjs, orders.mjs make and proof.
// node test/browser2.mjs <pictures dir> <change|yes|shop>
import {createRequire} from 'module';import fs from 'fs';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),out=process.argv[2],what=process.argv[3],S=process.env.SHOP||'http://localhost:8787',st=JSON.parse(fs.readFileSync(out+'/state.json'));
const b=await chromium.launch(),c=await b.newContext({...devices[what==='shop'?'Desktop Chrome':'iPhone 13'],storageState:what==='shop'?undefined:st.storage}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await c.route(/fonts\.g/,r=>r.abort());
if(what==='shop'){await p.goto(S+'/orders.html');await p.fill('#k',process.env.SHOP_KEY||'test-admin-key');await p.click('form .btn');await p.waitForSelector('[data-open]');await p.screenshot({path:out+'/9-list.png'});await p.click(`[data-open="${st.id}"]`);await p.waitForSelector('[data-back]');await p.screenshot({path:out+'/10-order.png',fullPage:true});}
else{await p.goto(S+'/order.html?id='+st.id);await p.waitForSelector('#yes');await p.waitForFunction(()=>document.querySelectorAll('#pages img').length>=2);const n=await p.locator('#pages figure').count();await p.locator('#pages figure').last().scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('#pages figure:last-child img'));console.log('pages',n);await p.evaluate(()=>scrollTo(0,0));
  if(what==='change'){await p.screenshot({path:out+'/7-proof.png'});await p.locator('#yes').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await p.screenshot({path:out+'/7b-yes.png'});await p.locator('#yes summary').click();await p.fill('#od-t','Page 4 of the art book: please call it Rainbow Cat.');await p.click('#od-c');}
  else{await p.click('#od-y');console.log('without the tick:',await p.locator('.od-yes .ck-say').textContent());await p.check('#od-ok');await p.click('#od-y');}
  await p.waitForSelector('#yes',{state:'detached'});console.log(await p.locator('h1').textContent());await p.screenshot({path:`${out}/8-${what}.png`});}
await b.close();
