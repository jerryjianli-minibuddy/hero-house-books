// Renders print.html to PDF files for the printer.
// node render.mjs <base url of the site root> <book> <style> <img url, or - for the web pictures> <out dir> [cover w h spine] [fonts.css url]
// Needs puppeteer-core and @sparticuz/chromium (any headless Chrome works).
import chromium from '@sparticuz/chromium'; import puppeteer from 'puppeteer-core';
const [base,book,style,img,out,w='19',h='10.25',spine='.25',fonts]=process.argv.slice(2);
const b=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});
async function render(part,file,check){
  const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  p.on('requestfailed',r=>{if(!/fonts\.g/.test(r.url()))errs.push('FAIL '+r.url())});
  const qs=new URLSearchParams({book,style,part,w,h,spine});if(img!=='-')qs.set('img',img);if(check)qs.set('check','1');
  await p.goto(`${base}/tools/print/print.html?${qs}`,{waitUntil:'networkidle0'});
  if(fonts)await p.addStyleTag({url:fonts});
  await p.waitForFunction('window.__ready',{timeout:60000});await p.evaluate(()=>document.fonts.ready);
  await p.pdf({path:`${out}/${file}`,preferCSSPageSize:true,printBackground:true});
  console.log(file,await p.evaluate(()=>window.__ready),'errors',JSON.stringify(errs));await p.close();
}
await render('interior',`${book}-${style}-interior.pdf`);
await render('cover',`${book}-${style}-cover.pdf`);
await render('interior',`${book}-${style}-interior-check.pdf`,true);
await render('cover',`${book}-${style}-cover-check.pdf`,true);
await b.close();
