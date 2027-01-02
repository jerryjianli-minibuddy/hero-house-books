#!/usr/bin/env node
// The weekly check of the whole website. What is inside the books (pictures, story, print) is tools/qc/qc.mjs. See README.md in this folder.
//
//   node tools/site-check/site-qc.mjs --out /tmp/qc [--only pages,pick,books,orders,speed,files] [--ids a,b] [--axe path/to/axe.min.js] [--previous last/report.json]
//
// It serves this checkout on this machine, so it checks what is about to be live. Exit code 1 when anything is found.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const OUT = path.resolve(arg('out', '/tmp/qc')), ONLY = arg('only', 'files,pages,pick,books,orders,speed').split(','), IDS = arg('ids', '') ? arg('ids', '').split(',') : null, WORKERS = +arg('workers', 4);
const AXE = arg('axe', ''), axeSrc = AXE ? fs.readFileSync(AXE, 'utf8') : '';
const EXP = JSON.parse(fs.readFileSync(path.join(HERE, 'expected.json'))), OK = JSON.parse(fs.readFileSync(path.join(HERE, 'accepted.json'))).accepted;
const IN_PAGE = fs.readFileSync(path.join(HERE, 'in-page.js'), 'utf8');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const found = new Map(), skipped = [], stats = {};
function add(area, page, view, kind, detail = '') {
  if (OK.some(a => a.kind === kind && `${page} ${detail}`.includes(a.match))) return;
  const k = `${kind}|${page}|${String(detail).replace(/\d+(\.\d+)?px/g, 'px')}`, o = found.get(k);
  if (o) { if (!o.view.includes(view)) o.view.push(view); } else found.set(k, { area, page, view: [view], kind, detail: String(detail).slice(0, 260) });
}
const BAD_WORDS = [
  [/\{[A-Za-z]\w*\}|\bundefined\b|\bNaN\b|\[object |\$\{/, 'leftover code in the text'],
  [/\b[Ll]orem ipsum\b|\bTODO\b|\bTBD\b/, 'unfinished text'],
  [/\b(arrives? by|get it by|guaranteed (delivery|by)|order by [a-z]+ \d+)\b/i, 'promises a delivery date'],
  [/\bdelivered by (mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|christmas|\d)/i, 'promises a delivery date'],
  [/[★⭐]{3,}|\b\d[\d,]* (five-star |5-star )?reviews\b|\b(4\.\d|5\.0) (out of 5|stars)\b/i, 'review or rating (we have none yet)'],
  [new RegExp(EXP.oldNames.join('|')), 'old shop name'],
  [/\b24 hours after you order|change anything for the next 24 hours/i, 'says a book prints without the customer\'s yes (Jian, Dec 25, 2026)'],
  [/\bhalf off\b|\b50% off\b|\$12\.90/i, 'old price or offer'],
];

/* ---------- a local copy of the site, gzipped like the real host ---------- */
const TYPES = { wasm: 'application/wasm', html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript', css: 'text/css; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', json: 'application/json', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const zipped = new Map();
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('not found'); }
  const ext = path.extname(f).slice(1), h = { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': 'max-age=600' };
  if (/^(html|js|css|svg|json)$/.test(ext)) { if (!zipped.has(f)) zipped.set(f, zlib.gzipSync(fs.readFileSync(f))); h['content-encoding'] = 'gzip'; r.writeHead(200, h); return r.end(zipped.get(f)); }
  r.writeHead(200, h); fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;

const PAGES = (function walk(d, rel = '') { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name.startsWith('.') || (!rel && /^(node_modules|shopify|shop|tools|assets|social)$/.test(e.name)) ? [] : e.isDirectory() ? walk(path.join(d, e.name), rel + e.name + '/') : e.name.endsWith('.html') ? [rel + e.name] : []); })(ROOT).sort();
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const launch = () => chromium.launch(proxy ? { proxy: { server: proxy, bypass: '127.0.0.1,localhost' } } : {});
let browser = await launch(), reopening = null;
// The browser can die in the middle of a long run. Open a new one, once for all workers.
const reopen = () => reopening ||= (async () => { if (!browser.isConnected()) browser = await launch(); })().finally(() => { reopening = null; });
/* All the books, hidden ones too, read the same way the site reads them */
const GIFTS = await (async () => { const p = await browser.newPage(); await p.goto(`${ORIGIN}/index.html?draft=1`); const g = await p.evaluate(() => HHGifts.map(g => ({ id: g.id, name: g.name, price: g.price, draft: !!g.draft, team: !!g.team, fields: g.fields.map(f => ({ k: f.k, type: f.type || 'text', def: f.def === undefined ? '' : String(f.def), max: f.max || 0 })) }))); await p.close(); return g; })();
const live = GIFTS.filter(g => !g.draft), byId = Object.fromEntries(GIFTS.map(g => [g.id, g]));
// a hidden book without a page yet: only other hidden books link to it, so no customer gets there
const toCome = u => { const m = /^\/gifts\/([\w-]+)\.html$/.exec(u.pathname), g = m && byId[m[1]]; return !!(g && g.draft); };
stats.pages = PAGES.length; stats.booksLive = live.length; stats.booksHidden = GIFTS.length - live.length;

const PHONE = { viewport: { width: 411, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, DESK = { viewport: { width: 1280, height: 900 } };
async function pool(list, fn) {
  const q = list.map(x => [x, 0]);
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    while (q.length) {
      const [x, tries] = q.shift();
      try { await fn(x); } catch (e) {
        if (!browser.isConnected()) await reopen();
        // a check that broke gets two more tries before it counts as a finding
        if (tries < 2) { q.push([x, tries + 1]); continue; }
        add('check', JSON.stringify(x).slice(0, 80), 'check', 'this check could not finish', e.message.split('\n')[0]);
      }
    }
  }));
}
async function open(ctx, url, area, page, view) {
  const p = await ctx.newPage(); await p.addInitScript(IN_PAGE);
  p.on('pageerror', e => add(area, page, view, 'script error', e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) add(area, page, view, 'error in the browser console', m.text()); });
  p.on('response', r => { if (r.url().startsWith(ORIGIN) && r.status() >= 400 && !hiddenPic(r.url())) add(area, page, view, 'missing file', r.url().slice(ORIGIN.length)); });
  p.on('request', r => { const h = new URL(r.url()); if (/^http/.test(h.protocol) && !r.url().startsWith(ORIGIN) && !EXP.outsideHosts.includes(h.host)) add(area, page, view, 'talks to an outside site', h.host); if (r.method() !== 'GET' && !(r.method() === 'HEAD' && r.url().startsWith(ORIGIN)/* season.js asks whether the style file is current */)) add(area, page, view, 'sends data somewhere', `${r.method()} ${h.host}${h.pathname}`); });
  p.on('dialog', d => { add(area, page, view, 'pop-up box from the browser', d.message()); d.dismiss().catch(() => {}); });
  const res = await p.goto(ORIGIN + '/' + url, { waitUntil: 'load', timeout: 45000 }); if (!res.ok()) add(area, page, view, 'page did not load', res.status());
  await p.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 6000))])); await p.waitForTimeout(350); return p;
}
const hiddenPic = u => { const m = /assets\/(?:img|books|covers)\/([\w-]+?)(?:-sm\.webp|\.webp|\/|--)/.exec(u); return !!(m && byId[m[1]] && byId[m[1]].draft); };
const draftQ = rel => { const m = /^gifts\/(.+)\.html$/.exec(rel); return m && byId[m[1]] && byId[m[1]].draft ? '?draft=1' : ''; };
const words = (area, page, view, t) => { for (const [re, why] of BAD_WORDS) { if (area === 'book' && /^review/.test(why)) continue; // a story may hand out stars
    const m = re.exec(t); if (m) add(area, page, view, why, `"${t.slice(Math.max(0, m.index - 25), m.index + m[0].length + 25).replace(/\s+/g, ' ')}"`); } };

