#!/usr/bin/env node
// Draws every picture in "The Other Sock" from code, so they can be made at any size.
// Usage: node tools/story-art/other-sock.mjs <out dir> [size in px, default 952] [only,these,pictures]
// <pic>.webp has the light-skinned baby; hero/sk-<pic>-<tan|brown|deep>.webp goes on top for the other three.
// Rules: the sock is on the baby's head from the cover to b6. Grown-ups are only legs, sleeves or a shape under a blanket. The crib is empty (safe sleep).
import { SKIN, args, at, buddy, circ, dim, el, flushGlow, g, halo, line, p, rect, render, rr, setSeed, pick, wrap } from './kit.mjs';

const C = { wall: '#f8e3bd', wall2: '#f2d6a6', skirt: '#fffaf0', floor: '#d99a5f', floor2: '#c98850', rug: '#5fa79c', rug2: '#f3ead6', must: '#f0b23c', must2: '#d9952a', red: '#d9402f', red2: '#b93325' };
const HAIR = { light: '#7a4a2b', tan: '#4a2c20', brown: '#2a1b18', deep: '#1a1216' };
let clip = 0;
/* a thick limb with a paper shadow; the unseen box keeps the shadow from being cut off on a straight line */
const limbLine = (d, c, w, box) => g(line(d, c, w) + rect(box[0] - w, box[1] - w, box[2] - box[0] + 2 * w, box[3] - box[1] + 2 * w, 'none'), 'filter="url(#cut2)"');
const seg = (a, b, c, w) => limbLine(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, c, w, [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]);

/* the famous sock. origin = middle of the cuff; it hangs down and the toe points right */
function sock(x, y, k, rot = 0, flop = 0) { const id = `sk${clip++}`, d = flop ? 'M-46 0V96C-46 150 -20 178 22 186L74 204C112 214 138 190 134 160C130 136 112 128 92 122L62 110Q46 102 46 82V0z' : 'M-46 0V130C-46 176 -18 196 24 196H96C132 196 146 172 144 150C142 128 126 116 104 116H64Q46 116 46 98V0z';
  return at(x, y, k, `<clipPath id="${id}"><path d="${d}"/></clipPath>` + p(d, C.red, 'filter="url(#cut2)"') + g([34, 70, 106].map(q => rect(-60, q, 124, 17, '#fff6e6')).join('') + `<g transform="rotate(${flop ? 18 : 0} 90 160)">${rect(70, 100, 17, 130, '#fff6e6') + rect(108, 100, 17, 130, '#fff6e6')}</g>` + p('M-46 128Q-20 140 -4 200H-60z', C.red2, 'opacity=".55"'), `clip-path="url(#${id})"`) + rect(-54, -16, 108, 30, C.red2, 13), rot); }

