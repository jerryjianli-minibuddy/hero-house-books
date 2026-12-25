// Picks next week's posts from bank.json: node social/plan.mjs [monday YYYY-MM-DD]
// Writes social/weeks/<monday>/plan.json. No randomness: the same inputs give the same plan.
// How it chooses, slot by slot:
//   - only ideas whose from/until window covers the slot's date and that were never posted (log.json)
//   - score = priority x pillar, hook, format and product weights (weights from scores.json, made by learn.mjs)
//     x3 when the idea's window closes within 10 days, x0.4 if its pillar or gift is already in this week
//   - about exploreShare of slots go to the least-tried pillar/hook instead, so new ideas keep getting tested
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f, d) => fs.existsSync(path.join(here, f)) ? JSON.parse(fs.readFileSync(path.join(here, f), "utf8")) : d;
const cfg = read("config.json"), bank = read("bank.json").posts, log = read("log.json", { posted: [] }), scores = read("scores.json", { weights: {}, trials: {} });

const day = s => new Date(s + "T12:00:00Z"), iso = d => d.toISOString().slice(0, 10);
function nextMonday() { const d = new Date(); d.setUTCHours(12, 0, 0, 0); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return iso(d); }
const monday = process.argv[2] || nextMonday();
if (day(monday).getUTCDay() !== 1) { console.error(monday, "is not a Monday"); process.exit(1); }

const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const slots = cfg.postDays.map(n => { const d = day(monday); d.setUTCDate(d.getUTCDate() + ((names.indexOf(n) + 6) % 7)); return iso(d); }).slice(0, cfg.postsPerWeek);
const done = new Set(log.posted.map(p => p.id));
// ideas already planned for another week count as used too
const wk = path.join(here, "weeks");
if (fs.existsSync(wk)) for (const d of fs.readdirSync(wk)) if (d !== monday && fs.existsSync(path.join(wk, d, "plan.json"))) JSON.parse(fs.readFileSync(path.join(wk, d, "plan.json"), "utf8")).posts.forEach(p => done.add(p.id));
const w = (kind, k) => (scores.weights[kind] || {})[k] ?? 1;
const tries = (kind, k) => (scores.trials[kind] || {})[k] || 0;
const explore = new Set(); // which slots explore: spread evenly, e.g. 1 of 4
const nExplore = Math.round(slots.length * cfg.exploreShare);
for (let i = 0; i < nExplore; i++) explore.add(Math.floor((i + 0.5) * slots.length / nExplore));

const chosen = [];
for (const [i, date] of slots.entries()) {
  const used = new Set(chosen.map(p => p.id));
  const ok = bank.filter(p => !done.has(p.id) && !used.has(p.id) && (!p.from || p.from <= date) && (!p.until || p.until >= date));
  if (!ok.length) { console.warn("no idea fits", date, "- add ideas to bank.json"); continue; }
  const rank = p => {
    let s = (p.priority || 1) * w("pillar", p.pillar) * w("hook", p.hook) * w("format", p.format) * w("gift", p.gift || "none");
    if (p.until && (day(p.until) - day(date)) / 864e5 <= 10) s *= 3;
    if (chosen.some(c => c.pillar === p.pillar)) s *= 0.4;
    if (p.gift && chosen.some(c => c.gift === p.gift)) s *= 0.4;
    return s;
  };
  const novelty = p => -(tries("pillar", p.pillar) + tries("hook", p.hook)) + rank(p) / 100;
  const pick = [...ok].sort((a, b) => (explore.has(i) ? novelty(b) - novelty(a) : rank(b) - rank(a)))[0];
  chosen.push({ ...pick, slot: `${date}`, time: cfg.postTime, why: explore.has(i) ? "explore" : "best score" });
}

const fill = s => typeof s === "string" ? s.replaceAll("{link}", cfg.shopUrl ? cfg.shopUrl : cfg.linkText + ".").replaceAll("{linkText}", cfg.linkText) : s;
const deep = o => Array.isArray(o) ? o.map(deep) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v)])) : fill(o);
const plan = { week: monday, made: new Date().toISOString(), timezone: cfg.timezone, networks: cfg.networks, posts: chosen.map(deep) };
const dir = path.join(here, "weeks", monday); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "plan.json"), JSON.stringify(plan, null, 2));
for (const p of plan.posts) console.log(p.slot, p.time, p.pillar.padEnd(6), p.hook.padEnd(12), p.id, `(${p.why})`);
console.log("wrote", path.relative(process.cwd(), path.join(dir, "plan.json")));
