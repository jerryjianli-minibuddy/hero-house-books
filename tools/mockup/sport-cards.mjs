/* The shop picture of each coach book: its real cover and two real player pages on a quiet ground, the way the class books are shown. Also the picture for the big book at the top of the home page.
   Run it again after a change to the cover, the player pages or a sport's drawings. From the repo root, with a local server on it:
   node tools/mockup/sport-cards.mjs [id ...] [--server=http://localhost:8123]     (needs playwright and cwebp or python3 with Pillow) */
import {createRequire} from "node:module";import {execFileSync} from "node:child_process";import fs from "node:fs";import os from "node:os";import path from "node:path";
const {chromium}=createRequire(import.meta.url)("playwright"),args=process.argv.slice(2),server=(args.find(a=>a.startsWith("--server="))||"--server=http://localhost:8123").slice(9),only=args.filter(a=>!a.startsWith("--"));
const GROUND={"thank-you-coach":"#dfe8f4","coach-basketball":"#f9e6d2","coach-soccer":"#deeadd","coach-softball":"#e9e1f3","coach-flag-football":"#f6e0dc","coach-football":"#dde3ef","coach-cheer":"#f3dfe3","coach-volleyball":"#f8edcf","coach-hockey":"#e2e9ee","coach-lacrosse":"#dbe9f3"};
/* the open pages: which spread, counted from the cover */
const AT=7,tmp=fs.mkdtempSync(path.join(os.tmpdir(),"cards-"));
const webp=(png,out,w)=>execFileSync("python3",["-c","import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert('RGB');w=int(sys.argv[3]);i.resize((w,round(i.height*w/i.width)),Image.LANCZOS).save(sys.argv[2],quality=84,method=6)",png,out,String(w)]);
const b=await chromium.launch(),ids=only.length?only:Object.keys(GROUND);
await Promise.all([0,1,2].map(async k=>{const p=await b.newPage({viewport:{width:1152,height:864},deviceScaleFactor:2});
 for(const id of ids.filter((_,i)=>i%3===k)){await p.goto(`${server}/start.html?gift=${id}&draft=1`);await p.waitForFunction(()=>window.HHPrint&&window.HHBook);
  const ok=await p.evaluate(async({id,bg,AT})=>{const g=HHPrint.gift(id),BK=HHBooks[id],o=HHPrint.vars(g,{});if(!HHPlayers.has(o.Sport))return "not drawn yet";const s=HHBook.shape(BK,o);
    const pg=(i,j)=>HHBook.spreadHtml(s,i,o,{book:s,base:`assets/books/${id}/`,photos:[],style:"team"});
    document.body.innerHTML=`<style>body{margin:0;background:none}#c{position:fixed;inset:0;overflow:hidden;background:radial-gradient(120% 110% at 25% 15%,#fff9,#fff0 60%),${bg}}
     #c .bk{position:absolute;transform-origin:50% 50%;box-shadow:0 2px 4px #2225,0 24px 44px #1f26383d}#c .hb-book{padding:0;background:none;filter:none;margin:0;width:100%}#c .ph-chip{display:none}
     #c .hb-pg,#c .hb-spread{box-shadow:none!important}#c .op{left:36px;top:420px;width:850px;rotate:-1.5deg;background:#fff}#c .cv{left:690px;top:24px;width:408px;height:408px;rotate:2deg;overflow:hidden;border-radius:3px 7px 7px 3px}
     #c .cv .hb-book{position:absolute;left:-408px;top:0;width:816px}#c .cv::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0003,#fff3 1.6%,#0002 3.2%,#0000 5%)}
     #c .op::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0000 44%,#0003 50%,#0000 56%)}</style>
     <div id="c"><div class="bk op"><div class="hb-book hb-team">${pg(AT)}</div></div><div class="bk cv"><div class="hb-book hb-team">${pg(0)}</div></div></div>`;
    await document.fonts.ready;await Promise.all(["700 20px 'Bricolage Grotesque'","700 20px Caveat","600 20px 'Source Serif 4'"].map(f=>document.fonts.load(f)));HHBook.fit(document.body);await Promise.all([...document.images].map(i=>{i.loading="eager";return i.decode().catch(()=>{});}));return "";},{id,bg:GROUND[id]||"#eee",AT});
  if(ok){console.log(id,ok);continue;}
  await p.waitForTimeout(500);const f=path.join(tmp,id+".png");await p.screenshot({path:f});webp(f,`assets/img/${id}.webp`,1152);webp(f,`assets/img/${id}-sm.webp`,640);console.log(id,"done");
  if(id==="thank-you-coach"){await p.setViewportSize({width:900,height:900});await p.evaluate(id=>{const g=HHPrint.gift(id),B=HHBooks[id],F=B.players.filter(x=>x[5]);const P=(n,t)=>({n,photo:F[n][5],team:HHPrint.vars(g,{}).Team,number:t,color:HHTeam.color(HHPrint.vars(g,{}))[0]});
     document.body.innerHTML=`<style>body{margin:0}#c{position:fixed;inset:0;overflow:hidden}#c .pl-squad{width:100%;height:100%}</style><div id="c">${HHPlayers.scene([P(1,"12"),{coach:true,n:0,photo:B.coachFace,build:"m",color:HHTeam.color(HHPrint.vars(g,{}))[0]},P(2,"7")],"Baseball",91)}</div>`;return Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));},id);
   await p.waitForTimeout(400);const t=path.join(tmp,"team.png");await p.screenshot({path:t});webp(t,"assets/books/thank-you-coach/cover-team.webp",900);await p.setViewportSize({width:1152,height:864});}}
}));await b.close();
