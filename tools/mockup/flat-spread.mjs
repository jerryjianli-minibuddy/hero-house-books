/* One real open spread as a flat picture, as printed (or "first" / "end": the photo pages at the front and the back), for make-mockup.py. Photo spots hold the sample photo named in PAGE (assets/inside.js).
   Run from the repo root with a local server on it: node tools/mockup/flat-spread.mjs <book> <spread number> <out.png> [sample photo] [server] */
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const [id,at,out,eg,server="http://localhost:8123"]=process.argv.slice(2);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:500},deviceScaleFactor:2.4});
await p.goto(`${server}/preview-home.html`);await p.waitForFunction(()=>window.HHInside);
await p.evaluate(async({id,at,eg})=>{
  const s=HHInside.PAGE[id];s.at=isNaN(at)?at:+at;if(eg)s.eg=eg;
  const html=await HHInside.spread(id,500,500);
  document.body.innerHTML=`<style>body{margin:0}#sheet{position:fixed;inset:0;z-index:99999;background:#fff}#sheet mark{background:none!important;color:inherit!important;padding:0!important;margin:0!important}#sheet .ph-chip{display:none!important}</style><div id="sheet">${html}</div>`;
  await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));},{id,at,eg});
await p.waitForTimeout(400);await p.screenshot({path:out});await b.close();
