// A family's whole order in a real browser, on a phone, against `npm run dev`. node test/browser.mjs <pictures dir>
import {createRequire} from 'module';import fs from 'fs';import path from 'path';
import {fill} from './fill.mjs';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),out=process.argv[2]||'/tmp/shop-test',S=process.env.SHOP||'http://localhost:8787',root=path.join(import.meta.dirname,'../..');fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text())&&errs.push(m.text()));
p.setDefaultTimeout(12000);await c.route(/fonts\.g/,r=>r.abort());const shot=n=>p.screenshot({path:`${out}/${n}.png`,fullPage:true}),say=(...a)=>console.log(...a);
const next=async()=>{await p.locator('.st-nav [data-st=next]').first().click();await p.waitForTimeout(500);};
const names=async o=>{for(const [k,v] of Object.entries(o)){const f=p.locator(`#st-names [data-k="${k}"]`);if(await f.count()){const s=await f.first().evaluate(e=>e.type);s==='hidden'?await p.locator(`#st-names .tapset:has([data-k="${k}"]) button[data-v="${v}"]`).click():s.startsWith('select')?await f.first().selectOption(v):await f.first().fill(v);}}};
const finish=async()=>{await p.locator('#st-ok').check();await p.locator('#st-go').click();await p.waitForSelector('.ck');await p.waitForTimeout(300);};
const photo=path.join(root,'assets/img/home-grandma.webp');
/* book 1: a bedtime story with a photo */
await p.goto(S+'/start.html?gift=goat-reason');await names({Kid:'Theodora'});await next();
const spots=await p.evaluate(()=>HHGifts.find(g=>g.id==='goat-reason').spots.filter(s=>s.ratio).map(s=>s.k));say('photo spots',spots.join());
if(await p.locator('#rh-file').count()){await p.setInputFiles('#rh-file',path.join(root,'tools/artfix/samples/messy-00.jpg'));await p.locator('.ph-dlg [data-a=ok]').click();await p.waitForTimeout(800);await shot('0-photo');}
await finish();await shot('1-checkout');
await p.locator('[data-ck=pay]').click();say('without the tick:',await p.locator('.ck-say').textContent());
await p.locator('#ck-ok').check();await p.locator('[data-ck=more]').click();await p.waitForURL(/index\.html|\/#gifts|\/$/);say('header:',await p.locator('.hd-cart').getAttribute('aria-label'));
/* book 2: their art */
await p.goto(S+'/start.html?gift=fridge-gallery');await names({Kid:'Theodora',Age:'6'});await next();
await next();await finish();say('no art:',(await p.locator('.ck .notice').first().textContent()));
await p.locator('#st-body [data-st=back]').first().click();await p.waitForTimeout(300);await p.locator('.st-nav [data-st=names]').click();await next();
await p.setInputFiles('#st-art',['00','02','04','10'].map(n=>path.join(root,`tools/artfix/samples/messy-${n}.jpg`)));await p.waitForFunction(()=>/^4 pieces/.test(document.getElementById('art-n').textContent),null,{timeout:60000});
await next();await finish();await shot('2-two-books');say('total:',await p.locator('.ck .st-total dd').textContent());
await p.goto(S+'/cart.html');await p.waitForSelector('.ck');await shot('3-cart');
/* only while In My Words is on sale (config.json) */
if(JSON.parse(fs.readFileSync(path.join(root,'shop/config.json'),'utf8')).sell.includes('in-my-words')){await p.goto(S+'/start.html?gift=in-my-words');await names({Kid:'Leo'});await next();await next();await finish().catch(()=>{});await p.waitForTimeout(400);await shot('4-missing');}
/* pay with both */
await p.goto(S+'/start.html?gift=fridge-gallery');await names({Kid:'Theodora',Age:'6'});await next();await p.setInputFiles('#st-art',['00','02','04','10'].map(n=>path.join(root,`tools/artfix/samples/messy-${n}.jpg`)));await p.waitForFunction(()=>/^4 pieces/.test(document.getElementById('art-n').textContent),null,{timeout:60000});await next();await finish();
await fill(p);await p.locator('#ck-ok').check();await p.locator('[data-ck=pay]').click();await p.waitForSelector('#demo',{timeout:60000});await shot('5-pretend-payment');say('address bar keeps no secret:',!/[0-9a-f]{40}/.test(p.url()));
await p.locator('#demo').click();await p.waitForSelector('.od-steps');await shot('6-paid');const id=/CB-\w{8}/.exec(p.url())[0];say('order',id);
say('cart emptied:',await p.evaluate(()=>localStorage.getItem('hh-cart')));
fs.writeFileSync(out+'/state.json',JSON.stringify({id,storage:await c.storageState()}));say('errors',JSON.stringify(errs));await b.close();
