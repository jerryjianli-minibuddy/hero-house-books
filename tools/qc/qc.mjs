#!/usr/bin/env node
// Quality check for finished books. The rules and the order of work are in the "book-qc" skill; README.md here is the short version.
//   node tools/qc/qc.mjs look <book id> [--out dir] [--img print-size folder] [--reviews dir]
//     draws every spread as the customer gets it, crops every picture for a close look, runs the checks a computer can do,
//     and writes an empty review for the checks it can't.
//   node tools/qc/qc.mjs gate <book id ...|--live> [--reviews dir]
//     says whether a book is ready. A book passes only if every picture was looked at, nothing is open,
//     and neither the pictures nor the words changed since. Exit code 0 = ready, 2 = not ready.
//   node tools/qc/qc.mjs words <book id ...|--live> [--shots dir] [--covers]
//     --covers: only the closed front cover on each book page (a few minutes for all books)
//     opens the sample on the website (phone, narrow, desktop) and the print pages with normal, long and short names, sibling books with 2 to 5 children,
//     and stops when words lie on something drawn (words-on-art.mjs), print over other words, are cut off, leave their page, or a picture isn't on its own page. "look" runs it, too.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url'; import {createRequire} from 'node:module';
import {wordLines,gradeLines,covers,HIDE,WIDE} from './words-on-art.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const argv=process.argv.slice(2),cmd=argv.shift(),opt={},ids=[];
while(argv.length){const a=argv.shift();if(a==='--live')opt.live=true;else if(a==='--covers')opt.covers=true;else if(a.startsWith('--'))opt[a.slice(2)]=argv.shift();else ids.push(a);}
const REVIEWS=opt.reviews||'/mnt/project-files/qc/reviews';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex').slice(0,16),bookDir=id=>path.join(ROOT,'assets/books',id);

/* ---------- the books, read the way the site reads them ---------- */
function gifts(){const win={ORDER:{}};for(const f of ['gifts-hidden','gifts'])new Function('window','document',fs.readFileSync(path.join(ROOT,`assets/${f}.js`),'utf8'))(win,{});return win.HHGifts;}
function wordsOf(g){const f=path.join(bookDir(g.id),'book.js');return JSON.stringify([g.sample&&g.sample.title,g.sample&&g.sample.spreads,fs.existsSync(f)?fs.readFileSync(f,'utf8'):''].concat(g.parts?g.parts.map(x=>wordsOf(gifts().find(y=>y.id===x.id))):[]));}
/* a thick book (parts) keeps only its cover in its own folder, the stories stay in theirs */
let shelf;const picHash=(id,n)=>{const g=(shelf=shelf||gifts()).find(x=>x.id===id),dirs=[id,...((g&&g.parts)||[]).map(x=>x.id)],f=dirs.map(d=>path.join(bookDir(d),n)).find(x=>fs.existsSync(x))||'';return fs.existsSync(f)?sha(fs.readFileSync(f)):'missing';};

/* without night:true the website draws a picture book with the plain layout: both pages of a wide picture put their words in one place (three sibling books, Dec 25). The print pages always look right, so they don't show it. */
const noLayout=g=>g.sample&&(g.sample.spreads||[]).flat().some(p=>p&&p.img)&&!g.sample.night?'"night:true" is missing in the sample: the website shows this book with the wrong layout':'';

/* ---------- gate ---------- */
const STATUS=['open','fixed','accepted'],LEVEL=['stop','fix','note'];
function gate(g){
  const f=path.join(REVIEWS,g.id+'.json'),no=[];if(!fs.existsSync(f))return ['never reviewed'];
  let r;try{r=JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){return ['the review file is broken: '+e.message];}
  if(r.words!==sha(wordsOf(g)))no.push('the words or the layout changed since the review');
  const list=(where,a)=>{if(!Array.isArray(a)){no.push(`${where}: no list of problems`);return;}a.forEach(p=>{
    if(!p.what||!LEVEL.includes(p.level)||!STATUS.includes(p.status))no.push(`${where}: a problem needs what, level (${LEVEL.join(', ')}) and status (${STATUS.join(', ')})`);
    else if(p.status==='open'&&p.level!=='note')no.push(`${where}: ${p.level}: ${p.what}`);
    else if(p.status==='accepted'&&p.level==='stop'&&!/jian/i.test(p.by||''))no.push(`${where}: only Jian can accept a "stop" ("by"): ${p.what}`);});};
  if(!Object.keys(r.pictures||{}).length&&!r.no_pictures)no.push('the review lists no pictures');
  for(const [n,p] of Object.entries(r.pictures||{})){
    if(picHash(g.id,n)!==p.hash)no.push(`${n}: the picture changed since the review`);
    if(!p.saw||p.saw.length<60)no.push(`${n}: "saw" is missing: say what is really in the picture`);
    if(!Array.isArray(p.figures))no.push(`${n}: "figures" is missing`);else p.figures.forEach(x=>{if(!x.who||x.heads==null||x.hands==null||!x.on)no.push(`${n}: a figure needs who, heads, hands and on`);});
    if(!Array.isArray(p.claims))no.push(`${n}: "claims" is missing`);else p.claims.forEach(c=>{if(!c.words||!c.where)no.push(`${n}: a claim needs words and where`);});
    list(n,p.problems);}
  for(const k of ['lineup','read_aloud','skins','names','cover','print_file']){const b=(r.book||{})[k];if(!b||!b.saw||b.saw.length<30)no.push(`book: "${k}" was not checked`);else list('book, '+k,b.problems);}
  if(noLayout(g))no.push(noLayout(g));
  const m=r.machine||{};if(!m.date)no.push('run "look" first');(m.stops||[]).forEach(s=>{if(!(r.cleared||{})[s])no.push('computer check: '+s);});
  return no;}

