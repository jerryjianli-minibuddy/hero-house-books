#!/usr/bin/env node
// Draws every picture in "{Kid} Goes First" from code, so they can be made at any size.
// Usage: node tools/story-art/goes-first.mjs <out dir> [size in px, default 952] [only,these,pictures]
// Writes <pic>.webp, plus see-through layers in hero/ that go on top in this order:
//   wl-<pic>-<color>  the child's light    sk-<pic>-<tone>  skin    ht-<pic>-<shape>-<color>  hair    bd-<pic>-<buddy>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const COLORS = { green: ['#d9ffb0', '#7fe06a', '#2f9a55'], blue: ['#d2f4ff', '#62c6f5', '#2473b8'], pink: ['#ffe0ee', '#ff8fbd', '#c9417f'], purple: ['#f1e4ff', '#b98cff', '#6d42c4'] };
const SKIN = { light: ['#f3c9a5', '#e39f86'], tan: ['#d9a273', '#c67d5b'], brown: ['#9c6440', '#86492f'], deep: ['#66402b', '#54291d'] };
const HAIR = { black: '#1d1822', brown: '#4a2c20', blond: '#dba948', red: '#b5482a' };
const SHAPES = ['short', 'long', 'curly', 'puffs'], BUDDIES = ['bunny', 'teddy', 'dinosaur', 'elephant'];
const AMBER = ['#ffd777', '#ffc65a', '#ffe29a', '#ffb84d'];

