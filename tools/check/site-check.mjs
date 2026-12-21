#!/usr/bin/env node
// Site health check for the improvement loop.
// Serves the repo locally, opens every page on desktop and phone, and reports:
// page errors, broken local links and images, sideways scrolling on phones,
// and words the standing rules forbid (delivery dates, fake reviews).
//
// Usage: node tools/check/site-check.mjs [--json out.json] [--shots dir]
// Exit code 1 when any problem is found.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// require() finds a globally installed Playwright; a bare ESM import does not.
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BASE = '/hero-house-books';
const args = process.argv.slice(2);
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const shotsDir = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;

const SKIP_DIRS = new Set(['node_modules', '.git', 'shopify', 'tools']);
const BANNED = [
  [/\barrives? by\b/i, 'delivery date promise'],
  [/\bget it by\b/i, 'delivery date promise'],
  [/\bdelivered by (mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|christmas|\d)/i, 'delivery date promise'],
  [/\bguaranteed (delivery|by)\b/i, 'delivery date promise'],
  [/\border by [a-z]+ \d+ (to|for) (get|arrive|receive)/i, 'delivery date promise'],
  [/[★⭐]{3,}/, 'star rating (no fake reviews)'],
  [/\b\d[\d,]* (five-star |5-star )?reviews\b/i, 'review count (no fake reviews)'],
  [/\b(4\.\d|5\.0) (out of 5|stars)\b/i, 'star rating (no fake reviews)'],
  [/\blove it or we reprint\b/i, 'denied promise'],
];

function listPages(dir, rel = '') {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP_DIRS.has(e.name)) continue;
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...listPages(path.join(dir, e.name), r));
    else if (e.name.endsWith('.html')) out.push(r);
  }
  return out.sort();
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

function serve() {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!p.startsWith(BASE + '/') && p !== BASE) { res.writeHead(404); return res.end(); }
    p = p.slice(BASE.length) || '/';
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

const server = await serve();
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const pages = listPages(ROOT);
const problems = [];
const add = (page, view, kind, detail) => problems.push({ page, view, kind, detail });
const views = { desktop: { viewport: { width: 1280, height: 900 } }, phone: { viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true } };
const checkedLinks = new Map();

for (const [view, opts] of Object.entries(views)) {
  const ctx = await browser.newContext(opts);
  for (const rel of pages) {
    const page = await ctx.newPage();
    const bad = [];
    page.on('pageerror', e => add(rel, view, 'script error', String(e.message).slice(0, 200)));
    page.on('response', r => { const u = r.url(); if (u.startsWith(origin) && r.status() >= 400) bad.push(u.slice(origin.length)); });
    page.on('requestfailed', r => { const u = r.url(); if (u.startsWith(origin)) bad.push(u.slice(origin.length)); });
    try {
      await page.goto(`${origin}${BASE}/${rel}`, { waitUntil: 'load', timeout: 20000 });
      await page.waitForTimeout(400);
    } catch (e) { add(rel, view, 'did not load', e.message.slice(0, 200)); await page.close(); continue; }
    for (const u of new Set(bad)) add(rel, view, 'missing file', u);

    const info = await page.evaluate((vw) => {
      const doc = document.documentElement;
      const wide = [];
      if (doc.scrollWidth > vw + 2) {
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect();
          if (r.right > vw + 2 && r.width > 0 && getComputedStyle(el).position !== 'fixed') {
            wide.push((el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '')).slice(0, 80));
            if (wide.length > 3) break;
          }
        }
      }
      const brokenImgs = [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.src).map(i => i.getAttribute('src'));
      const links = [...document.querySelectorAll('a[href]')].map(a => a.href);
      return { overflow: doc.scrollWidth - vw, wide, brokenImgs, links, text: document.body ? document.body.innerText : '' };
    }, opts.viewport.width);
    if (view === 'phone' && info.overflow > 2) add(rel, view, 'scrolls sideways on phone', `${info.overflow}px too wide: ${info.wide.join(', ')}`);
    for (const s of info.brokenImgs) add(rel, view, 'broken image', s);
    if (view === 'desktop') {
      for (const [re, why] of BANNED) { const m = info.text.match(re); if (m) add(rel, view, why, `"${m[0]}"`); }
      for (const href of info.links) {
        if (!href.startsWith(origin)) continue;
        const u = href.split('#')[0].split('?')[0];
        if (!checkedLinks.has(u)) {
          const p = decodeURIComponent(new URL(u).pathname).slice(BASE.length);
          const f = path.join(ROOT, p.endsWith('/') ? p + 'index.html' : p);
          checkedLinks.set(u, fs.existsSync(f));
        }
        if (!checkedLinks.get(u)) add(rel, view, 'broken link', u.slice(origin.length));
      }
    }
    // Let entrance animations finish (scroll reveals run up to ~1.6s), so a
    // screenshot never shows a half-revealed photo that looks like a bug.
    await page.waitForTimeout(1200);
    await page.evaluate(() => Promise.race([
      Promise.all(document.getAnimations()
        .filter(a => { const t = a.effect && a.effect.getComputedTiming(); return t && Number.isFinite(t.endTime); })
        .map(a => a.finished.catch(() => {}))),
      new Promise(r => setTimeout(r, 3000)),
    ]));
    // A reveal in the first screen that never played leaves content hidden.
    const stuck = await page.evaluate(() => [...document.querySelectorAll('.rv:not(.in), .rv-clip:not(.in)')]
      .filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight - 80 && r.bottom > 0; })
      .map(el => (el.tagName.toLowerCase() + '.' + String(el.className).trim().split(/\s+/).join('.')).slice(0, 80)));
    for (const s of stuck.slice(0, 3)) add(rel, view, 'hidden by a reveal that never played', s);
    if (shotsDir) {
      fs.mkdirSync(shotsDir, { recursive: true });
      await page.screenshot({ path: path.join(shotsDir, `${view}-${rel.replace(/\//g, '_')}.jpg`), type: 'jpeg', quality: 60 });
    }
    await page.close();
  }
  await ctx.close();
}

await browser.close();
server.close();

const seen = new Set();
const unique = problems.filter(p => { const k = `${p.page}|${p.kind}|${p.detail}`; if (seen.has(k)) return false; seen.add(k); return true; });
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ pages: pages.length, problems: unique }, null, 2));
console.log(`Checked ${pages.length} pages on desktop and phone.`);
if (!unique.length) { console.log('No problems found.'); process.exit(0); }
console.log(`${unique.length} problem(s):`);
for (const p of unique) console.log(`- [${p.view}] ${p.page}: ${p.kind}: ${p.detail}`);
process.exit(1);
