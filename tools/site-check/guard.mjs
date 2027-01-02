// Stops a broken update before it reaches the live site. Takes a few seconds.
//   node tools/site-check/guard.mjs                  compare this checkout with origin/main
//   node tools/site-check/guard.mjs --base <commit>  compare with another commit
//   --smaller <file>                                 this file is meant to lose most of its content (can be repeated)
// On a pull request GitHub runs it by itself. There, write a line "Smaller on purpose: <file>" in the description.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const git = (...a) => execFileSync('git', a, { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
process.chdir(git('rev-parse', '--show-toplevel').toString().trim());

const args = process.argv.slice(2);
const smaller = new Set();
let base = '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--base') base = args[++i];
  else if (args[i] === '--smaller') smaller.add(args[++i]);
  else { console.error(`Unknown option ${args[i]}`); process.exit(2); }
}
for (const m of (process.env.PR_BODY || '').matchAll(/^\W*Smaller on purpose:\s*`?([^\s`]+)/gim)) smaller.add(m[1]);
if (!base) base = git('merge-base', 'origin/main', 'HEAD').toString().trim();

const stops = [];
const stop = (file, what) => stops.push(`${file}: ${what}`);
const TEXT = /\.(html|css|js|mjs|json|svg|xml|txt|csv|md|sql|py|sh|yml)$/;
const EMPTY = 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391';

const files = git('ls-files', '-z').toString().split('\0').filter(Boolean);
const known = new Set(files);
const read = new Map();
const text = f => {
  if (!read.has(f)) read.set(f, existsSync(f) ? readFileSync(f, 'utf8') : null);
  return read.get(f);
};

// 1. A file that lost most of its content. Changes that aren't committed yet count too.
const changed = [];
const raw = git('diff', '--raw', '--no-renames', '--no-abbrev', '-z', base).toString().split('\0');
for (let i = 0; i + 1 < raw.length; i += 2) {
  const [, , before, , kind] = raw[i].split(' ');
  const f = raw[i + 1];
  if (kind === 'D') continue; // a page or file taken away on purpose; links to it are checked below
  changed.push(f);
  if (kind === 'A' || before === EMPTY || smaller.has(f)) continue;
  if (!TEXT.test(f)) {
    if (existsSync(f) && !readFileSync(f).length) stop(f, 'is empty now');
    continue;
  }
  const was = git('cat-file', 'blob', before).length;
  const now = Buffer.byteLength(text(f) ?? '');
  if (!now) stop(f, 'is empty now');
  else if (was > 400 && now < was / 2) stop(f, `lost most of its content (${was} to ${now} bytes)`);
}

// 2. Leftover merge marks, in every text file
for (const f of files) {
  if (!TEXT.test(f)) continue;
  const m = /^(<{7}|>{7}|\|{7})( |$)/m.exec(text(f) ?? '');
  if (m) stop(f, `merge mark left on line ${text(f).slice(0, m.index).split('\n').length}`);
}