/* ---------- 1. every page, phone, tablet and computer ---------- */
async function pages() {
  const texts = {}, list = PAGES.filter(p => !IDS || IDS.some(i => p === `gifts/${i}.html` || p === i));
  await pool(list, async rel => {
    for (const [view, o] of [['phone', PHONE], ['computer', DESK]]) {
      const ctx = await browser.newContext(o), p = await open(ctx, rel + draftQ(rel), 'page', rel, view);
      // scroll through, so pictures that load late do load and reveals play
      await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * .8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } }); await p.waitForTimeout(500);
      // a busy computer can be late with these, so wait for them before calling it a finding
      await p.waitForFunction(() => ![...document.querySelectorAll('.rv:not(.in),.rv-clip:not(.in)')].some(e => e.getClientRects().length && (e.scrollIntoView(), true)), null, { timeout: 5000, polling: 300 }).catch(() => {});
      const hid = await p.evaluate(() => [...document.querySelectorAll('.rv:not(.in),.rv-clip:not(.in)')].filter(e => e.getClientRects().length).length); if (hid) add('page', rel, view, 'part of the page never appears', `${hid} blocks still hidden after scrolling`);
      await p.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); scrollTo(0, 0); }); await p.waitForTimeout(250);
      for (const [k, d] of await p.evaluate(w => HHQC.layout(w), o.viewport.width)) add('page', rel, view, k, d);
      const f = await p.evaluate(() => HHQC.facts());
      // "Shipping is free" beside a price that pays shipping (the farewell and teacher pages said so for a day, Dec 27)
      const big = await p.evaluate(() => { const e = document.querySelector('.price-big'); return e ? parseFloat(e.textContent.replace(/[^\d.]/g, '')) : 0; }); if (big && big < EXP.freeShippingFrom && /shipping is free\b/i.test(f.text)) add('page', rel, view, 'says shipping is free, but it is not', `$${big}`);
      // the menu's #age-3 links have no spot of their own: the birthday shelf answers them, so press one of each kind and look
      if (rel === 'index.html') for (const n of [3, 40]) { const ok = await p.evaluate(async n => { location.hash = '#age-' + n; await new Promise(r => setTimeout(r, 300)); const b = document.querySelector(`[data-turning="${n}"][aria-pressed="true"]`), d = document.querySelector('.age-dial.on .ad-n'); return n > 10 ? !!d && d.textContent == n : !!b; }, n); if (!ok) add('page', rel, view, 'birthday link in the menu does nothing', `#age-${n}`); }
      f.broken.filter(s => !hiddenPic(s)).forEach(s => add('page', rel, view, 'broken picture', s)); (rel === 'choose.html' ? []/* its # addresses are steps, and pick taps each one */ : f.anchors.filter(s => !/^#(age-|baby-shower\b)/.test(s))).forEach(s => add('page', rel, view, 'link to a part of the page that is not there', s)); f.dup.forEach(s => add('page', rel, view, 'same id used twice', s));
      words('page', rel, view, f.text);
      for (const l of f.links) if (l.seen && !/^(javascript|mailto|sms|tel):/.test(l.raw)) {
        if (l.raw === '#') { if (!l.text) add('page', rel, view, 'link that goes nowhere', '(no text)'); continue; }
        if (l.href.startsWith(ORIGIN)) { const u = new URL(l.href), fp = path.join(ROOT, decodeURIComponent(u.pathname), u.pathname.endsWith('/') ? 'index.html' : ''); if (!fs.existsSync(fp) && !toCome(u)) add('page', rel, view, 'broken link', `${l.raw} "${l.text}"`);
          else { const m = /\/gifts\/(.+)\.html$/.exec(u.pathname), gid = m ? m[1] : u.searchParams.get('gift'); if (gid && !draftQ(rel) && (!byId[gid] || byId[gid].draft)) add('page', rel, view, 'link to a hidden or missing book', `${l.raw.slice(0, 80)} "${l.text}"`); } }
        else if (/^http/.test(l.href) && !l.href.startsWith(EXP.domain)) (stats.outsideLinks ||= {})[l.href] = rel; }
      if (view === 'computer') texts[rel] = f.text;
      if (axeSrc) { await p.evaluate(axeSrc); const v = await p.evaluate(() => axe.run(document, { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'], rules: { 'target-size': { enabled: true } } }).then(r => r.violations.map(v => ({ id: v.id, help: v.help, impact: v.impact, n: v.nodes.length, first: v.nodes.slice(0, 5).map(n => n.target.join(' ')).join(' ; ') })))); for (const x of v) add('page', rel, view, `hard to use for some people: ${x.help}`, `${x.n} place(s): ${x.first}`); }
      const h = await p.evaluate(() => ({ h: document.documentElement.scrollHeight, h1: [...document.querySelectorAll('h1')].filter(e => e.getClientRects().length).length })); if (!h.h1 && rel !== 'p/index.html') add('page', rel, view, 'page has no main heading');
      // very tall pages come as several pictures: -1, -2, -3
      const width = p.viewportSize().width, parts = Math.ceil(h.h / 12000);
      for (let k = 0; k < parts; k++) await p.screenshot({ path: path.join(OUT, 'shots', `${view}-${rel.replace(/\W+/g, '_')}${parts > 1 ? '-' + (k + 1) : ''}.jpg`), type: 'jpeg', quality: 62, fullPage: true, clip: { x: 0, y: k * 12000, width, height: Math.min(12000, h.h - k * 12000) } }).catch(() => skipped.push(`picture ${k + 1} of ${rel} (${view})`));
      // other sizes people really have: small phone, tablet upright, laptop
      if (view === 'computer') for (const w of [320, 768, 1024, 1600]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(150); const x = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); if (x[0] > w + 1) add('page', rel, `${w}px wide`, 'page slides sideways', `${x[0] - w}px too wide`); }
      await ctx.close();
    }
  });
  fs.writeFileSync(path.join(OUT, 'texts.json'), JSON.stringify(texts, null, 1));
}

/* ---------- 2. every sample book, page by page ---------- */
const ODD = ["Maximiliana-Jo", "O'Brien", 'Zoë', 'Bartholomew', 'D\'Andre', 'Guadalupe'];
async function books() {
  // a hidden book still being drawn may have no page yet; the pages part checks that nothing links to it
  const jobs = GIFTS.filter(g => (!IDS || IDS.includes(g.id)) && !(g.draft && !fs.existsSync(path.join(ROOT, 'gifts', g.id + '.html')))).flatMap(g => [[g.id, 'phone', 'sample'], [g.id, 'computer', 'sample'], [g.id, 'computer', 'long names'], [g.id, 'phone', 'tricky names']]); let spreads = 0;
  await pool(jobs, async ([id, view, who]) => {
    const g = byId[id], q = new URLSearchParams(g.draft ? { draft: '1' } : {}), used = [];
    if (who !== 'sample') { let i = 0; for (const f of g.fields) if (f.type === 'text') { let v = who === 'tricky names' ? ['Al', '<b>Bo</b>', "D'Andre & Zoë"][i % 3] : ODD[i % ODD.length]; i++; if (f.max) v = v.slice(0, f.max); q.set(f.k, v); used.push([f.def, v]); } }
    const tag = `${id} (${who})`, ctx = await browser.newContext(view === 'phone' ? PHONE : DESK), p = await open(ctx, `gifts/${id}.html?${q}`, 'book', tag, view);
    const stage = p.locator('.spread:visible,.hb-stage:visible').first(); if (!await stage.count()) { add('book', tag, view, 'no sample book on the page'); await ctx.close(); return; }
    await stage.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500); const seen = new Set(); let all = '', stuck = 0, prev = null, first = true;
    const settle = () => p.waitForFunction(() => { const b = [...document.querySelectorAll('.spread,.hb-spread')].find(e => e.getClientRects().length); return b && [...b.querySelectorAll('img')].every(i => i.complete); }, null, { timeout: 9000 }).catch(() => {});
    // real buttons once, forward and back; then the arrow keys, which turn at once
    if (who === 'sample') { const lab = () => p.evaluate(() => (HHQC.spread() || {}).label), a = await lab(), nx = p.locator('.pager button[data-p="1"]:visible,.look-nav.next:visible').first(), bk = p.locator('.pager button[data-p="-1"]:visible,.look-nav.prev:visible').first();
      if (await nx.count()) { await nx.click(); await p.waitForTimeout(1500); const b = await lab(); if (a === b) add('book', tag, view, 'Next button does not turn the page', a); await bk.click(); await p.waitForTimeout(1500); if (await lab() !== a) add('book', tag, view, 'Back button does not go back', await lab()); } else add('book', tag, view, 'no Next button');
      const fs1 = p.locator('.hb-full:visible').first(); if (await fs1.count()) { await fs1.click(); await p.waitForTimeout(700); const big = await p.evaluate(() => { const b = document.querySelector('.hb-fs'); if (!b) return null; const r = [...b.querySelectorAll('.spread,.hb-spread')][0].getBoundingClientRect(); return r.width * r.height / (innerWidth * innerHeight); }); if (!big) add('book', tag, view, 'Full screen does not open'); else if (big < .2) add('book', tag, view, 'Full screen book is small', `${(big * 100).toFixed(0)}% of the screen`); await p.locator('.hb-fs-x').click({ timeout: 3000 }).catch(() => add('book', tag, view, 'Full screen cannot be closed')); await p.waitForTimeout(400); } else if (view === 'phone') add('book', tag, view, 'no Full screen button'); }
    for (let i = 0; i < 90; i++) { await settle(); const s = await p.evaluate(() => HHQC.spread()); if (!s) break;
      const key = s.label; if (seen.has(key) && ++stuck > 0) break; seen.add(key); spreads++;
      for (const [k, d] of s.out) { if (k === '_font') { if (view === 'computer' && who === 'sample' && d < 1.9) add('book', tag, view, 'very small words in a book', `${key}: ${(d / 100 * 8.27 * 72).toFixed(1)} point on an 8.27 inch page`); } else add('book', tag, view, k, `${key}: ${d}`); }
      if (!s.text && !s.html) add('book', tag, view, 'empty pages in a book', key); all += ' ' + s.text; words('book', tag, view, s.text);
      if (who !== 'sample' && prev === s.html) { /* nothing */ } prev = s.html;
      await p.evaluate(() => { const b = [...document.querySelectorAll('.spread,.hb-stage')].find(e => e.getClientRects().length), t = b.matches('.hb-stage') ? b : b.closest('.book') || b; t.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); }); await p.waitForTimeout(40); }
    const m = /of (\d+)/.exec([...seen].pop() || ''); if (seen.size < 4) add('book', tag, view, 'sample book is very short or stops early', `${seen.size} spreads seen`);
    if (who === 'long names') { all = all.replace(/\u2060/g, ''); /* the pet books hold a hyphenated name together with this invisible mark */ for (const [d, v] of used) if (d.length > 2 && !used.some(u => u[1].includes(d)) && /^[A-Z]\w+$/.test(d) && !/^(Mom|Mama|Dad|Papa|Grandma|Grandpa|Grandmother)$/.test(d) && new RegExp(`\\b${d}\\b`).test(all)) add('book', tag, view, 'sample name still in the book after typing a new one', `${d}, in "${all.slice(Math.max(0, all.search(new RegExp(`\\b${d}\\b`)) - 30)).slice(0, 80)}"`);
      if (used[0] && !all.includes(used[0][1]) && !all.replace(/’/g, "'").includes(used[0][1])) add('book', tag, view, 'typed name never shows in the sample', used[0][1]); }
    if (/&lt;|<\/?b>/.test(all) === false && who === 'tricky names' && await p.evaluate(() => [...document.querySelectorAll('.book b,.hb b')].some(b => b.textContent === 'Bo'))) add('book', tag, view, 'typed code is run by the page (unsafe)');
    await ctx.close();
  }); stats.spreadViews = spreads;
}