let seed = 1; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)];
const g = (s, t = '') => `<g ${t}>${s}</g>`, at = (x, y, k, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${s}</g>`;
const rect = (x, y, w, h, f, r = 0, t = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${t}/>`;
const circ = (x, y, r, f, t = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${t}/>`;
const el = (x, y, a, b, f, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${t}/>`;
const p = (d, f, t = '') => `<path d="${d}" fill="${f}" ${t}/>`;
const line = (d, c, w, t = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${t}/>`;

const DEFS = `<defs>
<linearGradient id="hazy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2550"/><stop offset=".55" stop-color="#5a3c68"/><stop offset="1" stop-color="#a5616a"/></linearGradient>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171a3f"/><stop offset="1" stop-color="#3d3462"/></linearGradient>
<linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b22"/><stop offset=".7" stop-color="#101a40"/><stop offset="1" stop-color="#1c2b58"/></linearGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffd98a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb450" stop-opacity=".4"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
<linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6a3"/><stop offset="1" stop-color="#ffbe5c"/></linearGradient>
<filter id="cut" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#0a0620" flood-opacity=".42"/></filter>
<filter id="cut2" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0a0620" flood-opacity=".38"/></filter>
<filter id="b6" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="b16" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="b40" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="40"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  1.1 0 0 0 -.38"/></filter>
<filter id="fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .09" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .9  0 .9 0 0 -.38"/></filter>
</defs>`;
const PAPER = `<rect width="1000" height="1000" filter="url(#grain)" style="mix-blend-mode:soft-light" opacity=".75"/><rect width="1000" height="1000" filter="url(#fibre)" style="mix-blend-mode:soft-light" opacity=".22"/>`;

/* a soft round glow that fades out evenly */
let gid = 0; const halo = (x, y, r, c, a) => { const i = 'h' + gid++; return `<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".35" stop-color="${c}" stop-opacity="${a * .62}"/><stop offset=".7" stop-color="${c}" stop-opacity="${a * .16}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` + circ(x, y, r, `url(#${i})`); };

/* ---- windows and houses ---- */
const OFF = '#232b52';
function win(x, y, w, h, lit, frame = '#f3e4cf') { // small window
  const c = lit ? pick(AMBER) : OFF, extra = R(), b = Math.max(2, w * .07);
  let s = rect(x - b, y - b, w + 2 * b, h + 2 * b, lit ? frame : '#2f3763', 2) + rect(x, y, w, h, c, 1);
  if (lit) { if (extra < .28) s += p(`M${x} ${y}h${w * .34}q-2 ${h * .5} ${-w * .34} ${h}z`, '#e8745a', 'opacity=".85"') + p(`M${x + w} ${y}h${-w * .34}q2 ${h * .5} ${w * .34} ${h}z`, '#e8745a', 'opacity=".85"');
    else if (extra < .42) s += rect(x, y, w, h * .36, '#fff1c9'); else if (extra < .52) s += el(x + w * .5, y + h * .86, w * .2, h * .26, '#4c7a4e') + rect(x + w * .36, y + h * .84, w * .28, h * .16, '#a14b33'); }
  else s += p(`M${x + w * .1} ${y + h}L${x + w * .6} ${y}h${w * .22}L${x + w * .32} ${y + h}z`, '#39447a', 'opacity=".55"');
  return s + rect(x + w / 2 - b * .35, y, b * .7, h, lit ? frame : '#2f3763') + rect(x, y + h * .48, w, b * .7, lit ? frame : '#2f3763');
}
const glows = [];
function house(o) { // x,y = bottom left; w,h body; roof; rows/cols of windows
  const { x, y, w, h, c, rc, roof = 'gable', rh = w * .42, cols = 2, rows = 3, ww = 34, wh = 44, lit = true, skip = () => false, chim = true, top = 34, gap } = o; let s = '';
  if (chim) s += rect(x + w * .7, y - h - rh * .86, w * .11, rh * .7, rc) + rect(x + w * .68, y - h - rh * .9, w * .15, 9, c);
  s += rect(x, y - h, w, h, c);
  if (roof === 'gable') s += p(`M${x - 12} ${y - h + 4}L${x + w / 2} ${y - h - rh}L${x + w + 12} ${y - h + 4}z`, rc);
  if (roof === 'step') { let d = `M${x} ${y - h + 2}`; const n = 4, sw = w / (2 * n + 1), sh = rh / n; for (let i = 0; i < n; i++) d += `v${-sh}h${sw}`; d += `v${-sh * .5}h${sw}v${sh * .5}`; for (let i = 0; i < n; i++) d += `h${sw}v${sh}`; s += p(d + 'z', c); }
  if (roof === 'flat') s += rect(x - 8, y - h - 14, w + 16, 20, rc, 3);
  if (roof === 'mans') s += p(`M${x - 8} ${y - h + 4}L${x + w * .12} ${y - h - rh}H${x + w * .88}L${x + w + 8} ${y - h + 4}z`, rc);
  const gx = (w - cols * ww) / (cols + 1), gy = gap || (h - top - rows * wh) / (rows + .3);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { if (skip(r, k)) continue; const X = x + gx + k * (ww + gx), Y = y - h + top + r * (wh + gy), L = typeof lit === 'function' ? lit(r, k) : lit;
    s += win(X, Y, ww, wh, L); if (L) glows.push(rect(X - 4, Y - 4, ww + 8, wh + 8, '#ffb44e')); }
  return g(s, 'filter="url(#cut2)"');
}
const flushGlow = (op = .55) => { const s = glows.splice(0).join(''); return s ? g(s, `filter="url(#b16)" opacity="${op}" style="mix-blend-mode:screen"`) : ''; };
const dim = (hex, k = .5, to = [20, 28, 66]) => '#' + [1, 3, 5].map((i, n) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to[n] * k).toString(16).padStart(2, '0')).join('');

/* the town, seen from above the rooftops. lit: {all, back, train, hill}; kid's own window is a layer */
const KW = { x: 442, y: 742, w: 92, h: 108 };
function stars(n, x0, y0, x1, y1, max = 3.4) { let s = ''; for (let i = 0; i < n; i++) { const x = rr(x0, x1), y = y0 + (y1 - y0) * Math.pow(R(), 1.15), q = Math.pow(R(), 5); s += circ(x.toFixed(1), y.toFixed(1), (.7 + q * max).toFixed(2), pick(['#fff', '#fff', '#fff3cf', '#d5e4ff', '#ffe2c4']), `opacity="${(.4 + .6 * R()).toFixed(2)}"`); } return s; }
const bigStar = (x, y, r, c = '#fff8dc') => circ(x, y, r * 3.4, c, 'opacity=".16" filter="url(#b6)"') + p(`M${x} ${y - r * 2.6}Q${x + r * .35} ${y - r * .35} ${x + r * 2.6} ${y}Q${x + r * .35} ${y + r * .35} ${x} ${y + r * 2.6}Q${x - r * .35} ${y + r * .35} ${x - r * 2.6} ${y}Q${x - r * .35} ${y - r * .35} ${x} ${y - r * 2.6}z`, c);
function train(x, y, lit, n = 5, k = 1) { let s = '';
  for (let i = 0; i < n; i++) { const X = i * 118; s += rect(X, -46, 112, 44, lit ? '#b8463f' : '#3a3560', 7) + rect(X, -18, 112, 5, lit ? '#f3d9a8' : '#4b4a7c') + circ(X + 22, 0, 8, '#1a1733') + circ(X + 90, 0, 8, '#1a1733');
    for (let j = 0; j < 4; j++) { const L = typeof lit === 'function' ? lit(i) : lit; s += rect(X + 9 + j * 25, -39, 19, 17, L ? pick(AMBER) : OFF, 3); if (L) glows.push(`<g transform="translate(${x} ${y}) scale(${k})">${rect(X + 7 + j * 25, -41, 23, 21, '#ffb44e')}</g>`); } }
  s += p(`M${n * 118} -46h52q30 6 34 44h-86z`, lit ? '#9b3637' : '#332e57') + rect(n * 118 + 14, -39, 26, 18, lit ? '#ffe29a' : OFF, 3) + circ(n * 118 + 30, 0, 8, '#1a1733');
  return at(x, y, k, s); }
function viaduct(y, c) { let s = rect(-10, y, 1020, 16, c); for (let i = -1; i < 9; i++) { const X = i * 130 + 20; s += p(`M${X} ${y + 12}h130v150h-22v-70a43 43 0 0 0 -86 0v70h-22z`, c); } return s; }
function town(L, sky = 'hazy', opt = {}) { seed = 77; const on = L.all, D = on ? c => c : c => dim(c, .62);
  let s = rect(0, 0, 1000, 1000, `url(#${sky})`);
  if (opt.stars) s += starsky(opt.stars);
  if (on) s += el(500, 560, 700, 230, '#ff9a6a', 'opacity=".38" filter="url(#b40)"');
  s += p('M-10 420Q180 300 390 380T760 250Q880 190 1010 260V700H-10z', D('#4b3a6b'));
  /* the hill house */
  const hl = L.hill; seed = 5; s += g(rect(806, 158, 74, 62, hl ? '#7b4b72' : dim('#7b4b72', .62)) + p('M796 162L843 116L890 162z', hl ? '#3a2a52' : dim('#3a2a52', .5)) + rect(864, 118, 11, 30, hl ? '#3a2a52' : dim('#3a2a52', .5)) + win(828, 174, 30, 32, hl), 'filter="url(#cut2)"'); if (hl) glows.push(rect(822, 168, 42, 44, '#ffb44e'));
  s += line('M842 220Q812 300 880 352T850 470', D('#7c5f86'), 9, 'opacity=".6"');
  s += p('M-10 500Q230 380 470 450T1010 360V760H-10z', D('#3c3160'));
  s += viaduct(452, D('#6b4a6e')) + train(150, 444, L.train, 4, 1);
  /* back row, over the road */
  seed = 21; const B = L.back; s += [
    [-30, 640, 128, 170, '#8a4a5e', '#45284e', 'gable', 2, 3], [104, 640, 116, 226, '#c26a52', '#5a2d47', 'step', 2, 4], [226, 640, 150, 138, '#3f6a78', '#26385a', 'gable', 3, 2], [382, 640, 108, 206, '#a65a68', '#4c2a4f', 'mans', 2, 4],
    [496, 640, 130, 160, '#d08a58', '#6a3546', 'gable', 2, 3], [632, 640, 116, 236, '#5b5588', '#33305f', 'flat', 2, 4], [754, 640, 140, 150, '#b9584d', '#57294a', 'step', 3, 2], [900, 640, 130, 210, '#477080', '#263a5c', 'gable', 2, 4]
  ].map(([x, y, w, h, c, rc, roof, cols, rows]) => house({ x, y, w, h, c: D(c), rc: D(rc), roof, cols, rows, ww: w / cols * .42, wh: h / rows * .5, rh: w * .36, lit: B, top: 20 })).join('');
  s += rect(-10, 636, 1020, 70, D('#5c4668')) + p('M-10 664H1010', 'none') + line('M-10 668H1010', D('#8d6d80'), 4, 'stroke-dasharray="34 30" opacity=".6"');
  if (on) s += rect(-10, 630, 1020, 40, '#ffb35c', 0, 'opacity=".2" filter="url(#b16)"');
  s += flushGlow(.6);
  /* front row: big, close, cropped by the page */
  seed = 9; const F = L.all; s += house({ x: -60, y: 1060, w: 230, h: 260, c: D('#6f3f63'), rc: D('#36224a'), roof: 'gable', rh: 110, cols: 2, rows: 2, ww: 52, wh: 66, lit: F, top: 40, gap: 34 })
    + house({ x: 176, y: 1060, w: 190, h: 330, c: D('#3d6673'), rc: D('#22304f'), roof: 'step', rh: 90, cols: 2, rows: 3, ww: 46, wh: 60, lit: F, top: 30, gap: 34 })
    + house({ x: 636, y: 1060, w: 176, h: 316, c: D('#9b4f55'), rc: D('#45264b'), roof: 'mans', rh: 74, cols: 2, rows: 3, ww: 46, wh: 60, lit: F, top: 30, gap: 32 })
    + house({ x: 820, y: 1060, w: 240, h: 250, c: D('#54507f'), rc: D('#2b2955'), roof: 'gable', rh: 118, cols: 2, rows: 2, ww: 54, wh: 66, lit: F, top: 44, gap: 34 }) + flushGlow(.6);
  /* the child's house */
  const h1 = D('#e0a05c'), h2 = D('#6b2f45');
  s += g(rect(556, 588, 34, 100, h2) + rect(550, 582, 46, 12, h1) + rect(372, 800, 232, 260, h1) + p('M350 812L488 640L626 812z', h2) + p('M418 860V738L488 676L558 738V860z', h1) + p('M402 744L488 664L574 744L574 760L488 684L402 760z', dim(h2, .15)), 'filter="url(#cut)"');
  s += rect(KW.x - 9, KW.y - 9, KW.w + 18, KW.h + 18, on ? '#fff0d8' : dim('#fff0d8', .7), 4) + rect(KW.x, KW.y, KW.w, KW.h, OFF, 2) + p(`M${KW.x + 8} ${KW.y + 108}L${KW.x + 58} ${KW.y}h18L${KW.x + 26} ${KW.y + 108}z`, '#39447a', 'opacity=".5"')
    + rect(KW.x - 16, KW.y + KW.h + 6, KW.w + 32, 12, on ? '#fff0d8' : dim('#fff0d8', .7), 3);
  seed = 3; for (const X of [398, 526]) { s += win(X, 912, 50, 64, F); if (F) glows.push(rect(X, 912, 50, 64, '#ffb44e')); } s += flushGlow(.5);
  return s + kwBars(on); }
const kwBars = on => rect(KW.x + KW.w / 2 - 3, KW.y, 6, KW.h, on ? '#fff0d8' : dim('#fff0d8', .7)) + rect(KW.x, KW.y + 50, KW.w, 6, on ? '#fff0d8' : dim('#fff0d8', .7));
const kidWindow = C => halo(488, 796, 210, C[1], .5) + rect(KW.x, KW.y, KW.w, KW.h, C[1], 2) + el(488, 830, 44, 44, C[0], 'opacity=".85" filter="url(#b6)"') + rect(KW.x - 6, KW.y - 6, KW.w + 12, KW.h + 12, C[1], 4, 'opacity=".35" filter="url(#b16)"') + kwBars(true);
function starsky(big) { let s = ''; const mw = [];
  for (let i = 0; i < 900; i++) { const t = R(), x = t * 1200 - 100, y = 620 - t * 520 + (R() + R() + R() - 1.5) * 190; mw.push(circ(x.toFixed(0), y.toFixed(0), (.5 + R() * 1.1).toFixed(1), '#e6ecff', `opacity="${(.15 + R() * .55).toFixed(2)}"`)); }
  s += p('M-150 740L1150 120V-40L-150 560z', '#6f7fd0', 'opacity=".3" filter="url(#b40)"') + p('M-150 690L1150 110V20L-150 610z', '#c7a6d8', 'opacity=".2" filter="url(#b40)"') + mw.join('') + stars(420, 0, 0, 1000, 900);
  for (const [x, y, r] of big) s += bigStar(x, y, r); return s; }

/* ---- people ---- */
const eyes = (x, y, d, r, c = '#241a2c') => circ(x - d, y, r, c) + circ(x + d, y, r, c);
/* the child from the front, waist up; origin = chin */
function kidBody(back) { const b = '#3b57a6', d = '#2f4688'; let s = p('M-34 -20h68v40h-68z', 'var(--sk)') ; s = '';
  s += p('M-120 220Q-128 70 -70 34Q-30 14 0 14T70 34Q128 70 120 220z', b, 'filter="url(#cut2)"') + (back ? '' : p('M-44 20L0 62L44 20Q22 6 0 6T-44 20z', d) + circ(0, 96, 7, '#ffe9b8') + circ(0, 142, 7, '#ffe9b8'));
  for (const [x, y] of [[-72, 92], [68, 118], [-46, 170], [44, 190], [back ? 0 : -86, 150], [back ? -10 : 84, 172], [back ? 30 : 90, 80]]) s += p(`M${x} ${y - 9}l2.6 6.4 6.8 .4 -5.2 4.4 1.8 6.6 -6 -3.8 -6 3.8 1.8 -6.6 -5.2 -4.4 6.8 -.4z`, '#f6d77a'); return s; }
const kidSkin = (S, back) => p('M-24 -24h48v44q-24 18 -48 0z', S[1]) + el(-92, -74, 17, 21, S[0]) + el(92, -74, 17, 21, S[0]) + p('M-92 -92C-92 -170 -54 -192 0 -192S92 -170 92 -92C92 -26 52 4 0 4S-92 -26 -92 -92z', S[0]) + (back ? '' : el(-54, -48, 17, 11, '#e8705f', 'opacity=".45"') + el(54, -48, 17, 11, '#e8705f', 'opacity=".45"') + eyes(0, -78, 36, 8.5) + circ(-33, -81, 2.6, '#fff') + circ(39, -81, 2.6, '#fff') + line('M-15 -42Q0 -29 15 -42', '#5a2a2a', 5) + line('M-4 -62q5 4 9 0', S[1], 4.5));
function kidHair(sh, c, back) { const hi = dim(c, .22, [255, 255, 255]);
  const cap = back ? 'M-97 -86C-100 -178 -56 -206 0 -206S100 -178 97 -86C94 -34 58 -14 0 -14S-94 -34 -97 -86z' : 'M-97 -90C-102 -180 -56 -208 0 -208S102 -180 97 -90C90 -128 66 -140 34 -146C0 -132 -52 -130 -74 -132C-86 -120 -92 -108 -97 -90z';
  if (sh === 'short') return p(cap, c) + p('M-14 -204Q-2 -236 26 -230Q12 -220 16 -204z', c) + line(back ? 'M-40 -170Q0 -190 44 -168M-8 -200Q-14 -170 -2 -150' : 'M-58 -166Q-24 -190 20 -186', hi, 5, 'opacity=".5"');
  if (sh === 'long') return (back ? p('M-97 -92C-102 -180 -56 -208 0 -208S102 -180 97 -92L104 70Q52 92 0 88T-104 70z', c) + line('M0 -200V80M-50 -180Q-62 -60 -56 70M50 -180Q62 -60 56 70', hi, 4, 'opacity=".4"') : p(cap, c) + p('M-90 -140Q-122 -40 -112 66Q-88 80 -70 60Q-84 -40 -76 -128z', c) + p('M90 -140Q122 -40 112 66Q88 80 70 60Q84 -40 76 -128z', c) + line('M-58 -166Q-24 -190 20 -186', hi, 5, 'opacity=".5"'));
  if (sh === 'curly') { let s = p(cap, c); const n = back ? [[-88, -60, 28], [-94, -104, 30], [-78, -148, 32], [-44, -184, 34], [0, -198, 36], [44, -184, 34], [78, -148, 32], [94, -104, 30], [88, -60, 28], [-50, -36, 28], [0, -28, 28], [50, -36, 28], [-30, -110, 34], [30, -110, 34], [0, -70, 34]] : [[-92, -92, 24], [-92, -130, 29], [-70, -164, 32], [-36, -190, 34], [4, -200, 35], [44, -188, 34], [74, -162, 32], [94, -128, 29], [94, -92, 24], [-40, -148, 24], [-4, -150, 24], [32, -150, 24]];
    s += n.map(a => circ(...a, c)).join('') + n.filter((_, i) => i % 2).map(([x, y, r]) => line(`M${x - r * .5} ${y - r * .1}a${r * .5} ${r * .5} 0 0 1 ${r * .8} ${-r * .25}`, hi, 4, 'opacity=".45"')).join(''); return s; }
  return p(cap, c) + circ(-88, -196, 46, c) + circ(88, -196, 46, c) + el(-68, -172, 13, 8, '#f2a13c', 'transform="rotate(-40 -68 -172)"') + el(68, -172, 13, 8, '#f2a13c', 'transform="rotate(40 68 -172)"') + line(back ? 'M0 -204V-20' : 'M0 -206V-146', hi, 4, 'opacity=".6"') + line('M-110 -214a26 26 0 0 1 34 -12M66 -226a26 26 0 0 1 34 12', hi, 5, 'opacity=".45"'); }
/* bedtime buddies, sitting; origin = bottom middle */
function buddy(b, back, asleep) { const e = (x, y, d, r) => back ? '' : asleep ? line(`M${x - d - 7} ${y}q7 6 14 0M${x + d - 7} ${y}q7 6 14 0`, '#2a1f2f', 4) : eyes(x, y, d, r);
  if (b === 'bunny') { const c = '#efe3d6', d = '#d8bfb4'; return p('M-46 -128Q-62 -216 -34 -222Q-14 -218 -16 -132z', c) + p('M46 -128Q70 -206 44 -218Q20 -220 16 -132z', c) + (back ? '' : p('M-38 -140Q-46 -200 -34 -206Q-24 -200 -26 -140z', '#e9a7a0') + p('M36 -140Q50 -196 42 -204Q30 -204 26 -140z', '#e9a7a0')) + el(0, -44, 52, 50, c) + el(-30, -6, 24, 14, d) + el(30, -6, 24, 14, d) + el(0, -104, 54, 46, c) + (back ? circ(0, -30, 20, '#fff8f0') : p('M-6 -98h12l-6 8z', '#d9776c') + line('M0 -90v7', '#8a5a52', 3)) + e(0, -110, 22, 6); }
  if (b === 'teddy') { const c = '#b87a45', d = '#96592f'; return circ(-42, -146, 21, c) + circ(42, -146, 21, c) + (back ? '' : circ(-42, -146, 11, '#e7bb85') + circ(42, -146, 11, '#e7bb85')) + el(0, -46, 56, 52, c) + (back ? '' : el(0, -40, 32, 34, '#e7bb85')) + el(-36, -8, 25, 16, d) + el(36, -8, 25, 16, d) + el(0, -112, 56, 48, c) + (back ? '' : el(0, -98, 24, 18, '#e7bb85') + el(0, -106, 8, 6, '#3a2418') + line('M0 -100v8', '#3a2418', 3)) + e(0, -120, 24, 6); }
  if (b === 'dinosaur') { const c = '#5fa36a', d = '#3f7d54'; return p('M40 -20Q112 -6 122 -54Q104 -36 46 -62z', c) + p('M-4 -176l16 -20 12 22 20 -14 6 26 20 -4 -4 26 18 4 -12 20 14 10 -16 16 12 14 -18 10z', '#f0b24a') + el(6, -48, 54, 52, c) + (back ? '' : el(-4, -40, 30, 36, '#cfe3a4')) + el(-26, -8, 25, 15, d) + el(36, -8, 25, 15, d) + p('M-66 -104Q-70 -160 -10 -168Q52 -168 54 -112Q52 -72 0 -72Q-60 -72 -66 -104z', c) + (back ? '' : circ(-48, -112, 3.5, d) + circ(-32, -114, 3.5, d) + line('M-44 -92q22 12 44 0', d, 4)) + e(-10, -132, 22, 6.5); }
  const c = '#8e9bc4', d = '#6d7aa8'; return el(-64, -112, 40, 44, d) + el(64, -112, 40, 44, d) + (back ? '' : el(-64, -110, 26, 30, '#e3a9b4') + el(64, -110, 26, 30, '#e3a9b4')) + el(0, -46, 56, 52, c) + el(-34, -8, 26, 16, d) + el(34, -8, 26, 16, d) + el(0, -114, 52, 48, c) + (back ? line('M0 -52q10 20 0 34', d, 6) : line('M0 -104Q-4 -60 -28 -52T-54 -70', c, 24) + line('M-14 -80q8 4 16 2M-20 -66q8 5 14 5', d, 3)) + e(0, -122, 24, 6); }

/* ---- a wall with one big window ---- */
function brick(c, lit) { seed = 31; let s = rect(0, 0, 1000, 1000, c); for (let y = 0; y < 26; y++) for (let x = -1; x < 11; x++) if (R() < .33) s += rect(x * 100 + (y % 2) * 50 + 3, y * 40 + 3, 94, 34, R() < .5 ? dim(c, .16, [255, 210, 170]) : dim(c, .16, [20, 8, 40]), 4, `opacity="${lit === false ? .25 : .55}"`); return s; }
function boards(c) { let s = rect(0, 0, 1000, 1000, c); for (let y = 0; y < 15; y++) s += rect(0, y * 70, 1000, 5, dim(c, .3, [10, 5, 30])) + rect(0, y * 70 + 5, 1000, 4, dim(c, .15, [255, 230, 200])); return s; }
const frameBars = (x, y, w, h, c, v = true, hz = true) => (v ? rect(x + w / 2 - 9, y, 18, h, c) : '') + (hz ? rect(x, y + h * .42, w, 18, c) : '');
const curtains = (x, y, w, h, c, k = .24) => { const f = s => p(`M${x + (s > 0 ? 0 : w)} ${y}h${s * w * k}q${-s * 8} ${h * .45} ${-s * w * k * .42} ${h * .62}q${-s * w * .05} ${h * .2} ${-s * w * .02} ${h * .38}h${-s * w * (k * .58 - .02)}z`, c, 'filter="url(#cut2)"') + [.3, .55, .8].map(q => line(`M${x + (s > 0 ? 0 : w) + s * w * k * q} ${y + 6}q${-s * 6} ${h * .4} ${-s * w * k * .4 * q} ${h * .6}`, dim(c, .25, [20, 8, 40]), 4, 'opacity=".5"')).join(''); return f(1) + f(-1); };

/* scenes: base picture, and what each layer draws. L(kind,...) */
const S = {};
const KID = { x: 500, y: 640, k: 1.32 };
/* outside the child's window */
function kidOut(cover) { const x = 230, y = cover ? 300 : 210, w = 540, h = 590, wall = '#e0a05c';
  return { base: boards(dim(wall, .28)) + rect(x - 40, y - 40, w + 80, h + 80, '#fff0d8', 10, 'filter="url(#cut)"') + rect(x, y, w, h, '#39305c'),
    light: C => rect(x - 60, y - 60, w + 120, h + 120, C[1], 30, 'opacity=".5" filter="url(#b40)"') + rect(x - 40, y - 40, w + 80, h + 80, '#fff0d8', 10) + rect(x, y, w, h, C[1]) + el(x + w / 2, y + h * .45, 330, 330, C[0], 'opacity=".9" filter="url(#b40)"'),
    kid: at(x + w / 2 - 34, y + 440, 1.3, '§'), bud: [x + 412, y + h - 12, 1.06], front: frameBars(x, y, w, h, '#fff0d8', false, false) + curtains(x, y, w, h, '#c4553f', .2) + rect(x - 62, y + h + 14, w + 124, 40, '#fff0d8', 6, 'filter="url(#cut)"') + flowers(x, y + h + 14, w) }; }
function flowers(x, y, w) { seed = 12; let s = ''; for (let i = 0; i < 13; i++) { const X = x + 24 + i * (w - 48) / 12, H = rr(18, 58); s += line(`M${X} ${y + 60}q${rr(-10, 10)} ${-30 - H / 2} ${rr(-12, 12)} ${-H - 24}`, '#3f7a56', 6) + el(X + rr(-10, 10), y + 20, 17, 9, '#4c8f60', `transform="rotate(${rr(-40, 40)} ${X} ${y + 20})"`); const fx = X + rr(-9, 9), fy = y - H + 12, c = pick(['#f3b13f', '#f07f6a', '#fff0d8']); s += [0, 72, 144, 216, 288].map(a => el(fx, fy - 11, 8, 11, c, `transform="rotate(${a} ${fx} ${fy})"`)).join('') + circ(fx, fy, 6, '#7a3b2c'); }
  return s + rect(x - 20, y + 44, w + 40, 78, '#a3452f', 8, 'filter="url(#cut)"') + rect(x - 34, y + 38, w + 68, 22, '#bd5638', 6); }
const kidLayers = o => ({ body: o.kid.replace('§', kidBody(o.back)), skin: K => o.kid.replace('§', kidSkin(K, o.back)), hair: (sh, c) => o.kid.replace('§', (o.back ? '' : '') + kidHair(sh, c, o.back)), buddy: b => at(o.bud[0], o.bud[1], o.bud[2], buddy(b, o.back, o.asleep), o.bud[3] || 0) });

/* inside the child's room, looking out */
function room({ lamp, view, dark, kid = true }) { const wall = dark ? '#141a3d' : '#5b4a86', x = 190, y = 120, w = 620, h = 520;
  const fr = dark ? '#2a3264' : '#f3e4cf';
  let s = rect(0, 0, 1000, 1000, wall); seed = 8; for (let i = 0; i < 70; i++) s += circ((i % 10) * 108 + (Math.floor(i / 10) % 2) * 54, Math.floor(i / 10) * 112 + 30, 7, dark ? '#1b2350' : '#6d5a9b');
  s += rect(x - 34, y - 34, w + 68, h + 68, fr, 8, 'filter="url(#cut)"') + `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${view.box}" preserveAspectRatio="xMidYMid slice">${view.art}</svg>` + frameBars(x, y, w, h, fr) + rect(x - 60, y + h + 26, w + 120, 34, fr, 6, 'filter="url(#cut)"');
  s += curtains(x - 70, y - 60, w + 140, h + 190, dark ? '#232b5c' : '#d9694c', .2) + line(`M${x - 110} ${y - 62}H${x + w + 110}`, dark ? '#3a4478' : '#f0c27a', 16);
  /* bed along the bottom */
  const q = dark ? '#1d2a5a' : '#3f8f8a', q2 = dark ? '#26366e' : '#58aaa0';
  const bed = p('M-10 850Q250 800 500 836T1010 820V1010H-10z', q, 'filter="url(#cut)"') + [0, 1, 2, 3, 4, 5].map(i => p(`M${i * 190 - 40} 900l46 -34 46 34 -46 34z`, q2)).join('') + [0, 1, 2, 3, 4, 5].map(i => p(`M${i * 190 + 55} 966l46 -34 46 34 -46 34z`, q2)).join('');
  return { base: s, bed }; }
const lampOn = (C, x = 890, y = 700) => halo(x, y - 60, 430, C[1], .55) + halo(x, y - 50, 220, C[0], .7) + lampShape(x, y, C[1], C[0], '#fff0d8');
const lampShape = (x, y, c, hi, base) => rect(x - 9, y - 20, 18, 120, base) + el(x, y + 104, 54, 16, base) + p(`M${x - 86} ${y}Q${x - 66} ${y - 128} ${x} ${y - 132}T${x + 86} ${y}z`, c, 'filter="url(#cut2)"') + p(`M${x - 60} ${y - 12}Q${x - 46} ${y - 104} ${x - 6} ${y - 116}Q${x - 30} ${y - 60} ${x - 26} ${y - 12}z`, hi, 'opacity=".8"') + line(`M${x + 34} ${y + 2}v44`, base, 4) + circ(x + 34, y + 52, 8, base);
const tableL = d => rect(790, 806, 230, 24, d ? '#27295a' : '#a3623c', 4) + rect(810, 830, 200, 200, d ? '#1f2250' : '#86492f') + circ(850, 890, 9, d ? '#3a4478' : '#f0c27a');

const ON = { all: true, back: true, train: true, hill: true }, NONE = { all: false, back: false, train: false, hill: false };
const BIG = [[150, 130, 8], [420, 90, 6], [720, 180, 9], [890, 90, 6], [270, 300, 6], [600, 330, 5], [560, 60, 5]];

S.b1 = () => ({ base: town(ON), light: kidWindow });
S.b8 = () => { // from further back: everyone's window, and nobody asleep
  const T = town(ON); return { base: T, light: kidWindow, zoom: '60 330 640 640' }; };
/* cover (front.webp plus layers; cover.webp is the same picture flattened with the sample child): the child at the lit window, with the whole street still up around the house */
S.front = () => { const x = 392, y = 520, w = 216, h = 256; seed = 19;
  let t = rect(0, 0, 1000, 1000, 'url(#hazy)') + el(500, 760, 760, 240, '#ff9a6a', 'opacity=".42" filter="url(#b40)"') + p('M-10 560Q200 440 420 540T1010 470V1010H-10z', '#4b3a6b');
  t += [[-46, 1010, 150, 400, '#3d6673', '#22304f', 'step', 2, 4], [112, 1010, 150, 330, '#8a4a5e', '#45284e', 'gable', 2, 3], [742, 1010, 140, 360, '#5b5588', '#33305f', 'mans', 2, 4], [884, 1010, 150, 430, '#b9584d', '#57294a', 'step', 2, 4]].map(([x, y, w, h, c, rc, roof, cols, rows]) => house({ x, y, w, h, c, rc, roof, cols, rows, ww: 40, wh: 52, rh: 64, top: 30, lit: true })).join('') + flushGlow(.6);
  t += g(rect(672, 440, 54, 170, '#6b2f45') + rect(662, 428, 74, 22, '#e0a05c') + rect(258, 640, 484, 380, '#e0a05c') + p('M206 668L500 356L794 668L758 696L500 424L242 696z', '#6b2f45') + p('M258 682L500 424L742 682V760H258z', '#e0a05c') + p('M206 668L500 356L794 668L758 696L500 424L242 696z', '#6b2f45'), 'filter="url(#cut)"');
  seed = 3; for (const X of [292, 632]) { t += win(X, 850, 78, 100, true); glows.push(rect(X, 850, 78, 100, '#ffb44e')); } t += flushGlow(.45) + rect(x - 18, y - 18, w + 36, h + 36, '#fff0d8', 6, 'filter="url(#cut2)"') + rect(x, y, w, h, OFF);
  const o = { kid: at(x + 92, y + 194, .56, '§'), bud: [x + 172, y + 256, .47] };
  return { base: t, light: C => halo(500, 640, 330, C[0], .42) + rect(x, y, w, h, C[1], 2) + halo(500, 620, 190, C[0], .95), front: rect(x - 34, y + h + 6, w + 68, 22, '#fff0d8', 5) + g(rect(x - 14, y + h + 24, w + 28, 40, '#a3452f', 5), 'filter="url(#cut2)"') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const X = x - 2 + i * 27.5, Y = y + h + 14 - (i % 2) * 10, c = ['#f3b13f', '#fff0d8', '#f07f6a'][i % 3]; return el(X + 12, y + h + 22, 9, 5, '#4c8f60') + [0, 72, 144, 216, 288].map(a => el(X, Y - 7, 5.5, 7.5, c, `transform="rotate(${a} ${X} ${Y})"`)).join('') + circ(X, Y, 4, '#7a3b2c'); }).join(''), ...kidLayers(o) }; };