/* the baby, sitting. origin = the floor under the middle. K = skin pair, tone = skin name */
const ARMS = { down: [[-128, -72], [128, -72]], up: [[-168, -330], [168, -330]], head: [[-128, -72], [138, -372]], foot: [[-150, -104], [118, -84]], oh: [[-96, -236], [96, -236]], mitten: [[-128, -72], [176, -392]], out: [[-188, -196], [188, -196]] };
function baby(K, tone, o = {}) { const { arms = 'down', hat = true, look = [0, 0], mouth = 'smile', socks = [0, 1], closed, mitten, big = 1 } = o, A = ARMS[arms], h = HAIR[tone]; let s = '';
  const limb = (a, b, w) => seg(a, b, C.must, w);
  s += el(0, 2, 210, 22, '#6b3d1c', 'opacity=".22" filter="url(#b6)"');
  /* legs: soles to us */
  s += limb([-46, -46], [-122, -32], 84) + limb([46, -46], [122, -32], 84);
  const sole = (x, on) => on ? el(x, -42, 45, 58, C.red, 'filter="url(#cut2)"') + [-26, 0, 26].map(q => { const w = 43 * Math.sqrt(1 - (q / 58) ** 2); return rect(x - w, -42 + q - 6, w * 2, 12, '#fff6e6', 5); }).join('') : el(x, -34, 38, 50, K[0], 'filter="url(#cut2)"') + el(x, -30, 20, 26, K[1], 'opacity=".28"') + [[-31, -80, 10], [-16, -89, 10.5], [0, -92, 11], [17, -90, 12], [35, -82, 15]].map(([a, b, r]) => circ(x + (x < 0 ? -a : a), b, r, K[0])).join('');
  s += sole(-158, socks[0]) + sole(158, socks[1]);
  s += p('M-104 -30C-120 -160 -78 -230 0 -230S120 -160 104 -30C96 6 -96 6 -104 -30z', C.must, 'filter="url(#cut2)"') + line('M0 -196V-60', C.must2, 4) + [-168, -124, -80].map(y => circ(0, y, 7, '#fff6e6')).join('') + p('M-104 -50Q0 -10 104 -50L100 -24C92 6 -92 6 -100 -24z', C.must2, 'opacity=".35"');
  /* arms */
  const S = [[-72, -186], [72, -186]]; const hand = i => { const [x, y] = A[i]; return i && mitten ? '' : circ(x, y, 29, K[0]) + (arms === 'head' && i || arms === 'foot' && !i ? line(`M${x} ${y}l${i ? -34 : -26} ${i ? -12 : 30}`, K[0], 17) : ''); };
  for (const i of [0, 1]) { const [x, y] = A[i], [a, b] = S[i]; s += hand(i) + limb([a, b], [a + (x - a) * .84, b + (y - b) * .84], 60) + (i && mitten ? sock(x - 6, y + 62, .62, 180) : ''); }
  /* head */
  const [lx, ly] = look, hy = -318;
  s += el(-126, hy + 8, 22, 28, K[0]) + el(126, hy + 8, 22, 28, K[0]) + el(-126, hy + 8, 11, 16, K[1], 'opacity=".5"') + el(126, hy + 8, 11, 16, K[1], 'opacity=".5"');
  s += p(`M-128 ${hy}C-128 ${hy - 92} -76 ${hy - 122} 0 ${hy - 122}S128 ${hy - 92} 128 ${hy}C128 ${hy + 78} 76 ${hy + 112} 0 ${hy + 112}S-128 ${hy + 78} -128 ${hy}z`, K[0], 'filter="url(#cut2)"');
  s += tone === 'light' || tone === 'tan' ? p(`M-58 ${hy - 104}Q-20 ${hy - 84} 0 ${hy - 72}Q-2 ${hy - 92} 12 ${hy - 78}Q22 ${hy - 98} 60 ${hy - 102}Q30 ${hy - 128} 0 ${hy - 126}T-58 ${hy - 104}z`, h) + line(`M-6 ${hy - 120}q-10 -34 16 -34q18 2 8 18`, h, 11) : [[-62, -92, 20], [-34, -108, 24], [0, -114, 26], [34, -108, 24], [62, -92, 20], [-18, -90, 19], [18, -90, 19]].map(([a, b, r]) => circ(a, hy + b, r, h)).join('') + line(`M-6 ${hy - 120}q-10 -34 16 -34q18 2 8 18`, h, 13);
  const fx = lx * 16, fy = ly * 18;
  s += el(-72 + fx * .6, hy + 38 + fy * .5, 24, 16, '#e8604c', 'opacity=".42"') + el(72 + fx * .6, hy + 38 + fy * .5, 24, 16, '#e8604c', 'opacity=".42"');
  s += closed ? line(`M${-64 + fx} ${hy + 4 + fy}q17 15 34 0M${30 + fx} ${hy + 4 + fy}q17 15 34 0`, '#3a2430', 7) : [-46, 46].map(x => el(x + fx, hy + 2 + fy, 14 * big, 17 * big, '#2a1c28') + circ(x + 5 + fx, hy - 5 + fy, 5 * big, '#fff')).join('');
  s += line(`M${-6 + fx} ${hy + 27 + fy}q6 6 12 0`, K[1], 6);
  const my = hy + 52 + fy * .7; s += { smile: line(`M${-20 + fx} ${my}q20 18 40 0`, '#6a2a2a', 7), laugh: p(`M${-34 + fx} ${my - 4}h68q-2 40 -34 40t-34 -40z`, '#7a2630') + el(fx, my + 26, 18, 9, '#ef8a80') + rect(-9 + fx, my - 4, 18, 10, '#fff', 3), oh: el(fx, my + 8, 13, 16, '#7a2630'), ba: el(fx, my + 8, 24, 19, '#7a2630') + el(fx, my + 18, 14, 7, '#ef8a80'), sleep: line(`M${-11 + fx} ${my + 4}q11 8 22 0`, '#6a2a2a', 6) }[mouth];
  if (hat) s += sock(-4, hy - 84, 1.06, 186, 1);
  return s; }