/* ---------- look ---------- */
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg'};
function serve(img){return new Promise(ok=>{const s=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname),base=ROOT;if(img&&p.startsWith('/__img/')){base=path.resolve(img);p=p.slice(6);}
  const f=path.join(base,p);if((f!==base&&!f.startsWith(base+path.sep))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,'127.0.0.1',()=>ok(s));});}
const RETIRED=[/\beleven\b/i,/for a long time/i,/for a while/i,/thought about that/i,/it turned out/i,/nobody said anything/i];
const NUM=/\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty|hundred|\d+)\b/i;

/* the same answers in three sizes of name: ours, long ones, short ones */
function nameSets(g){const def={};(g.fields||[]).forEach(f=>{if(f.def!=null)def[f.k]=String(f.def);});
  const text=f=>!f.opts&&f.type!=='select',mk=v=>{const a={...def};(g.fields||[]).filter(text).forEach((f,i)=>{if(/^(Kid|Sib\d?|A|B|C|D|Name|Baby|Pet|Coach|Honoree|Elder|Teacher|Cook|Grown|Tuck|Grandkid|Loved|Family|Far|Neighbor|Friend|Cat|Dog|Parent|Small|Toy|Animal|Visitor|Host|VoteFor|First|Over|Sings|Teach|PalName|FurName|Nurse|Sneezer|Pal|Bud|P1|P2|K1|K2|Caller|Near|Loud|Grand|You|G1|G2|Grad|Full)$/.test(f.k))a[f.k]=[v[i%v.length],...v].find(n=>n.length<=(f.max||99))||v[0].slice(0,f.max);});return a;};
  return {default:def,long:mk(['Maximiliana-Rose','Great-Grandma Henrietta','Christopher-James']),short:mk(['Al','Jo','Bo'])};}

/* ---------- words over words ---------- */
/* runs in the page: every line of words on the open pages, compared with every other line, with its page, and every picture with its page */
function overlaps(q){
  const bad=[],R=[],shown=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)return false;}return true;},cut=t=>t.trim().replace(/\s+/g,' ').slice(0,45);
  document.querySelectorAll(q).forEach((x,n)=>{const pg=x.matches('.ppg')&&x.querySelector('.page,.hb-pg')||x,P=pg.getBoundingClientRect();if(!P.width)return;
    const w=document.createTreeWalker(pg,4);for(let t;t=w.nextNode();){const e=t.parentElement;if(!t.data.trim()||e.closest('svg.bday,svg.big,svg.pile,.huge,.ph-slot,.ph-chip,.ph-own,button:not(.ws),style,script,[aria-hidden="true"]:not(.name-tags)')||!shown(e))continue;
      /* the small th beside the number in a birthday badge is set tight on purpose */
      const block=e.closest('svg.bday')||e.closest('p,h1,h2,h3,h4,h5,li,td,th,blockquote,figcaption,text,div')||e,r=document.createRange();r.selectNodeContents(t);
      /* letters as tall as the page (.big, .huge) and a heap of names (.pile) are drawn that way on purpose */
      /* a name inside a wide picture is drawn on both pages and cut at the fold: each page keeps its own piece */
      const half=e.closest('.name-tags')&&/wide-(l|r)/.exec(pg.className);
      for(const b of r.getClientRects()){let l=b.left,x=b.right;if(half){if(half[1]==='l')x=Math.min(x,P.right);else l=Math.max(l,P.left);}if(x-l>1&&b.height>1)R.push({n,P,block,t:cut(t.data),l,r:x,y:b.top+b.height*.27,b:b.bottom-b.height*.27});}
      /* a box that hides what doesn't fit cuts words off without a trace, and the frame of a speech bubble with them (coach books, Dec 27) */
      if(!half){const bs=[...r.getClientRects()].filter(b=>b.width>1&&b.height>1).map(b=>[b.left,b.right,b.top+b.height*.27,b.bottom-b.height*.27]);
        for(let x=e;x&&x!==pg;x=x.parentElement){const c=getComputedStyle(x),B=x.getBoundingClientRect(),up=x.parentElement;if(/hidden|clip/.test(c.overflowX+c.overflowY)&&bs.some(b=>b[0]<B.left-2||b[1]>B.right+2||b[2]<B.top-2||b[3]>B.bottom+2))bad.push(`"${cut(t.data)}" is cut off`);
          if(parseFloat(c.borderBottomWidth)>0&&c.borderBottomStyle!=='none')for(let y=up;y&&y!==pg;y=y.parentElement){const Y=y.getBoundingClientRect();if(/hidden|clip/.test(getComputedStyle(y).overflowY)&&B.bottom>Y.bottom+2){bad.push(`the frame around "${cut(t.data)}" is cut off`);break;}}}}}
    /* our logo at the foot of the title page counts as a line of words */
    if(pg.matches('.imprint')){const f=pg.querySelector(':scope>.cb-foot'),b=f&&f.getBoundingClientRect(),c=getComputedStyle(pg,'::after'),h=b?b.height:parseFloat(c.height),y=b?b.top:P.bottom-parseFloat(c.bottom)-h,w=b?b.width:parseFloat(c.width);if(h>1&&w>1)R.push({n,P,block:pg,t:'our logo',l:P.left+(P.width-w)/2,r:P.left+(P.width+w)/2,y,b:y+h});}
    /* half of a wide picture hangs over its page's edge and is cut there; it still has to start at its own page's edge. A loose child (.kd-pc) is a thing on the page, not a wide picture */
    pg.querySelectorAll('img').forEach(m=>{const wide=/wide-(l|r)/.exec(pg.className);if(!wide||m.closest('.ph-slot,.wt,.kd-hd,.kd-pc,.hd-op')||m.classList.contains('lay-on'))return;const b=m.getBoundingClientRect(),want=wide[1]==='l'?P.left:P.left-P.width;if(Math.abs(b.left-want)>P.width*.03||Math.abs(b.width-2*P.width)>P.width*.06)bad.push('a wide picture isn\u2019t on its two pages');});});
  const tol=Math.max(1.5,innerWidth*.0015);
  R.forEach((a,i)=>{const out=Math.max(a.P.left-a.l,a.r-a.P.right,a.P.top-a.y,a.b-a.P.bottom);if(out>tol)bad.push(`"${a.t}" leaves its page by ${Math.round(out/a.P.width*100)}% of the page`);
    for(let j=i+1;j<R.length;j++){const c=R[j];if(c.block===a.block)continue;/* two lines of one slanted name tag: their upright boxes cross, the lines don't (Who Took the Six, gift tag, Jan 1) */const ta=a.block.getAttribute('transform');if(/^rotate/.test(ta||'')&&ta===c.block.getAttribute('transform')&&a.block.parentNode===c.block.parentNode)continue;const x=Math.min(a.r,c.r)-Math.max(a.l,c.l),y=Math.min(a.b,c.b)-Math.max(a.y,c.y);if(x>tol&&y>tol)bad.push(`"${a.t}" and "${c.t}" are printed over each other`);}});
  return {bad:[...new Set(bad)],lines:R.length};}
