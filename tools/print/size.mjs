// The printer's sheet sizes, and the last step of every print file: from the size we lay out at to the size the printer wants.
// Every page is laid out for an 8.5 inch book (8.75 in pages, a cover sheet 10.25 in high) and stays that way. RPI prints 210 x 210 mm (8.27 in), so the finished PDF is shrunk evenly by 2.3 to 2.7%. Nothing inside a page moves.
// Numbers: RPI's catalog (products.api.rpiprint.com/catalog/v1/products.json) for the 210 x 210 mm ImageWrap hardcover on 100# gloss or dull, read Dec 28, 2026, in points (72 to an inch). If the printer changes, change them here.
// Cover sheet = wrap + board + spine + board + wrap. The board already includes what reaches past the pages.
// node size.mjs <interior or cover> <pages> <file.pdf> ... shrinks files by hand (a free pages file is "interior")
import fs from 'fs'; import {pathToFileURL} from 'url'; import {PDFDocument} from 'pdf-lib';
const TRIM=595.2756,BLEED=9,BOARD=613.2756,WRAP=54,LAID=10.25;
/* spine width by number of pages: the smaller of the two papers' ranges, [last page count, points] */
const SPINE=[[54,19.152],[118,31.896],[182,44.64],[246,57.384]];
export const spine=pages=>{const s=SPINE.find(x=>pages<=x[0]);if(!s)throw new Error(`${pages} pages: no spine width in size.mjs`);return s[1];};
const sheet=(part,pages)=>part==='cover'?[2*(WRAP+BOARD)+spine(pages),2*WRAP+BOARD]:[TRIM+2*BLEED,TRIM+2*BLEED];
/* the cover sheet to lay out, in inches: shrunk to the printer's height it has the printer's width and spine */
export const laid=pages=>{const [w,h]=sheet('cover',pages),k=LAID/h;return {w:(w*k).toFixed(4),h:LAID,spine:(spine(pages)*k).toFixed(4)};};
export async function toPrinter(file,part,pages){
  const d=await PDFDocument.load(fs.readFileSync(file)),[W,H]=sheet(part,pages),cut=part==='cover'?WRAP:BLEED;
  for(const p of d.getPages()){
    const {width:w,height:h}=p.getSize(),x=W/w,y=H/h;
    if(Math.abs(w-W)<.01&&Math.abs(h-H)<.01)continue; /* done before */
    if(Math.abs(x/y-1)>.004||x<.95||x>1)throw new Error(`${file}: a page of ${(w/72).toFixed(2)} x ${(h/72).toFixed(2)} in doesn't belong in this book`);
    p.scaleContent(x,y);p.setSize(W,H);p.setBleedBox(0,0,W,H);p.setTrimBox(cut,cut,W-2*cut,H-2*cut);
  }
  fs.writeFileSync(file,await d.save());return [W,H].map(n=>+(n/72).toFixed(3));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const [part,pages,...files]=process.argv.slice(2);if(!files.length||!/^(interior|cover)$/.test(part)){console.error('usage: node size.mjs <interior|cover> <pages> <file.pdf> ...');process.exit(1);}for(const f of files)console.log(f,(await toPrinter(f,part,+pages)).join(' x '),'in');}