/* ---- the house ---- */
function room(o = {}) { const { fl = 640, night, rug = [500, 860, 420, 96], lamp } = o, D = night ? c => dim(c, .52, [38, 44, 96]) : c => c;
  let s = rect(0, 0, 1000, fl, D(C.wall)); for (let i = 0; i < 17; i++) s += rect(i * 62 - 6, 0, 24, fl, D(C.wall2), 0, 'opacity=".6"');
  s += rect(0, fl - 46, 1000, 46, D(C.skirt)) + rect(0, fl - 50, 1000, 6, D('#e8cfa2')) + rect(0, fl, 1000, 1000 - fl, D(C.floor)); setSeed(5); for (let r = 0; r < 6; r++) { const y = fl + Math.pow(r / 6, 1.25) * (1000 - fl); s += rect(0, y, 1000, 4, D(C.floor2)); for (let i = 0; i < 4; i++) s += rect(rr(0, 1000), y, 4, (1000 - fl) / 6, D(C.floor2)); }
  if (rug) { const [x, y, a, b] = rug; s += el(x, y, a, b, D(C.rug), 'filter="url(#cut2)"') + el(x, y, a * .86, b * .84, D(C.rug2)) + el(x, y, a * .74, b * .7, D(C.rug)) + el(x, y, a * .4, b * .38, D(C.rug2), 'opacity=".55"'); }
  if (lamp) s += halo(lamp[0], lamp[1], lamp[2] || 520, '#ffe7a0', night ? .7 : .75);
  return s; }
const frame = (x, y, w, h, art) => rect(x, y, w, h, '#a3623c', 4, 'filter="url(#cut2)"') + rect(x + 12, y + 12, w - 24, h - 24, '#fff8ea') + `<svg x="${x + 12}" y="${y + 12}" width="${w - 24}" height="${h - 24}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">${art}</svg>`;
const sunArt = rect(0, 0, 100, 100, '#bfe0dc') + circ(66, 34, 16, '#f0b23c') + p('M-10 80Q30 50 60 74T120 66V110H-10z', '#5fa79c'), boatArt = rect(0, 0, 100, 100, '#fbe3c0') + p('M22 62h56l-10 18H32z', '#d9402f') + p('M50 18V58H26zM54 26V58H74z', '#3f6a78');
const slipper = (x, y, c, k = 1, flip = 1) => `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})">${p('M-46 0Q-52 -46 -10 -50Q18 -50 40 -30Q78 -22 80 0z', c, 'filter="url(#cut2)"') + rect(-48, -8, 130, 12, dim(c, .35), 6) + circ(36, -28, 11, '#fff6e6')}</g>`;
const plug = (x, y) => at(x, y, .45, buddy('bunny'));
/* a leg lying on the floor, from the hip at x to the sock at x+len */
function lyingLegs(x, y, len, c, sockC, dir = 1) { const T = (dy, l) => seg([x, y + dy], [x + dir * l, y + dy], c, 74) + line(`M${x} ${y + dy + 26}H${x + dir * (l - 6)}`, dim(c, .3), 10, 'opacity=".35"');
  const S = (dy, l) => { const X = x + dir * (l + 22), Y = y + dy; return `<g transform="translate(${X} ${Y}) scale(${dir} 1)">${line('M0 0H34', sockC[0], 50) + p('M30 -26Q66 -26 68 10V56Q68 86 42 86Q18 86 18 58V26z', sockC[0], 'filter="url(#cut2)"') + rect(-2, -26, 13, 52, sockC[1]) + rect(20, 34, 48, 12, sockC[1]) + rect(18, 58, 50, 12, sockC[1])}</g>`; };
  return S(-52, len + 26) + T(-52, len + 26) + S(22, len) + T(22, len); }

