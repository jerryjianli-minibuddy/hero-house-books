// Learns from results: node social/learn.mjs
// Reads results.json (one row per post per network, filled by the weekly run from Metricool analytics)
// and log.json (what was posted, with pillar/hook/format), then writes:
//   scores.json   weights plan.mjs uses (1 = average; 0.5 to 2)
//   learnings.md  plain-English summary: what works, what doesn't, best and worst posts
// A post's score = (likes + 2 comments + 3 saves + 3 shares + 4 link clicks) / reach.
// Each group's average is pulled toward the overall average by 3 imaginary posts, so one lucky post can't swing it.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f, d) => fs.existsSync(path.join(here, f)) ? JSON.parse(fs.readFileSync(path.join(here, f), "utf8")) : d;
const results = read("results.json", { rows: [] }).rows, log = read("log.json", { posted: [] }).posted;
const meta = Object.fromEntries(log.map(p => [p.id, p]));

const per = {};
for (const r of results) {
  const m = meta[r.id]; if (!m) continue;
  const reach = Math.max(r.reach || r.impressions || 0, 1);
  const v = ((r.likes || 0) + 2 * (r.comments || 0) + 3 * (r.saves || 0) + 3 * (r.shares || 0) + 4 * (r.clicks || 0)) / reach;
  (per[r.id] ||= { ...m, vals: [], reach: 0 }).vals.push(v); per[r.id].reach += reach;
}
const posts = Object.values(per).map(p => ({ ...p, score: p.vals.reduce((a, b) => a + b, 0) / p.vals.length }));
const overall = posts.length ? posts.reduce((a, p) => a + p.score, 0) / posts.length : 0;
const K = 3, weights = {}, trials = {};
for (const kind of ["pillar", "hook", "format", "gift"]) {
  const g = {};
  for (const p of posts) (g[p[kind] || "none"] ||= []).push(p.score);
  for (const p of log) ((trials[kind] ||= {})[p[kind] || "none"] = ((trials[kind] || {})[p[kind] || "none"] || 0) + 1);
  weights[kind] = Object.fromEntries(Object.entries(g).map(([k, v]) => {
    const mean = (v.reduce((a, b) => a + b, 0) + K * overall) / (v.length + K);
    return [k, overall ? Math.min(2, Math.max(0.5, +(mean / overall).toFixed(2))) : 1];
  }));
}
fs.writeFileSync(path.join(here, "scores.json"), JSON.stringify({ updated: new Date().toISOString(), posts: posts.length, overall: +overall.toFixed(4), weights, trials }, null, 2));

const pct = x => (x * 100).toFixed(1) + "%";
const sorted = [...posts].sort((a, b) => b.score - a.score);
const line = (kind) => Object.entries(weights[kind] || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}x`).join(", ") || "not enough data";
const md = `# What the posts are teaching us

Updated ${new Date().toISOString().slice(0, 10)} from ${posts.length} posts with results (${log.length} posted).
Average engagement score: ${pct(overall)} of reach.

## Weights used for the next plan (1 = average)
- Pillars: ${line("pillar")}
- Hooks: ${line("hook")}
- Formats: ${line("format")}
- Products: ${line("gift")}

## Best posts
${sorted.slice(0, 3).map(p => `- ${p.id} (${p.pillar}, ${p.hook}): ${pct(p.score)}`).join("\n") || "- none yet"}

## Weakest posts
${sorted.slice(-3).reverse().map(p => `- ${p.id} (${p.pillar}, ${p.hook}): ${pct(p.score)}`).join("\n") || "- none yet"}
`;
fs.writeFileSync(path.join(here, "learnings.md"), md);
console.log(md);
