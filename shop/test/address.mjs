// An extra copy to another address, typed in a real browser on a phone and a computer, against `npm run dev`. node test/address.mjs <pictures dir>
import {createRequire} from 'module';import fs from 'fs';
import {fill} from './fill.mjs';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),out=process.argv[2]||'/tmp/shop-address',S=process.env.SHOP||'http://localhost:8787';fs.mkdirSync(out,{recursive:true});
let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++;};const b=await chromium.launch();
for(const [name,o] of [['phone',devices['iPhone 13']],['computer',{viewport:{width:1280,height:900}}]]){
  const c=await b.newContext(o),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message+' '+p.url()+' '+(e.stack||'').split('\n').slice(1,3)));p.setDefaultTimeout(12000);await c.route(/fonts\.g/,r=>r.abort());
  const sum=()=>p.locator('.ck .st-sum').innerText().then(t=>t.replace(/\s+/g,' ')),f=(k,i=0)=>p.locator(`.ck-to[data-i="${i}"] [data-f=${k}]`),shot=n=>p.locator('.ck').screenshot({path:`${out}/${name}-${n}.png`});
  /* a finished book waiting in the cart */
  await p.goto(S+'/cart.html');await p.waitForSelector('.ck');
  await p.evaluate(()=>new Promise((yes,no)=>{const r=indexedDB.open('hh-cart',1);r.onsuccess=()=>{const t=r.result.transaction('b','readwrite');t.objectStore('b').put({item:{book:'keys-asleep',title:'The Keys Are Asleep, Nora',lang:'en',copies:1,fam:0,answers:{Kid:'Nora'}},files:[]});t.oncomplete=yes;t.onerror=no;};}));
  await p.reload();await p.waitForSelector('.ck-row');ok(!await p.locator('[data-tick]').count()&&/\$6\.90.*\$46\.89/.test(await sum()),name+': one copy has no second address, $46.89');
  await p.locator('[data-copies]').selectOption('2');await p.waitForSelector('[data-tick]');ok(/Free.*\$69\.98/.test(await sum()),name+': two copies ship free');
  await p.locator('[data-tick]').check();await f('name').waitFor();ok(/1 extra address \$6\.90.*\$76\.88/i.test(await sum()),name+': plus $6.90 is $76.88');
  await fill(p);
  await p.locator('#ck-ok').check();await p.locator('[data-ck=pay]').click();ok(/Their name/.test(await p.locator('.ck-say').innerText()),name+': an empty address stops the order');
  await f('name').fill('Grandma Rose');await f('line1').fill('2 Oak Ave');await f('city').fill('Reno');await f('state').selectOption('NV');await f('zip').fill('895');await p.locator('[data-ck=pay]').click();ok(/ZIP/.test(await p.locator('.ck-say').innerText()),name+': a short ZIP stops it');
  await f('zip').fill('89501');await f('city').click();await shot('1-address');
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+': nothing sticks out');
  await p.locator('[data-copies]').selectOption('4');await p.locator('[data-away]').click();await f('name',1).waitFor();ok(/2 extra addresses \$13\.80/i.test(await sum()),name+': two addresses');ok(await p.locator('#ck-ok').isChecked(),name+': the tick stays');
  await f('n').selectOption('2');await f('name',1).fill('Aunt Bea');await shot('2-two');ok(!await p.locator('[data-away]:not([data-less])').count(),name+': one copy stays with the buyer');
  await p.locator('[data-less="1"]').click();await p.waitForFunction(()=>document.querySelectorAll('.ck-to[data-i]').length===1);await p.locator('[data-copies]').selectOption('2');await p.waitForFunction(()=>!document.querySelector('.ck-to[data-i] [data-f=n]'));
  await p.reload();await p.waitForSelector('.ck-to[data-i]');ok(await f('line1').inputValue()==='2 Oak Ave',name+': the address is still there after a reload');
  await p.locator('#ck-ok').check();await p.locator('[data-ck=pay]').click();await p.waitForSelector('#demo');ok(/\$76\.88/.test(await p.locator('h1').innerText()),name+': the payment page says $76.88');
  await p.locator('#demo').click();await p.waitForSelector('.od-steps');const t=(await p.locator('#order').innerText()).replace(/\s+/g,' ');ok(/1 to Grandma Rose, 2 Oak Ave, Reno, NV 89501/.test(t)&&/The rest ships to/i.test(t),name+': the order page shows both addresses');await p.screenshot({path:`${out}/${name}-3-order.png`,fullPage:true});
  console.log(name,'order',/CB-\w{8}/.exec(p.url())[0]);ok(!errs.length,name+': no errors '+errs);await c.close();}
await b.close();process.exit(bad?1:0);