function couch(x, y, w, D = c => c) { const c = D('#3f7f8c'), d = D('#336a77'), l = D('#4d919e'); return rect(x + 20, y - 330, w - 40, 230, d, 40, 'filter="url(#cut)"') + rect(x + 60, y - 306, (w - 130) / 2, 180, c, 26) + rect(x + 70 + (w - 130) / 2, y - 306, (w - 130) / 2, 180, c, 26) + rect(x + 40, y - 160, w - 80, 76, l, 22, 'filter="url(#cut2)"') + rect(x + 40, y - 96, w - 80, 56, d, 6) + rect(x, y - 236, 84, 200, c, 36, 'filter="url(#cut2)"') + rect(x + w - 84, y - 236, 84, 200, c, 36, 'filter="url(#cut2)"') + rect(x + 26, y - 40, 24, 40, D('#8a4a2e'), 4) + rect(x + w - 50, y - 40, 24, 40, D('#8a4a2e'), 4) + rect(x + 110, y - 262, 116, 112, D('#f0b23c'), 20, `transform="rotate(-9 ${x + 168} ${y - 206})" filter="url(#cut2)"`); }
/* clean laundry */
function heap(x, y, w, h, D = c => c) { setSeed(17); const cs = ['#e8745a', '#f3ead6', '#5fa79c', '#f0b23c', '#7f8fc4', '#fffaf0', '#c46a86', '#8fb573', '#f3ead6'].map(D); let s = p(`M${x - w / 2} ${y}Q${x - w * .44} ${y - h * .6} ${x - w * .16} ${y - h * .9}Q${x} ${y - h * 1.12} ${x + w * .2} ${y - h * .86}Q${x + w * .46} ${y - h * .5} ${x + w / 2} ${y}z`, cs[1], 'filter="url(#cut)"');
  for (let i = 0; i < 64; i++) { const t = Math.min(1, i / 54), yy = y - h * (1 - t) * .98, half = w * .44 * Math.pow(t + .05, .55), X = x + rr(-half, half), W = rr(.17, .3) * w, H = rr(.12, .2) * h, c = pick(cs), a = rr(-28, 28); s += `<g transform="rotate(${a.toFixed(0)} ${X.toFixed(0)} ${yy.toFixed(0)})">${p(`M${X - W / 2} ${yy + H * .5}Q${X - W * .56} ${yy - H * .5} ${X - W * .1} ${yy - H * .55}T${X + W / 2} ${yy - H * .1}Q${X + W * .54} ${yy + H * .7} ${X} ${yy + H * .6}T${X - W / 2} ${yy + H * .5}z`, c, 'filter="url(#cut2)"') + (i % 3 === 0 ? line(`M${X - W * .34} ${yy + H * .1}Q${X} ${yy - H * .2} ${X + W * .36} ${yy + H * .16}`, dim(c, .18, [90, 40, 30]), 4, 'opacity=".5"') : i % 3 === 1 ? line(`M${X - W * .4} ${yy - H * .1}L${X + W * .4} ${yy + H * .05}M${X - W * .4} ${yy + H * .16}L${X + W * .36} ${yy + H * .3}`, dim(c, .25, [255, 255, 255]), 7, 'opacity=".55"') : '')}</g>`; }
  return s + rect(0, y, 0, 0, 'none'); }
const dryer = (x, y, D = c => c) => rect(x, y - 340, 270, 340, D('#fffaf0'), 16, 'filter="url(#cut)"') + rect(x, y - 340, 270, 60, D('#e6dccb'), 16) + circ(x + 220, y - 310, 15, D('#d9402f')) + rect(x + 26, y - 322, 90, 22, D('#5a6a80'), 5) + circ(x + 135, y - 150, 98, D('#c9c0b2')) + circ(x + 135, y - 150, 78, D('#5a6a80')) + el(x + 112, y - 178, 26, 16, '#fff', 'opacity=".35" transform="rotate(-35 ' + (x + 112) + ' ' + (y - 178) + ')"');
/* somebody asleep in the rocking chair, under the big knitted blanket */
function rocker(x, y, k, D = c => c) { const w = D('#a3623c'), w2 = D('#86492f'), b = D('#c4708a'), b2 = D('#f3d9c8'); let s = '';
  s += p('M-230 -4Q0 72 250 -30L254 -8Q0 100 -236 20z', w2, 'filter="url(#cut2)"') + rect(-140, -170, 22, 190, w) + rect(140, -170, 22, 190, w) + p('M-176 -560h40l30 420h-40z', w) + p('M176 -560h-40l-20 420h40z', w) + rect(-184, -584, 368, 58, w, 26, 'filter="url(#cut2)"') + [-90, -30, 30, 90].map(q => rect(q - 8, -540, 16, 380, w2)).join('');
  s += slipper(-70, 26, D('#6b7fc0'), .95, -1) + slipper(66, 26, D('#6b7fc0'), .95) ;
  const d = 'M-60 -510Q0 -560 62 -510Q104 -470 96 -400Q176 -370 186 -260L196 -40Q190 -6 150 -14Q110 -30 74 -10Q30 6 -8 -10Q-50 -26 -92 -8Q-150 8 -190 -20L-184 -260Q-172 -370 -94 -400Q-104 -470 -60 -510z', id = `kn${clip++}`;
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + p(d, b, 'filter="url(#cut)"'); let kn = ''; for (let r = 0; r < 15; r++) { const yy = -530 + r * 38; kn += rect(-210, yy, 420, 12, r % 3 ? D('#cf7f97') : b2, 0, 'opacity=".9"'); for (let i = 0; i < 22; i++) kn += line(`M${-206 + i * 20} ${yy + 16}l8 9 8 -9`, D('#a9566f'), 3.5, 'opacity=".5"'); }
  s += g(kn, `clip-path="url(#${id})"`) + [-8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => line(`M${i * 21} ${-14 + (i % 2) * 5}v26`, b2, 6)).join('') + line('M-92 -400Q0 -350 96 -400', D('#a9566f'), 6, 'opacity=".55"');
  s += p('M-216 -290H-120V-262H-216z', w) + p('M216 -290H130V-262H216z', w);
  return at(x, y, k, s); }