const ACCEPTED=JSON.parse(fs.readFileSync(new URL('./words-on-art.json',import.meta.url),'utf8'));
/* words on the drawing: take a photo of the open pages without their words and see what was behind them */
async function onArt(p,q,sel,id,scale){
  const L=await p.evaluate(wordLines,q);if(!L.length)return [];
  const e=p.locator(sel).first();await e.scrollIntoViewIfNeeded();/* a picture that isn't drawn yet looks like a dark page */await p.evaluate(async s=>{await Promise.all([...document.querySelectorAll(s+' img')].map(i=>i.decode().catch(()=>{})));await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));},sel);const M=await p.evaluate(wordLines,q),at=await p.evaluate(s=>{const b=document.querySelector(s).getBoundingClientRect();return {x:b.x,y:b.y};},sel);
  await p.evaluate(()=>document.documentElement.classList.add('qc-nowords'));const png=await e.screenshot({animations:'disabled'});await p.evaluate(()=>document.documentElement.classList.remove('qc-nowords'));
  const G=await p.evaluate(gradeLines,['data:image/png;base64,'+png.toString('base64'),M,at.x,at.y,scale]);
  return [...new Set(G.filter(x=>covers(x,ACCEPTED[id])).map(x=>`"${x.t.slice(0,45)}" lies on the drawing (${x.wide>WIDE?Math.round(x.wide*100)+'% of the line':'too little contrast'})`))];}
