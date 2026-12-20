// Walks every product's order flow on the local site, several times with different inputs.
const {chromium}=require('playwright');const fs=require('fs');
const BASE='http://localhost:8765/';
const ART=fs.readdirSync(''+process.env.ART+'').filter(f=>f.endsWith('.jpg')).map(f=>''+process.env.ART+'/'+f);
const NAMES=[ // run variants: typed names
  {label:'defaults',names:null},
  {label:'typed',names:['Sofía','Mateo','Grandma Jo','Ruby','Lincoln Elementary']},
  {label:'long+es',names:['Maximiliana-Josephine','Bartholomew','Abuela Carmen','Peanut Butter','Saint Bernadette Academy of the Arts'],lang:'es'},
  {label:'apostrophe',names:["O'Brien","Zoë","D'Andre","Mr. Wu","Kids & Co"]},
];
const ids=process.argv[2]?process.argv[2].split(','):null;
(async()=>{
  const b=await chromium.launch();const results=[];
  const gifts=JSON.parse(fs.readFileSync(process.env.OUT+'/gifts.json','utf8')).filter(g=>!ids||ids.includes(g.id));
  for(const g of gifts)for(const v of NAMES){
    const ctx=await b.newContext({viewport:{width:v.label==='typed'?390:1280,height:900}});const p=await ctx.newPage();
    const errs=[];p.on('pageerror',e=>errs.push('pageerror: '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
    p.on('requestfailed',r=>{if(!/fonts\.g/.test(r.url()))errs.push('reqfail: '+r.url())});
    const r={id:g.id,run:v.label,steps:[],errs,notes:[]};
    try{
      await p.goto(`${BASE}start.html?gift=${g.id}${v.lang?'&lang='+v.lang:''}`,{waitUntil:'load'});
      const stepNames=await p.$$eval('#st-steps li',l=>l.map(x=>x.textContent));r.steps=stepNames;
      let typed=[];
      if(v.names){let i=0;for(const inp of await p.$$('#st-names input[type=text]')){const n=v.names[i++%v.names.length];await inp.fill(n);typed.push(n);}
        for(const inp of await p.$$('#st-names input[type=number]')){await inp.fill('4');}
        // tap the last option of every tap group
        for(const set of await p.$$('#st-names .tapset')){const bs=await set.$$('button');if(bs.length)await bs[bs.length-1].click();}
        for(const s of await p.$$('#st-names select')){const o=await s.$$eval('option',x=>x.map(y=>y.value));await s.selectOption(o[o.length-1]);}
      }
      for(let guard=0;guard<8;guard++){
        const cur=await p.$eval('#st-steps li[aria-current]',x=>x.textContent).catch(()=>null);
        if(!cur){r.notes.push('no current step');break;}
        if(/Photos|Fotos/.test(cur)){await p.setInputFiles('#st-files',ART.slice(0,3));}
        if(/Their art|Sus dibujos/.test(cur)){await p.setInputFiles('#st-art',ART.slice(0,10));
          await p.waitForFunction(()=>document.querySelectorAll('.art-t').length>=10,null,{timeout:60000}).catch(()=>r.notes.push('art: not all 10 pieces shown'));
          await p.waitForTimeout(500);r.notes.push('art pieces: '+await p.$$eval('.art-t',x=>x.length)+', check-corners: '+await p.$$eval('.art-t.chk',x=>x.length));}
        if(/Your book|Tu libro/.test(cur)){
          await p.waitForTimeout(400);
          let txt=await p.$eval('#st-book',x=>x.innerText+' '+[...x.querySelectorAll('svg text,[aria-label]')].map(e=>e.textContent+' '+(e.getAttribute('aria-label')||'')).join(' ')).catch(()=>'');
          for(let k=0;k<40;k++){const nb=await p.$('#st-book [data-p="1"]:not([disabled]), #st-book button[aria-label*="Next"]:not([disabled]), #st-book .hb-next:not([disabled])');if(!nb)break;await nb.click();await p.waitForTimeout(60);
            txt+=' '+await p.$eval('#st-book',x=>x.innerText+' '+[...x.querySelectorAll('svg text,[aria-label]')].map(e=>e.textContent+' '+(e.getAttribute('aria-label')||'')).join(' '));}
          txt+=' '+await p.$eval('#st-title',x=>x.textContent);
          const pages=await p.$$eval('#st-book .hb-pg, #st-book .pg, #st-book .page',x=>x.length).catch(()=>0);
          r.notes.push(`book: ${txt.length} chars, ${pages} page els`);
          for(const n of typed){const first=n.split(' ')[0];if(!txt.includes(first)&&!(await p.$eval('#st-title',x=>x.textContent)).includes(first))r.notes.push('name not in visible book text: '+n);}
          if(!txt.trim())r.notes.push('BOOK EMPTY');
          const unf=txt.match(/\{\w+\}|undefined|NaN|null/g);if(unf)r.notes.push('BAD TOKENS in book: '+[...new Set(unf)].join(','));
          const go=await p.$('#st-go');if(go&&await go.isDisabled()){await p.check('#st-ok');}
        }
        if(/Checkout|Pagar/.test(cur)){
          const sum=await p.$eval('.st-sum',x=>x.innerText);const tot=await p.$eval('.st-total dd',x=>x.textContent);r.total=tot;
          if(/undefined|NaN/.test(sum))r.notes.push('BAD TOKENS in checkout');
          // try an extra and a second book
          if(await p.$('[data-x]')){await p.check('[data-x]');await p.waitForTimeout(100);r.total2=await p.$eval('.st-total dd',x=>x.textContent);}
          await p.click('a[data-soon]');await p.waitForTimeout(200);
          const dlg=await p.$eval('#soon',d=>({open:d.open,txt:d.innerText,href:(d.querySelector('a[href*="thanks"]')||{}).href||''}));
          r.dialog=dlg.open?dlg.txt.split('\n')[0]:'NOT OPEN';r.thanksHref=dlg.href;
          if(dlg.href){await p.goto(dlg.href,{waitUntil:'load'});const t=await p.$eval('#app',x=>x.innerText).catch(()=>'');
            r.thanks=(await p.$eval('#ty-total',x=>x.textContent).catch(()=>'no total'));
            const forv=await p.$eval('.ty-facts div:nth-child(2) dd',x=>x.textContent).catch(()=>'');r.thanksFor=forv;
            if(/undefined|NaN|\{\w+\}/.test(t))r.notes.push('BAD TOKENS on thanks page');}
          break;}
        const next=await p.$('[data-st=next]');if(!next){r.notes.push('no next button at '+cur);break;}
        if(await next.isDisabled()){r.notes.push('next disabled at '+cur);break;}
        await next.click();await p.waitForTimeout(250);
      }
      await p.screenshot({path:`${process.env.OUT}/shots/${g.id}-${v.label}.jpg`,type:'jpeg',quality:50,fullPage:false});
    }catch(e){r.notes.push('EXCEPTION '+e.message.split('\n')[0]);}
    results.push(r);console.log(JSON.stringify(r));await ctx.close();
  }
  fs.writeFileSync(process.env.OUT+'/orders.json',JSON.stringify(results,null,1));await b.close();
})();