S.b2 = () => { const o = kidOut(false); return { ...o, ...kidLayers(o) }; };
/* the neighbor: a shadow on a window blind, so it can be anybody */
function neighbor(lit) { const x = 250, y = 190, w = 500, h = 560, wall = lit ? '#c26a52' : dim('#c26a52', .68), f = lit ? '#f8e6cc' : dim('#f8e6cc', .72), sh = '#7a3d2e';
  let s = brick(wall, lit) + (lit ? rect(x - 70, y - 70, w + 140, h + 140, '#ffb44e', 40, 'opacity=".55" filter="url(#b40)"') : '') + rect(x - 36, y - 36, w + 72, h + 72, f, 8, 'filter="url(#cut)"') + rect(x, y, w, h, lit ? 'url(#room)' : OFF);
  if (lit) { s += el(500, 460, 260, 280, '#fff3c4', 'opacity=".8" filter="url(#b40)"') + `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 500 560">${g(p('M96 560Q90 372 190 342Q214 334 220 306L300 306Q304 336 330 344Q424 374 420 560z', sh) + p('M170 214Q162 126 252 120Q338 122 340 210L356 246Q358 256 342 258L338 292Q330 324 286 322H222Q176 300 170 214z', sh) + p('M176 200Q150 150 190 118Q250 82 318 116Q346 136 338 176Q280 150 176 200z', sh) + circ(182, 128, 30, sh) + rect(356, 366, 66, 62, sh, 8) + line('M424 380q26 14 0 34', sh, 11) + p('M330 430Q352 380 372 412L388 440Q360 520 320 540z', sh) + line('M376 350q-10 -16 0 -30t0 -30M402 350q-10 -16 0 -30t0 -30', sh, 7, 'opacity=".45"'), 'opacity=".62"')}</svg>` + rect(x, y, w, 34, '#fff4d6') + [1, 2, 3, 4, 5, 6, 7].map(i => rect(x, y + i * 70, w, 3, '#e79a45', 0, 'opacity=".35"')).join('') + rect(x, y + h - 56, w, 14, '#e8a552') + line(`M500 ${y + h - 42}v30`, '#8a4a2e', 4) + circ(500, y + h - 8, 9, '#8a4a2e'); }
  else s += rect(x, y, w, h, '#2b3566') + rect(x, y, w, 34, '#3a4680') + [1, 2, 3, 4, 5, 6, 7].map(i => rect(x, y + i * 70, w, 3, '#1c2450')).join('') + rect(x, y + h - 56, w, 14, '#3a4680') + line(`M500 ${y + h - 42}v30`, '#4a568f', 4) + circ(500, y + h - 8, 9, '#4a568f');
  s += rect(x - 64, y + h + 36, w + 128, 38, f, 5, 'filter="url(#cut)"');
  for (const [X, c] of [[300, '#d98a3f'], [620, '#4b7f86']]) { const C = lit ? c : dim(c, .7), G = lit ? '#4c8f60' : dim('#4c8f60', .7); s += p(`M${X} ${y + h + 36}l-12 -62h86l-12 62z`, C, 'filter="url(#cut2)"') + [-32, -16, 0, 16, 32].map((a, i) => el(X + 31, y + h - 62, 11, 44, i % 2 ? G : dim(G, .15), `transform="rotate(${a} ${X + 31} ${y + h - 24})"`)).join(''); }
  return s; }