const tableLamp = (x, y, k, D = c => c) => at(x, y, k, rect(-100, 0, 200, 22, D('#a3623c'), 4) + rect(-80, 22, 18, 190, D('#86492f')) + rect(62, 22, 18, 190, D('#86492f')) + el(0, -8, 48, 14, D('#5fa79c')) + rect(-10, -110, 20, 104, D('#5fa79c')) + p('M-86 -96L-54 -220H54L86 -96z', '#ffe08a', 'filter="url(#cut2)"') + p('M-70 -100L-44 -212H-14L-24 -100z', '#fff3c0', 'opacity=".8"'));

/* somebody else on the rug */
function dog() { const c = '#9a6236', d = '#7a4a28', l = '#c99462'; let s = line('M170 -60Q250 -70 262 -130', c, 34) + p('M-150 -10Q-180 -150 -40 -166Q130 -180 190 -90Q214 -20 170 0H-140z', c, 'filter="url(#cut2)"'); setSeed(3); for (let i = 0; i < 26; i++) { const x = rr(-130, 170), y = rr(-140, -20); s += line(`M${x} ${y}q10 14 24 8`, d, 5, 'opacity=".55"'); }
  s += p('M120 -4q30 -40 70 -10q14 14 -6 16zM-60 0q-10 -34 40 -34q50 2 46 34z', l) + p('M-330 0Q-344 -40 -290 -56Q-286 -140 -196 -146Q-110 -146 -104 -70Q-104 0 -170 4H-310z', c, 'filter="url(#cut2)"') + p('M-332 0Q-344 -44 -282 -56Q-232 -60 -224 -24Q-222 4 -250 4H-318z', l) + el(-326, -38, 17, 13, '#2a1c1a') + line('M-318 -12q26 12 50 -2', '#5a3420', 5) + p('M-150 -140Q-84 -140 -88 -50Q-92 -4 -126 -14Q-160 -30 -168 -96z', d, 'filter="url(#cut2)"') + line('M-256 -84q16 13 32 0', '#2a1c1a', 7); return s; }
function cat() { const c = '#8b93a3', d = '#646c7e'; return p('M-190 -6Q-220 -130 -90 -160Q80 -190 170 -110Q230 -30 160 0H-150z', c, 'filter="url(#cut2)"') + [-40, 10, 60, 110].map(x => line(`M${x} -166q22 40 6 84`, d, 13)).join('') + line('M170 -30Q210 26 60 14Q-20 8 -90 14', c, 38, 'filter="url(#cut2)"') + [60, 0, 120].map(x => line(`M${x} -2v28`, d, 10)).join('') + p('M-262 -44L-268 -150L-214 -118Q-184 -128 -154 -118L-102 -150L-106 -44Q-120 4 -184 4T-262 -44z', c, 'filter="url(#cut2)"') + p('M-254 -128l8 30 20 -14zM-116 -128l-6 30 -20 -14z', '#e3a9b4') + [-206, -184, -162].map(x => line(`M${x} -118v20`, d, 8)).join('') + line('M-232 -62q14 12 28 0M-164 -62q14 12 28 0', '#2a2430', 6) + p('M-192 -46h16l-8 10z', '#d9776c') + line('M-184 -36q-10 14 -22 6M-184 -36q10 14 22 6', '#4a4454', 4) + line('M-214 -36l-62 -8M-212 -26l-60 10M-154 -36l62 -8M-156 -26l60 10', '#f3ead6', 3); }
const teddy = () => `<g transform="translate(-30 -52) rotate(-84) scale(1.7)">${buddy('teddy', false, true)}</g>`;