/* ---------- 3. ordering every live book, to the payment button ---------- */
const money = t => +String(t).replace(/[^\d.]/g, ''), near = (a, b) => Math.abs(a - b) < .005;
async function orders() {
  await pool(live.filter(g => !IDS || IDS.includes(g.id)).flatMap((g, i) => [[g, i % 2 ? 'computer' : 'phone']]), async ([g, view]) => {
    const ctx = await browser.newContext(view === 'phone' ? PHONE : DESK), p = await open(ctx, `start.html?gift=${g.id}`, 'order', g.id, view), say = (k, d) => add('order', g.id, view, k, d);
    const lay = async s => { for (const [k, d] of await p.evaluate(w => HHQC.layout(w), (view === 'phone' ? PHONE : DESK).viewport.width)) say(k, `${s}: ${d}`); words('order', g.id, view, await p.evaluate(() => document.body.innerText)); };
    const cur = () => p.locator('#st-steps li[aria-current]').innerText().catch(() => ''); let i = 0, typed = [];
    if (!await p.locator('#st-names, .gather').count()) { say('order page does not open'); await ctx.close(); return; }
    await lay('Names');
    // the pages that must hold something true: write a line, or put in a photo, for each
    const answer = async () => { for (let z = 0; z < 45; z++) { const b = p.locator('#st-pick:visible button:not([data-st])').first(); if (!await b.count()) { const n = p.locator('#st-pick:visible button[data-st=names]').first(); if (!await n.count()) return; // a choice on the first step that has to be made, not left as it was
        const to = await n.getAttribute('data-to'); await n.click(); await p.waitForTimeout(200); const f = p.locator('#st-names .fld').filter({ has: p.locator(`[data-k="${to}"]`) }).first(); if (await f.locator('select').count()) await f.locator('select').selectOption({ index: 1 }); else if (await f.locator('.tapset button').count()) await f.locator('.tapset button').nth(1).click(); else if (await f.locator('input').count()) await f.locator('input').first().fill('soup');
        for (let k = 0; k < 4 && !/Your book/.test(await cur()); k++) { await p.locator('[data-st=next]').first().click(); await p.waitForTimeout(250); } await p.locator('#st-ok').check({ timeout: 1500 }).catch(() => {}); continue; }
      if (await b.getAttribute('data-ph')) { const w = p.waitForEvent('filechooser', { timeout: 4000 }).catch(() => null); await b.click(); const go = p.locator('.pg-dlg[open] [data-a=go]'); if (await go.count()) await go.click(); const fc = await w; if (!fc) { say('photo button does nothing', await b.innerText()); return; } await fc.setFiles(path.join(ROOT, 'assets/books/youre-welcome/eg-face.webp')); await p.waitForTimeout(900); } else await b.click();
      await p.waitForTimeout(120); const box = p.locator('dialog[open] textarea').first(); if (await box.count()) await box.fill('We laughed until dinner.'); const go = p.locator('dialog[open] [data-a=ok]').first(); if (await go.count()) await go.click(); await p.waitForTimeout(200); } };
    // first, no names at all: the site must not let that reach payment
    const walk = async () => { for (let k = 0; k < 8; k++) { const c = await cur(); if (/Checkout/.test(c)) return true; if (/Your book/.test(c)) { await p.locator('#st-ok').check({ timeout: 2000 }).catch(() => {});  }
      const n = p.locator('[data-st=next]').first(); if (!await n.count()) return false; await n.click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(250); if (await cur() === c) return false; } return false; };
    if (await walk()) say('can pay without typing any name');
    await p.goto(`${ORIGIN}/start.html?gift=${g.id}`); await p.waitForTimeout(200);
    if (await p.locator('.gather').count()) { await lay('One photo'); await p.locator('[data-st=next]').first().click(); await p.waitForTimeout(200); } // a birthday book begins with its one photo
    for (const inp of await p.locator('#st-names input:visible').all()) { const t = await inp.getAttribute('type'); if (t === 'number') { await inp.fill('6').catch(() => {}); continue; } if (t && t !== 'text') continue; const v = ['Sofia', 'Mateo', 'Ruby', 'Lincoln', 'Amara', 'Jonas'][i++ % 6]; await inp.fill(v); typed.push(v); }
    /* a row of taps with nothing picked yet, like an age that is in the title */
    for (const t of await p.locator('#st-names .fld:not(.fld-many) .tapset:not(:has([aria-checked="true"]))').all()) if (await t.isVisible()) await t.locator('button').first().click();
    /* "four things from this year": tap until it has enough */
    for (const m of await p.locator('#st-names .fld-many').all()) for (let k = 0; k < 24 && await m.isVisible() && !/^That's/.test(await m.locator('.many-say').innerText()); k++) { const t = m.locator('.tapset button[aria-pressed="false"]').first(); if (!await t.count()) break; await t.click(); }
    let ok = false;
    for (let k = 0; k < 9; k++) { const c = await cur(); if (!/Names/.test(c)) await lay(c.replace(/\s+/g, ' ')); if (/Checkout/.test(c)) { ok = true; break; }
      if (/Your book/.test(c)) { const t = await p.evaluate(() => document.getElementById('st-body').innerText + (document.querySelector('#st-title') || {}).textContent); if (typed[0] && !t.includes(typed[0])) say('typed name not on the "Your book" step', typed[0]);
        await p.locator('#st-ok').check({ timeout: 2500 }).catch(() => {}); await answer(); }
      const n = p.locator('[data-st=next]').first(); if (!await n.count()) break; await n.click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(300); if (await cur() === c) { say('order stops here', `${c.replace(/\s+/g, ' ')}: ${await p.locator('#st-miss').innerText().catch(() => '')}`); break; } }
    if (!ok) { await p.screenshot({ path: path.join(OUT, 'shots', `stopped-${g.id}.jpg`), type: 'jpeg', quality: 60 }); await ctx.close(); return; }
    const sums = () => p.evaluate(() => [...document.querySelectorAll('.st-sum > div')].map(d => [d.className, d.querySelector('dt').innerText, d.querySelector('dd').innerText]));
    const verify = async (what, want) => { const s = await sums(), tot = s.find(x => /total/i.test(x[0] + x[1])), rest = s.filter(x => x !== tot && /^\s*[-+−]?\$[\d.]+\s*$/.test(x[2])); if (!tot) return say('no total at checkout', what); const t = money(tot[2]), add2 = rest.reduce((a, x) => a + (/^[-−]/.test(x[2].trim()) ? -1 : 1) * money(x[2]), 0);
      if (!near(t, add2)) say('checkout does not add up', `${what}: lines ${add2.toFixed(2)}, total ${t}`); const w = want + (want >= EXP.freeShippingFrom ? 0 : EXP.shipping); if (!near(t, w)) say('checkout total is not the approved price', `${what}: shows $${t}, should be $${w.toFixed(2)}`); };
    if (!EXP.bookPrices.includes(g.price)) say('book price is not one Jian approved', `$${g.price}`);
    const isTeam = await p.locator('#st-fam').count(); if (!isTeam) { await verify('one book', g.price); const two = p.locator('input[name=two]:not([value=none])').first(); if (await two.count()) { await two.check(); await p.waitForTimeout(150); await verify('two books', g.price * 2 - EXP.extraBookOff); } else say('no way to add a second book at checkout'); }
    else { const s = await sums(); stats.teamTotals = Object.assign(stats.teamTotals || {}, { [g.id]: s.map(x => x[1] + ' ' + x[2]).join(' | ') }); }
    await p.locator('a[data-soon]').first().click(); await p.waitForTimeout(250); const d = await p.evaluate(() => { const d = document.getElementById('soon'); return { open: !!(d && d.open), href: ((d && d.querySelector('a[href*="thanks"]')) || {}).href }; }); if (!d.open) say('payment button does nothing');
    if (d.href) { await p.goto(d.href); await p.waitForTimeout(300); const t = await p.evaluate(() => document.body.innerText); if (typed.length && !typed.some(n => t.includes(n))) say('thank-you page misses every name', typed.join(', ')); await lay('Thank-you page'); }
    await ctx.close();
  });
  for (const [k, v] of found) if (v.kind === '_mustpick') found.delete(k);
  await teamSizes();
}
/* every number of players a team parent can pick, in every coach and class book. Jian, Dec 25, 2026: only 12 worked, because picking a number put the old one back */
async function teamSizes() {
  await pool(live.filter(g => g.team && (!IDS || IDS.includes(g.id))).flatMap(g => [[g, 'computer'], [g, 'phone']]), async ([g, view]) => {
    const ctx = await browser.newContext(view === 'phone' ? PHONE : DESK), p = await open(ctx, `start.html?gift=${g.id}`, 'order', g.id, view), say = (k, d) => add('order', g.id, view, k, d), next = async () => { await p.locator('[data-st=next]').first().click(); await p.waitForTimeout(300); };
    await next(); const box = p.locator('[data-tm-size]:visible'); if (!await box.count()) { say('no box for the number of players'); await ctx.close(); return; }
    const all = (await box.locator('option').allInnerTexts()).map(Number), most = Math.max(...all);
    const see = () => p.evaluate(() => ({ box: +document.querySelector('[data-tm-size]').value, cards: [...document.querySelectorAll('[data-player]')].filter(x => x.offsetParent).length, of: +((document.querySelector('[data-grp=team] > summary small').innerText.match(/of (\d+)/) || [])[1]), ask: document.querySelector('.ask-msg').textContent, bench: document.querySelector('[data-tm-bench]').innerText }));
    const chip = p.locator('#split-ask'); if (await chip.count()) { if (!await chip.isVisible()) await p.locator('.tl-self > summary').click(); await chip.check(); }
    const asks = {}; for (const n of [...all].reverse().concat(all)) { await box.selectOption(String(n)); await p.waitForTimeout(40); const r = await see(); asks[n] = r.ask; if (r.box !== n || r.cards !== n || r.of !== n) say('picking a number of players does not work', `picked ${n}: the box says ${r.box}, ${r.cards} players in the list, "of ${r.of}"`); }
    if (await chip.count() && asks[all[0]] === asks[most]) say('the message to the families does not follow the number of players');
    // the last player's name goes away with a smaller number, is mentioned, and comes back
    await box.selectOption(String(most)); await p.locator('.tm-paste summary').click(); await p.locator('#tm-names').fill(Array.from({ length: most }, (_, i) => 'Kid' + String.fromCharCode(65 + i % 26) + (i > 25 ? 'x' : '')).join('\n')); await p.locator('[data-tm-paste]').click();
    const last = await p.locator(`[data-wk=n${most}]`).inputValue(); await box.selectOption('9'); await p.waitForTimeout(150); if (!(await see()).bench.includes(last)) say('a smaller number hides players without saying so');
    const pages = async () => { await next(); const r = await p.evaluate(() => ({ names: document.querySelectorAll('.tm-names li').length, pages: Math.max(0, ...[...document.querySelectorAll('#st-body button')].map(b => +b.textContent.trim() || 0)) })); return r; };
    const few = await pages(); if (few.names !== 9) say('the book does not follow the number of players', `picked 9, ${few.names} names to check`);
    await p.locator('#st-ok').check({ timeout: 2000 }).catch(() => {}); await next(); const each = await p.locator('.tm-every').first().innerText().catch(() => ''); if (each && !/\b9\b/.test(each)) say('checkout does not follow the number of players', `picked 9: "${each}"`);
    for (let k = 0; k < 6 && !await box.count(); k++) { const names = await p.locator('#st-names').count(), b = p.locator(names ? '[data-st=next]' : '#st-body [data-st=back], #st-body [data-st=names]').first(); await b.click({ timeout: 4000 }); await p.waitForTimeout(300); } await box.selectOption(String(most)); await p.waitForTimeout(100);
    if (await p.locator(`[data-wk=n${most}]`).inputValue() !== last || (await see()).bench) say('a name is lost when the number goes down and up again');
    const lots = await pages(); if (lots.names !== most || !(lots.pages > few.pages)) say('the book does not follow the number of players', `picked ${most}: ${lots.names} names, ${lots.pages} pages (with 9 it had ${few.pages})`);
    stats.teamSizes = Object.assign(stats.teamSizes || {}, { [`${g.id} ${view}`]: `${all[0]} to ${most}, ${few.pages} to ${lots.pages} pages` }); await ctx.close();
  });
}

/* ---------- the Start button: every occasion leads to books, on a phone and a computer, and Back goes one step back (Jian, Jan 1, 2027) ---------- */
async function pick() {
  let steps = 0;
  await pool([['phone', PHONE], ['computer', DESK]], async ([view, o]) => {
    const ctx = await browser.newContext(o), p = await open(ctx, 'choose.html', 'pick', 'choose.html', view), bad = (k, d = '') => add('pick', 'choose.html', view, k, d), h1 = () => p.locator('#pick h1').innerText(), start = await h1();
    const look = async at => { for (const [k, d] of await p.evaluate(w => HHQC.layout(w), o.viewport.width)) add('pick', 'choose.html', view, k, `${at} ${d}`); };
    const ids = await p.locator('#pick nav a').evaluateAll(l => l.map(a => a.hash)); if (ids.length < 8) bad('the Start page shows too few occasions', String(ids.length));
    await look('start');
    for (const id of ids) {
      steps++; await p.locator(`#pick nav a[href="${id}"]`).click(); await p.waitForTimeout(150);
      if (await h1() === start) { bad('an occasion does nothing', id); continue; }
      if (await p.evaluate(() => scrollY) > 5) bad('an occasion opens halfway down the page', id);
      if (id === '#birthday') for (let n = 0; n <= 10; n++) { await p.locator(`#pick [data-turning="${n}"]`).click(); if (!await p.locator('#pick .s-row a.s-card').count()) bad('an age without a book', String(n)); if (await p.evaluate(() => location.hash) !== `#age-${n}`) bad('the address does not keep the age', String(n)); }
      else {
        const cards = () => p.locator('#pick .pk-grid a.s-card').evaluateAll(l => l.map(a => a.pathname)), all = await cards(); if (!all.length) bad('an occasion without books', id);
        // the filter: every button leaves some books, a second tap brings them all back, and every book is behind a button in each row
        for (const row of await p.locator('#pick .pk-row .chips').all()) {
          const seen = new Set(), some = await row.getAttribute('data-some') !== null;
          for (const b of await row.locator('button').all()) { if (await b.isHidden()) continue; const name = `${id} ${await b.innerText()}`; await b.click(); const now = await cards(); now.forEach(x => seen.add(x)); if (!now.length) bad('a filter button without books', name); /* a number of kids opens the boys and girls: each shows books, or says that there are none */ for (const c of await p.locator('#pick .pk-row:last-of-type button').all()) if (await row.locator('button').count() > 2 && !some && id === '#parents' && await c.isVisible() && await c.getAttribute('data-f') === '2') { const kid = `${name} ${await c.innerText()}`; await c.click(); if (!(await cards()).length) bad('no book for these kids', kid); await c.click(); } if (!await p.evaluate(h => location.hash.startsWith(h + '/'), id)) bad('the address does not keep the filter', name); await b.click(); if ((await cards()).length !== all.length) bad('a second tap does not clear the filter', name); }
          if (!some) for (const x of all) if (!seen.has(x)) bad('a book no filter button shows', `${id} ${x}`);
        }
      }
      /* books with the family's real heads stand before the drawn ones (Jian, Jan 1, 2027) */
      const late = await p.locator('#pick .s-card').evaluateAll(l => { let drawn = false; for (const a of l) { const id = (a.getAttribute('href').match(/gifts\/([\w-]+)\.html/) || [])[1]; if (!id) continue; if (!HHReady.realHeads(id)) drawn = true; else if (drawn) return id; } return ''; });
      if (late) bad('a book with real heads after a drawn one', `${id} ${late}`);
      if (!await p.locator('#pick .age-ask .aa-open:visible').count()) bad('no way to request a book', id);
      await p.waitForTimeout(100); await look(id);
      if (steps % 2) await p.locator('#pick .pk-back').click(); else await p.goBack();
      await p.waitForTimeout(150); if (await h1() !== start) { bad('Back does not go to the occasions', id); await p.goto(p.url().split('#')[0]); }
    }
    await ctx.close();
  }); stats.pickSteps = steps;
}

/* ---------- 4. speed on an ordinary phone connection ---------- */
async function speed() {
  stats.speed = {};
  for (const rel of ['index.html', 'choose.html', 'gifts/keys-asleep.html', 'gifts/needs-something.html', 'gifts/fridge-gallery.html', 'start.html?gift=keys-asleep']) {
    const ctx = await browser.newContext(PHONE), p = await ctx.newPage(), c = await ctx.newCDPSession(p); let bytes = 0; const big = [];
    await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8 * 1.0, uploadThroughput: 750e3 / 8 }); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const url = {}; c.on('Network.responseReceived', e => { url[e.requestId] = e.response.url; }); c.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; if (e.encodedDataLength > 3e5) big.push(`${(url[e.requestId] || '').split('/').pop()} ${(e.encodedDataLength / 1e3).toFixed(0)} KB`); });
    await p.addInitScript(() => { window.__l = 0; window.__c = 0; new PerformanceObserver(l => l.getEntries().forEach(e => { window.__l = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__c += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto(`${ORIGIN}/${rel}`, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(2500); // when did the last picture on the first screen arrive? (covers drawn as backgrounds count too)
    const v = await p.evaluate(() => { const at = Object.fromEntries(performance.getEntriesByType('resource').map(e => [e.name, e.responseEnd])); let last = 0, which = ''; for (const e of document.querySelectorAll('img,[style*="background-image"]')) { const r = e.getBoundingClientRect(); if (r.width < 60 || r.top > innerHeight * .85 || r.bottom < 0 || r.left > innerWidth - 20 || r.right < 20) continue; const u = e.currentSrc || (/url\("?(.+?)"?\)/.exec(e.style.backgroundImage) || [])[1]; if (!u) continue; const t = at[new URL(u, location.href).href]; if (t > last) { last = t; which = u.split('/').pop(); } } return { lcp: __l, cls: __c, last, which }; }); const s = { firstScreenPicturesSeconds: +(v.last / 1000).toFixed(1), lastPicture: v.which, mainPictureSeconds: +(v.lcp / 1000).toFixed(1), jump: +v.cls.toFixed(3), megabytes: +(bytes / 1e6).toFixed(2), biggest: big };
    stats.speed[rel] = s; if (Math.max(v.lcp, v.last) > 5000) add('speed', rel, 'phone', 'slow to show on a phone', `${Math.max(s.mainPictureSeconds, s.firstScreenPicturesSeconds)}s until the first screen is complete (${v.which}) on slow 4G, ${s.megabytes} MB`); if (v.cls > .1) add('speed', rel, 'phone', 'page jumps while loading', `score ${s.jump} (good is under 0.1)`); await ctx.close(); }
}

/* ---------- 5. files: titles, share pictures, prices, versions, secrets ---------- */
async function files() {
  const titles = {}, vers = {}, tagv = (h, k) => { const m = new RegExp(`<meta (?:property|name)="${k}" content="([^"]*)"`).exec(h); return m && m[1]; };
  for (const rel of PAGES) { const h = fs.readFileSync(path.join(ROOT, rel), 'utf8'), a = (k, d) => add('files', rel, 'file', k, d), gid = (/^gifts\/(.+)\.html$/.exec(rel) || [])[1];
    const t = (/<title>([^<]*)<\/title>/.exec(h) || [])[1]; if (!t) a('no page title'); else if (!(gid && byId[gid] && byId[gid].draft)) { if (titles[t]) a('same title as another page', `${t} (${titles[t]})`); titles[t] = rel; }
    if (!/<html lang="/.test(h)) a('page language not set'); if (!/name="viewport"/.test(h)) a('not set up for phones');
    const noidx = /name="robots" content="[^"]*noindex/.test(h); if (noidx !== EXP.hiddenFromSearch && !/^(p|l|gallery)\//.test(rel)) a(EXP.hiddenFromSearch ? 'page can be found on Google already' : 'page is hidden from Google');
    if (!(gid && byId[gid] && byId[gid].draft) && !tagv(h, 'description') && !/^(p|l)\//.test(rel)) a('no description for search and sharing');
    const og = tagv(h, 'og:image'); if (og) { const f = path.join(ROOT, og.replace(EXP.domain, '').split('?')[0]); if (!og.startsWith(EXP.domain)) a('share picture on the wrong address', og); else if (!fs.existsSync(f)) a('share picture is missing', og); } else if (gid && byId[gid] && !byId[gid].draft || rel === 'index.html') a('no share picture');
    const ou = tagv(h, 'og:url'); if (ou && !ou.startsWith(EXP.domain)) a('share link on the wrong address', ou);
    if (gid && !byId[gid]) a('page for a book that no longer exists'); if (/github\.io/.test(h)) a('old web address in the page');
    for (const m of h.matchAll(/(?:src|href)="([^"]+\.(?:js|css))(?:\?v=(\d+))?"/g)) { if (/^http/.test(m[1])) continue; const f = path.join(ROOT, path.dirname(rel), m[1]); if (!fs.existsSync(f)) a('missing file', m[1]); const n = path.relative(ROOT, f); ((vers[n] ||= {})[m[2] || 'none'] ||= []).push(rel); } }
  for (const [f, v] of Object.entries(vers)) if (Object.keys(v).length > 1) add('files', f, 'file', 'pages ask for different versions of the same file', Object.entries(v).map(([k, l]) => `${k}: ${l.length} page(s), e.g. ${l[0]}`).join('; '));
  for (const g of live) if (!PAGES.includes(`gifts/${g.id}.html`)) add('files', g.id, 'file', 'book has no page');
  // Our own shop charges what this list says, so every live book is in it at the price on the page (the old Shopify list isn't kept up any more)
  const shop = path.join(ROOT, 'shop/src/books.json'); if (fs.existsSync(shop)) { const list = JSON.parse(fs.readFileSync(shop)); for (const g of live) { const s = list[g.id]; if (!s) add('files', g.id, 'file', 'live book is not in the shop list', g.name); else if (s.price !== Math.round(g.price * 100)) add('files', g.id, 'file', 'price differs between site and shop list', `site $${g.price}, shop $${s.price / 100}`); } }
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, maxBuffer: 1 << 26 }).toString().split('\0').filter(Boolean); let total = 0;
  for (const f of tracked) { const fp = path.join(ROOT, f); if (!fs.existsSync(fp)) continue; const z = fs.statSync(fp).size; total += z; if (/^assets\/.*\.(webp|jpe?g|png)$/.test(f) && z > 9e5) add('files', f, 'file', 'picture file is very heavy', `${(z / 1e6).toFixed(1)} MB`);
    if (z < 2e6 && /\.(html|js|mjs|cjs|json|py|md|css|sh|csv|txt)$/.test(f)) { const s = fs.readFileSync(fp, 'utf8'), m = /(sk-ant-[\w-]{20,}|sk_live_\w{16,}|shpat_\w{20,}|AIza[\w-]{35}|gh[pousr]_\w{36}|AKIA[A-Z0-9]{16}|-----BEGIN [A-Z ]*PRIVATE KEY)/.exec(s); if (m) add('files', f, 'file', 'SECRET KEY IN THE PUBLIC FILES', m[1].slice(0, 8) + '…'); if (/^<{7} |^>{7} /m.test(s)) add('files', f, 'file', 'half-finished merge in a file'); } }
  stats.siteMegabytes = +(total / 1e6).toFixed(0); if (total > 9e8) add('files', 'whole site', 'file', 'close to the 1 GB limit of the free host', `${stats.siteMegabytes} MB`);
  if ((fs.existsSync(path.join(ROOT, 'CNAME')) ? fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim() : '') !== EXP.domain.replace('https://', '')) add('files', 'CNAME', 'file', 'web address file is wrong or missing');
  const rb = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8'); if (/Disallow: \/\s*$/m.test(rb) !== EXP.hiddenFromSearch) add('files', 'robots.txt', 'file', 'search setting does not match the plan');
}

const T = Date.now(); for (const [k, f] of Object.entries({ files, pages, pick, books, orders, speed })) if (ONLY.includes(k)) { const t = Date.now(); await f(); console.error(`${k}: ${((Date.now() - t) / 1000).toFixed(0)}s, ${found.size} findings so far`); }
if (!axeSrc && ONLY.includes('pages')) skipped.push('accessibility (no --axe file given)');
await browser.close(); server.close();
const list = [...found.values()], prevF = arg('previous', ''), keyOf = x => `${x.kind}|${x.page}|${x.detail.replace(/\d+(\.\d+)?/g, '#')}`;
if (prevF && fs.existsSync(prevF)) { const old = new Set(JSON.parse(fs.readFileSync(prevF)).findings.map(keyOf)); list.forEach(x => { x.new = !old.has(keyOf(x)); }); stats.fixedSinceLast = [...old].filter(k => !list.some(x => keyOf(x) === k)).length; }
const kinds = {}; for (const x of list) (kinds[x.kind] ||= []).push(x);
/* one cause on many pages is one line in the written report */
const lines = v => { const by = new Map(); for (const x of v) by.set(x.detail, [...(by.get(x.detail) || []), x]); return [...by.values()].sort((a, b) => b.length - a.length).map(l => `${l.some(x => x.new) ? 'NEW ' : ''}${l[0].page}${l.length > 1 ? ` and ${l.length - 1} more pages` : ''} [${l[0].view.join(', ')}] ${l[0].detail}`); };
stats.minutes = +((Date.now() - T) / 60000).toFixed(1); stats.commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT }).toString().trim();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ when: new Date().toISOString(), stats, skipped, findings: list }, null, 1));
const md = [`# Website check, ${new Date().toISOString().slice(0, 10)}`, '', '```', JSON.stringify(stats, null, 1), '```', skipped.length ? `Not checked: ${skipped.join('; ')}` : ''];
for (const [k, v] of Object.entries(kinds).sort((a, b) => b[1].length - a[1].length)) { md.push('', `## ${k} (${v.length})`); const l = lines(v); l.slice(0, 40).forEach(x => md.push('- ' + x)); if (l.length > 40) md.push(`- and ${l.length - 40} more in report.json`); }
fs.writeFileSync(path.join(OUT, 'report.md'), md.join('\n') + '\n');
console.log(Object.entries(kinds).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => `${String(v.length).padStart(5)}  ${k}   e.g. ${v[0].page} [${v[0].view}] ${v[0].detail.slice(0, 120)}`).join('\n') || 'Nothing found.');
process.exit(list.length ? 1 : 0);
