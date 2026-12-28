// node tools/qc/gather.mjs: does the "find your photos" list of every birthday book name as many photos as the book has spots for?
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'),win={ORDER:{}};new Function('window','document',fs.readFileSync(path.join(ROOT,'assets/gifts.js'),'utf8'))(win,{});
let bad=0;for(const g of win.HHGifts.filter(g=>g.set==='birthday'&&g.mustPics&&!g.draft)){const l=win.HHGather[g.id],sum=a=>a.reduce((s,x)=>s+(x[2]||1),0),p=(g.spots||[]).filter(s=>s.ratio),m=p.filter(s=>s.must).length;
  const why=!l?'no list':sum(l.must)!==m?`the list says ${sum(l.must)} must photos, the book ${m}`:sum(l.more)!==p.length-m?`the list says ${sum(l.more)} other photos, the book ${p.length-m}`:'';if(why)bad++;console.log(why?'STOP':'ok  ',g.id,why||`${m} needed, room for ${p.length}`);}
process.exit(bad?1:0);