S.b3 = () => ({ base: neighbor(true), light: C => halo(1000, 0, 520, C[1], .75) });
S.b12 = () => ({ base: neighbor(false) });
/* the bakery and its cat */
function bakery(lit) { const D = lit ? c => c : c => dim(c, .7), x = 110, y = 330, w = 780, h = 430; let s = brick(D('#3f6a78'), lit);
  s += lit ? rect(x - 50, y - 40, w + 100, h + 120, '#ffb44e', 40, 'opacity=".6" filter="url(#b40)"') : '';
  s += rect(x - 30, y - 30, w + 60, h + 60, D('#f8e6cc'), 8, 'filter="url(#cut)"') + rect(x, y, w, h, lit ? 'url(#room)' : '#20284f');
  if (lit) s += el(500, 520, 380, 240, '#fff3c4', 'opacity=".7" filter="url(#b40)"');
  s += [0, 1].map(i => rect(x + 20, y + 96 + i * 92, 210, 12, D('#a3623c')) + [0, 1, 2].map(k => el(x + 58 + k * 66, y + 80 + i * 92, 32, 19, D(['#c9803f', '#b56a30', '#dc9a52'][(i + k) % 3])) + line(`M${x + 44 + k * 66} ${y + 74 + i * 92}l8 10M${x + 58 + k * 66} ${y + 71 + i * 92}l8 10`, D('#f3d9a8'), 4)).join('')).join('');
  if (lit) { const sk = '#8a5638', X = 480; s += p(`M${X - 120} ${y + h}Q${X - 126} 610 ${X - 60} 588H${X + 60}Q${X + 126} 610 ${X + 120} ${y + h}z`, '#fff8ea', 'filter="url(#cut2)"') + p(`M${X - 54} ${y + h}V640H${X + 54}V${y + h}z`, '#e8745a') + rect(X - 24, 560, 48, 40, '#74442b') + el(X, 508, 76, 78, sk) + el(X - 78, 512, 13, 17, sk) + el(X + 78, 512, 13, 17, sk) + p(`M${X - 72} 474Q${X - 128} 430 ${X - 70} 398Q${X - 46} 356 ${X} 366Q${X + 50} 354 ${X + 72} 398Q${X + 126} 430 ${X + 72} 474z`, '#fff8ea', 'filter="url(#cut2)"') + rect(X - 74, 456, 148, 26, '#efe0c8', 6) + eyes(X + 8, 512, 28, 7) + el(X - 34, 536, 14, 9, '#d9604c', 'opacity=".4"') + el(X + 48, 536, 14, 9, '#d9604c', 'opacity=".4"') + line(`M${X - 6} 546q14 12 28 0`, '#4a2018', 5)
    + line(`M${X + 104} 640Q${X + 150} 660 ${X + 176} 640`, '#fff8ea', 44) + circ(X + 190, 636, 20, sk); }
  /* toaster */
  s += rect(716, 652, 128, 84, D('#d8dfe6'), 18, 'filter="url(#cut2)"') + rect(732, 668, 96, 8, D('#8b97a6'), 4) + rect(850, 680, 16, 26, D('#8b97a6'), 5) + (lit ? toast(740, 560, -8) + toast(796, 520, 12) + line('M752 640v-22M812 640v-40', '#c98a4a', 5, 'stroke-dasharray="6 12"') : '');
  s += rect(x, y + h - 26, w, 26, D('#a3623c')) + rect(x + w / 2 + 116, y, 14, h, D('#f8e6cc'), 0, 'opacity="0"');
  /* awning */
  let aw = ''; for (let i = 0; i < 10; i++) aw += p(`M${60 + i * 88} 190h88v124a44 40 0 0 1 -88 0z`, D(i % 2 ? '#fff0d8' : '#d9553f')); s += g(aw, 'filter="url(#cut)"') + rect(52, 170, 896, 34, D('#a83c30'), 6);
  s += p('M430 60h140q30 0 30 34t-30 34h-140q-30 0 -30 -34t30 -34z', D('#c9803f'), 'filter="url(#cut2)"') + line('M446 80l16 28M486 78l16 30M526 78l16 30', D('#f3d9a8'), 8);
  s += rect(x - 60, y + h + 30, w + 120, 36, D('#f8e6cc'), 5, 'filter="url(#cut)"') + rect(0, 890, 1000, 110, D('#5c4668')) + rect(0, 890, 1000, 10, D('#8d6d80'));
  return s; }
