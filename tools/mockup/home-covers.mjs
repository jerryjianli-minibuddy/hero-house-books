/* The covers of the big book at the top of the home page that are put together from pieces (a cut-out head, a banner, a badge), photographed from the real sample on the gift page, without the title.
   The title is set live on the home page (FACE in assets/motion.js), so a typed name can go into it.
   Run it after any change to one of these covers. tools/qc/covers.mjs stops when a picture here no longer matches the book.
   From the repo root, with a local server on it:  node tools/mockup/home-covers.mjs [--server=http://localhost:8123]     (needs playwright and python3 with Pillow) */
import {createRequire} from "node:module";import {execFileSync} from "node:child_process";import fs from "node:fs";import os from "node:os";import path from "node:path";import {pathToFileURL} from "node:url";
export const HOME={"thank-you-coach":"assets/books/thank-you-coach/cover-team.webp","coach-basketball":"assets/books/coach-basketball/cover-team.webp","youre-welcome":"assets/books/youre-welcome/cover-home.webp"};
export async function shoot(b,server,id,png){const p=await b.newPage({viewport:{width:1300,height:1500},deviceScaleFactor:id==="youre-welcome"?4:2});
  await p.goto(`${server}/gifts/${id}.html`);const s=".hb-spread.alone .hb-pg.t-cover,.shut-bk.front";await p.waitForSelector(s);
  await p.addStyleTag({content:".tm-cvt,.ph-chip,.kd-chip,.shut-bk .wt,.hb-edge,.hb-stage>button{display:none!important}.shut-bk::after{content:none!important}.shut-bk,.hb-spread,.hb-pg{box-shadow:none!important;border-radius:0!important}*{animation:none!important;transition:none!important}"});
  await p.waitForTimeout(1500);await p.evaluate(s=>Promise.all([...document.querySelector(s).querySelectorAll("img")].map(i=>i.decode().catch(()=>{}))),s);const e=p.locator(s).first();await e.scrollIntoViewIfNeeded();await e.screenshot({path:png});await p.close();}
if(import.meta.url===pathToFileURL(process.argv[1]).href){const {chromium}=createRequire(import.meta.url)("playwright"),server=(process.argv.find(a=>a.startsWith("--server="))||"--server=http://localhost:8123").slice(9),tmp=fs.mkdtempSync(path.join(os.tmpdir(),"home-")),b=await chromium.launch();
  for(const [id,out] of Object.entries(HOME)){const f=path.join(tmp,id+".png");await shoot(b,server,id,f);execFileSync("python3",["-c","import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert('RGB');w=min(i.size);i=i.crop((4,4,w-4,w-4));i.resize((900,900),Image.LANCZOS).save(sys.argv[2],quality=86,method=6)",f,out],{stdio:"inherit"});console.log(out);}
  await b.close();}
