// Makes the printer's files for one ready-made story book, with no hand layout, and says whether it can go to the printer.
// node make-story-book.mjs <order.json> <out dir> [fonts.css]
// order.json: {"book":"goat-reason","lang":"en","answers":{"Kid":"Nora","Tuck":"Mom",...},"img":"print-pictures/goat-reason"}
// "photos" (optional): {"wall":{"src":"photos/1.jpg","crop":{"x":0,"y":0.1,"w":1,"h":0.6,"rot":0}}} and "words": {"ded":"For Nora..."}. HHPhotos.order() on the site gives both.
// "img" (optional) is a folder of print-size pictures with the same names as the web ones. Exit code 0 = ready, 2 = needs a person.
// The last step shrinks both files to the printer's size (size.mjs).
// Needs puppeteer-core, pdf-lib and @sparticuz/chromium; set CHROME=/path/to/chrome to use another headless Chrome.
import puppeteer from 'puppeteer-core'; import {lostType} from './type.mjs';
import fs from 'fs'; import path from 'path'; import {pathToFileURL,fileURLToPath} from 'url';
import {spawnSync} from 'child_process'; import vm from 'vm';
import {addCode,saveWords,codeNotes} from './listen.mjs';
import {laid,toPrinter} from './size.mjs';
const [orderPath,out,fonts]=process.argv.slice(2);
if(!orderPath||!out){console.error('usage: node make-story-book.mjs <order.json> <out dir> [fonts.css]');process.exit(1);}
const order=JSON.parse(fs.readFileSync(orderPath,'utf8'));addCode(order,orderPath);
if(order.img)order.img=pathToFileURL(path.resolve(path.dirname(path.resolve(orderPath)),order.img)).href+'/';
// the parent's photos: paths are read from the order's folder
for(const v of Object.values(order.photos||{})){const f=path.resolve(path.dirname(path.resolve(orderPath)),v.src),t={'.png':'png','.webp':'webp'}[path.extname(f).toLowerCase()]||'jpeg';v.data=`data:image/${t};base64,${fs.readFileSync(f).toString('base64')}`;}
// a gift with own:true (Two Sides of Us) is made of the customer's answers and has its own page layouts
// (read from the finished list: nine of the ten coach books are copies the page makes of the first one, so no line in the file has their id)
const shelf={document:{},ORDER:{}};shelf.window=shelf;vm.createContext(shelf);for(const f of ['gifts-hidden','gifts'])vm.runInContext(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),`../../assets/${f}.js`),'utf8'),shelf);
const gift=shelf.HHGifts.find(g=>g.id===order.book);if(!gift){console.log(`NEEDS A PERSON:\n- There is no book "${order.book}"`);process.exit(2);}
const OWN=!!gift.own;
const tool=pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)),OWN?'print.html':'story-book.html')).href;
const name=String(order.answers?.Kid||order.answers?.Sib1||(OWN&&order.answers?.Coach)||(OWN&&[order.answers?.A,order.answers?.B].filter(Boolean).join(' and '))||order.answers?.Elder||order.answers?.Name||order.answers?.Pet||order.answers?.Baby||order.answers?.H||'order').replace(/[^\p{L}\p{N} '-]/gu,'').trim()||'order';
fs.mkdirSync(out,{recursive:true});
let exe=process.env.CHROME,args=['--no-sandbox'];
if(!exe){const c=(await import('@sparticuz/chromium')).default;exe=await c.executablePath();args=c.args;}
const b=await puppeteer.launch({args:[...args,'--allow-file-access-from-files'],executablePath:exe,headless:true});
const reports={};
// When something reaches over a page's edge, Chrome prints every page a little smaller. Look for that white strip on the first pages of the finished file.
function shrunk(file){
  const r=spawnSync('pdftoppm',['-r','96','-l','12',file],{maxBuffer:4e9});if(r.status!==0)return false;
  const d=r.stdout;let i=0,all=true,some=false;
  while(i<d.length){
    const h=/^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(d.toString('latin1',i,i+40));if(!h)break;
    const w=+h[1],t=+h[2],at=i+h[0].length;i=at+w*t*3;
    const white=(x,y)=>{const k=at+(y*w+x)*3;return d[k]>251&&d[k+1]>251&&d[k+2]>251;},strip=f=>{let n=0;while(n<21&&f(n))n++;return n;};
    const right=strip(n=>{for(let y=0;y<t;y+=3)if(!white(w-1-n,y))return false;return true;}),low=strip(n=>{for(let x=0;x<w;x+=3)if(!white(x,t-1-n))return false;return true;});
    if(right<2||low<2)all=false;else if(right<21&&low<21)some=true;
  }
  return all&&some;
}
for(const part of ['interior','cover']){
  const p=await b.newPage(),errs=[];let die;const broke=new Promise((_,no)=>{die=no;});broke.catch(()=>{});p.on('pageerror',e=>{errs.push('Page error: '+e.message);die(new Error('The page broke: '+e.message));});
  await p.evaluateOnNewDocument(o=>{window.ORDER=o;},order);
  if(fonts){await p.setRequestInterception(true);p.on('request',r=>/fonts\.(googleapis|gstatic)\.com/.test(r.url())?r.abort():r.continue());}
  await p.goto(`${tool}?part=${part}${order.lang==='es'?'&lang=es':''}${part==='cover'&&reports.interior.pages?'&'+new URLSearchParams(laid(reports.interior.pages)):''}`,{waitUntil:'load',timeout:240000});
  if(fonts)await p.addStyleTag({content:fs.readFileSync(fonts,'utf8').replace(/url\((?!data:)([^)]+)\)/g,(m,u)=>`url(${pathToFileURL(path.resolve(path.dirname(fonts),u.replace(/["']/g,''))).href})`)});
  await Promise.race([p.waitForFunction('window.__report',{timeout:240000}),broke]); /* a broken page never reports, so don't wait for it */await p.evaluate(()=>document.fonts.ready);errs.push(...await lostType(p));
  const file=`${name} - ${order.book} - ${part}.pdf`;
  await p.pdf({path:path.join(out,file),preferCSSPageSize:true,printBackground:true,timeout:300000});
  const r=await p.evaluate(()=>window.__report);if(errs.length){r.status='needs_you';r.problems.push(...errs);}
  if(shrunk(path.join(out,file))){r.status='needs_you';r.problems.push(`The ${part} was printed a little too small: every page has a white strip on the right and at the bottom`);}
  if(r.pages)r.inches=await toPrinter(path.join(out,file),part,reports.interior?.pages||r.pages);
  if(part==='interior')await saveWords(p,order,out,order.book,await p.evaluate(()=>window.__title||''));
  reports[part]={file,...r};console.log(part,r.status,r.pages,'pages');await p.close();
}
await b.close();
const problems=[...new Set(Object.values(reports).flatMap(r=>r.problems))],warnings=[...new Set([...Object.values(reports).flatMap(r=>r.warnings),...codeNotes])],status=problems.length?'needs_you':'ready';
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({status,book:order.book,problems,warnings,parts:reports},null,1));
console.log(status==='ready'?'READY for the printer':'NEEDS A PERSON:\n- '+problems.join('\n- '));if(warnings.length)console.log('Notes:\n- '+warnings.join('\n- '));
process.exit(status==='ready'?0:2);
