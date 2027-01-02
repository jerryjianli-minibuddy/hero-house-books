#!/usr/bin/env node
// Can somebody who doesn't see the screen, or has no mouse, use the shop? (January 2, 2027)
//
//   node tools/site-check/access.mjs [--ids keys-asleep,museum]      default: every book in shop/config.json "sell"
//
// 1. Every spread of a book on sale: each page with a big picture has words for it (assets/pic-words.js, or the picture's own alt).
// 2. One order per kind of book with the keyboard only, up to the checkout step. After every step the keyboard has to be on the new step's heading, never lost.
// 3. Home page: the first Tab is the link past the menu, and the moving books can be stopped.
// The labels, contrast and sizes that axe-core finds are in site-qc.mjs (run.sh). About half a minute. Exit code 1 when something is found.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(import.meta.dirname, '../..'), at = process.argv.indexOf('--ids'), IDS = at > 0 ? process.argv[at + 1].split(',') : JSON.parse(fs.readFileSync(path.join(ROOT, 'shop/config.json'))).sell;
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', json: 'application/json', wasm: 'application/wasm' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f).slice(1)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const S = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch(), bad = [], say = (...a) => bad.push(a.join(': '));
const open = async (u, o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...o }); await c.route(/fonts\.g/, r => r.abort()); const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => say(u, 'script error', e.message)); await p.goto(S + u); await p.waitForTimeout(600); return p; };

async function pictures(id) {
  const p = await open(`gifts/${id}.html`), team = await p.locator('.hb-stage').count(), box = team ? '.hb-stage' : '.book .spread';
  for (let k = 0; k < 40; k++) {
    await p.waitForTimeout(40);
    const r = await p.evaluate(box => { const s = document.querySelector(box), big = [...s.querySelectorAll('img')].filter(i => { const q = i.getBoundingClientRect(); return q.width > 110 && q.height > 90 && !i.closest('button,[role=button],[aria-hidden=true]'); }); return { key: s.innerHTML.length + s.textContent, big: big.length, told: [...s.querySelectorAll('img')].some(i => i.alt) || !!s.querySelector('[role=img][aria-label]:not(.cb-logo)'), names: [...new Set(big.map(i => i.src.split('/').pop().split('?')[0]))].join(' ') }; }, box);
    if (r.big && !r.told) say(`gifts/${id}.html`, `spread ${k} has a picture without words`, r.names);
    const n = p.locator(team ? '.look-nav.next' : '.book .pager [data-p="1"]').first(); if (!await n.count() || await n.isDisabled()) break; await n.evaluate(e => e.click()); await p.waitForTimeout(30);
    if (await p.evaluate(box => { const s = document.querySelector(box); return s.innerHTML.length + s.textContent; }, box) === r.key) break;
  }
  await p.context().close();
}
async function order(id) {
  const p = await open(`start.html?gift=${id}`), step = () => p.locator('#st-steps li[aria-current]').innerText().catch(() => '');
  const press = async l => { await l.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(350); };
  const where = () => p.evaluate(() => { const e = document.activeElement; return e === document.body ? 'lost' : e.tagName; });
  let was = await step(), from = await p.locator('#st-body h1').first().innerText();
  for (let k = 0; k < 8 && !/Checkout/.test(was); k++) {
    for (const i of await p.locator('#st-names input:visible').all()) { const t = await i.getAttribute('type'); if (t === 'number') await i.fill('6').catch(() => {}); else if (!t || t === 'text') await i.fill(['Sofia', 'Mateo', 'Ruby', 'Jonas'][k % 4] + 'abcdefgh'[await p.evaluate(() => window.__n = (window.__n || 0) + 1) % 8]); }
    for (const t of await p.locator('#st-names .fld:not(.fld-many) .tapset:not(:has([aria-checked="true"]))').all()) if (await t.isVisible()) { await press(t.locator('button').first()); if (await where() === 'lost') say(id, 'the keyboard is lost after a choice', was); }
    for (const m of await p.locator('#st-names .fld-many').all()) for (let j = 0; j < 12 && !/^That/.test(await m.locator('.many-say').innerText()); j++) { await press(m.locator('.tapset button[aria-pressed="false"]').first()); if (await where() === 'lost') { say(id, 'the keyboard is lost after a choice', was); break; } }
    const ok = p.locator('#st-ok'); if (await ok.count() && !await ok.isChecked()) { await ok.focus(); await p.keyboard.press('Space'); }
    await press(p.locator('#st-body [data-st=next]').first());
    const h = await p.locator('#st-body h1').first().innerText(); if (h === from) break; /* something has to be filled in first: that is site-qc's job */
    from = h; const w = await where(); if (w !== 'H1') say(id, `after "${was.replace(/\s+/g, ' ')}" the keyboard is not on the new heading`, w); was = await step();
  }
  await p.context().close();
}
async function home() {
  const p = await open('index.html', { reducedMotion: 'no-preference' }); await p.keyboard.press('Tab'); if (!await p.evaluate(() => document.activeElement.matches('.skip'))) say('index.html', 'the first Tab is not the link past the menu');
  await p.keyboard.press('Enter'); if (await p.evaluate(() => document.activeElement.id) !== 'app') say('index.html', 'the link past the menu does not go to the page');
  const s = p.locator('.hs-stop'); if (!await s.count()) say('index.html', 'no button to stop the moving books'); else { await s.press('Enter'); const t = () => p.locator('.hs-text').innerText(), a = await t(); await p.waitForTimeout(6500); if (await t() !== a) say('index.html', 'the books still move after the stop button'); }
  await p.context().close();
}
const jobs = [home, ...IDS.map(i => () => pictures(i)), ...IDS.filter(i => at > 0 || /^(goat-reason|museum|mom-in-trouble|coach-soccer|fridge-gallery)$/.test(i)).map(i => () => order(i))], run = async () => { for (let j; j = jobs.shift();) await j().catch(e => say('stopped', e.message.split('\n')[0])); };
await Promise.all([run(), run(), run(), run()]); await b.close(); srv.close();
console.log(bad.length ? [...new Set(bad)].join('\n') : `Nothing found in ${IDS.length} books`); process.exit(bad.length ? 1 : 0);
