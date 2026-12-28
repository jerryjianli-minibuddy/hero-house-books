// Makes the free pages one book asked for and merges them into its interior. node free-pages.mjs <book folder from orders.mjs>
import puppeteer from 'puppeteer-core';import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';import {execFileSync} from 'child_process';import {spine,toPrinter} from '../tools/print/size.mjs';import {PDFDocument} from 'pdf-lib';
const d=path.resolve(process.argv[2]),tools=path.join(import.meta.dirname,'../tools/print'),f=JSON.parse(fs.readFileSync(path.join(d,'free.json'))),out=path.join(d,'print');
const inner=fs.readdirSync(out).find(x=>x.endsWith('interior.pdf'));if(!inner){console.log('No interior to add the free pages to');process.exit(2);}
const q=new URLSearchParams({part:'extras',book:f.book,...f.answers});for(const k of ['pat','pal','ac','acl','np','why','o18','o18f','o18t','lny','lw','rh'])if(f[k])q.set(k,f[k]);
let exe=process.env.CHROME,args=['--no-sandbox'];if(!exe){const c=(await import('@sparticuz/chromium')).default;exe=await c.executablePath();args=c.args;}
const b=await puppeteer.launch({args:[...args,'--allow-file-access-from-files'],executablePath:exe,headless:true}),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
/* a photo is too long for an address, so the page is told where the file is */
if(f.rhimg)q.set('rhimg',pathToFileURL(path.join(d,f.rhimg)).href);
await p.goto(`${pathToFileURL(path.join(tools,'print.html')).href}?${q}`,{waitUntil:'load',timeout:240000});await p.waitForFunction('window.__plan',{timeout:120000});await p.evaluate(()=>document.fonts.ready);
const plan=await p.evaluate(()=>window.__plan),ex=path.join(d,'free-pages.pdf');await p.pdf({path:ex,preferCSSPageSize:true,printBackground:true});await b.close();await toPrinter(ex,'interior');
const problems=[...(plan.problems||[]),...errs];if(problems.length)console.log('NEEDS A PERSON (free pages):\n- '+problems.join('\n- '));
const whole=path.join(out,inner),bare=path.join(d,'interior-without-free-pages.pdf');fs.renameSync(whole,bare);
execFileSync('node',[path.join(tools,'merge.mjs'),bare,ex,JSON.stringify(plan),whole],{stdio:'inherit'});
/* more pages can mean a wider spine than the cover was made for */
const n=async x=>(await PDFDocument.load(fs.readFileSync(x))).getPageCount(),[was,now]=[await n(bare),await n(whole)];if(spine(was)!==spine(now)){problems.push('spine');console.log(`NEEDS A PERSON: with ${now} pages the spine is wider than on the cover`);}
process.exit(problems.length?2:0);
