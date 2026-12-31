// One order through every step in a real browser: book, payment, print files, the customer's yes, Jian's approval, the printer, shipped.
// In three other windows: node test/pretend.mjs 8790, then npm run dev with .dev.vars that also has OWNER_KEY, STRIPE_KEY=sk_test_x, RPI_TEST_KEY="Basic dGVzdA==",
// STRIPE_API and RPI_API=http://localhost:8790. Then: node test/whole.mjs <pictures dir>, with SHOP_KEY and OWNER_KEY in the environment
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {spawnSync} from 'child_process';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),out=process.argv[2]||'/tmp/whole',S='http://localhost:8787',M='http://localhost:8790',root=path.join(import.meta.dirname,'../..');fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch(),errs=[],win=async o=>{const c=await b.newContext(o);await c.route(/fonts\.g/,r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(e.message));return p;},say=(...a)=>console.log(...a);
const p=await win(devices['iPhone 13']),shot=(q,n)=>q.screenshot({path:`${out}/${n}.png`,fullPage:true});
await p.goto(S+'/start.html?gift=goat-reason');for(const [k,v] of [['Kid','Theodora']])await p.locator(`#st-names [data-k="${k}"]`).first().fill(v);await p.locator('.st-nav [data-st=next]').first().click();await p.waitForTimeout(500);
if(await p.locator('#rh-file').count()){await p.setInputFiles('#rh-file',path.join(root,'tools/artfix/samples/messy-00.jpg'));await p.locator('.ph-dlg [data-a=ok]').click();await p.waitForTimeout(800);}
await p.locator('#st-ok').check();await p.locator('#st-go').click();await p.waitForSelector('.ck');await p.locator('#ck-ok').check();await p.locator('[data-ck=pay]').click();
await p.waitForSelector('.od-steps',{timeout:60000});await shot(p,'1-paid');const id=/CB-\w{8}/.exec(await p.locator('#order').textContent())[0];say('paid at the pretend Stripe:',id,p.url());
const run=(...a)=>{const r=spawnSync('node',[path.join(root,'shop/orders.mjs'),a[0],id,out+'/orders',...a.slice(1)],{encoding:'utf8',env:{...process.env,SHOP_URL:S}});say(a[0],r.status,(r.stdout+r.stderr).trim().split('\n').slice(-4).join(' | '));return r.status;};
run('pull');run('make');if(run('proof'))run('proof','--looked');
await p.reload();await p.waitForSelector('.od-pages img');await shot(p,'2-pages');await p.locator('#od-ok').check();await p.locator('#od-y').click();await p.waitForFunction(()=>/You said yes\./.test(document.querySelector('h1').textContent));await shot(p,'3-yes');
const j=await win(devices['iPhone 13']);await j.goto(S+'/orders.html');await j.fill('#k','wrong');await j.locator('#orders form button').click();await j.waitForFunction(()=>/right/.test(document.querySelector('.ck-say').textContent));await shot(j,'4-sign-in');
await j.fill('#k',process.env.OWNER_KEY);await j.locator('#orders form button').click();await j.locator(`[data-open="${id}"]`).waitFor();await shot(j,'5-list');await j.locator(`[data-open="${id}"]`).click();
await j.locator('[data-price]').waitFor();await j.locator('summary',{hasText:'Change this address'}).click();await j.fill('[data-box="1"] [name=line1]','12 New Street');await shot(j,'6-order');await j.locator('[data-box="1"] button').click();await j.waitForFunction(()=>/address is changed/.test(document.body.textContent));
await j.locator('[data-price]').click();await j.locator('[data-send]').waitFor();await shot(j,'7-price');await j.locator('[data-send]').click();await j.locator('[data-ask]').waitFor();await shot(j,'8-at-the-printer');
const sent=(await (await fetch(M+'/seen')).json())[id+'-1-1t'];say('the printer got',JSON.stringify(sent.body.destination),JSON.stringify(sent.body.orderItems.map(i=>i.sku)));
for(const u of Object.values(sent.body.orderItems[0].product)){const r=await fetch(u),x=Buffer.from(await r.arrayBuffer());say('file',r.status,x.length,x.subarray(0,5).toString());}
await fetch(`${M}/move/${id}-1-1t/SHIPPED`);await j.locator('[data-ask]').click();await j.waitForFunction(()=>/Shipped\./.test(document.querySelector('.notice').textContent));await shot(j,'9-shipped');
await p.reload();await p.waitForSelector('.od-steps');await shot(p,'10-customer');
const k=await win({viewport:{width:1280,height:900}});await k.context().addCookies(await j.context().cookies());await k.goto(S+'/orders.html');await k.locator('[data-open]').first().waitFor();await shot(k,'11-computer');
say('errors',JSON.stringify(errs));await b.close();