const toast = (x, y, a) => `<g transform="rotate(${a} ${x + 30} ${y + 30})">${p(`M${x} ${y + 20}q-10 -26 20 -28h24q30 2 20 28v46h-64z`, '#a8642f', 'filter="url(#cut2)"') + p(`M${x + 8} ${y + 22}q-6 -20 14 -20h20q20 0 14 20v36h-48z`, '#eeb266')}</g>`;
S.b4 = () => ({ base: bakery(true) });
/* the cat, big, on the sill */
function cat(mode) { const lit = mode === 'on', D = lit ? c => c : c => dim(c, .66), c = lit ? '#2b2136' : '#0f1330'; let s = brick(D('#3f6a78'), lit);
  if (lit) s += rect(120, -60, 760, 640, '#ffb44e', 40, 'opacity=".6" filter="url(#b40)"');
  s += rect(90, -40, 820, 700, D('#f8e6cc'), 8, 'filter="url(#cut)"') + rect(130, -40, 740, 660, lit ? 'url(#room)' : '#20284f') + (lit ? el(500, 300, 380, 280, '#fff3c4', 'opacity=".8" filter="url(#b40)"') : p('M200 620L560 0h130L330 620z', '#2c3769', 'opacity=".7"'));
  s += rect(40, 650, 920, 54, D('#f8e6cc'), 6, 'filter="url(#cut)"');
  if (mode === 'off') s += line('M700 668Q900 640 870 780Q850 850 790 830', c, 40) + p('M190 660Q170 520 330 480Q520 430 660 500Q800 560 760 664z', c, 'filter="url(#cut2)"') + p('M176 660Q120 600 150 530L140 440L208 484Q258 468 306 484L376 440L366 540Q392 610 330 660z', c) + line('M200 566q22 18 44 0M284 566q22 18 44 0', '#8f9ad0', 7) + p('M254 594h20l-10 12z', '#8a6f9a') + line('M190 600l-66 -8M190 614l-64 12M336 600l66 -8M336 614l64 12', '#5a659c', 3) + [0, 1, 2, 3].map(i => circ(880 + i * 17, 640 - (i % 2) * 5, 5, '#5a4a4a')).join('');
  else s += line('M620 640Q820 690 800 820Q780 920 690 890', c, 40) + p('M352 660Q330 420 440 360H566Q690 430 660 660z', c, 'filter="url(#cut2)"') + p('M372 330Q352 230 384 176L396 84L470 142Q506 132 544 142L620 84L630 178Q662 236 640 330Q610 402 506 404Q400 400 372 330z', c) + p('M412 118l8 46 34 -20zM604 118l-8 46 -34 -20z', '#a55a5a') + el(446, 256, 38, 42, '#d9f07a') + el(566, 256, 38, 42, '#d9f07a') + el(458, 262, 15, 32, '#1a1424') + el(578, 262, 15, 32, '#1a1424') + circ(464, 246, 6, '#fff') + circ(584, 246, 6, '#fff') + p('M492 306h28l-14 16z', '#e08a80') + line('M506 322q-16 20 -34 8M506 322q16 20 34 8', '#8a6a78', 5) + line('M400 312l-104 -16M402 330l-100 18M612 312l104 -16M610 330l100 18', '#cbb8a8', 4) + el(436, 656, 44, 22, '#3a2e48') + el(572, 656, 44, 22, '#3a2e48') + `<g transform="translate(700 560) scale(1.35)">${toast(0, 0, 10)}</g>`;
  s += [0, 1, 2, 3, 4].map(i => circ(690 + i * 29, 646 - (i % 2) * 4, lit ? 5 : 0, '#c98a4a')).join('');
  return s; }
