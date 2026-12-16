// Adds the free pages to a finished interior PDF.
// node merge.mjs <interior.pdf> <extras.pdf> <plan json, from print.html part=extras: window.__plan> <out.pdf>
// The interior is page 1 (the "For" page), the story spreads, then the colophon on the last page.
// Pattern pages: the name plate becomes page 1 and the full pattern the last page; the old page 1 moves into the front block.
// Front pages go after page 1, back pages before the colophon. Blank pages keep every spread facing and the last page on the left.
// Needs pdf-lib.
import {PDFDocument} from 'pdf-lib'; import fs from 'fs';
const [ip,ep,planArg,outp]=process.argv.slice(2);
const plan=JSON.parse(fs.existsSync(planArg)?fs.readFileSync(planArg,'utf8'):planArg);
const A=await PDFDocument.load(fs.readFileSync(ip)),E=await PDFDocument.load(fs.readFileSync(ep)),out=await PDFDocument.create();
const n=A.getPageCount(),[w,h]=(()=>{const s=A.getPage(0).getSize();return [s.width,s.height];})();
const I=i=>({d:A,i}),X=i=>({d:E,i}),BLANK={blank:true};
const front=[...(plan.first!=null?[I(0)]:[]),...plan.front.map(X)];if(front.length%2)front.unshift(BLANK);
const tail=[...plan.back.map(X),I(n-1),...(plan.last!=null?[X(plan.last)]:[])];
if(tail.length%2===0){if(plan.last!=null)tail.splice(tail.length-1,0,BLANK);else tail.push(BLANK);}
const order=[plan.first!=null?X(plan.first):I(0),...front];for(let i=1;i<n-1;i++)order.push(I(i));order.push(...tail);
for(const p of order){if(p.blank){out.addPage([w,h]);continue;}const [c]=await out.copyPages(p.d,[p.i]);out.addPage(c);}
fs.writeFileSync(outp,await out.save());
console.log(`${outp}: ${order.length} pages`,order.map(p=>p.blank?'blank':p.d===A?'p'+(p.i+1):'free'+p.i).join(' '));
