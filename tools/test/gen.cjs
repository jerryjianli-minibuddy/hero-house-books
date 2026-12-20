// Tries to make the print files (interior + cover PDF) for every product through tools/print/print.html.
const {chromium}=require('playwright');const fs=require('fs');
const ids=JSON.parse(fs.readFileSync(process.env.OUT+'/gifts.json','utf8')).map(g=>g.id);
const NAMES={Kid:'Sofía',Age:'4',A:'Priya',B:'Tom',Rel:'Mom',Elder:'Walter',Grandkid:'Ruby',Baby:'Mateo',Pet:'Peanut',Loved:'Grandma Jo',Family:'The Nguyens',Honoree:'Ms. Carter',Org:'Lincoln Elementary',School:'Oak Hill',From:'Mom and Dad',Place:'Lake Tahoe'};
(async()=>{const b=await chromium.launch();const out=[];fs.mkdirSync(process.env.OUT+'/pdf',{recursive:true});
 for(const id of ids)for(const lang of ['en','es']){
  const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  p.on('requestfailed',r=>{if(!/fonts\.g/.test(r.url()))errs.push('FAIL '+r.url().replace('http://localhost:8765/',''))});
  p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url().replace('http://localhost:8765/',''))});
  const qs=new URLSearchParams(Object.assign({book:id,style:'crayon',part:'interior'},NAMES,lang==='es'?{lang:'es'}:{}));
  const r={id,lang};
  try{await p.goto('http://localhost:8765/tools/print/print.html?'+qs,{waitUntil:'networkidle'});
   await p.waitForFunction('window.__ready',null,{timeout:20000});
   r.pages=await p.$$eval('.ppg',x=>x.length);
   const txt=await p.$eval('#out',x=>x.innerText);
   r.badTokens=[...new Set(txt.match(/\{\w+\}|undefined|NaN/g)||[])];
   r.hasKid=txt.includes('Sofía')||txt.includes('Priya')||txt.includes('Walter')||txt.includes('Mateo')||txt.includes('Peanut')||txt.includes('Grandma Jo')||txt.includes('Carter')||txt.includes('Nguyen');
   r.sampleNamesLeft=['Leo','Maya','Biscuit','Walt','Ava','Mia','Nia','Rose','Luna','Nora','Denise','Parkers','Marcus','Dana'].filter(n=>new RegExp('\\b'+n+'\\b').test(txt));
   r.brokenImgs=await p.$$eval('img',x=>x.filter(i=>!i.naturalWidth).map(i=>i.getAttribute('src')));
   r.imgs=await p.$$eval('img',x=>x.length);
   await p.pdf({path:`${process.env.OUT}/pdf/${id}-${lang}-interior.pdf`,preferCSSPageSize:true,printBackground:true});
  }catch(e){r.fail=e.message.split('\n')[0];}
  r.errs=[...new Set(errs)].slice(0,5);out.push(r);console.log(JSON.stringify(r));await p.close();}
 fs.writeFileSync(process.env.OUT+'/gen.json',JSON.stringify(out,null,1));await b.close();})();