S.b5 = () => ({ base: cat('on') });
/* the train */
function trainClose(lit, last) { const D = lit ? c => c : c => dim(c, .62); seed = 41; let s = rect(0, 0, 1000, 1000, `url(#${lit ? 'hazy' : 'deep'})`) + (lit ? el(500, 700, 700, 260, '#ff9a6a', 'opacity=".4" filter="url(#b40)"') : '');
  s += p('M-10 420Q240 260 520 350T1010 290V1000H-10z', D('#4b3a6b')); seed = 60;
  for (let i = 0; i < 9; i++) s += house({ x: i * 118 - 30, y: 1010, w: rr(92, 112), h: rr(130, 230), c: D(pick(['#8a4a5e', '#c26a52', '#3f6a78', '#a65a68', '#5b5588'])), rc: D('#33244f'), roof: pick(['gable', 'step', 'mans']), cols: 2, rows: 3, ww: 24, wh: 32, lit, top: 22, rh: 40 }); s += flushGlow();
  s += rect(-10, 706, 1020, 40, D('#7a5274'), 0, 'filter="url(#cut)"'); for (let i = -1; i < 5; i++) s += p(`M${i * 250 + 60} 740h250v280h-44v-120a81 81 0 0 0 -162 0v120h-44z`, D('#7a5274')); 
  const cars = last ? [[-300, 470], [190, 470], [680, 470]] : [[-150, 470], [340, 470], [830, 470]];
  for (const [X, W] of cars) { const all = lit; { const lit = all || (last && X > 600), D = lit ? c => c : c => dim(c, .62); s += g(rect(X, 420, W, 264, D('#b8463f'), 26) + rect(X, 610, W, 20, D('#f3d9a8')) + rect(X + 10, 408, W - 20, 24, D('#7c2f35'), 10), 'filter="url(#cut)"') + rect(X + W - 2, 620, 24, 26, '#1a1733'); for (const c of [70, 150, W - 150, W - 70]) s += circ(X + c, 690, 32, '#1a1733') + circ(X + c, 690, 13, D('#8b7a9a')); 
    for (let j = 0; j < 3; j++) { const x = X + 30 + j * 146, y = 458, w = 118, h = 126; if (x > 1000 || x + w < 0) continue; s += rect(x - 8, y - 8, w + 16, h + 16, D('#f3d9a8'), 16) + rect(x, y, w, h, lit ? 'url(#room)' : OFF, 10); if (lit) { glows.push(rect(x, y, w, h, '#ffb44e', 10)); s += `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 118 126">${rider(pick([0, 1, 2, 3, 4]))}</svg>`; } else s += p(`M${x + 14} ${y + h}L${x + 74} ${y}h22L${x + 36} ${y + h}z`, '#39447a', 'opacity=".55"'); } } }
  return s + flushGlow(.45); }
let riderN = 0;
function rider() { const n = riderN++ % 7, sk = ['#d9a273', '#7a4a30', '#f0c6a2', '#a86c45', '#5d3a27', '#e8b48c', '#c98f63'][n], cl = ['#3f8f8a', '#d08a3a', '#54507f', '#c4553f', '#3b57a6', '#7a9a4a', '#a65a86'][n], hr = ['#2b1c18', '#17131a', '#a55a2a', '#e9e2d8', '#1a1418', '#d0a04a', '#4a2c20'][n];
  let s = p('M14 130Q14 88 44 82H76Q106 88 106 130z', cl) + rect(50, 68, 20, 22, dim(sk, .2)) + el(60, 50, 27, 30, sk) + p('M32 50Q28 16 60 16T88 50Q82 32 60 32T32 50z', hr);
  if (n === 1) s += circ(36, 24, 13, hr) + circ(84, 24, 13, hr); if (n === 3) s += eyesG(60, 52); if (n === 4) s += p('M28 34Q32 8 60 8T92 34z', '#d9553f') + rect(26, 30, 68, 8, '#a83c30', 4); if (n === 5) s += p('M32 44Q24 80 34 92L42 60zM88 44Q96 80 86 92L78 60z', hr); if (n === 6) s += el(60, 68, 18, 12, hr);
  return s + eyes(56, 52, 10, 3.2) + line('M50 64q6 5 12 0', '#5a2a2a', 2.6); }
