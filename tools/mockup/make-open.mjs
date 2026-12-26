/* Shop photo with the book open to its most personal page (Jian, Dec 26, 2026: "the opened page is not personalized either").
   Puts the real cover and one real spread into the bedroom photo, large enough to read on a small card. Which spread: PAGE in assets/inside.js.
   Run from the repo root with a local server on it: node tools/mockup/make-open.mjs <book> <cover art> "<title>" <out.jpg> [title color] [server] */
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const [id,art,title,out,ink="#fdf1d6",server="http://localhost:8123"]=process.argv.slice(2);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1152,height:864},deviceScaleFactor:1.5});
await p.goto(`${server}/preview-home.html`);await p.waitForFunction(()=>window.HHInside);
await p.evaluate(async({id,art,title,ink})=>{
  const html=await HHInside.spread(id,300,300);
  document.body.innerHTML=`<style>
  body{margin:0}.sc{position:fixed;inset:0;z-index:99999;overflow:hidden;background:url(tools/mockup/nightstand.jpg) center/cover;perspective:1700px;perspective-origin:50% -10%}
  .dim{position:absolute;inset:0;background:linear-gradient(180deg,transparent 30%,rgba(30,14,4,.28))}
  .bk{position:absolute;left:96px;top:282px;width:960px;height:480px;transform-style:preserve-3d;transform:rotateX(33deg) rotateZ(-1.2deg)}
  .sh{position:absolute;inset:-8px -26px -46px;background:rgba(18,8,2,.72);filter:blur(24px)}
  .bd{position:absolute;inset:-9px -13px -15px;background:#1d2c49;border-radius:7px}
  .ed{position:absolute;inset:-3px -8px -10px;border-radius:5px;background:repeating-linear-gradient(0deg,#efe5cf 0 1.5px,#cdbf9f 1.5px 3px)}
  .in{position:absolute;inset:0;overflow:hidden;border-radius:4px}
  .li{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.12),rgba(255,255,255,.05) 9%,transparent 33%,rgba(0,0,0,.05) 43%,rgba(0,0,0,.42) 50%,rgba(0,0,0,.08) 55%,rgba(255,250,235,.12) 68%,transparent 84%,rgba(0,0,0,.14))}
  .wm{position:absolute;inset:0;mix-blend-mode:multiply;background:linear-gradient(200deg,#fff2da,#f3dcb8 60%,#dcbf97)}
  /* on the right, so the "Add your photos" label on the shop card stays clear of it */
  .cv{position:absolute;left:748px;top:22px;width:310px;height:310px;transform-style:preserve-3d;transform:rotateY(-15deg) rotateX(-3deg)}
  .cv .fr{position:absolute;inset:0;border-radius:3px 6px 6px 3px;background:center/cover;overflow:hidden;box-shadow:3px 2px 0 #0f1a30,9px 5px 0 #d9ccb0,11px 7px 0 #14213a,0 26px 34px rgba(15,6,0,.6)}
  .cv b{position:absolute;left:8%;right:5%;top:7%;text-align:center;font:600 33px/1.04 var(--display);letter-spacing:-.015em;text-shadow:0 1px 5px rgba(0,0,0,.35);text-wrap:balance}
  .cv .g{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.3),transparent 3.5%,rgba(0,0,0,.22) 5.5%,rgba(255,255,255,.12) 7%,transparent 12%,transparent 70%,rgba(255,225,170,.18))}
  .in .io-sp{transform-origin:0 0;transform:scale(1.6)}
  .in .io-sp mark{transition:none;background-size:100% 88%;color:#2b2408}
    </style><div class="sc"><div class="dim"></div><div class="cv"><div class="fr" style="background-image:url(${art})"><b style="color:${ink}">${title}</b><div class="wm"></div><div class="g"></div></div></div>
  <div class="bk"><div class="sh"></div><div class="bd"></div><div class="ed"></div><div class="in">${html}<div class="wm"></div><div class="li"></div></div></div></div>`;
  await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));},{id,art,title,ink});
await p.waitForTimeout(600);await p.screenshot({path:out,type:"jpeg",quality:90});await b.close();
