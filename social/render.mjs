// Renders a week's posts to PNGs: node social/render.mjs social/weeks/<date>
// Reads plan.json in that folder, draws every slide with card.html at the feed size (4:5),
// plus a Pinterest pin (2:3) from each post's first slide, and writes the files next to plan.json.
// Image sources on a slide:
//   "spread:<gift>:<n>"  screenshot of sample spread n (from 0) on gifts/<gift>.html
//   "img:<path>"         a file in the repo, e.g. img:assets/img/goodnight.webp
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright"); // npm i playwright (or a global install)
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, "..");
const weekDir = path.resolve(process.argv[2] || "");
if (!fs.existsSync(path.join(weekDir, "plan.json"))) { console.error("usage: node social/render.mjs social/weeks/<date>"); process.exit(1); }
const plan = JSON.parse(fs.readFileSync(path.join(weekDir, "plan.json"), "utf8"));
const cfg = JSON.parse(fs.readFileSync(path.join(here, "config.json"), "utf8"));
const cache = path.join(here, ".cache"); fs.mkdirSync(cache, { recursive: true });

// tiny static server for the repo, so the site's own pages and pictures load as they do online
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
const server = http.createServer((q, r) => {
  const f = path.join(repo, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(repo) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
async function spread(gift, n) {
  const out = path.join(cache, `spread-${gift}-${n}.png`);
  if (fs.existsSync(out)) return out;
  const p = await browser.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 2 });
  await p.goto(`${base}/gifts/${gift}.html`, { waitUntil: "networkidle" });
  let el = await p.$(".spread");
  if (el) { for (let i = 0; i < n; i++) await p.click('.pager button[data-p="1"]'); await p.waitForTimeout(300); el = await p.$(".spread"); }
  else el = (await p.$$(".hb-book"))[n];
  if (!el) throw new Error(`no sample spread ${n} on ${gift}`);
  await p.evaluate(() => document.fonts.ready);
  await el.evaluate(e => e.querySelectorAll("button").forEach(b => b.style.visibility = "hidden")); // no pager arrows in the picture
  await el.screenshot({ path: out }); await p.close(); return out;
}
async function src(v) {
  if (!v) return v;
  if (v.startsWith("spread:")) { const [, g, n] = v.split(":"); return path.relative(here, await spread(g, +n)); }
  if (v.startsWith("img:")) return "../" + v.slice(4);
  return v;
}

const page = await browser.newPage({ deviceScaleFactor: 1 });
await page.goto(`${base}/social/card.html`, { waitUntil: "networkidle" });
const problems = [];
async function shoot(slide, size, file) {
  const s = { ...slide, footer: slide.footer || "@" + cfg.handle };
  for (const k of ["img", "src"]) if (s[k]) s[k] = await src(s[k]);
  await page.setViewportSize({ width: size.w, height: size.h });
  const r = await page.evaluate(([s, z]) => draw(s, z), [s, size]);
  if (r.overflow) problems.push(`${file}: text overflows the card`);
  await (await page.$("#c")).screenshot({ path: path.join(weekDir, file), type: "jpeg", quality: 90 });
}
for (const post of plan.posts) {
  post.files = [];
  for (const [i, sl] of post.slides.entries()) { const f = `${post.slot}-${post.id}-${i + 1}.jpg`; await shoot(sl, cfg.sizes.feed, f); post.files.push(f); }
  const pin = { ...post.slides[0], ...(post.pin || {}) };
  post.pinFile = `${post.slot}-${post.id}-pin.jpg`; await shoot(pin, cfg.sizes.pin, post.pinFile);
  console.log("drew", post.id, post.files.length, "slides + pin");
}
fs.writeFileSync(path.join(weekDir, "plan.json"), JSON.stringify(plan, null, 2));
await browser.close(); server.close();

// review sheet: every post with its pictures and caption, for a quick look before scheduling
const esc = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
fs.writeFileSync(path.join(weekDir, "review.html"), `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Posts for the week of ${plan.week}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:1100px;margin:0 auto;padding:24px;color:#23231e;background:#fbf4e8}h1{font-family:Georgia,serif;font-weight:500}
.post{background:#fff;border-radius:12px;padding:20px;margin:0 0 24px}.row{display:flex;gap:10px;overflow-x:auto;padding-bottom:8px}.row img{height:300px;border-radius:6px}
.meta{color:#5f5d55;font-size:13px}pre{white-space:pre-wrap;font:inherit;background:#f6f1e6;padding:12px;border-radius:8px}</style>
<h1>Posts for the week of ${plan.week}</h1><p class="meta">${plan.posts.length} posts · ${esc(plan.networks.join(", "))} · times in ${esc(plan.timezone)}</p>
${plan.posts.map(p => `<div class="post"><h2>${esc(p.slot)} ${esc(p.time)} · ${esc(p.id)}</h2><p class="meta">${esc(p.pillar)} · ${esc(p.hook)} · ${esc(p.format)} · picked by ${esc(p.why)}</p>
<div class="row">${p.files.map(f => `<img src="${f}">`).join("")}<img src="${p.pinFile}" title="Pinterest pin"></div>
<pre>${esc(p.caption)}\n\n${p.hashtags.map(h => "#" + esc(h)).join(" ")}</pre><p class="meta"><b>Pinterest:</b> ${esc(p.pinTitle)}. ${esc(p.pinDesc)}</p></div>`).join("")}`);
console.log("wrote review.html");
if (problems.length) { console.error(problems.join("\n")); process.exit(2); }
