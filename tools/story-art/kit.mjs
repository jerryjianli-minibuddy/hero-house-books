// Shared drawing kit for the code-drawn story books: paper shapes, light, windows, houses, the child, the bedtime buddies, and the renderer.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

export const SKIN = { light: ['#f3c9a5', '#e39f86'], tan: ['#d9a273', '#c67d5b'], brown: ['#9c6440', '#86492f'], deep: ['#66402b', '#54291d'] };
export const HAIR = { black: '#1d1822', brown: '#4a2c20', blond: '#dba948', red: '#b5482a' };
export const SHAPES = ['short', 'long', 'curly', 'puffs'], BUDDIES = ['bunny', 'teddy', 'dinosaur', 'elephant'];
export const AMBER = ['#ffd777', '#ffc65a', '#ffe29a', '#ffb84d'];

let seed = 1; export const setSeed = n => { seed = n; }; export const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)];
export const g = (s, t = '') => `<g ${t}>${s}</g>`, at = (x, y, k, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${s}</g>`;
export const rect = (x, y, w, h, f, r = 0, t = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${t}/>`;
export const circ = (x, y, r, f, t = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${t}/>`;
export const el = (x, y, a, b, f, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${t}/>`;
export const p = (d, f, t = '') => `<path d="${d}" fill="${f}" ${t}/>`;
export const line = (d, c, w, t = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${t}/>`;

export const DEFS = `<defs>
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
export const PAPER = `<rect width="1000" height="1000" filter="url(#grain)" style="mix-blend-mode:soft-light" opacity=".75"/><rect width="1000" height="1000" filter="url(#fibre)" style="mix-blend-mode:soft-light" opacity=".22"/>`;

/* a soft round glow that fades out evenly */
let gid = 0; export const halo = (x, y, r, c, a) => { const i = 'h' + gid++; return `<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".35" stop-color="${c}" stop-opacity="${a * .62}"/><stop offset=".7" stop-color="${c}" stop-opacity="${a * .16}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` + circ(x, y, r, `url(#${i})`); };

/* ---- windows and houses ---- */
export const OFF = '#232b52';
export function win(x, y, w, h, lit, frame = '#f3e4cf') { // small window
  const c = lit ? pick(AMBER) : OFF, extra = R(), b = Math.max(2, w * .07);
  let s = rect(x - b, y - b, w + 2 * b, h + 2 * b, lit ? frame : '#2f3763', 2) + rect(x, y, w, h, c, 1);
  if (lit) { if (extra < .28) s += p(`M${x} ${y}h${w * .34}q-2 ${h * .5} ${-w * .34} ${h}z`, '#e8745a', 'opacity=".85"') + p(`M${x + w} ${y}h${-w * .34}q2 ${h * .5} ${w * .34} ${h}z`, '#e8745a', 'opacity=".85"');
    else if (extra < .42) s += rect(x, y, w, h * .36, '#fff1c9'); else if (extra < .52) s += el(x + w * .5, y + h * .86, w * .2, h * .26, '#4c7a4e') + rect(x + w * .36, y + h * .84, w * .28, h * .16, '#a14b33'); }
  else s += p(`M${x + w * .1} ${y + h}L${x + w * .6} ${y}h${w * .22}L${x + w * .32} ${y + h}z`, '#39447a', 'opacity=".55"');
  return s + rect(x + w / 2 - b * .35, y, b * .7, h, lit ? frame : '#2f3763') + rect(x, y + h * .48, w, b * .7, lit ? frame : '#2f3763');
}
export const glows = [];
export function house(o) { // x,y = bottom left; w,h body; roof; rows/cols of windows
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
export const flushGlow = (op = .55) => { const s = glows.splice(0).join(''); return s ? g(s, `filter="url(#b16)" opacity="${op}" style="mix-blend-mode:screen"`) : ''; };
export const dim = (hex, k = .5, to = [20, 28, 66]) => '#' + [1, 3, 5].map((i, n) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to[n] * k).toString(16).padStart(2, '0')).join('');

export function stars(n, x0, y0, x1, y1, max = 3.4) { let s = ''; for (let i = 0; i < n; i++) { const x = rr(x0, x1), y = y0 + (y1 - y0) * Math.pow(R(), 1.15), q = Math.pow(R(), 5); s += circ(x.toFixed(1), y.toFixed(1), (.7 + q * max).toFixed(2), pick(['#fff', '#fff', '#fff3cf', '#d5e4ff', '#ffe2c4']), `opacity="${(.4 + .6 * R()).toFixed(2)}"`); } return s; }
export const bigStar = (x, y, r, c = '#fff8dc') => circ(x, y, r * 3.4, c, 'opacity=".16" filter="url(#b6)"') + p(`M${x} ${y - r * 2.6}Q${x + r * .35} ${y - r * .35} ${x + r * 2.6} ${y}Q${x + r * .35} ${y + r * .35} ${x} ${y + r * 2.6}Q${x - r * .35} ${y + r * .35} ${x - r * 2.6} ${y}Q${x - r * .35} ${y - r * .35} ${x} ${y - r * 2.6}z`, c);

/* ---- people ---- */
export const eyes = (x, y, d, r, c = '#241a2c') => circ(x - d, y, r, c) + circ(x + d, y, r, c);
/* the child from the front, waist up; origin = chin */
export function kidBody(back) { const b = '#3b57a6', d = '#2f4688'; let s = p('M-34 -20h68v40h-68z', 'var(--sk)') ; s = '';
  s += p('M-120 220Q-128 70 -70 34Q-30 14 0 14T70 34Q128 70 120 220z', b, 'filter="url(#cut2)"') + (back ? '' : p('M-44 20L0 62L44 20Q22 6 0 6T-44 20z', d) + circ(0, 96, 7, '#ffe9b8') + circ(0, 142, 7, '#ffe9b8'));
  for (const [x, y] of [[-72, 92], [68, 118], [-46, 170], [44, 190], [back ? 0 : -86, 150], [back ? -10 : 84, 172], [back ? 30 : 90, 80]]) s += p(`M${x} ${y - 9}l2.6 6.4 6.8 .4 -5.2 4.4 1.8 6.6 -6 -3.8 -6 3.8 1.8 -6.6 -5.2 -4.4 6.8 -.4z`, '#f6d77a'); return s; }
export const kidSkin = (S, back) => p('M-24 -24h48v44q-24 18 -48 0z', S[1]) + el(-92, -74, 17, 21, S[0]) + el(92, -74, 17, 21, S[0]) + p('M-92 -92C-92 -170 -54 -192 0 -192S92 -170 92 -92C92 -26 52 4 0 4S-92 -26 -92 -92z', S[0]) + (back ? '' : el(-54, -48, 17, 11, '#e8705f', 'opacity=".45"') + el(54, -48, 17, 11, '#e8705f', 'opacity=".45"') + eyes(0, -78, 36, 8.5) + circ(-33, -81, 2.6, '#fff') + circ(39, -81, 2.6, '#fff') + line('M-15 -42Q0 -29 15 -42', '#5a2a2a', 5) + line('M-4 -62q5 4 9 0', S[1], 4.5));
export function kidHair(sh, c, back) { const hi = dim(c, .22, [255, 255, 255]);
  const cap = back ? 'M-97 -86C-100 -178 -56 -206 0 -206S100 -178 97 -86C94 -34 58 -14 0 -14S-94 -34 -97 -86z' : 'M-97 -90C-102 -180 -56 -208 0 -208S102 -180 97 -90C90 -128 66 -140 34 -146C0 -132 -52 -130 -74 -132C-86 -120 -92 -108 -97 -90z';
  if (sh === 'short') return p(cap, c) + p('M-14 -204Q-2 -236 26 -230Q12 -220 16 -204z', c) + line(back ? 'M-40 -170Q0 -190 44 -168M-8 -200Q-14 -170 -2 -150' : 'M-58 -166Q-24 -190 20 -186', hi, 5, 'opacity=".5"');
  if (sh === 'long') return (back ? p('M-97 -92C-102 -180 -56 -208 0 -208S102 -180 97 -92L104 70Q52 92 0 88T-104 70z', c) + line('M0 -200V80M-50 -180Q-62 -60 -56 70M50 -180Q62 -60 56 70', hi, 4, 'opacity=".4"') : p(cap, c) + p('M-90 -140Q-122 -40 -112 66Q-88 80 -70 60Q-84 -40 -76 -128z', c) + p('M90 -140Q122 -40 112 66Q88 80 70 60Q84 -40 76 -128z', c) + line('M-58 -166Q-24 -190 20 -186', hi, 5, 'opacity=".5"'));
  if (sh === 'curly') { let s = p(cap, c); const n = back ? [[-88, -60, 28], [-94, -104, 30], [-78, -148, 32], [-44, -184, 34], [0, -198, 36], [44, -184, 34], [78, -148, 32], [94, -104, 30], [88, -60, 28], [-50, -36, 28], [0, -28, 28], [50, -36, 28], [-30, -110, 34], [30, -110, 34], [0, -70, 34]] : [[-92, -92, 24], [-92, -130, 29], [-70, -164, 32], [-36, -190, 34], [4, -200, 35], [44, -188, 34], [74, -162, 32], [94, -128, 29], [94, -92, 24], [-40, -148, 24], [-4, -150, 24], [32, -150, 24]];
    s += n.map(a => circ(...a, c)).join('') + n.filter((_, i) => i % 2).map(([x, y, r]) => line(`M${x - r * .5} ${y - r * .1}a${r * .5} ${r * .5} 0 0 1 ${r * .8} ${-r * .25}`, hi, 4, 'opacity=".45"')).join(''); return s; }
  return p(cap, c) + circ(-88, -196, 46, c) + circ(88, -196, 46, c) + el(-68, -172, 13, 8, '#f2a13c', 'transform="rotate(-40 -68 -172)"') + el(68, -172, 13, 8, '#f2a13c', 'transform="rotate(40 68 -172)"') + line(back ? 'M0 -204V-20' : 'M0 -206V-146', hi, 4, 'opacity=".6"') + line('M-110 -214a26 26 0 0 1 34 -12M66 -226a26 26 0 0 1 34 12', hi, 5, 'opacity=".45"'); }
/* bedtime buddies, sitting; origin = bottom middle */
export function buddy(b, back, asleep) { const e = (x, y, d, r) => back ? '' : asleep ? line(`M${x - d - 7} ${y}q7 6 14 0M${x + d - 7} ${y}q7 6 14 0`, '#2a1f2f', 4) : eyes(x, y, d, r);
  if (b === 'bunny') { const c = '#efe3d6', d = '#d8bfb4'; return p('M-46 -128Q-62 -216 -34 -222Q-14 -218 -16 -132z', c) + p('M46 -128Q70 -206 44 -218Q20 -220 16 -132z', c) + (back ? '' : p('M-38 -140Q-46 -200 -34 -206Q-24 -200 -26 -140z', '#e9a7a0') + p('M36 -140Q50 -196 42 -204Q30 -204 26 -140z', '#e9a7a0')) + el(0, -44, 52, 50, c) + el(-30, -6, 24, 14, d) + el(30, -6, 24, 14, d) + el(0, -104, 54, 46, c) + (back ? circ(0, -30, 20, '#fff8f0') : p('M-6 -98h12l-6 8z', '#d9776c') + line('M0 -90v7', '#8a5a52', 3)) + e(0, -110, 22, 6); }
  if (b === 'teddy') { const c = '#b87a45', d = '#96592f'; return circ(-42, -146, 21, c) + circ(42, -146, 21, c) + (back ? '' : circ(-42, -146, 11, '#e7bb85') + circ(42, -146, 11, '#e7bb85')) + el(0, -46, 56, 52, c) + (back ? '' : el(0, -40, 32, 34, '#e7bb85')) + el(-36, -8, 25, 16, d) + el(36, -8, 25, 16, d) + el(0, -112, 56, 48, c) + (back ? '' : el(0, -98, 24, 18, '#e7bb85') + el(0, -106, 8, 6, '#3a2418') + line('M0 -100v8', '#3a2418', 3)) + e(0, -120, 24, 6); }
  if (b === 'dinosaur') { const c = '#5fa36a', d = '#3f7d54'; return p('M40 -20Q112 -6 122 -54Q104 -36 46 -62z', c) + p('M-4 -176l16 -20 12 22 20 -14 6 26 20 -4 -4 26 18 4 -12 20 14 10 -16 16 12 14 -18 10z', '#f0b24a') + el(6, -48, 54, 52, c) + (back ? '' : el(-4, -40, 30, 36, '#cfe3a4')) + el(-26, -8, 25, 15, d) + el(36, -8, 25, 15, d) + p('M-66 -104Q-70 -160 -10 -168Q52 -168 54 -112Q52 -72 0 -72Q-60 -72 -66 -104z', c) + (back ? '' : circ(-48, -112, 3.5, d) + circ(-32, -114, 3.5, d) + line('M-44 -92q22 12 44 0', d, 4)) + e(-10, -132, 22, 6.5); }
  const c = '#8e9bc4', d = '#6d7aa8'; return el(-64, -112, 40, 44, d) + el(64, -112, 40, 44, d) + (back ? '' : el(-64, -110, 26, 30, '#e3a9b4') + el(64, -110, 26, 30, '#e3a9b4')) + el(0, -46, 56, 52, c) + el(-34, -8, 26, 16, d) + el(34, -8, 26, 16, d) + el(0, -114, 52, 48, c) + (back ? line('M0 -52q10 20 0 34', d, 6) : line('M0 -104Q-4 -60 -28 -52T-54 -70', c, 24) + line('M-14 -80q8 4 16 2M-20 -66q8 5 14 5', d, 3)) + e(0, -122, 24, 6); }

/* ---- a wall with one big window ---- */
export function brick(c, lit) { setSeed(31); let s = rect(0, 0, 1000, 1000, c); for (let y = 0; y < 26; y++) for (let x = -1; x < 11; x++) if (R() < .33) s += rect(x * 100 + (y % 2) * 50 + 3, y * 40 + 3, 94, 34, R() < .5 ? dim(c, .16, [255, 210, 170]) : dim(c, .16, [20, 8, 40]), 4, `opacity="${lit === false ? .25 : .55}"`); return s; }
export function boards(c) { let s = rect(0, 0, 1000, 1000, c); for (let y = 0; y < 15; y++) s += rect(0, y * 70, 1000, 5, dim(c, .3, [10, 5, 30])) + rect(0, y * 70 + 5, 1000, 4, dim(c, .15, [255, 230, 200])); return s; }
export const frameBars = (x, y, w, h, c, v = true, hz = true) => (v ? rect(x + w / 2 - 9, y, 18, h, c) : '') + (hz ? rect(x, y + h * .42, w, 18, c) : '');
export const curtains = (x, y, w, h, c, k = .24) => { const f = s => p(`M${x + (s > 0 ? 0 : w)} ${y}h${s * w * k}q${-s * 8} ${h * .45} ${-s * w * k * .42} ${h * .62}q${-s * w * .05} ${h * .2} ${-s * w * .02} ${h * .38}h${-s * w * (k * .58 - .02)}z`, c, 'filter="url(#cut2)"') + [.3, .55, .8].map(q => line(`M${x + (s > 0 ? 0 : w) + s * w * k * q} ${y + 6}q${-s * 6} ${h * .4} ${-s * w * k * .4 * q} ${h * .6}`, dim(c, .25, [20, 8, 40]), 4, 'opacity=".5"')).join(''); return f(1) + f(-1); };

export const kidLayers = o => ({ body: o.kid.replace('§', kidBody(o.back)), skin: K => o.kid.replace('§', kidSkin(K, o.back)), hair: (sh, c) => o.kid.replace('§', (o.back ? '' : '') + kidHair(sh, c, o.back)), buddy: b => at(o.bud[0], o.bud[1], o.bud[2], buddy(b, o.back, o.asleep), o.bud[3] || 0) });

/* ---- render ---- */
export const wrap = (inner, zoom, paper) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${zoom || '0 0 1000 1000'}" width="100%" height="100%">${DEFS}${inner}${paper ? (zoom ? `<svg x="${zoom.split(' ')[0]}" y="${zoom.split(' ')[1]}" width="${zoom.split(' ')[2]}" height="${zoom.split(' ')[3]}" viewBox="0 0 1000 1000">${PAPER}</svg>` : PAPER) : ''}</svg>`;
/* in the dark the figures go blue and dim, like the room around them */
export const night = (s, k) => k ? g(s, `style="filter:brightness(${1 - k}) saturate(.8) hue-rotate(-8deg)"`) : s;
/* Every job is [file without .webp, svg, see-through]. Draws them all at `size` pixels, four at a time. */
export async function render(jobs, out, size) {
  fs.mkdirSync(path.join(out, 'hero'), { recursive: true });
  const br = await chromium.launch(), W = 4, tmp = fs.mkdtempSync('/tmp/art-');
  await Promise.all(Array.from({ length: W }, async (_, w) => { const pg = await br.newPage({ viewport: { width: 500, height: 500 }, deviceScaleFactor: size / 500 });
    for (let i = w; i < jobs.length; i += W) { const [n, svg, clear] = jobs[i], t = path.join(tmp, `${i}.png`);
      await pg.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block}body>svg{width:500px;height:500px}</style>${svg}`); await pg.screenshot({ path: t, omitBackground: clear });
      execFileSync('python3', ['-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]);im.save(sys.argv[2],quality=int(sys.argv[3]),method=4)', t, path.join(out, n + '.webp'), clear ? '82' : '86']); fs.unlinkSync(t); } }));
  await br.close(); console.log(`${jobs.length} files in ${out}`);
}
/* put see-through layers on a picture and save the result */
export const flatten = (out, base, layers, to) => execFileSync('python3', ['-c', 'import sys;from PIL import Image\nd=sys.argv[1];im=Image.open(d+"/"+sys.argv[2]+".webp").convert("RGBA")\nfor l in sys.argv[4:]:im=Image.alpha_composite(im,Image.open(d+"/hero/"+l+".webp").convert("RGBA"))\nim.convert("RGB").save(d+"/"+sys.argv[3]+".webp",quality=88,method=5)', out, base, to, ...layers]);
export function args(name) { const [out, size, only] = process.argv.slice(2); if (!out) { console.error(`Usage: ${name} <out dir> [size] [pics]`); process.exit(1); } return { out, size: +(size || 952), only: only?.split(',') }; }
