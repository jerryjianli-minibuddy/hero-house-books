// node tools/qc/gather.mjs: one photo must be enough for every birthday book, and its "Have more photos?" list must name as many as the book has room for
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'),win={ORDER:{}};new Function('window','document',fs.readFileSync(path.join(ROOT,'assets/gifts.js'),'utf8'))(win,{});
let bad=0;for(const g of win.HHGifts.filter(g=>g.set==='birthday'&&g.mustPics&&!g.draft)){const l=win.HHGather[g.id],p=(g.spots||[]).filter(s=>s.ratio&&!s.hide),need=(g.spots||[]).filter(s=>s.ratio&&s.must&&!s.same),room=p.length-1,said=l?l.more.reduce((s,x)=>s+(x[2]||1),0):0;
  const why=!l?'no list':need.length!==1||need[0].k!=='front'?`asks for ${need.map(s=>s.k).join(', ')||'nothing'}, it should be only the front photo`:said!==room?`the list says ${said} more photos, the book has room for ${room}`:'';if(why)bad++;console.log(why?'STOP':'ok  ',g.id,why||`one photo needed, room for ${room} more`);}
process.exit(bad?1:0);
