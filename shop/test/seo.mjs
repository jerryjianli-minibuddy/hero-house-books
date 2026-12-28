// What the opened shop would show search engines, checked on a copy of the site's own pages. node test/seo.mjs
import fs from 'fs';import os from 'os';import path from 'path';import vm from 'vm';import assert from 'assert';import {seo,SITE} from '../seo.mjs';
const root=path.join(import.meta.dirname,'../..'),cfg=JSON.parse(fs.readFileSync(path.join(root,'shop/config.json'),'utf8')),w={};w.window=w;vm.runInNewContext(fs.readFileSync(path.join(root,'assets/gifts.js'),'utf8'),w);
const books=w.HHGifts,out=fs.mkdtempSync(path.join(os.tmpdir(),'seo-')),pages=[...fs.readdirSync(root),...fs.readdirSync(path.join(root,'gifts')).map(f=>'gifts/'+f)].filter(f=>f.endsWith('.html'));
fs.mkdirSync(path.join(out,'gifts'));fs.symlinkSync(path.join(root,'assets'),path.join(out,'assets'));for(const f of pages)fs.copyFileSync(path.join(root,f),path.join(out,f));
seo({out,books,cfg,live:true});
const read=f=>fs.readFileSync(path.join(out,f),'utf8'),open=pages.filter(f=>!/name="robots" content="noindex/.test(read(f))),want=[...cfg.find,...cfg.sell.map(id=>`gifts/${id}.html`)];
assert.deepEqual(open.sort(),want.sort(),'only the books on sale and the pages in `find` may be found');
const map=[...read('sitemap.xml').matchAll(/<loc>([^<]*)/g)].map(m=>m[1]);
assert.deepEqual(map.sort(),open.map(f=>/canonical" href="([^"]*)"/.exec(read(f))[1]).sort(),'the sitemap and the pages name the same addresses');
assert(map.every(u=>u.startsWith(SITE)&&!u.endsWith('.html')),'addresses without .html');
for(const id of cfg.sell){const g=books.find(x=>x.id===id),s=read(`gifts/${id}.html`),d=JSON.parse(/ld\+json">([\s\S]*?)<\/script>/.exec(s)[1]);
  assert.equal(d.offers.price,g.price.toFixed(2),id+': price');assert(!/rating|review/i.test(JSON.stringify(Object.keys(d))),id+': no invented reviews');
  assert(read('products.xml').includes(`<g:id>${id}</g:id>`),id+': in the product list');}
for(const g of books){const m=/<main id="app">([\s\S]*)<\/main>/.exec(read(`gifts/${g.id}.html`))[1];assert(m.includes('<h1>')&&m.length>1500,g.id+': words in the page');assert(!/undefined|\{\w+\}|\[object/.test(m),g.id+': a gap in the words');}
fs.rmSync(out,{recursive:true});console.log(`ok: ${open.length} pages open to search engines, ${pages.length-open.length} stay hidden, ${books.length} books readable without JavaScript`);