const eyesG = (x, y) => `<g fill="none" stroke="#3a2e48" stroke-width="2.5"><circle cx="${x - 14}" cy="${y}" r="9"/><circle cx="${x + 6}" cy="${y}" r="9"/></g>`;
S.b6 = () => { riderN = 0; return { base: trainClose(true) }; };
/* the hill */
function hill(lit, below) { const D = lit ? c => c : c => dim(c, .62); let s = rect(0, 0, 1000, 1000, `url(#${lit ? 'hazy' : 'deep'})`) + (lit || below ? el(180, 960, 620, 240, '#ff9a6a', 'opacity=".6" filter="url(#b40)"') : '');
  s += p('M-10 760Q160 720 330 730T1010 560V1010H-10z', D('#4b3a6b')); seed = 14;
  for (let i = 0; i < 46; i++) { const x = rr(-10, 520), y = 850 + rr(0, 140) + x * .02, w = rr(24, 46), h = rr(26, 60), on = below; s += rect(x, y - h, w, h, (on ? c => c : c => dim(c, .62))(pick(['#6f3f63', '#8a4a5e', '#3d6673', '#54507f']))) + p(`M${x - 4} ${y - h + 1}L${x + w / 2} ${y - h - 17}L${x + w + 4} ${y - h + 1}z`, (on ? c => c : c => dim(c, .62))('#33244f')); for (let k = 0; k < 2; k++) { s += rect(x + 6 + k * w * .45, y - h + 9, 8, 10, on ? pick(AMBER) : OFF); if (on) glows.push(rect(x + 2 + k * w * .45, y - h + 5, 16, 18, '#ffb44e')); } }
  s += flushGlow(.6) + p('M300 1010Q400 700 660 640T1010 600V1010z', D('#3a2f5c'), 'filter="url(#cut)"');
  const X = 520, Y = 660; s += g(rect(X + 300, Y - 440, 44, 130, D('#5a2d47')) + rect(X, Y - 250, 370, 270, D('#a65a68')) + p(`M${X - 40} ${Y - 240}L${X + 185} ${Y - 420}L${X + 410} ${Y - 240}z`, D('#4c2a4f')), 'filter="url(#cut)"');
  if (lit) s += rect(X + 60, Y - 220, 180, 200, '#ffb44e', 20, 'opacity=".7" filter="url(#b40)"');
  s += rect(X + 58, Y - 208, 184, 196, D('#f8e6cc'), 6) + rect(X + 72, Y - 194, 156, 168, lit ? 'url(#room)' : OFF);
  if (lit) { const c = '#7a3d2e'; s += `<svg x="${X + 72}" y="${Y - 194}" width="156" height="168" viewBox="0 0 156 168">${g(p('M22 170Q20 112 60 104H98Q136 112 134 170z', c) + el(78, 68, 31, 34, c) + p('M46 60Q42 26 80 26T112 64z', c) + p('M56 70L4 82V60z', c) + rect(28, 58, 42, 26, c, 5) + rect(14, 54, 22, 32, c, 5) + line('M50 118Q30 108 40 86', c, 17), 'opacity=".85"')}</svg>`; }
  else s += p(`M${X + 92} ${Y - 26}L${X + 164} ${Y - 194}h28L${X + 120} ${Y - 26}z`, '#39447a', 'opacity=".55"');
  s += rect(X + 142, Y - 194, 8, lit ? 0 : 168, D('#f8e6cc')) + rect(X + 286, Y - 170, 64, 190, D('#6b2f45'), 6) + circ(X + 300, Y - 70, 6, D('#f0c27a')) + rect(X + 44, Y - 16, 212, 16, D('#f8e6cc'), 3);
  s += p('M430 1010Q560 740 800 690L880 690Q640 800 600 1010z', D('#6d5a86'), 'opacity=".55"') + tree(420, 760, 1.2, D) + tree(960, 640, 1.5, D);
  return s; }
const tree = (x, y, k, D) => at(x, y, k, rect(-7, -20, 14, 50, D('#4a2c40')) + el(0, -70, 44, 62, D('#2f5a5c'), 'filter="url(#cut2)"') + line('M0 -20V-96M0 -50l18 -18M0 -66l-16 -16', D('#4a7f78'), 4));
S.b7 = () => ({ base: hill(true, true), light: C => circ(236, 886, 60, C[1], 'opacity=".8" filter="url(#b16)"') + rect(227, 874, 18, 22, C[1], 2) + rect(231, 878, 10, 14, C[0], 1) });
/* the child works it out */
const outView = (L, sky, opt, box) => ({ art: town(L, sky, opt), box: box || '40 230 840 705' });
const noKid = a => a;
function roomScene(o) { const v = room(o), back = true, kid = at(430, 800, 1.18, '§'), bud = [668, 872, 1.12]; const k = kidLayers({ kid, bud, back });
  return { base: v.base + tableL(o.dark) + (o.lamp ? '' : lampShape(890, 700, o.dark ? '#2f396f' : '#ddd', o.dark ? '#3d4884' : '#eee', o.dark ? '#3a4478' : '#fff0d8')), light: o.lamp ? lampOn : null, ...k, front: v.bed, shade: o.dark ? .56 : 0 }; }
S.b9 = () => roomScene({ lamp: true, view: { art: town(ON), box: '60 120 700 587' } });
S.b11 = () => roomScene({ lamp: false, dark: true, view: { art: town(ON), box: '60 120 700 587' } });
/* one finger on the light */
S.b10 = () => { let s = rect(0, 0, 1000, 1000, '#5b4a86'); for (let i = 0; i < 90; i++) s += circ((i % 10) * 108 + (Math.floor(i / 10) % 2) * 54, Math.floor(i / 10) * 112 + 30, 8, '#6d5a9b');
  s += rect(-10, 850, 1020, 40, '#b9713f') + rect(-10, 886, 1020, 130, '#86492f');
  return { base: s, light: C => halo(500, 440, 720, C[1], .75) + halo(500, 440, 520, C[0], .6) + rect(476, 560, 48, 260, '#fff0d8') + el(500, 846, 170, 36, '#fff0d8') + p('M210 610Q250 200 500 180T790 610z', C[1], 'filter="url(#cut)"') + p('M270 580Q300 290 460 226Q370 360 380 580z', C[0], 'opacity=".85"') + rect(196, 596, 608, 34, C[2], 17) + p('M560 630v0', 'none') + circ(500, 720, 46, '#fff0d8', 'filter="url(#cut2)"') + circ(500, 720, 30, C[1]) };
};
/* all dark; then the stars */
S.b13 = () => ({ base: cat('off') });
S.b14 = () => { riderN = 2; return { base: trainClose(false, true) }; };
S.b14b = () => ({ base: hill(false, false) });
S.b15 = () => ({ base: town(NONE, 'deep') });
function sky2(left) { seed = left ? 101 : 202; let s = rect(0, 0, 1000, 1000, 'url(#deep)'); const o = left ? 0 : 1000; let mw = ''; for (let i = 0; i < 3600; i++) { const x = R() * 2100 - 50, y = 900 - x * .4 + (R() + R() + R() - 1.5) * 260, r = .5 + R() * 1.2, a = .15 + R() * .55; if (x - o > -5 && x - o < 1005) mw += circ((x - o).toFixed(0), y.toFixed(0), r.toFixed(1), '#e6ecff', `opacity="${a.toFixed(2)}"`); }
  const band = (k, c, a) => p(`M${-200 - o} ${980 + k}L${2200 - o} ${20 + k}V${20 - k}L${-200 - o} ${980 - k}z`, c, `opacity="${a}" filter="url(#b40)"`);
  s += band(150, '#4f62c4', .3) + band(70, '#b98ad6', .2) + band(22, '#ffd9c0', .2) + mw + stars(520, 0, 0, 1000, 860, 4);
  for (const [x, y, r] of left ? [[180, 170, 11], [430, 110, 7], [700, 260, 13], [300, 420, 8], [860, 90, 8], [560, 520, 7], [110, 620, 7], [900, 470, 9]] : [[140, 130, 9], [380, 300, 14], [640, 120, 8], [840, 240, 11], [250, 560, 7], [560, 480, 9], [900, 540, 7], [740, 620, 6]]) s += bigStar(x, y, r);
  /* rooftops, asleep */ seed = left ? 6 : 16; s += p(left ? 'M-10 850Q250 780 520 820T1010 800V1010H-10z' : 'M-10 800Q200 780 480 830T1010 810V1010H-10z', '#141c42'); let x = -30; while (x < 1000) { const w = rr(90, 140), h = rr(60, 150); s += house({ x, y: 1010, w, h, c: dim(pick(['#8a4a5e', '#c26a52', '#3f6a78', '#a65a68', '#5b5588', '#d08a58']), .72), rc: dim('#33244f', .5), roof: pick(['gable', 'step', 'mans', 'gable']), cols: 2, rows: 1, ww: 22, wh: 28, lit: false, top: 20, rh: 44 }); x += w + 6; }
  return s; }
