/* The example pages with our made-up dog (eg-*.webp), made by the same tool a customer's photo goes through. Needs Playwright.
   node tools/cutout/make-examples.cjs     (from the repo root; run after make-scenes.py) */
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const DIR='assets/books/our-pet/',WANT=[['pet-cover','box'],['pet-cover','door'],['photo-spot','house']],type={'.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.webp':'image/webp','.html':'text/html'};
const srv=http.createServer((q,r)=>{if(q.url==='/')return r.setHeader('content-type','text/html'),r.end('<script src="/assets/cutout.js"></script><script src="/'+DIR+'book.js"></script>');
  const f=path.join(process.cwd(),path.normalize(decodeURIComponent(q.url.split('?')[0])));fs.readFile(f,(e,b)=>{if(e){r.statusCode=404;return r.end();}r.setHeader('content-type',type[path.extname(f)]||'application/octet-stream');r.end(b);});}).listen(0,'127.0.0.1',async()=>{
  const b=await chromium.launch(),p=await b.newPage();await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  for(const [photo,world] of WANT){const d=await p.evaluate(async([u,w])=>{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=c.height=im.naturalWidth;c.getContext('2d').drawImage(im,0,0);
      const m=await HHCut.find(c);return (await HHCut.compose(c,m,HHBooks['our-pet'].worlds[w],1200)).toDataURL('image/webp',.86);},['/'+DIR+photo+'.webp',world]);
    fs.writeFileSync(`${DIR}eg-${world}.webp`,Buffer.from(d.split(',')[1],'base64'));console.log(`eg-${world}.webp`);}
  await b.close();srv.close();});