async function words(g,b,U,shots){
  const id=g.id,stops=new Set(),fam=g.siblings&&!g.sibSize?[2,3,4,5]:[0],seen={site:0,print:0},no=noLayout(g);if(no)stops.add(no);
  const own=fs.existsSync(path.join(bookDir(id),'book.js'))&&!(g.sample&&g.sample.spreads.flat().some(p=>p.img)),page=path.join(ROOT,'gifts',id+'.html');let shot=0;
  for(const [n,a0] of Object.entries(nameSets(g)))for(const k of fam){const a=k?{...a0,SibCount:String(k)}:a0,who=`${n} names${k?`, ${k} children`:''}`,add=async(p,where,x,sel)=>{x.forEach(y=>stops.add(`${where} (${who}): ${y}`));if(shots&&x.length&&shot<40){fs.mkdirSync(shots,{recursive:true});await p.locator(sel).first().screenshot({path:path.join(shots,`${id}-${++shot}.png`)}).catch(()=>{});}};
    if(fs.existsSync(page)){const p=await b.newPage({viewport:{width:1300,height:900},deviceScaleFactor:2});await p.goto(`${U}gifts/${id}.html?${new URLSearchParams({...a,...(g.draft?{draft:1}:{})})}`);await p.waitForSelector('.spread :is(.page,.cv-real),.hb-spread .hb-pg',{timeout:15000}).catch(()=>{});
      const kind=await p.evaluate(()=>document.querySelector('.hb-spread .hb-pg')?'hb':document.querySelector('.spread :is(.page,.cv-real)')?'st':'');if(!kind){stops.add('the sample on the website never opened');await p.close();continue;}
      await p.addStyleTag({content:HIDE+' *{transition:none!important;animation:none!important}'});const sel=kind==='hb'?'.hb-spread':'.spread',q=kind==='hb'?'.hb-spread .hb-pg':'.spread .page,.spread .cv-real',step=d=>p.evaluate(async([kind,d])=>{const e=document.querySelector(kind==='hb'?'.hb-stage':'.spread'),read=()=>{const x=document.querySelector(kind==='hb'?'.hb-count':'.pager span');return x?x.textContent:'';},was=read();e.dispatchEvent(new KeyboardEvent('keydown',{key:d>0?'ArrowRight':'ArrowLeft',bubbles:true}));await document.fonts.ready;await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));return {moved:read()!==was,at:read()};},[kind,d]);
      for(const w of opt.covers?[1300,390]:[1300,575,390]){await p.setViewportSize({width:w,height:900});if(!opt.covers)for(let i=0;i<80&&(await step(-1)).moved;i++);await p.waitForTimeout(120);
        /* the closed front cover: it has a title, and the title keeps off the edge */
        if(kind==='st'){await p.waitForFunction(()=>!document.querySelector('.shut-bk.front')||document.querySelector('.shut-bk.front').innerText.trim(),null,{timeout:6000}).catch(()=>{});const r=await p.evaluate(()=>{const e=document.querySelector('.shut-bk.front');if(!e)return '';const h=e.querySelector('.cv-real h1');if(!h)return e.querySelector('.wt,p,h4')?'':'the front cover has no title';const t=document.createRange();t.selectNodeContents(h);const b=t.getBoundingClientRect(),P=e.getBoundingClientRect();return b.top<P.top+P.height*.012||b.right>P.right-P.width*.02||b.left<P.left+P.width*.02?'the title on the front cover is too close to the edge':'';});if(r)await add(p,`website ${w} wide, front cover`,[r],sel);}
        let at=await p.evaluate(()=>(document.querySelector('.hb-count,.pager span')||{}).textContent);
        for(let i=0;i<80;i++){const r=await p.evaluate(overlaps,q);seen.site++;/* front covers a person has looked at: "front covers" in words-on-art.json */if(n!=='short'&&w!==575&&!((ACCEPTED['front covers']||{})[id]&&await p.evaluate(()=>!!document.querySelector('.shut-bk.front'))))r.bad.push(...await onArt(p,q,sel,id,2));await add(p,`website ${w} wide, ${at}`,r.bad,sel);if(opt.covers)break;const s=await step(1);if(!s.moved)break;at=s.at;}}
      await p.close();}
    if(opt.covers)continue;const p=await b.newPage({viewport:{width:1700,height:1000}});if(!own)await p.addInitScript(o=>{window.ORDER=o;},{book:id,qc:true,lang:'en',answers:a});
    await p.goto(`${U}tools/print/${own?'print':'story-book'}.html?part=interior&book=${id}${own?'&'+new URLSearchParams({...a,...(g.draft?{draft:1}:{})}):''}`);await p.waitForFunction(own?`document.querySelector('.ppg')&&[...document.images].every(i=>i.complete)`:'window.__report',null,{timeout:60000}).catch(()=>{});await p.evaluate(()=>document.fonts.ready);if(own)await p.waitForFunction('window.__ready||window.__report',null,{timeout:30000}).catch(()=>{});/* the page fits its words after the letters are in */
    /* some pages shrink their words a moment after the letters are in: wait until nothing moves any more */
    for(let was='',i=0;i<20;i++){const now=await p.evaluate(()=>[...document.querySelectorAll('.ppg *')].map(e=>e.getBoundingClientRect().height|0).join());if(i>1&&now===was)break;was=now;await p.waitForTimeout(400);}
    await p.addStyleTag({content:HIDE});const N=await p.evaluate(()=>{const x=[...document.querySelectorAll('.ppg')];x.forEach((e,i)=>e.dataset.qc=i);return x.length;});if(!N)stops.add('the print pages never opened');for(let i=0;i<N;i++){const q=`.ppg[data-qc="${i}"]`,r=await p.evaluate(overlaps,q);seen.print++;if(n!=='short')r.bad.push(...await onArt(p,q,q,id,1));await add(p,`print page ${i+1}`,r.bad,`.ppg[data-qc="${i}"]`);}
    await p.close();}
  return {stops,seen};}