S.b16a = () => ({ base: sky2(true) });
S.b16b = () => ({ base: sky2(false) });
S.b17 = () => roomScene({ lamp: false, dark: true, view: { art: town(NONE, 'deep', { stars: BIG }), box: '140 0 700 587' } });
/* the line under the door */
S.b18 = () => { let s = rect(0, 0, 1000, 1000, '#121739'); for (let i = 0; i < 90; i++) s += circ((i % 10) * 108 + (Math.floor(i / 10) % 2) * 54, Math.floor(i / 10) * 112 + 30, 7, '#192049');
  s += rect(0, 790, 1000, 210, '#1a1f45') + [0, 1, 2, 3].map(i => rect(0, 826 + i * 46, 1000, 3, '#111636')).join('');
  s += p('M330 800L120 1010H880L670 800z', '#ffb44e', 'opacity=".5" filter="url(#b16)"') + p('M334 796L230 960H770L666 796z', '#ffd98a', 'opacity=".55" filter="url(#b16)"');
  s += rect(300, 180, 400, 620, '#2b3264', 6, 'filter="url(#cut)"') + rect(326, 206, 348, 580, '#1d2350') + [[352, 236], [508, 236]].map(([x, y]) => rect(x, y, 140, 220, '#252c5e', 6) + rect(x, y + 254, 140, 250, '#252c5e', 6)).join('') + circ(652, 520, 15, '#c99a4a') + circ(648, 516, 5, '#ffe2a0');
  s += rect(326, 778, 348, 16, '#ffe7a6') + rect(326, 772, 348, 26, '#ffc65a', 0, 'opacity=".8" filter="url(#b6)"') + rect(420, 778, 40, 16, '#5a3a2a') + rect(500, 778, 40, 16, '#5a3a2a') + p('M420 796L392 940H446L460 796z M500 796L508 940H562L540 796z', '#121739', 'opacity=".38" filter="url(#b6)"');
  return { base: s }; };
/* asleep */
S.b19 = () => { seed = 3; const V = town(NONE, 'deep', { stars: BIG }); let s = rect(0, 0, 1000, 1000, '#141a3d'); for (let i = 0; i < 90; i++) s += circ((i % 10) * 108 + (Math.floor(i / 10) % 2) * 54, Math.floor(i / 10) * 112 + 30, 7, '#1b2350');
  s += rect(560, 60, 380, 380, '#2a3264', 8, 'filter="url(#cut)"') + `<svg x="586" y="86" width="328" height="328" viewBox="300 0 520 520">${V}</svg>` + frameBars(586, 86, 328, 328, '#2a3264') + rect(540, 440, 420, 26, '#2a3264', 5);
  s += rect(-20, 470, 90, 560, '#3b2f5e', 20) + rect(40, 600, 560, 230, '#c9cdea', 70, 'filter="url(#cut)"') + rect(60, 616, 520, 190, '#dfe2f5', 60);
  const kid = `<g transform="translate(410 716) rotate(-78) scale(1.18)">§</g>`, bud = [600, 800, 1.15, 14];
  const k = kidLayers({ kid, bud, asleep: true }); const q = p('M384 1010V790Q430 690 570 712T1010 730V1010H-10V880Q200 850 384 860z', '#26407c', 'filter="url(#cut)"') + [0, 1, 2, 3].map(i => p(`M${480 + i * 150} ${830 + i % 2 * 80}l46 -34 46 34 -46 34z`, '#35549a')).join('') + p('M378 1010V790Q430 686 570 712L582 756Q456 746 430 824V1010z', '#dfe2f5');
  return { base: s, body: '', skin: K => kid.replace('§', sleepFace(K)), hair: k.hair, buddy: k.buddy, front: q, shade: .3 }; };
const sleepFace = K => kidSkin(K, true) + el(-54, -48, 17, 11, '#e8705f', 'opacity=".45"') + el(54, -48, 17, 11, '#e8705f', 'opacity=".45"') + line('M-48 -78q12 11 24 0M24 -78q12 11 24 0', '#3a2430', 6) + line('M-12 -42Q0 -34 12 -42', '#5a2a2a', 5) + line('M-4 -62q5 4 9 0', K[1], 4.5);

/* ---- render ---- */
const wrap = (inner, zoom, paper) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${zoom || '0 0 1000 1000'}" width="100%" height="100%">${DEFS}${inner}${paper ? (zoom ? `<svg x="${zoom.split(' ')[0]}" y="${zoom.split(' ')[1]}" width="${zoom.split(' ')[2]}" height="${zoom.split(' ')[3]}" viewBox="0 0 1000 1000">${PAPER}</svg>` : PAPER) : ''}</svg>`;
/* in the dark the figures go blue and dim, like the room around them */
const night = (s, k) => k ? g(s, `style="filter:brightness(${1 - k}) saturate(.8) hue-rotate(-8deg)"`) : s;
const out = process.argv[2], size = +(process.argv[3] || 952), only = process.argv[4]?.split(',');
if (!out) { console.error('Usage: goes-first.mjs <out dir> [size] [pics]'); process.exit(1); }
fs.mkdirSync(path.join(out, 'hero'), { recursive: true });
const jobs = [];
for (const [n, f] of Object.entries(S)) { if (only && !only.includes(n)) continue; glows.length = 0; const s = f(), z = s.zoom, add = (file, svg) => jobs.push([`hero/${file}`, wrap(svg, z, false), true]);
  /* front parts sit above every layer, so they get a layer of their own when there is something behind them */
  const layered = s.skin || s.light;
  jobs.push([n, wrap(s.base + (s.light || !s.body ? '' : night(s.body, s.shade)) + (layered ? '' : s.front || ''), z, true), false]);
  if (s.light) for (const [k, C] of Object.entries(COLORS)) add(`wl-${n}-${k}`, s.light(C) + (s.body || ''));
  if (s.skin) { for (const [k, K] of Object.entries(SKIN)) add(`sk-${n}-${k}`, night(s.skin(K), s.shade)); for (const sh of SHAPES) for (const [k, c] of Object.entries(HAIR)) add(`ht-${n}-${sh}-${k}`, night(s.hair(sh, c), s.shade)); for (const b of BUDDIES) add(`bd-${n}-${b}`, night(s.buddy(b), s.shade) + (s.front || '')); } }
const br = await chromium.launch(), W = 4, tmp = fs.mkdtempSync('/tmp/art-');
await Promise.all(Array.from({ length: W }, async (_, w) => { const pg = await br.newPage({ viewport: { width: 500, height: 500 }, deviceScaleFactor: size / 500 });
  for (let i = w; i < jobs.length; i += W) { const [n, svg, clear] = jobs[i], t = path.join(tmp, `${i}.png`); await pg.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block}body>svg{width:500px;height:500px}</style>${svg}`); await pg.screenshot({ path: t, omitBackground: clear }); execFileSync('python3', ['-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]);im.save(sys.argv[2],quality=int(sys.argv[3]),method=4)', t, path.join(out, n + '.webp'), clear ? '82' : '86']); fs.unlinkSync(t); } }));
if (!only || only.includes('front')) execFileSync('python3', ['-c', 'import sys;from PIL import Image\nd=sys.argv[1];im=Image.open(d+"/front.webp").convert("RGBA")\nfor l in sys.argv[2:]:im=Image.alpha_composite(im,Image.open(d+"/hero/"+l+".webp").convert("RGBA"))\nim.convert("RGB").save(d+"/cover.webp",quality=88,method=5)', out, 'wl-front-green', 'sk-front-light', 'ht-front-long-brown', 'bd-front-bunny']);
await br.close(); console.log(`${jobs.length} files in ${out}`);