// 3. Every page: whole, no stray code in what a visitor reads, and its scripts and styles are there
const VISIBLE = [
  [/<\/?(script|link|style|div|span|main|body|head|html)\b/i, 'a tag shows as text'],
  [/\.(js|css)\?v=\d/, 'a file address shows as text'],
  [/\[object Object\]|\bfunction\s*\(|=>\s*[{(]|\bvar \w+\s*=|\bconst \w+\s*=|document\.\w+\(/, 'code shows as text'],
];
const tags = new Map();
for (const f of files.filter(f => f.endsWith('.html'))) {
  const html = text(f);
  if (html === null) continue;
  const bare = html.replace(/<!--[\s\S]*?-->/g, '').replace(/(<script\b[^>]*>)[\s\S]*?<\/script\s*>/gi, '$1</script>').replace(/<style\b[\s\S]*?<\/style\s*>/gi, '');
  for (const t of ['!doctype', 'body', 'main id="app"']) {
    const n = bare.toLowerCase().split(`<${t}`).length - 1;
    if (n > 1) stop(f, `<${t}> is there ${n} times, two versions of the page were joined`);
  }
  const words = bare.replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  for (const [re, what] of VISIBLE) {
    const m = re.exec(words);
    if (m) stop(f, `${what}: "${words.slice(Math.max(0, m.index - 20), m.index + 50).replace(/\s+/g, ' ').trim()}"`);
  }
  const seen = new Set();
  for (const m of bare.matchAll(/<(?:script\b[^>]*?\bsrc|link\b[^>]*?\bhref)="([^"]+)"/gi)) {
    const [u, v] = m[1].split('?v=');
    if (v) tags.set(v, [...(tags.get(v) || []), f]);
    if (!/\.(js|mjs|css)$/.test(u) || /^(https?:)?\/\//.test(u)) continue;
    const p = u.startsWith('/') ? u.slice(1) : path.posix.join(path.posix.dirname(f), u);
    if (!known.has(p)) stop(f, `asks for ${p}, which doesn't exist`);
    if (seen.has(p)) stop(f, `loads ${p} twice`);
    seen.add(p);
  }
  for (const m of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc=/.test(m[1]) || /type="(?!text\/javascript)/.test(m[1])) continue;
    try { new vm.Script(m[2]); } catch (e) { stop(f, `a script in the page can't run (${e.message})`); }
  }
}
if (tags.size > 1) {
  const [most, ...rest] = [...tags].sort((a, b) => b[1].length - a[1].length);
  for (const [v, on] of rest) stop([...new Set(on)].slice(0, 3).join(', '), `version number ?v=${v}, the other pages have ?v=${most[0]}`);
}

// A book the order pages don't load can't be filled in: no photos, no words. Lost in a merge twice on Dec 26 and 27.
for (const b of files.filter(f => /^assets\/books\/[^/]+\/book\.js$/.test(f))) {
  const team = /HHTeam\.sportBook\(/.test(text(b) ?? '');
  for (const p of ['start.html', ...(team ? ['join.html', 'team.html'] : [])]) if (known.has(p) && !(text(p) ?? '').includes(`src="${b}`)) stop(p, `doesn't load ${b}, so that book can't be filled in`);
}

// Hidden books (draft:true) live in gifts-hidden.js, which visitors don't load. One left there without draft:true would never show; one in both files would show twice; a finished merge can bring one back into gifts.js.
if (known.has('assets/gifts-hidden.js')) {
  const list = (f, w = {}) => { const c = vm.createContext({ window: w, document: {} }); vm.runInContext(text(f), c); return w; };
  try {
    const more = list('assets/gifts-hidden.js').HHMore.map(g => ({ id: g.id, draft: g.draft }));
    const here = list('assets/gifts.js', { ORDER: {} }).HHGifts;
    for (const g of more) {
      if (!g.draft) stop('assets/gifts-hidden.js', `the book "${g.id}" is no draft any more: move its entry to assets/gifts.js, or nobody sees it`);
      if (here.some(x => x.id === g.id)) stop('assets/gifts.js', `the book "${g.id}" is in gifts-hidden.js, too: keep one of them`);
    }
  } catch (e) { stop('assets/gifts-hidden.js', `the books can't be read (${e.message})`); }
}

// 4. Changed scripts, data and styles can be read at all
for (const f of changed) {
  const s = text(f);
  if (!s) continue;
  if (/\.m?js$/.test(f)) {
    const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
    if (r.status) stop(f, `can't run (${(/^\w*Error.*$/m.exec(r.stderr) || ['unreadable'])[0]})`);
  } else if (f.endsWith('.json')) {
    try { JSON.parse(s); } catch (e) { stop(f, `can't be read (${e.message})`); }
  } else if (f.endsWith('.css')) {
    const c = s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"\n]*"|'[^'\n]*'/g, '');
    const open = c.split('{').length, close = c.split('}').length;
    if (open !== close) stop(f, `${open - 1} opening and ${close - 1} closing braces`);
  }
}

if (stops.length) {
  console.log(stops.slice(0, 40).map(s => `STOP ${s}`).join('\n'));
  if (stops.length > 40) console.log(`and ${stops.length - 40} more`);
  console.log('\nDo not merge this. If a file is smaller on purpose, see the top of tools/site-check/guard.mjs.');
  process.exit(1);
}
console.log(`OK, ${changed.length} changed files, nothing broken.`);