/* ---- pictures: back, the baby, and anything in front ---- */
const S = {};
S.cover = () => ({ back: room({ fl: 690, rug: [500, 900, 430, 90], lamp: [500, 380, 620] }), baby: [500, 912, 1.0, { arms: 'foot', mouth: 'laugh', look: [0, 0] }] });
const stand = (x, c, sl) => rect(x - 62, -20, 88, 600, c, 0, 'filter="url(#cut2)"') + rect(x + 62, -20, 88, 600, c, 0, 'filter="url(#cut2)"') + rect(x - 62, 560, 88, 24, dim(c, .25)) + rect(x + 62, 560, 88, 24, dim(c, .25)) + slipper(x - 26, 628, sl, 1, -1) + slipper(x + 112, 628, sl, 1);
S.b1 = () => ({ back: room({ fl: 520, rug: null, lamp: [500, 300, 620] }) + stand(160, '#5a7fa8', '#d9776c') + stand(730, '#8a5a78', '#5fa79c') + el(500, 880, 420, 100, C.rug, 'filter="url(#cut2)"') + el(500, 880, 360, 82, C.rug2) + el(500, 880, 310, 68, C.rug), baby: [500, 890, 1.02, { arms: 'oh', look: [-.7, 1], mouth: 'oh' }] });
S.b2 = () => ({ back: room({ fl: 560, rug: null, lamp: [120, 160, 560] }) + frame(80, 90, 150, 180, boatArt) + couch(330, 690, 640) + lyingLegs(620, 730, 170, '#4d6fa3', ['#f0b23c', '#fff6e6'], 1) + rect(370, 640, 560, 24, '#2a5561', 8, 'opacity=".9"'), baby: [250, 930, .98, { arms: 'head', mouth: 'ba', look: [.3, -.1] }] });
S.b3 = () => ({ back: room({ fl: 560, rug: null, lamp: [820, 120, 560] }) + dryer(80, 610) + lyingLegs(640, 800, 190, '#7d8590', ['#6fa05a', '#dcebc0'], 1) + heap(520, 850, 620, 440), baby: [240, 950, .92, { arms: 'up', mouth: 'ba', look: [.5, -.2] }] });
const nap = who => () => ({ back: room({ fl: 500, rug: [500, 830, 480, 130], lamp: [780, 130, 560] }) + frame(120, 90, 190, 230, sunArt) + at(700, 846, .92, who()), baby: [220, 900, .9, { arms: 'out', mouth: 'ba', look: [.7, .2] }] });
S['b4-dog'] = nap(dog); S['b4-cat'] = nap(cat); S['b4-teddy'] = nap(teddy);
S.b5 = () => ({ back: room({ fl: 560, rug: [560, 860, 420, 100], lamp: [180, 200, 560] }) + frame(70, 90, 170, 200, sunArt) + rocker(630, 830, 1.12), baby: [220, 940, .92, { arms: 'out', mouth: 'ba', look: [.7, -.4] }] });
const N = c => dim(c, .34, [44, 44, 96]);
S.b6 = () => ({ back: room({ fl: 470, night: true, rug: [500, 800, 260, 74], lamp: [500, 250, 620] }) + tableLamp(520, 330, .72, N) + `<g transform="translate(-20 300) scale(.5)">${couch(20, 620, 700, N) + lyingLegs(420, 650, 160, N('#4d6fa3'), [N('#f0b23c'), '#cfc4b0'], 1) + rect(70, 570, 600, 22, '#1f3c50', 8)}</g>` + rocker(830, 660, .6, N) + `<g transform="translate(20 420) scale(.52)">${lyingLegs(360, 890, 190, N('#7d8590'), [N('#6fa05a'), N('#dcebc0')], 1) + heap(230, 940, 440, 300, N)}</g>` + `<g transform="translate(830 890) scale(.52)" style="filter:brightness(.72) saturate(.8)">{pet}</g>`.replace('{pet}', ''), baby: [500, 822, .56, { arms: 'down', mouth: 'smile', look: [0, 0], big: 1.25 }], shade: .12 });
S.b7 = () => ({ back: room({ fl: 780, rug: null, lamp: [560, 360, 700] }), baby: [500, 1180, 1.75, { hat: false, arms: 'down', look: [.15, -2.2], mouth: 'oh', big: 1.1 }], front: line('M560 300Q548 230 584 170M610 330Q600 290 612 250M880 250Q900 190 872 130M830 300Q848 270 848 236', '#d9952a', 9, 'opacity=".75"') + sock(690, 130, 1.25, 38, 0) });
S.b8 = () => ({ back: room({ fl: 610, rug: [480, 850, 430, 110], lamp: [640, 330, 680] }), baby: [460, 872, 1.24, { hat: false, arms: 'mitten', mitten: true, mouth: 'laugh', look: [.35, -.25] }], front: [[770, 180], [560, 130], [800, 420]].map(([x, y], i) => line(`M${x} ${y}l${[26, -18, 34][i]} ${[-24, -34, 4][i]}`, C.red, 11)).join('') });
/* a hug, from in front: a big blue sweater and nobody's face */
function sweater() { const c = '#4b74b8', d = '#3a5e9c', id = `sw${clip++}`; let s = p('M130 1010Q150 560 96 330Q90 130 220 70Q330 30 400 -20H600Q670 30 780 70Q910 130 904 330Q850 560 870 1010z', c, 'filter="url(#cut)"'); let kn = ''; for (let i = 0; i < 19; i++) { const x = 130 + i * 54 - 50; for (let r = 0; r < 22; r++) kn += line(`M${x} ${r * 48}q13 24 26 0`, d, 7, 'opacity=".5"'); } return `<clipPath id="${id}"><path d="M130 1010Q150 560 96 330Q90 130 220 70Q330 30 400 -20H600Q670 30 780 70Q910 130 904 330Q850 560 870 1010z"/></clipPath>` + s + g(kn, `clip-path="url(#${id})"`) + p('M392 -10Q500 90 608 -10L640 10Q500 150 360 10z', d); }
const sleeves = () => { const c = '#5681c6', d = '#3a5e9c'; const a = 'M176 210Q120 700 250 830Q400 900 640 806', b = 'M824 210Q880 700 750 806Q580 860 380 782'; const rib = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${rect(-24, -66, 48, 132, d, 14) + [-44, -22, 0, 22, 44].map(q => rect(-24, q - 3, 48, 6, c)).join('')}</g>`; return line(a, c, 128, 'filter="url(#cut)"') + rib(644, 798, -24) + line(b, c, 128, 'filter="url(#cut)"') + rib(376, 778, 14); };
S.b9 = () => ({ back: rect(0, 0, 1000, 1000, '#f0b27a') + room({ fl: 1000, rug: null, lamp: [500, 300, 700] }) + sweater(), baby: [500, 880, 1.16, { hat: false, arms: 'mitten', mitten: true, mouth: 'smile', closed: true }], front: sleeves() });
/* the crib from above. On the back, nothing else in it. */
function crib() { const w = '#f7efe0', w2 = '#d9c7a8'; let s = rect(0, 0, 1000, 1000, '#6b78a8'); setSeed(2); for (let i = 0; i < 60; i++) s += circ((i % 10) * 110 + (Math.floor(i / 10) % 2) * 55, Math.floor(i / 10) * 180 + 30, 9, '#7d8ab8'); s += rect(150, -60, 700, 1130, w, 46, 'filter="url(#cut)"') + rect(196, -20, 608, 1050, '#8a94bd', 26) + rect(212, -10, 576, 1030, '#e3e8f4', 24) + line('M240 60Q500 40 760 60', '#cfd6ea', 5) + line('M300 930q200 -26 400 6M330 700q-40 30 -80 20M690 720q40 26 74 10', '#cfd6ea', 6); for (let i = 0; i < 11; i++) s += rect(150, 30 + i * 92, 62, 20, w2, 8) + rect(788, 30 + i * 92, 62, 20, w2, 8); return s; }
function lyingBaby(K, tone) { /* seen from above */ const h = HAIR[tone]; let s = el(500, 640, 190, 330, '#56639a', 'opacity=".22" filter="url(#b16)"');
  const sleeve = (x1, y1, x2, y2, x3, y3) => circ(x3, y3, 31, K[0]) + limbLine(`M${x1} ${y1}L${x2} ${y2}L${x1 + (x3 - x1) * .98} ${y3 + 38}`, C.must, 66, [Math.min(x1, x3), y3, Math.max(x1, x3), y1]);
  s += sleeve(430, 520, 330, 500, 306, 372) + sleeve(570, 520, 670, 500, 694, 372) + limbLine('M452 730L408 830L422 888', C.must, 84, [400, 730, 460, 888]) + limbLine('M548 730L600 826L590 884', C.must, 84, [540, 730, 606, 884]);
  s += el(420, 938, 34, 46, K[0], 'filter="url(#cut2)"') + [[-30, 40, 13], [-13, 48, 10.5], [2, 50, 10], [16, 46, 9.5], [28, 39, 9]].map(([a, b, r]) => circ(420 + a, 938 + b, r, K[0])).join('') + el(592, 940, 40, 54, C.red, 'filter="url(#cut2)"') + [-22, 2, 26].map(q => { const w = 38 * Math.sqrt(1 - (q / 54) ** 2); return rect(592 - w, 934 + q, w * 2, 11, '#fff6e6', 5); }).join('');
  s += p('M388 560C376 470 430 440 500 440S624 470 612 560L604 740C600 800 400 800 396 740z', C.must, 'filter="url(#cut2)"') + line('M500 480V700', C.must2, 4) + [510, 570, 630].map(y => circ(500, y, 8, '#fff6e6')).join('');
  return s + `<g transform="translate(500 660) scale(1.06)">${headOnly(K, tone)}</g>`; }
const headOnly = (K, tone) => { const full = baby(K, tone, { hat: false, closed: true, mouth: 'sleep' }); return full.slice(full.indexOf('<ellipse cx="-126"')); };
S.b10 = () => ({ back: crib(), draw: lyingBaby, shade: .1, tint: rect(0, 0, 1000, 1000, '#2a3270', 0, 'opacity=".2"') });
/* under the crib, in the lamp light */
S.b11 = () => { const rails = (y0, y1) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => rect(66 + i * 108, y0, 26, y1 - y0, '#f7efe0', 12, 'filter="url(#cut2)"')).join('');
  return { back: room({ fl: 720, night: true, rug: [520, 900, 420, 80], lamp: [620, 860, 620] }) + rect(20, 300, 960, 150, '#dfe5f2', 26) + rect(20, 400, 960, 60, '#c3cbe2', 10), draw: K => el(880, 300, 170, 104, C.must) + line('M800 330Q640 296 510 332', C.must, 92) + el(460, 330, 40, 54, K[0], 'filter="url(#cut2)"') + el(460, 336, 22, 28, K[1], 'opacity=".28"') + [[-34, -46, 15], [-16, -58, 12], [2, -62, 11], [19, -58, 10.5], [34, -48, 10]].map(([a, b, r]) => circ(458 + a, 332 + b, r, K[0])).join(''),
    front: rails(60, 470) + rect(0, 36, 1000, 48, '#f7efe0', 20, 'filter="url(#cut)"') + rect(0, 446, 1000, 58, '#f7efe0', 16, 'filter="url(#cut)"') + rect(20, 500, 50, 320, '#efe3cd', 8, 'filter="url(#cut2)"') + rect(930, 500, 50, 320, '#efe3cd', 8, 'filter="url(#cut2)"') + el(560, 902, 130, 18, '#241a40', 'opacity=".35" filter="url(#b6)"') + sock(470, 850, .92, -78, 0), tint: rect(0, 0, 1000, 1000, '#2a3270', 0, 'opacity=".12"') }; };

/* ---- render ---- */
const { out, size, only } = args('other-sock.mjs'), jobs = [];
for (const [n, f] of Object.entries(S)) { if (only && !only.includes(n)) continue; const s = f(), key = n.split('-')[0];
  /* a tint covers the whole page, so the layers are darkened a little to match instead */
  const dark = t => s.tint ? g(t, 'style="filter:brightness(.88) saturate(.9)"') : t, body = tone => dark((s.draw ? s.draw(SKIN[tone], tone) : at(s.baby[0], s.baby[1], s.baby[2], baby(SKIN[tone], tone, s.baby[3]))) + (s.front || ''));
  jobs.push([n, wrap(s.back + (s.tint || '') + body('light'), null, true), false]);
  if (n === key || n.startsWith('b4-dog')) for (const tone of ['tan', 'brown', 'deep']) jobs.push([`hero/sk-${key}-${tone}`, wrap(body(tone), null, false), true]); }
await render(jobs, out, size);
