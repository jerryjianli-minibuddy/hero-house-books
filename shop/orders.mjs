// Claude's side of an order: fetch it, make the printer's files, put every page up for the customer.
// SHOP_URL and SHOP_KEY come from the environment, never from a file in the repository.
//   node shop/orders.mjs list
//   node shop/orders.mjs keys                       are Jian's password and the keys of Stripe and the printer in, and do they work? Shows no values
//   node shop/orders.mjs stripe                     is Stripe connected? Also tells Stripe where to report payments
//   node shop/orders.mjs pull  CB-XXXXXXXX [dir]     the order and its photos (default dir /mnt/project-files/orders)
//   node shop/orders.mjs make  CB-XXXXXXXX [dir]     the print files; stops where a person has to look
//   node shop/orders.mjs proof CB-XXXXXXXX [dir]     every page as a picture, on the customer's page. Look through them yourself first;
//                                                    --looked says you settled what make stopped on
//   node shop/orders.mjs links CB-XXXXXXXX [dir]     private addresses the printer can fetch the files from, for one week; refused without
//                                                    the customer's yes. Give them to nobody but the printer
//                                                    (with RPI connected this isn't needed: Jian approves on orders.html and the shop sends it)
//   node shop/orders.mjs printing CB-XXXXXXXX        by hand, after the files are with the printer; refused without the customer's yes
//   node shop/orders.mjs shipped CB-XXXXXXXX https://tracking [https://second-box]
// An order can have copies for other addresses. pull writes boxes.txt: which copies go where. Order one shipment per box.
process.on('uncaughtException',e=>{console.error(e.message);process.exit(1);});
import fs from 'fs';import path from 'path';import {execFileSync,spawnSync} from 'child_process';import vm from 'vm';import {boxes as boxesOf} from './src/send.js';
const looked=process.argv.includes('--looked'),[cmd,id,arg,...more]=process.argv.slice(2).filter(x=>x!=='--looked'),URL_=process.env.SHOP_URL,KEY=process.env.SHOP_KEY,PF=process.env.PROJECT_FILES||'/mnt/project-files',here=import.meta.dirname,tools=path.join(here,'../tools/print');
if(!cmd||!URL_||!KEY){console.error('Set SHOP_URL and SHOP_KEY. Commands: list, pull, make, proof, links, printing, shipped');process.exit(1);}
if(!['list','stripe','keys'].includes(cmd)&&!/^CB-[A-Z0-9]{8}$/.test(id||'')){console.error('Which order? CB-XXXXXXXX');process.exit(1);}
const call=async(p,o={})=>{const r=await fetch(`${URL_}/api/admin${p}`,{...o,headers:{authorization:'Bearer '+KEY}});if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'HTTP '+r.status);return r;};
const dir=path.join(cmd==='shipped'||!arg?PF+'/orders':arg,id||''),status=async b=>{const r=await (await call(`/${id}/status`,{method:'POST',body:JSON.stringify(b)})).json();if(r.mail)console.log(r.mail.sent?`Emailed ${r.mail.to}`:`Not emailed. To send by hand:\nTo: ${r.mail.to}\nSubject: ${r.mail.subject}\n\n${r.mail.text}`);};
/* books made of the family's own answers print big type by themselves; for the drawn stories somebody still has to do it */
const own=b=>{const w={document:{}};w.window=w;vm.runInNewContext(fs.readFileSync(path.join(here,'../assets/gifts.js'),'utf8'),w);return !!(w.HHGifts.find(g=>g.id===b)||{}).own;};
/* the print-size pictures, wherever that book's set was made */
const pictures=b=>['bedtime','siblings','gifts','coach'].map(x=>`${PF}/${x}/print-size/${b}`).find(d=>fs.existsSync(d));
/* a print file in pieces of 50 MB: one request to the shop can't be over 100 */
async function putPrint(name,f){const at=`/${id}/print/${name}`,body=fs.readFileSync(f),q='?pages='+(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo',[f]).toString())||[])[1],list=[],size=50*1048576;
  const {upload}=await (await call(at+q,{method:'POST'})).json();if(upload)for(let i=0;i*size<body.length;i++)list.push(await (await call(`${at}${q}&upload=${encodeURIComponent(upload)}&part=${i+1}`,{method:'PUT',body:body.subarray(i*size,(i+1)*size)})).json());
  return (await call(at+q+(upload?'&upload='+encodeURIComponent(upload):''),upload?{method:'POST',body:JSON.stringify(list)}:{method:'PUT',body:'-'})).json();}
const save=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,1));

