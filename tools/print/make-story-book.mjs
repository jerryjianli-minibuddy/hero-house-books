// Makes the printer's files for one ready-made story book, with no hand layout, and says whether it can go to the printer.
// node make-story-book.mjs <order.json> <out dir> [fonts.css]
// order.json: {"book":"goat-reason","lang":"en","answers":{"Kid":"Nora","Tuck":"Mom",...},"img":"print-pictures/goat-reason"}
// "img" (optional) is a folder of print-size pictures with the same names as the web ones. Exit code 0 = ready, 2 = needs a person.
// Needs puppeteer-core and @sparticuz/chromium; set CHROME=/path/to/chrome to use another headless Chrome.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import {pathToFileURL,fileURLToPath} from 'url';
const [orderPath,out,fonts]=process.argv.slice(2);
if(!orderPath||!out){console.error('usage: node make-story-book.mjs <order.json> <out dir> [fonts.css]');process.exit(1);}
const order=JSON.parse(fs.readFileSync(orderPath,'utf8'));
if(order.img)order.img=pathToFileURL(path.resolve(path.dirname(path.resolve(orderPath)),order.img)).href+'/';
const tool=pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)),'story-book.html')).href;
const name=String(order.answers?.Kid||[1,2,3,4,5].map(i=>order.answers?.['Sib'+i]).filter(Boolean).join(' ')||'order').replace(/[^\p{L}\p{N} '-]/gu,'').trim()||'order';
fs.mkdirSync(out,{recursive:true});
let exe=process.env.CHROME,args=['--no-sandbox'];
if(!exe){const c=(await import('@sparticuz/chromium')).default;exe=await c.executablePath();args=c.args;}
const b=await puppeteer.launch({args:[...args,'--allow-file-access-from-files'],executablePath:exe,headless:true});
const reports={};
for(const part of ['interior','cover']){
  const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push('Page error: '+e.message));
  await p.evaluateOnNewDocument(o=>{window.ORDER=o;},order);
  if(fonts){await p.setRequestInterception(true);p.on('request',r=>/fonts\.(googleapis|gstatic)\.com/.test(r.url())?r.abort():r.continue());}
  await p.goto(`${tool}?part=${part}${order.lang==='es'?'&lang=es':''}`,{waitUntil:'load'});
  if(fonts)await p.addStyleTag({content:fs.readFileSync(fonts,'utf8').replace(/url\((?!data:)([^)]+)\)/g,(m,u)=>`url(${pathToFileURL(path.resolve(path.dirname(fonts),u.replace(/["']/g,''))).href})`)});
  await p.waitForFunction('window.__report',{timeout:120000});await p.evaluate(()=>document.fonts.ready);
  const file=`${name} - ${order.book} - ${part}.pdf`;
  await p.pdf({path:path.join(out,file),preferCSSPageSize:true,printBackground:true});
  const r=await p.evaluate(()=>window.__report);if(errs.length){r.status='needs_you';r.problems.push(...errs);}
  reports[part]={file,...r};console.log(part,r.status,r.pages,'pages');await p.close();
}
await b.close();
const problems=[...new Set(Object.values(reports).flatMap(r=>r.problems))],warnings=[...new Set(Object.values(reports).flatMap(r=>r.warnings))],status=problems.length?'needs_you':'ready';
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({status,book:order.book,problems,warnings,parts:reports},null,1));
console.log(status==='ready'?'READY for the printer':'NEEDS A PERSON:\n- '+problems.join('\n- '));if(warnings.length)console.log('Notes:\n- '+warnings.join('\n- '));
process.exit(status==='ready'?0:2);