async function look(g){
  const {chromium}=createRequire(import.meta.url)('playwright'),id=g.id,out=path.resolve(opt.out||path.join('/tmp/qc',id)),own=fs.existsSync(path.join(bookDir(id),'book.js'))&&!(g.sample&&g.sample.spreads.flat().some(p=>p.img));
  fs.rmSync(out,{recursive:true,force:true});for(const d of ['spreads','pictures','zoom','skins'])fs.mkdirSync(path.join(out,d),{recursive:true});
  const stops=new Set(),fixes=new Set(),notes=new Set(),s=await serve(opt.img),U=`http://127.0.0.1:${s.address().port}/`,b=await chromium.launch();
  const KEY=(g.fields||[]).find(f=>/^(Kid|Sib1)$/.test(f.k)),skin=(g.fields||[]).find(f=>f.k==='Skin'),def={};(g.fields||[]).forEach(f=>{if(f.def!=null)def[f.k]=String(f.def);});
  const sets=nameSets(g);
  const open=async(part,answers,dpr=1)=>{const p=await b.newPage({viewport:{width:1700,height:1000},deviceScaleFactor:dpr});p.on('pageerror',e=>stops.add('The page breaks: '+e.message));
    if(!own)await p.addInitScript(o=>{window.ORDER=o;},{book:id,qc:true,lang:'en',answers,...(opt.img?{img:'/__img/'}:{})});
    await p.goto(`${U}tools/print/${own?'print':'story-book'}.html?part=${part}&book=${id}${own?'&'+new URLSearchParams({...answers,...(g.draft?{draft:1}:{})}):''}`);await p.waitForFunction(own?`document.querySelector('.ppg,.cv')&&[...document.images].every(i=>i.complete)`:'window.__report',null,{timeout:60000}).catch(()=>stops.add(`The ${part} never finished loading`));
    await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))]));
    /* a team page cuts out the heads first and shrinks its words after that: a picture taken before shows bubbles that aren't cut off in the book */
    if(own){await p.waitForFunction("window.__ready||window.__report||document.querySelector('.cv')&&!document.querySelector('.ppg')",null,{timeout:30000}).catch(()=>{});for(let was='',i=0;i<20;i++){const now=await p.evaluate(()=>[...document.querySelectorAll('.ppg *,.cv *')].map(e=>e.getBoundingClientRect().height|0).join());if(i>1&&now===was)break;was=now;await p.waitForTimeout(400);}}
    return p;};
  let pics=[],spreads=[];
  for(const [n,a] of Object.entries(own?{default:def}:sets)){
    const p=await open('interior',a,n==='default'?1.3:.6);
    const rep=await p.evaluate(()=>window.__report||{problems:[],warnings:[]});
    rep.problems.forEach(x=>{if(/draft/i.test(x))return;if(/^Nobody has chosen the words/.test(x)){if(n==='default')notes.add(x);return;}(/ppi/.test(x)&&!opt.img?notes:stops).add((n==='default'?'':n+' names: ')+x+(/ppi/.test(x)&&!opt.img?' (run again with --img and the print-size folder)':''));});rep.warnings.forEach(x=>notes.add((n==='default'?'':n+' names: ')+x));
    await p.addStyleTag({content:'#out{display:grid!important;grid-template-columns:repeat(2,8.75in);width:17.5in}#out>.ppg:first-child{grid-column:2}body{width:17.5in}'});
    const pages=await p.evaluate(()=>[...document.querySelectorAll('.ppg')].map((x,i)=>{const r=x.getBoundingClientRect(),w=x.querySelector('.wt'),e=x.querySelector('.page,.hb-pg');return {n:i+1,y:r.top+scrollY,h:r.height,text:(x.innerText||'').trim(),fit:e?+getComputedStyle(e).getPropertyValue('--fit')||1:1,
      wt:w?(z=>({x:z.left,y:z.top+scrollY,width:z.width,height:z.height,ink:getComputedStyle(w).color}))(w.getBoundingClientRect()):null,
      imgs:[...x.querySelectorAll('img')].map(m=>({src:m.getAttribute('src'),lay:m.classList.contains('lay'),w:m.naturalWidth,h:m.naturalHeight,box:m.getBoundingClientRect().width}))};}));
    const mark=n==='default'?'':n+' names, ';
    for(const q of pages){
      const t=q.text;(t.match(/\{\w+[^}]*\}|\bundefined\b|\bNaN\b/g)||[]).forEach(x=>(own?notes:stops).add(`${mark}page ${q.n}: "${x}" is left in the words${own?' of the sample; check it with a real order':''}`));
      const dd=/\b(\p{L}+) \1\b/iu.exec(t);if(dd&&!/^(no|very|so|ha|wait|knock|tap|more|never|that|had|night|bye|yes|please|now)$/i.test(dd[1]))notes.add(`page ${q.n}: "${dd[0]}" twice in a row, on purpose?`);
      if(q.fit<.8)fixes.add(`${mark}page ${q.n}: the words had to shrink to ${Math.round(q.fit*100)}%`);
      if(q.wt&&q.wt.height>=1&&n!=='short'){ // can the words on a picture be read?
        const png=await(async()=>{const hide=await p.addStyleTag({content:'.wt,.wt *{color:transparent!important}'});const z=await p.screenshot({fullPage:true,clip:{x:q.wt.x,y:q.wt.y,width:q.wt.width,height:q.wt.height}});await hide.evaluate(e=>e.remove());return z.toString('base64');})();
        const c=await p.evaluate(async([src,ink])=>{const i=new Image();i.src='data:image/png;base64,'+src;await i.decode();const v=document.createElement('canvas');v.width=64;v.height=64;const x=v.getContext('2d');x.drawImage(i,0,0,64,64);const d=x.getImageData(0,0,64,64).data,l=(r,g,b)=>{const f=u=>(u/=255)<=.03928?u/12.92:((u+.055)/1.055)**2.4;return .2126*f(r)+.7152*f(g)+.0722*f(b);},k=ink.match(/[\d.]+/g).map(Number),t=l(...k),a=[];for(let j=0;j<d.length;j+=4){const m=l(d[j],d[j+1],d[j+2]);a.push((Math.max(m,t)+.05)/(Math.min(m,t)+.05));}a.sort((p,q)=>p-q);return a[Math.floor(a.length*.05)];},[png,q.wt.ink]);
        if(c<3)fixes.add(`${mark}page ${q.n}: words on the picture are hard to read in places (contrast ${c.toFixed(1)}, want 3 or more)`);}
    }
    for(let i=-1;i<pages.length;i+=2){const L=pages[i],R=pages[i+1],y=(R||L).y,h=(R||L).h;if(!L&&!R)continue;const k=String((i+1)/2+1).padStart(2,'0');
      if(n==='default'){spreads.push({k,text:[L,R].filter(Boolean).map(q=>q.text).join('\n'),pics:[...new Set([L,R].filter(Boolean).flatMap(q=>q.imgs.filter(m=>!m.lay).map(m=>m.src)))]});}
      await p.screenshot({path:path.join(out,'spreads',`${k}${n==='default'?'':'-'+n}.jpg`),type:'jpeg',quality:88,fullPage:true,clip:{x:0,y,width:1680,height:h}});}
    if(n==='default'){const m=new Map();for(const q of pages)for(const im of q.imgs.filter(z=>!z.lay&&z.src&&!z.src.startsWith('data:'))){const nm=opt.img&&im.src.startsWith('/__img/')?im.src.slice(7):(/assets\/books\/[^/]+\/(.+)$/.exec(im.src)||[])[1];if(!nm)continue;
        if(!m.has(nm))m.set(nm,{name:nm,src:im.src,w:im.w,h:im.h,pages:[],ppi:Math.round(im.w/(im.box/96))});m.get(nm).pages.push(q.n);}pics=[...m.values()];}
    await p.close();}
  // books with several versions of a picture (girl or boy, Mom or Dad): "looks" in gifts.js lists the other answers; every version is a picture of its own and gets looked at
  for(const [i,a] of (g.looks||[]).entries()){const p=await open('interior',{...def,...a});const v=await p.evaluate(()=>[...document.querySelectorAll('.ppg')].flatMap((x,n)=>[...x.querySelectorAll('img:not(.lay)')].map(m=>({page:n+1,src:m.getAttribute('src'),w:m.naturalWidth,h:m.naturalHeight,box:m.getBoundingClientRect().width}))));
    for(const m of v){if(!m.src||m.src.startsWith('data:'))continue;const nm=opt.img&&m.src.startsWith('/__img/')?m.src.slice(7):(/assets\/books\/[^/]+\/(.+)$/.exec(m.src)||[])[1],was=pics.find(x=>x.name===nm);if(!nm)continue;
      if(was){if(was.look===i&&!was.pages.includes(m.page))was.pages.push(m.page);continue;}pics.push({name:nm,src:m.src,w:m.w,h:m.h,pages:[m.page],look:i,ppi:Math.round(m.w/(m.box/96))});}
    if(opt.img)pics.filter(x=>x.look===i&&x.ppi<150).forEach(x=>stops.add(`${x.name}: only ${x.ppi} ppi`));await p.close();}
  // the cover, also with long names
  for(const n of own?['default']:['default','long']){const p=await open('cover',sets[n],1);const z=await p.evaluate(()=>{const e=document.querySelector('#out>*');const r=e&&e.getBoundingClientRect();return {p:(window.__report||{}).problems||[],r:r?{x:r.x,y:r.y,width:r.width,height:r.height}:null};});
    z.p.filter(x=>!/draft|^Nobody has chosen/i.test(x)&&!(/ppi/.test(x)&&!opt.img)).forEach(x=>stops.add('cover: '+x));if(z.r)await p.screenshot({path:path.join(out,`cover${n==='default'?'':'-'+n}.jpg`),type:'jpeg',quality:88,fullPage:true,clip:z.r});await p.close();}
  if(g.looks)pics.unshift(...fs.readdirSync(bookDir(id)).filter(n=>/^cover[\w-]*\.webp$/.test(n)).map(n=>({name:n,src:opt.img?'/__img/'+n:`/assets/books/${id}/${n}`,w:0,h:0,pages:['cover'],ppi:0})));
  else if(!own&&!pics.some(x=>x.name==='cover.webp')&&fs.existsSync(path.join(bookDir(id),'cover.webp')))pics.unshift({name:'cover.webp',src:opt.img?'/__img/cover.webp':`/assets/books/${id}/cover.webp`,w:0,h:0,pages:['cover'],ppi:0});
  // a book of several stories has its own cover; the covers of its stories are checked with those stories
  if(g.parts){const mine=fs.existsSync(bookDir(id))?fs.readdirSync(bookDir(id)).filter(n=>/^cover[\w-]*\.webp$/.test(n)):[];if(mine.length){for(let i=pics.length-1;i>=0;i--)if(/^cover/.test(pics[i].name))pics.splice(i,1);pics.unshift(...mine.map(n=>({name:n,src:`/assets/books/${id}/${n}`,w:0,h:0,pages:['cover'],ppi:0})));}}
  // every picture: whole, in six overlapping crops, and the numbers a computer can check
  const p=await b.newPage({viewport:{width:1000,height:1000}});await p.goto(U+'tools/qc/blank.html');
  const save=(f,d)=>fs.writeFileSync(path.join(out,f),Buffer.from(d.split(',')[1],'base64')),tones=skin?skin.opts.slice(1).map(x=>x.split(' ')[0].toLowerCase()):[];
  for(const im of pics){
    const u=new URL(im.src.replace(/^\.\.\/\.\.\//,'/'),U).href,short=im.name.replace(/\.\w+$/,'').replace(/\W+/g,'-');
    const r=await p.evaluate(async u=>{const i=new Image();i.src=u;try{await i.decode();}catch{return null;}
      const W=i.naturalWidth,H=i.naturalHeight,draw=(sx,sy,sw,sh,w)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(w*sh/sw);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,sx,sy,sw,sh,0,0,c.width,c.height);return c;};
      const wide=W>H*1.5,cols=wide?4:2,cw=W/cols*1.24,ch=H*.62,zoom=[];for(let y=0;y<2;y++)for(let x=0;x<cols;x++)zoom.push(draw((W-cw)*x/(cols-1),(H-ch)*y,cw,ch,1100).toDataURL('image/jpeg',.9));
      const e=draw(0,0,W,H,200),d=e.getContext('2d').getImageData(0,0,e.width,e.height).data,ew=e.width,eh=e.height,spread=at=>{let a=[0,0,0],z=[255,255,255];at.forEach(j=>{for(let k=0;k<3;k++){a[k]=Math.max(a[k],d[j*4+k]);z[k]=Math.min(z[k],d[j*4+k]);}});return Math.max(a[0]-z[0],a[1]-z[1],a[2]-z[2]);};
      const run=(n,f)=>[...Array(n).keys()].map(f),flat={top:spread(run(ew,x=>x)),bottom:spread(run(ew,x=>(eh-1)*ew+x)),left:spread(run(eh,y=>y*ew)),right:spread(run(eh,y=>y*ew+ew-1))};
      const g=draw(0,0,W,H,9),gd=(()=>{const c=document.createElement('canvas');c.width=9;c.height=8;c.getContext('2d').drawImage(g,0,0,9,8);return c.getContext('2d').getImageData(0,0,9,8).data;})(),lum=j=>gd[j*4]*.3+gd[j*4+1]*.59+gd[j*4+2]*.11;let dh='';for(let y=0;y<8;y++)for(let x=0;x<8;x++)dh+=lum(y*9+x)>lum(y*9+x+1)?'1':'0';
      return {W,H,flat,dh,zoom,full:draw(0,0,W,H,Math.min(W,wide?2000:1400)).toDataURL('image/jpeg',.92),fold:wide?draw(W*.44,0,W*.12,H,400).toDataURL('image/jpeg',.9):null};},u);
    if(!r){(own?notes:stops).add(`${im.name}: the picture is missing or broken${own?' in our sample; fine only if every customer brings their own':''}`);continue;}
    im.w=r.W;im.h=r.H;im.dh=r.dh;save(`pictures/${short}.jpg`,r.full);r.zoom.forEach((d,i)=>save(`zoom/${short}-${i+1}.jpg`,d));if(r.fold)save(`zoom/${short}-fold.jpg`,r.fold);
    const ar=r.W/r.H;if(!own&&Math.abs(ar-1)>.02&&Math.abs(ar-2)>.04)notes.add(`${im.name}: shape is ${ar.toFixed(2)} to 1, pages are 1 or 2 to 1, so something is cut off`);
    const f=Object.entries(r.flat).filter(x=>x[1]<6).map(x=>x[0]);if(f.length&&f.length<4)notes.add(`${im.name}: flat strip along the ${f.join(' and ')} edge, a leftover border?`);
    // skin tones: all there, same place, and laid out side by side, with the hair and the grown-up in the doorway that the book puts on top
    if(tones.length){const from=(u.match(/\/assets\/books\/([^/]+)\//)||[,[id,...(g.parts||[]).map(x=>x.id)].find(d=>fs.existsSync(path.join(bookDir(d),im.name)))||id])[1],lay=tones.map(t=>`hero/sk-${short}-${t}.webp`),have=lay.filter(x=>fs.existsSync(path.join(bookDir(from),x)));
      if(have.length&&have.length<tones.length)stops.add(`${im.name}: skin tones missing: ${lay.filter(x=>!have.includes(x)).join(', ')}`);
      if(have.length){const z=await p.evaluate(async([u,ls,more])=>{const L=async s=>{const i=new Image();i.src=s;await i.decode();return i;},base=await L(u),w=base.naturalWidth>base.naturalHeight*1.5?1000:700,h=Math.round(w*base.naturalHeight/base.naturalWidth),c=document.createElement('canvas');c.width=w*2;c.height=h*Math.ceil((ls.length+1)/2);const x=c.getContext('2d'),cov=[],off=[];
          for(let k=0;k<=ls.length;k++){const X=k%2*w,Y=(k>>1)*h;x.drawImage(base,X,Y,w,h);if(k){const l=await L(ls[k-1]);if(Math.abs(l.naturalWidth/l.naturalHeight-base.naturalWidth/base.naturalHeight)>.02)off.push(ls[k-1]);x.drawImage(l,X,Y,w,h);for(const m of more[k-1])x.drawImage(await L(m),X,Y,w,h);const t=document.createElement('canvas');t.width=t.height=200;const y=t.getContext('2d');y.drawImage(l,0,0,200,200);const d=y.getImageData(0,0,200,200).data;let n=0;for(let j=3;j<d.length;j+=4)if(d[j]>40)n++;cov.push(n/40000);}}
          return {d:c.toDataURL('image/jpeg',.88),cov,off};},[u,have.map(x=>`${U}assets/books/${from}/${x}`),have.map(x=>{const t=x.match(/-([a-z]+)\.webp$/)[1];return [...(/^(brown|deep)$/.test(t)?[`hero/hr-${short}-umber.webp`]:[]),...(from==='goodnight'&&/^p13(-girl)?$/.test(short)?[`hero/dw-mom-${t}.webp`]:[])].filter(m=>fs.existsSync(path.join(bookDir(from),m))).map(m=>`${U}assets/books/${from}/${m}`);})]);
        save(`skins/${short}.jpg`,z.d);z.off.forEach(x=>stops.add(`${x.split('/').pop()}: not the same shape as its picture`));if(Math.max(...z.cov)>Math.min(...z.cov)*1.25+.001)fixes.add(`${im.name}: the skin tones don't cover the same area`);}}
  }
  (await words(g,b,U,path.join(out,'words'))).stops.forEach(x=>stops.add(x));
  const ham=(a,c)=>[...a].filter((x,i)=>x!==c[i]).length;pics.forEach((x,i)=>{const y=pics.slice(i+1).filter(z=>x.dh&&z.dh&&ham(x.dh,z.dh)<=6);if(x.look===undefined&&y.some(z=>z.look===undefined))notes.add(`${x.name} looks almost like ${y.filter(z=>z.look===undefined).map(z=>z.name).join(', ')}: the same shot twice?`);});
  // all pictures in reading order on one sheet: only for comparing people, places and sizes, never for finding mistakes
  if(pics.length){const cells=pics.map(x=>`<figure style="margin:0;flex:0 0 ${x.w>x.h*1.5?964:480}px"><img style="width:100%;display:block" src="${new URL(x.src.replace(/^\.\.\/\.\.\//,'/'),U).href}"><figcaption style="font:16px sans-serif">${x.name}, page ${x.pages.join(' and ')}</figcaption></figure>`);
    for(let i=0;i<cells.length;i+=9){await p.setViewportSize({width:1460,height:900});await p.setContent(`<div style="display:flex;flex-wrap:wrap;gap:4px;width:1460px">${cells.slice(i,i+9).join('')}</div>`,{waitUntil:'load'});await p.screenshot({path:path.join(out,`lineup-${i/9+1}.jpg`),type:'jpeg',quality:85,fullPage:true});}}
  await p.close();
  // the words
  const kid=KEY&&def[KEY.k],kids=[1,2,3,4,5].map(i=>def['Sib'+i]).filter(Boolean),named=t=>(kids.length?kids:[kid]).some(k=>t.includes(k)),story=spreads.filter(x=>x.text.replace(/\s/g,'').length>12);
  if(kid&&!own){const body=story.slice(2),has=body.map(x=>named(x.text));const n=has.filter(Boolean).length;if(body.length&&n/body.length<.8)fixes.add(`A child's name is on ${n} of ${body.length} spreads with words; the standard is 4 of 5`);has.forEach((x,i)=>{if(!x&&has[i+1]===false)fixes.add(`No name on spreads ${body[i].k} and ${body[i+1].k}, two in a row`);});}
  const all=story.map(x=>x.text).join('\n');RETIRED.forEach(x=>{const m=x.exec(all);if(m)notes.add(`Retired phrase: "${m[0]}"`);});const very=(all.match(/\bvery\b/gi)||[]).length;if(very>2)notes.add(`"very" ${very} times, the standard is 2`);
  await b.close();s.close();
  // the review to fill in: keeps the answers for pictures that did not change
  const f=path.join(REVIEWS,id+'.json');let old={};try{old=JSON.parse(fs.readFileSync(f,'utf8'));}catch{}
  const seen=(old.pictures)||{},pictures={};pics.forEach(x=>{const h=picHash(id,x.name),was=seen[x.name],i=spreads.filter(y=>x.look===undefined?y.pics.includes(x.src):x.pages.some(n=>Math.floor(n/2)+1===+y.k)),w=i.map(y=>y.text.replace(/\s+/g,' ')).join(' ');
    pictures[x.name]=was&&was.hash===h?{...was,page_words:w}:{hash:h,page_words:w,count_in_words:w.split(/(?<=[.!?”])\s/).filter(t=>NUM.test(t)),saw:'',figures:[],claims:null,problems:(was&&was.problems||[]).map(y=>y.status==='open'?{...y,was_open_before_redraw:true}:y)};});
  const review={title:g.sample&&g.sample.title||g.name,words:sha(wordsOf(g)),machine:{date:new Date().toISOString().slice(0,10),print_size:!!opt.img,stops:[...stops],fixes:[...fixes],notes:[...notes]},cleared:old.cleared||{},...(pics.length?{}:{no_pictures:true}),pictures,
    };
  review.id=id;review.book=old.book&&typeof old.book==='object'&&old.words===review.words?old.book:Object.fromEntries(['lineup','read_aloud','skins','names','cover','print_file'].map(k=>[k,{saw:'',problems:[]}]));
  fs.mkdirSync(REVIEWS,{recursive:true});fs.writeFileSync(f,JSON.stringify(review,null,1));
  console.log(`${id}: ${spreads.length} spreads, ${pics.length} pictures. Look at them in ${out}`);
  for(const [t,x] of [['STOP',stops],['FIX',fixes],['LOOK AT',notes]])[...x].forEach(y=>console.log(`${t}: ${y}`));
  console.log(`Now look at every picture and fill in ${f}`);
}

const books=gifts();
const want=opt.live?books.filter(g=>!g.draft):ids.map(i=>books.find(g=>g.id===i)||(console.error('No book called '+i),process.exit(1)));
if(!want.length||!['look','gate','words'].includes(cmd)){console.error('usage: qc.mjs look <book id> [--out dir] [--img folder] | words <book id ...|--live> [--shots dir] | gate <book id ...|--live>  [--reviews dir]');process.exit(1);}
if(cmd==='look'){for(const g of want)await look(g);}
else if(cmd==='words'){const {chromium}=createRequire(import.meta.url)('playwright'),s=await serve(),b=await chromium.launch();let bad=0;
  const todo=[...want];await Promise.all([1,2,3,4].map(async()=>{for(let g;g=todo.shift();){const r=await words(g,b,`http://127.0.0.1:${s.address().port}/`,opt.shots);if(r.stops.size)bad++;console.log([`${r.stops.size?'STOP':'CLEAN'} ${g.id}: ${r.seen.site} website views, ${r.seen.print} print pages`,...[...r.stops].map(x=>'  - '+x)].join('\n'));}}));
  await b.close();s.close();console.log(`${want.length-bad} of ${want.length} clean`);process.exit(bad?2:0);}
/* a gate for named books also opens them on the website and in print: words over words is a stop. --live only reads the reviews, so it stays quick. */
else{let bad=0,b,s;if(!opt.live){const {chromium}=createRequire(import.meta.url)('playwright');s=await serve();b=await chromium.launch();}
  for(const g of want){const no=gate(g);if(b)(await words(g,b,`http://127.0.0.1:${s.address().port}/`,opt.shots)).stops.forEach(x=>{if(!no.includes(x))no.push(x);});if(no.length){bad++;console.log(`NOT READY ${g.id}: ${no.length} open`);(opt.live?no.slice(0,2):no).forEach(x=>console.log('  - '+x));}else console.log(`READY ${g.id}`);}if(b){await b.close();s.close();}console.log(`${want.length-bad} of ${want.length} ready`);process.exit(bad?2:0);}
