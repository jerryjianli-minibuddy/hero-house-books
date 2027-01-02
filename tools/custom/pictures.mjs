// Lists the pictures one story book needs, read from assets/gifts.js: name, shape (square or wide = 2:1) and whether the ready-made one carries a name tag.
// node pictures.mjs <book id>   -> JSON on stdout
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const id=process.argv[2],root=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..');
const window={location:{search:''}};window.ORDER={};// ORDER keeps draft books in the list, as the print tool does
const box=vm.createContext({window,document:{documentElement:{lang:'en'}},console});for(const f of ['gifts-hidden','gifts'])vm.runInContext(fs.readFileSync(path.join(root,`assets/${f}.js`),'utf8'),box);
const g=(window.HHGifts||[]).find(x=>x.id===id);
if(!g||!g.sample||!g.sample.spreads){console.error(`No story book "${id}"`);process.exit(1);}
const pics=new Map();
for(const s of g.sample.spreads)for(const p of s){if(!p||!p.img||/\{/.test(p.img))continue;const n=p.img;const o=pics.get(n)||{name:n,shape:p.wide?'wide':'square',tags:false,words:false};
  if(p.tags)o.tags=true;if(p.html)o.words=o.words||(p.at||'t');pics.set(n,o);}
const tmpl=[...new Set(g.sample.spreads.flat().filter(p=>p&&p.img&&/\{/.test(p.img)).map(p=>p.img))];
console.log(JSON.stringify({book:id,name:g.name,title:g.sample.title,fields:g.fields.map(f=>({k:f.k,label:f.label,opts:f.opts,def:f.def,min:f.min,sibling:!!f.sibling})),pictures:[...pics.values()],variable:tmpl},null,1));
