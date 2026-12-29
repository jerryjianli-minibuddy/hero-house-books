// Makes the printer's files for one My First Art Book order, with no hand layout, and says whether it can go to the printer.
// node make-art-book.mjs <order.json> <out dir> [fonts.css]
// order.json: {"kid":"Maya","age":5,"lang":"en","style":"museum","cover":0,"cal":{"start":"2027-01"},"pieces":[{"src":"art/01.jpg","title":"Rainbow Cat","said":"She ate a rainbow."}]}
// Piece paths are read from the order's own folder. fonts.css should point at static (non-variable) fonts so the PDFs embed TrueType.
// Writes the interior, the cover, the calendar if ordered, and report.json. Exit code 0 = ready for the printer, 2 = needs a person.
// The last step shrinks the interior and the cover to the printer's size (size.mjs); the calendar keeps its own.
// Needs puppeteer-core, pdf-lib and @sparticuz/chromium (any headless Chrome works).
import chromium from '@sparticuz/chromium'; import puppeteer from 'puppeteer-core'; import {lostType} from './type.mjs';
import fs from 'fs'; import path from 'path'; import {pathToFileURL,fileURLToPath} from 'url';
import {addCode,saveWords,codeNotes} from './listen.mjs';
import {laid,toPrinter} from './size.mjs';
const [orderPath,out,fonts]=process.argv.slice(2);
if(!orderPath||!out){console.error('usage: node make-art-book.mjs <order.json> <out dir> [fonts.css]');process.exit(1);}
const order=JSON.parse(fs.readFileSync(orderPath,'utf8')),dir=path.dirname(path.resolve(orderPath));addCode(order,orderPath);
order.pieces=(order.pieces||[]).map(p=>Object.assign({},p,{src:pathToFileURL(path.resolve(dir,p.src)).href}));
if(order.face&&order.face.src)order.face=Object.assign({},order.face,{src:pathToFileURL(path.resolve(dir,order.face.src)).href});
const tool=pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)),'art-book.html')).href;
const safeName=String(order.kid||'order').replace(/[^\p{L}\p{N} '-]/gu,'').trim()||'order';
fs.mkdirSync(out,{recursive:true});
const b=await puppeteer.launch({args:[...chromium.args,'--allow-file-access-from-files'],executablePath:process.env.CHROME||await chromium.executablePath(),headless:true});
const parts=['interior','cover',...(order.cal?['calendar']:[])],reports={};
for(const part of parts){
  const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push('Page error: '+e.message));
  if(fonts){await p.setRequestInterception(true);p.on('request',r=>/fonts\.(googleapis|gstatic)\.com/.test(r.url())?r.abort():r.continue());}
  await p.evaluateOnNewDocument(o=>{window.ORDER=o;},order);
  await p.goto(`${tool}?part=${part}${order.lang==='es'?'&lang=es':''}${part==='cover'&&reports.interior.pages?'&'+new URLSearchParams(laid(reports.interior.pages)):''}`,{waitUntil:'domcontentloaded',timeout:180000});
  if(fonts)await p.addStyleTag({content:fs.readFileSync(fonts,'utf8').replace(/url\((?!data:)([^)]+)\)/g,(m,u)=>`url(${pathToFileURL(path.resolve(path.dirname(fonts),u.replace(/["']/g,''))).href})`)});
  await p.waitForFunction('window.__report',{timeout:900000});await p.evaluate(()=>document.fonts.ready);errs.push(...await lostType(p));
  const file=`${safeName} - Year in Art - ${part}.pdf`;
  await p.pdf({path:path.join(out,file),preferCSSPageSize:true,printBackground:true});
  const r=await p.evaluate(()=>window.__report);if(errs.length){r.status='needs_you';r.problems.push(...errs);}
  if(r.pages&&part!=='calendar')r.inches=await toPrinter(path.join(out,file),part,reports.interior?.pages||r.pages);
  if(part==='interior')await saveWords(p,order,out,'fridge-gallery',await p.evaluate(()=>window.__title||''));
  reports[part]=Object.assign({file},r);console.log(part,r.status,r.pages,'pages');await p.close();
}
await b.close();
const problems=Object.values(reports).flatMap(r=>r.problems),warnings=[...new Set([...Object.values(reports).flatMap(r=>r.warnings),...codeNotes])];
const status=problems.length?'needs_you':'ready';
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({status,kid:order.kid,problems,warnings,parts:reports},null,1));
console.log(status==='ready'?'READY for the printer':'NEEDS A PERSON:\n- '+problems.join('\n- '));if(warnings.length)console.log('Notes:\n- '+warnings.join('\n- '));
process.exit(status==='ready'?0:2);
