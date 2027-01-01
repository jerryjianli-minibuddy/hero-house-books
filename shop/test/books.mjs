// Orders books in a real browser, up to "paid", the way a family would: every question answered, every photo the book asks for put in. Against `npm run dev`, or a test shop with SHOP=address.
// node test/books.mjs <pictures dir> <book id> [book id ...]     then: orders.mjs pull and make for each order it names (written to orders.json)
// PLAYERS=24 sets the size of a team. LINK=1 has every family fill in its own page through the shared link; their photos are numbered from 101.
// Every photo is a numbered picture, so the printed pages show at once whether each one landed in its own place.
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
import {fill,pick} from './fill.mjs';
const {chromium,devices}=createRequire(import.meta.url)('playwright'),[out,...ids]=process.argv.slice(2),S=process.env.SHOP||'http://localhost:8787';fs.mkdirSync(out,{recursive:true});
const NAMES=['Sofia','Mateo','Ruby','Lincoln','Amara','Jonas','Priya','Owen','Lucia','Theo','Hazel','Kai'],done=fs.existsSync(out+'/orders.json')?JSON.parse(fs.readFileSync(out+'/orders.json')):{};
const photo=n=>{const f=`${out}/photo-${n}.jpg`;if(!fs.existsSync(f))execFileSync('convert',['-size','3200x3200',`gradient:hsl(${n*47%360},70%,75%)-hsl(${(n*47+60)%360},60%,45%)`,'-gravity','center','-pointsize','1100','-fill','white','-stroke','black','-strokewidth','12','-annotate','0',String(n),'-quality','88',f]);return f;};
/* a head spot takes only a photo with a face in it, so all heads are this one */
const FACE=out+'/face.jpg';if(!fs.existsSync(FACE))execFileSync('convert',[path.join(import.meta.dirname,'../../assets/photo-guide/good.webp'),'-resize','2400x2400','-unsharp','0x8+3+0','-attenuate','.35','+noise','Gaussian',FACE]);
const TEAM=id=>/^(thank-you-coach|coach-)/.test(id);
const b=await chromium.launch();let bad=0;
async function order(id){
  const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(9000);await c.route(/fonts\.g/,r=>r.abort());
  let n=0,k=0,picked=false;const cur=()=>p.locator('#st-steps li[aria-current]').innerText().then(t=>t.replace(/\s+/g,' ')).catch(()=>''),next=async()=>{await p.locator('[data-st=next]').first().click();await p.waitForTimeout(350);};
  const put=async btn=>{const at=await btn.getAttribute('data-ph');n++;await pick(p,btn,head=>head||/^(front|[fa]\d+)$/.test(at||'')?FACE:photo(n));if(await p.waitForSelector('.ph-dlg.hd',{timeout:900}).catch(()=>0))await p.waitForSelector('.ph-dlg.hd [data-a=ok]:enabled',{timeout:40000});await dialog();};
  const dialog=async()=>{await p.waitForTimeout(700);const box=p.locator('dialog[open] textarea').first();if(await box.count()&&await box.isVisible()&&!await box.inputValue())await box.fill('We laughed until dinner.');const go=p.locator('dialog[open] [data-a=ok]').first();if(await go.count())await go.click();await p.waitForTimeout(400);};
  /* LINK=1: the team parent makes the link, and every family opens it on its own phone and fills in its page */
  const families=async open=>{
    const N=+process.env.PLAYERS||12,names=[...NAMES,...NAMES.map((x,i)=>x+' '+'BCDEFGHIJKLM'[i]+'.')].slice(0,N);
    for(let i=1;i<=N;i++)await p.locator(`main [data-wk="n${i}"]:visible`).first().fill(names[i-1]);
    await p.locator('[data-team-link]:visible').first().click();await p.waitForURL(/\/team(\.html)?#/);await p.waitForSelector('.ask-msg');const link=/https?:\S+join\.html#\S+/.exec(await p.locator('.ask-msg').innerText())[0];
    for(let i=1;i<=N;i++){const cc=await b.newContext({...devices[i%3?'iPhone 13':'Pixel 7'],deviceScaleFactor:1}),f=await cc.newPage();f.setDefaultTimeout(9000);f.on('pageerror',e=>errs.push('family: '+e.message));await cc.route(/fonts\.g/,r=>r.abort());await f.goto(link);
      await f.locator('[data-pick]').filter({hasText:new RegExp(`^${names[i-1].replace('.','\\.')}$`)}).click();
      if(i%2){await pick(f,f.locator('[data-photo]'),FACE);await f.waitForSelector('.ph-dlg.hd [data-a=ok]:enabled',{timeout:40000});await f.locator('dialog[open] [data-a=ok]').first().click();await f.waitForSelector('[data-nophoto]');}
      else{await f.locator('[data-look] summary').click();await f.locator('[data-look] [data-head]').nth(i%6).click();}
      for(const [k,v] of [['j',String(i+20)],['t',`Title from family ${i}`],['q',`Family ${i} says thank you, Coach.`]])if(await f.locator(`[name=${k}]`).count())await f.locator(`[name=${k}]`).fill(v);
      await f.locator('[name=ok]').check();await f.locator('.tl-go').click();await f.waitForSelector('.tl-done');await cc.close();}
    await p.reload();await p.waitForSelector('[data-pull]');const h=await p.locator('h1').innerText();if(!h.includes(`${N} of ${N}`))throw new Error('team page says '+h);
    await p.locator('[data-pull]').click();await p.waitForURL(/\/start/);await p.waitForTimeout(1500);
    for(let z=0;z<3&&!await p.locator('main [data-wk=n1]').count();z++)await next();await open();
    if(await p.locator('main [data-wk=q1]').first().inputValue()!=='Family 1 says thank you, Coach.')throw new Error("the families' words did not arrive");
  };
  let filled=false,art=false;
  /* a team book: every player gets a name, a number, a title and words. A photo for the odd ones, a cartoon head for the others */
  const team=async()=>{
    const open=()=>p.evaluate(()=>document.querySelectorAll('main details').forEach(d=>d.open=true)),all=(q,a)=>p.evaluate(([q,a])=>[...new Set([...document.querySelectorAll(q)].filter(e=>e.offsetParent).map(e=>e.dataset[a]))],[q,a]);await open();
    const T=TEAM(id);if(T&&!await p.locator('[data-wk=n1]').count())throw new Error('no place for the players');
    if(filled)return;filled=true;if(T&&process.env.LINK)await families(open);
    const TITLE=['Mayor of Second Place','Minister of Snacks','Captain of Loud','The Calm One','Keeper of the Water Bottles'],LINE=['Knew the snack schedule by heart.','Waved every time.','Asked the question we were all wondering about.'],SAY=['You never got mad about the dandelions.','I can do it by myself now. Thank you, Coach.','You told us to have fun and then we did.'];
    for(const w of await all('main [data-wk]','wk')){const f=p.locator(`main [data-wk="${w}"]:visible`).first(),[,a,i]=/^([a-z]+?)(\d*)$/.exec(w)||[];
      if(!await f.count()||await f.inputValue())continue;
      if(!T){/* a question of their own is allowed, not needed */if(!await f.evaluate(e=>!!e.closest('details details')))await f.fill(`Words for ${w}.`);continue;}
      await f.fill(i&&a==='n'?NAMES[(i-1)%NAMES.length]+(i>NAMES.length?' '+'BCDEFGHIJKLM'[(i-1)%NAMES.length]+'.':''):i&&a==='j'?String(+i+2):i&&a==='t'?TITLE[i%TITLE.length]:i&&a==='y'?LINE[i%LINE.length]:i&&a==='q'?SAY[i%SAY.length]:'Words from the team.');}
    for(const h of await all('main [data-ph]','ph')){const i=/^f(\d+)$/.exec(h);if(T&&i&&+i[1]&&process.env.LINK)continue;if(T&&i&&+i[1]&&i[1]%2===0){const box=p.locator('main details').filter({has:p.locator(`[data-wk="n${i[1]}"]`)}).last(),b=box.locator('[data-head]');if(await b.count()){await b.nth(i[1]%await b.count()).click();await open();continue;}}
      await put(p.locator(`main [data-ph="${h}"]:visible`).first());await open();}
  };
  try{
    await p.goto(`${S}/start.html?gift=${id}`);await p.waitForSelector('#st-names, .gather');await p.waitForTimeout(500);
    if(await p.locator('.gather').count()){const f=p.locator('.gather input[type=file]').first(),ph=p.locator('.gather [data-ph]').first();if(await ph.count()&&await ph.isVisible())await put(ph);else if(await f.count()){await f.setInputFiles(photo(++n));await dialog();}await next();}
    for(let round=0;round<14;round++){
      const step=await cur();
      for(const f of await p.locator('#st-names input:visible').all()){const t=await f.getAttribute('type');if(t==='number'){if(!await f.inputValue())await f.fill('6');}else if((!t||t==='text')&&!await f.inputValue())await f.fill(NAMES[k++%NAMES.length]);}
      /* a list left alone still says our example, so pick something in each */
      if(!picked&&await p.locator('#st-names').count()){picked=true;let i=0;for(const f of await p.locator('#st-names .fld:not(.fld-many) select:visible').all()){const m=await f.locator('option').count();if(m>1)await f.selectOption(process.env.PLAYERS&&await f.getAttribute('data-k')==='Size'?process.env.PLAYERS:{index:1+i++%(m-1)});}
        /* the same question asked three times wants three different answers */
        i=0;for(const t of await p.locator('#st-names .fld:not(.fld-many) .tapset').all())if(await t.isVisible()&&!await t.locator('[aria-checked="true"]').count()){const a=t.locator('button');await a.nth(i++%await a.count()).click();}}
      for(const t of await p.locator('#st-names .fld:not(.fld-many) .tapset:not(:has([aria-checked="true"]))').all())if(await t.isVisible())await t.locator('button').first().click();
      for(const m of await p.locator('#st-names .fld-many').all())for(let z=0;z<24&&await m.isVisible()&&!/^That's/.test(await m.locator('.many-say').innerText());z++){const t=m.locator('.tapset button[aria-pressed="false"]').first();if(!await t.count())break;await t.click();}
      if(await p.locator('.ck').count())break;
      if(await p.locator('#st-ok').count())await p.locator('#st-ok').check({timeout:2500}).catch(()=>{});
      const asked=await p.locator('#st-pick [data-ph],#st-pick [data-ws]').count();for(let z=0;z<60;z++){const t=p.locator('#st-pick:visible button:not([data-st])').first();if(!await t.count())break;if(await t.getAttribute('data-ph')!==null)await put(t);else{await t.click();await dialog();}}
      if(await p.locator('main [data-wk]:visible').count()&&(TEAM(id)||!asked))await team();
      /* My First Art Book: enough drawings to fill it */
      if(await p.locator('#st-art').count()&&!art){art=true;await p.locator('#st-art').setInputFiles(Array.from({length:21},()=>photo(++n)));await p.waitForTimeout(6000);await dialog();}
      const miss=await p.locator('#st-miss').innerText().catch(()=>'');await next();if(await cur()===step&&!await p.locator('.ck').count()&&round>2&&miss)throw new Error(`stops at "${step}": ${miss}`);
    }
    await p.waitForSelector('.ck');const todo=await p.locator('.ck-say').allInnerTexts();if(todo.join('').includes('missing'))throw new Error('not ready to order');const sum=(await p.locator('.ck .st-sum').innerText()).replace(/\s+/g,' ');await fill(p);await p.locator('#ck-ok').check();await p.locator('[data-ck=pay]').click();await p.waitForSelector('#demo',{timeout:60000});await p.locator('#demo').click();await p.waitForSelector('.od-steps');
    done[id]=/CB-\w{8}/.exec(p.url())[0];console.log('ok  ',id,done[id],`${n} photos |`,sum,errs.length?'| ERRORS '+errs:'');if(errs.length)bad++;
  }catch(e){bad++;console.log('FAIL',id,e.message.split('\n')[0],'| step:',await cur(),'|',await p.locator('.ck-say,#st-miss').allInnerTexts().catch(()=>''),errs.join());await p.screenshot({path:`${out}/stopped-${id}.png`,fullPage:true}).catch(()=>{});}
  await c.close();
}
const q=[...ids];await Promise.all([0,1,2].map(async()=>{while(q.length)await order(q.shift());}));fs.writeFileSync(out+'/orders.json',JSON.stringify(done,null,1));await b.close();process.exit(bad?1:0);
