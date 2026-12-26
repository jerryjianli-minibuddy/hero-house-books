/* Real open spreads as flat pictures, as printed, for make-mockup.py. The spread is counted as in the sample (0 = the cover), or "first" / "end": the photo pages at the front and the back.
   Photo spots hold the sample photo named after the second colon, one for each spot, with commas between them. After a third colon come other names, when the cover in the photo has them: needs-something:end:hands.webp:Kid=Maya. "auto" as the spread draws every spread that has a photo spot.
   Run from the repo root with a local server on it: node tools/mockup/flat-spread.mjs <out folder> <book>:<spread>[:photo,photo[:Kid=Name]] ... [--small] [--server=http://localhost:8123] */
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const args=process.argv.slice(2),server=(args.find(a=>a.startsWith("--server="))||"--server=http://localhost:8123").slice(9),small=args.includes("--small"),[out,...jobs]=args.filter(a=>!a.startsWith("--"));
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:500},deviceScaleFactor:small?.7:2.4});
await p.goto(`${server}/index.html`);await p.waitForFunction(()=>window.HHInside);
const draw=async(id,at,eg,given)=>{const ok=await p.evaluate(async({id,at,eg,given})=>{
  HHInside.PAGE[id]={at:isNaN(at)?at:+at,name:"-",mark:[],given};
  let html;try{html=await HHInside.spread(id,500,500);}catch(e){return String(e);}
  let s=document.getElementById("sheet");if(!s){s=document.createElement("div");s.id="sheet";document.body.append(s);document.head.insertAdjacentHTML("beforeend","<style>#sheet{position:fixed;inset:0;z-index:99999;background:#fff}#sheet mark{background:none!important;color:inherit!important;padding:0!important;margin:0!important}#sheet .ph-chip,#sheet .hb-mark{display:none!important}</style>");}
  s.innerHTML=html;const wins=[...s.querySelectorAll(".ph-win.empty")];wins.forEach((w,i)=>{const u=eg[i%eg.length];if(u){w.classList.remove("empty");w.innerHTML=`<img src="${u}" alt="">`;}});
  await document.fonts.ready;await Promise.all([...s.querySelectorAll("img")].map(i=>i.decode().catch(()=>{})));return wins.length;},{id,at,eg,given});
  if(typeof ok==="string"){console.log(id,at,ok);return;}await p.waitForTimeout(small?60:300);await p.screenshot({path:`${out}/${id}-${at}.png`});};
for(const j of jobs){const [id,at,ph,names]=j.split(":"),given=Object.fromEntries((names||"").split(",").filter(Boolean).map(x=>x.split("="))),eg=(ph||"").split(",").filter(Boolean);
  if(at!=="auto"){await draw(id,at,eg,given);continue;}
  const l=await p.evaluate(id=>{const P=HHPrint,g=P.gift(id),o=P.storyVars(g,{});return P.storySpreads(g,o).map((s,i)=>i&&s.some(x=>x.ph||/\{ph:/.test(x.html||""))?i:0).filter(Boolean);},id).catch(()=>[]);
  for(const i of l)await draw(id,i,eg,given);}
await b.close();
