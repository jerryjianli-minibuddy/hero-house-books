// Checks a week before anything is scheduled: node social/qc.mjs social/weeks/<date>
// Every caption, pin text and slide text against the standing rules in config.json, plus hashtag count,
// caption length, a call to action, and that every rendered file exists. Exit code 1 if anything fails.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(here, "config.json"), "utf8"));
const dir = path.resolve(process.argv[2] || "");
const plan = JSON.parse(fs.readFileSync(path.join(dir, "plan.json"), "utf8"));
const rules = cfg.rules.banned.map(b => ({ re: new RegExp(b.re, "i"), why: b.why }));
const bad = [];
const check = (id, where, text) => {
  if (!text) return;
  for (const r of rules) { const m = String(text).match(r.re); if (m) bad.push(`${id} ${where}: "${m[0]}" (${r.why})`); }
  if (/\{[a-zA-Z]+\}/.test(text)) bad.push(`${id} ${where}: unfilled placeholder`);
};
for (const p of plan.posts) {
  check(p.id, "caption", p.caption); check(p.id, "pin title", p.pinTitle); check(p.id, "pin text", p.pinDesc);
  (p.hashtags || []).forEach(h => check(p.id, "hashtag", h));
  [...p.slides, p.pin || {}].forEach((s, i) => ["eyebrow", "head", "sub", "hand", "note", "cta", ...(s.items || []).map((_, k) => k)].forEach(k => check(p.id, `slide ${i + 1}`, typeof k === "number" ? s.items[k] : s[k])));
  if ((p.hashtags || []).length > cfg.rules.maxHashtags) bad.push(`${p.id}: ${p.hashtags.length} hashtags, max ${cfg.rules.maxHashtags}`);
  if (p.caption.length > cfg.rules.maxCaption) bad.push(`${p.id}: caption ${p.caption.length} characters, max ${cfg.rules.maxCaption}`);
  if (!/link in bio|https?:\/\//i.test(p.caption)) bad.push(`${p.id}: caption has no link or "link in bio"`);
  if ((p.pinTitle || "").length > 100) bad.push(`${p.id}: pin title over 100 characters`);
  if ((p.pinDesc || "").length > 500) bad.push(`${p.id}: pin text over 500 characters`);
  for (const f of [...(p.files || []), p.pinFile].filter(Boolean)) if (!fs.existsSync(path.join(dir, f))) bad.push(`${p.id}: missing ${f}`);
  if (!p.files) bad.push(`${p.id}: not rendered yet (run render.mjs)`);
}
if (bad.length) { console.log("QC failed:\n- " + bad.join("\n- ")); process.exit(1); }
console.log(`QC passed: ${plan.posts.length} posts`);