/* the privacy policy promises that a family's photos go: copies pulled here are deleted once the order has shipped or was refunded (the print files stay on the shop for a second copy) */
if(cmd==='list')for(const o of await (await call('')).json()){const had=path.join(PF,'orders',o.id);if(/^CB-[A-Z0-9]{8}$/.test(o.id)&&['shipped','refunded'].includes(o.status)&&fs.existsSync(path.join(had,'shop.json'))){fs.rmSync(had,{recursive:true,force:true});console.log(`${o.id}: deleted the copies of its photos here`);}console.log(o.id,o.status.padEnd(9),new Date(o.created).toISOString().slice(0,10),(o.paid/100).toFixed(2),o.items.map(i=>`${i.book} x${i.copies+i.fam}`).join(', '),o.note?`| asks: ${o.note}`:'',o.waiting?'| waiting for the parents\' photo':'');}
if(cmd==='keys')console.log(await (await call('/keys')).json());
if(cmd==='stripe')console.log(await (await call('/stripe',{method:'POST'})).json());
if(cmd==='pull'){
  const o=await (await call('/'+id)).json();if(o.cleaned)throw new Error('This family\'s photos and words were already deleted.');
  if(o.waiting)throw new Error('The parents have not sent the photo yet. Nothing to lay out.');
  fs.mkdirSync(dir,{recursive:true});save(path.join(dir,'shop.json'),o);
  for(const [n,it] of o.items.entries()){
    const d=path.join(dir,'book-'+(n+1)),old=fs.existsSync(path.join(d,'order.json'))?JSON.parse(fs.readFileSync(path.join(d,'order.json'))):{};fs.mkdirSync(path.join(d,'photos'),{recursive:true});
    const have={};for(const f of o.files.filter(f=>f.k.startsWith(n+'-'))){const file=`photos/${f.k.slice(2)}.${{'image/png':'png','image/webp':'webp'}[f.type]||'jpg'}`;fs.writeFileSync(path.join(d,file),Buffer.from(await (await call(`/${id}/photos/${f.k}`)).arrayBuffer()));have[f.k.slice(2)]=file;}
    const spot=k=>({src:have['p-'+k],crop:it.photos[k]&&it.photos[k].crop,...(it.photos[k]&&it.photos[k].same?{same:it.photos[k].same}:{})}),keep=old.listen?{listen:old.listen}:{};
    if(it.art)save(path.join(d,'order.json'),{kid:it.answers.Kid,age:+it.answers.Age||undefined,lang:it.lang,...(it.free.style?{style:it.free.style}:{}),...(it.free.big?{big:true}:{}),cover:it.art.cover,...(have['p-face']?{face:spot('face')}:{}),pieces:it.art.pieces.map((p,i)=>({src:have['a-'+i],...p})),...keep});
    else save(path.join(d,'order.json'),{book:it.book,lang:it.lang,answers:it.answers,photos:Object.fromEntries(Object.keys(it.photos).map(k=>[k,spot(k)])),words:it.words,...(pictures(it.book)?{img:pictures(it.book)}:{}),...(it.free.big&&own(it.book)?{big:true}:{}),...keep});
    save(path.join(d,'free.json'),{book:it.book,answers:it.answers,...it.free,...(have.rh?{rhimg:have.rh}:{})});
    console.log(`book ${n+1}: ${it.book}, "${it.title}", ${it.copies+it.fam} printed, ${Object.keys(have).length} photos${it.ours.length?`. Left as our words: ${it.ours.join(', ')}`:''}`);
  }
  /* one box per address, with everything that goes in it */
  const all=boxesOf(o),text=all.map(({to,names,books},i)=>[`BOX ${i+1} of ${all.length}`,[...names].join(' and '),to.line1,to.line2,`${to.city}, ${to.state} ${to.zip}`,...books.map(b=>`${b.n} x book-${b.at} (${b.book})`),''].filter((x,j,l)=>x||j===l.length-1).join('\n')).join('\n');fs.writeFileSync(path.join(dir,'boxes.txt'),text);console.log('\n'+text);
  console.log('In '+dir);
}
if(cmd==='make'){
  let stop=0;for(const b of fs.readdirSync(dir).filter(x=>/^book-\d+$/.test(x)).sort()){const d=path.join(dir,b),o=JSON.parse(fs.readFileSync(path.join(d,'order.json'))),out=path.join(d,'print');fs.rmSync(out,{recursive:true,force:true});console.log('\n'+b);
    const r=spawnSync('node',[path.join(tools,o.pieces?'make-art-book.mjs':'make-story-book.mjs'),path.join(d,'order.json'),out,...(process.env.FONTS?[process.env.FONTS]:[])],{stdio:'inherit'});if(r.status)stop=1;
    /* the free pages the customer picked: made on their own, then merged in (tools/print/README.md, Free pages) */
    const f=JSON.parse(fs.readFileSync(path.join(d,'free.json'))),pages=['pat','ac','np','rh','o18','lny'].filter(k=>f[k]),hand=['wd','bed','lny',...(o.pieces||o.big?[]:['big'])].filter(k=>f[k]);
    if(pages.length){const x=spawnSync('node',[path.join(here,'free-pages.mjs'),d],{stdio:'inherit'});if(x.status)stop=1;}
    if(hand.length){stop=1;console.log('Still to do by hand: '+hand.map(k=>({wd:'wedding date on the cover',bed:'bedtime edition',lny:'Lunar New Year cover',big:'big print'})[k]).join(', '));}}
  save(path.join(dir,'made.json'),{stop});process.exitCode=stop?2:0;console.log(stop?'\nA PERSON HAS TO LOOK before this goes up.':'\nReady to look through, then: proof');
}
if(cmd==='proof'){
  if(JSON.parse(fs.readFileSync(path.join(dir,'made.json'))).stop&&!looked)throw new Error('make stopped for a person. Settle each point, then run proof with --looked.');
  const tmp=path.join(dir,'pages');fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp);let n=0;
  for(const b of fs.readdirSync(dir).filter(x=>/^book-\d+$/.test(x)).sort()){const pdfs=fs.readdirSync(path.join(dir,b,'print')).filter(f=>f.endsWith('.pdf')),pick=['cover','interior','calendar'].map(p=>pdfs.find(f=>f.endsWith(p+'.pdf'))).filter(Boolean);if(pick.length<2)throw new Error(b+' has no print files yet. Run make first.');
    for(const f of pick){const pre=path.join(tmp,`${b}-${pick.indexOf(f)}`);execFileSync('pdftoppm',['-jpeg','-jpegopt','quality=82','-scale-to-x',f.endsWith('cover.pdf')?'1800':'1100','-scale-to-y','-1',path.join(dir,b,'print',f),pre],{stdio:['ignore','ignore','ignore']});}}
  const files=fs.readdirSync(tmp).sort();for(const f of files){n++;await call(`/${id}/proof/${n}`,{method:'PUT',body:fs.readFileSync(path.join(tmp,f))});}
  /* the print files go up with the pages, so what the customer says yes to is what gets printed */
  for(const b of fs.readdirSync(dir).filter(x=>/^book-\d+$/.test(x)).sort()){const d=path.join(dir,b,'print');for(const part of ['cover','interior']){const f=path.join(d,fs.readdirSync(d).find(x=>x.endsWith(part+'.pdf')));await putPrint(`${b.slice(5)}-${part}.pdf`,f);}}
  await status({to:'proof',pages:n});console.log(`${n} pages are up for the customer.`);
}
if(cmd==='links')for(const b of fs.readdirSync(dir).filter(x=>/^book-\d+$/.test(x)).sort()){const d=path.join(dir,b,'print'),all=fs.readdirSync(d);
  for(const part of ['cover','interior']){const f=all.find(x=>x.endsWith(part+'.pdf'));if(!f)throw new Error(`${b} has no ${part}.`);
    const r=await putPrint(`${b.slice(5)}-${part}.pdf`,path.join(d,f));console.log(`${b} ${part}, until ${new Date(r.until).toISOString().slice(0,16)} UTC\n${r.url}`);}}
if(cmd==='printing'){const f=path.join(dir,'boxes.txt'),n=fs.existsSync(f)?(fs.readFileSync(f,'utf8').match(/^BOX /gm)||[]).length:0;if(n>1)console.log(`This order goes to ${n} addresses. Check that the printer has all ${n}: ${f}`);await status({to:'printing'});}
if(cmd==='shipped')await status({to:'shipped',tracking:[arg,...more].filter(Boolean).join('\n')});
