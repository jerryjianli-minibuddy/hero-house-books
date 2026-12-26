/* Chimney Books: turns a parent's phone photo of a drawing into a clean, flat, gallery-ready scan.
   Runs in the browser (and in Node for tests) with no libraries and nothing uploaded.
   Steps: find the paper (its color against the table), fit its four edges even when a hand or fold hides a corner,
   undo the tilt and perspective, take any hand reaching in from outside back out, flatten shadows and fold shading,
   make white paper white and keep the crayon colors. Black, colored and fully painted sheets are never whitened.
   detect() gives four corners and a confidence; parents can drag the corners when it is unsure. */
(function (root) {
  "use strict";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ---------- small image helpers on {data,w,h} (RGBA) ---------- */
  function resize(img, maxSide) {
    const s = Math.min(1, maxSide / Math.max(img.w, img.h)), w = Math.max(1, Math.round(img.w * s)), h = Math.max(1, Math.round(img.h * s));
    if (s === 1) return { data: img.data, w: img.w, h: img.h, s: 1 };
    const out = new Uint8ClampedArray(w * h * 4), fx = img.w / w, fy = img.h / h;
    for (let y = 0; y < h; y++) {
      const y0 = Math.floor(y * fy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * fy));
      for (let x = 0; x < w; x++) {
        const x0 = Math.floor(x * fx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * fx));
        let r = 0, g = 0, b = 0, n = 0;
        for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const i = (yy * img.w + xx) * 4; r += img.data[i]; g += img.data[i + 1]; b += img.data[i + 2]; n++; }
        const o = (y * w + x) * 4; out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n; out[o + 3] = 255;
      }
    }
    return { data: out, w, h, s };
  }
  const median = a => { if (!a.length) return 0; const b = Float32Array.from(a).sort(); return b[b.length >> 1]; };
  /* chroma-heavy distance: a white sheet and a white table differ in tint and texture more than in brightness */
  const dist = (r, g, b, c) => { const dr = r - c[0], dg = g - c[1], db = b - c[2]; return Math.sqrt(dr * dr + dg * dg + db * db); };
  const sat = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx ? (mx - mn) / mx : 0; };
  /* skin tones, all shades (YCbCr box, widened for shadowed hands) */
  function skin(r, g, b) {
    const y = .299 * r + .587 * g + .114 * b, cb = 128 - .168736 * r - .331264 * g + .5 * b, cr = 128 + .5 * r - .418688 * g - .081312 * b;
    /* and not cream paper or yellow construction paper under warm light */
    return y > 35 && cb > 75 && cb < 130 && cr > 133 && cr < 180 && r - g > 18 && (r - g) / Math.max(1, r - b) > .45 && sat(r, g, b) > .15;
  }

  /* ---------- binary mask tools ---------- */
  function morph(m, w, h, r, grow) {
    /* separable square min/max filter */
    const t = new Uint8Array(w * h), o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = grow ? 0 : 1;
      for (let k = -r; k <= r; k++) { const xx = x + k; const q = xx < 0 || xx >= w ? (grow ? 0 : 1) : m[y * w + xx]; if (grow ? q : !q) { v = grow ? 1 : 0; break; } }
      t[y * w + x] = v;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = grow ? 0 : 1;
      for (let k = -r; k <= r; k++) { const yy = y + k; const q = yy < 0 || yy >= h ? (grow ? 0 : 1) : t[yy * w + x]; if (grow ? q : !q) { v = grow ? 1 : 0; break; } }
      o[y * w + x] = v;
    }
    return o;
  }
  function components(m, w, h) {
    const lab = new Int32Array(w * h).fill(-1), comps = [], st = new Int32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (!m[i] || lab[i] >= 0) continue;
      const id = comps.length; let sp = 0, n = 0, sx = 0, sy = 0; st[sp++] = i; lab[i] = id;
      while (sp) {
        const p = st[--sp], x = p % w, y = (p / w) | 0; n++; sx += x; sy += y;
        if (x > 0 && m[p - 1] && lab[p - 1] < 0) { lab[p - 1] = id; st[sp++] = p - 1; }
        if (x < w - 1 && m[p + 1] && lab[p + 1] < 0) { lab[p + 1] = id; st[sp++] = p + 1; }
        if (y > 0 && m[p - w] && lab[p - w] < 0) { lab[p - w] = id; st[sp++] = p - w; }
        if (y < h - 1 && m[p + w] && lab[p + w] < 0) { lab[p + w] = id; st[sp++] = p + w; }
      }
      comps.push({ id, n, cx: sx / n, cy: sy / n });
    }
    return { lab, comps };
  }
  function fillHoles(m, w, h) {
    const out = new Uint8Array(w * h).fill(1), st = new Int32Array(w * h); let sp = 0;
    const push = p => { if (!m[p] && out[p]) { out[p] = 0; st[sp++] = p; } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (sp) {
      const p = st[--sp], x = p % w, y = (p / w) | 0;
      if (x > 0) push(p - 1); if (x < w - 1) push(p + 1); if (y > 0) push(p - w); if (y < h - 1) push(p + w);
    }
    return out;
  }

  /* ---------- geometry ---------- */
  function hull(pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop(); return lo.concat(up);
  }
  const area = q => { let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length]; a += p[0] * n[1] - n[0] * p[1]; } return Math.abs(a) / 2; };
  /* the biggest four-cornered shape whose corners sit on the hull */
  function maxQuad(H) {
    let best = null, ba = -1; const n = H.length;
    if (n < 4) return null;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      /* for a fixed diagonal i-j, the best third and fourth corners are the farthest points on each side */
      const a = H[i], b = H[j], dx = b[0] - a[0], dy = b[1] - a[1];
      let k1 = -1, d1 = 0, k2 = -1, d2 = 0;
      for (let k = i + 1; k < j; k++) { const d = Math.abs(dx * (H[k][1] - a[1]) - dy * (H[k][0] - a[0])); if (d > d1) { d1 = d; k1 = k; } }
      for (let k = j + 1; k < n + i; k++) { const kk = k % n, d = Math.abs(dx * (H[kk][1] - a[1]) - dy * (H[kk][0] - a[0])); if (d > d2) { d2 = d; k2 = kk; } }
      if (k1 < 0 || k2 < 0) continue;
      const ar = (d1 + d2) / 2; if (ar > ba) { ba = ar; best = [H[i], H[k1], H[j], H[k2]]; }
    }
    return best;
  }
  /* order corners: top-left, top-right, bottom-right, bottom-left */
  function order(q) {
    const c = [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4];
    const s = q.slice().sort((a, b) => Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0]));
    /* start at the corner nearest the top-left */
    let k = 0, bd = Infinity; s.forEach((p, i) => { const d = p[0] + p[1]; if (d < bd) { bd = d; k = i; } });
    return [0, 1, 2, 3].map(i => s[(k + i) % 4]);
  }
  /* fit a straight line to the edge points near each side, robustly, and meet the lines at the corners.
     This gets a corner back when a hand or a fold has bitten into it. */
  function refine(q, edge, diag) {
    const lines = [];
    for (let s = 0; s < 4; s++) {
      const a = q[s], b = q[(s + 1) % 4], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      let pts = [];
      for (const p of edge) {
        const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (L * L); if (t < .08 || t > .92) continue;
        const d = (p[0] - a[0]) * nx + (p[1] - a[1]) * ny; if (Math.abs(d) < diag * .03) pts.push([p[0], p[1], d]);
      }
      let line = null;
      for (let it = 0; it < 3 && pts.length >= 6; it++) {
        /* total least squares */
        let mx = 0, my = 0; for (const p of pts) { mx += p[0]; my += p[1]; } mx /= pts.length; my /= pts.length;
        let sxx = 0, syy = 0, sxy = 0; for (const p of pts) { const u = p[0] - mx, v = p[1] - my; sxx += u * u; syy += v * v; sxy += u * v; }
        const th = .5 * Math.atan2(2 * sxy, sxx - syy), ux = Math.cos(th), uy = Math.sin(th);
        line = { mx, my, ux, uy };
        /* drop the points farthest off the line (a hand, a torn bit) and fit again */
        const res = pts.map(p => Math.abs((p[0] - mx) * -uy + (p[1] - my) * ux)), cut = Math.max(1, median(res) * 2.5);
        const keep = pts.filter((p, i) => res[i] <= cut); if (keep.length === pts.length || keep.length < 6) break; pts = keep;
      }
      lines.push(line);
    }
    if (lines.some(l => !l)) return { q, fit: 0 };
    const out = [];
    for (let s = 0; s < 4; s++) {
      const A = lines[(s + 3) % 4], B = lines[s], det = A.ux * B.uy - A.uy * B.ux;
      if (Math.abs(det) < 1e-3) return { q, fit: 0 };
      const t = ((B.mx - A.mx) * B.uy - (B.my - A.my) * B.ux) / det;
      out.push([A.mx + A.ux * t, A.my + A.uy * t]);
    }
    /* refined corners must stay near the rough ones */
    const moved = Math.max(...out.map((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1])));
    return moved > diag * .12 ? { q, fit: .5 } : { q: out, fit: 1 };
  }
  function convex(q) { let sg = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4], z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (!sg) sg = Math.sign(z); else if (Math.sign(z) !== sg) return false; } return true; }
  function angles(q) { return q.map((b, i) => { const a = q[(i + 3) % 4], c = q[(i + 1) % 4], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.acos(clamp((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)), -1, 1)) * 180 / Math.PI; }); }

  /* ---------- 1. find the paper ---------- */
  /* Two independent guesses compete: straight edges (good when the paper and table are close in color, or the light is uneven)
     and the paper's color against the table (good when edges are busy). Each four-cornered candidate is scored on how much of its
     outline is a real edge, whether just outside it looks like the table, and how big it is. */
  function prep(img) {
    const sm = resize(img, 340), { w, h, data: d } = sm, N = w * h;
    const f = new Float32Array(N * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) { const i = (yy * w + xx) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      const o = (y * w + x) * 3; f[o] = r / n; f[o + 1] = g / n; f[o + 2] = b / n;
    }
    /* gradient strength and direction, from whichever channel changes most (catches white-on-gray and color-on-color) */
    const M = new Float32Array(N), A = new Float32Array(N);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      let bm = 0, bx = 0, by = 0;
      for (let c = 0; c < 3; c++) {
        const v = (dx, dy) => f[((y + dy) * w + x + dx) * 3 + c];
        const gx = (v(1, -1) + 2 * v(1, 0) + v(1, 1)) - (v(-1, -1) + 2 * v(-1, 0) + v(-1, 1));
        const gy = (v(-1, 1) + 2 * v(0, 1) + v(1, 1)) - (v(-1, -1) + 2 * v(0, -1) + v(1, -1));
        const m = gx * gx + gy * gy; if (m > bm) { bm = m; bx = gx; by = gy; }
      }
      M[y * w + x] = Math.sqrt(bm); A[y * w + x] = Math.atan2(by, bx);
    }
    /* the table: clusters of the photo's outer frame */
    const bw = Math.max(2, Math.round(Math.min(w, h) * .03)), bp = [];
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (x < bw || y < bw || x >= w - bw || y >= h - bw) { const o = (y * w + x) * 3; bp.push([f[o], f[o + 1], f[o + 2]]); }
    const K = Math.min(4, bp.length); let cs = []; for (let k = 0; k < K; k++) cs.push(bp[Math.floor(k * bp.length / K)].slice());
    for (let it = 0; it < 6; it++) { const acc = cs.map(() => [0, 0, 0, 0]); for (const p of bp) { let bk = 0, bd = Infinity; cs.forEach((c, k) => { const dd = dist(p[0], p[1], p[2], c); if (dd < bd) { bd = dd; bk = k; } }); const a = acc[bk]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; } cs = cs.map((c, k) => acc[k][3] ? [acc[k][0] / acc[k][3], acc[k][1] / acc[k][3], acc[k][2] / acc[k][3]] : c); }
    /* a sheet that runs off the frame puts paper on the border too: drop table colors that match the paper in the middle */
    const mid = [];
    for (let y = Math.round(h * .25); y < h * .75; y += 2) for (let x = Math.round(w * .25); x < w * .75; x += 2) { const o = (y * w + x) * 3; if (sat(f[o], f[o + 1], f[o + 2]) < .2) mid.push([f[o] + f[o + 1] + f[o + 2], o]); }
    let table = cs, paper = null;
    if (mid.length > 30) {
      mid.sort((a, b) => a[0] - b[0]); const top = mid.slice(Math.floor(mid.length * .7));
      paper = [0, 1, 2].map(c => median(top.map(t => f[t[1] + c])));
      const keep = cs.filter(c => dist(c[0], c[1], c[2], paper) > 32);
      if (keep.length) table = keep;
    }
    /* a scan, or a photo taken so close the paper fills it: the frame itself is paper */
    let bpap = 0, bn = 0;
    if (paper) for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (x < bw || y < bw || x >= w - bw || y >= h - bw) { const o = (y * w + x) * 3; bn++; if (f[o] + f[o + 1] + f[o + 2] > 3 * 205 && sat(f[o], f[o + 1], f[o + 2]) < .14 && dist(f[o], f[o + 1], f[o + 2], paper) < 28) bpap++; }
    const ms = []; for (let i = 0; i < N; i += 3) ms.push(M[i]); ms.sort((a, b) => a - b);
    const thr = Math.max(40, ms[Math.floor(ms.length * .86)]);
    return { sm, w, h, N, f, M, A, table, paper, thr, framePaper: bn ? bpap / bn : 0 };
  }
  /* is this color like the table? compares tint and allows the light to vary by about a third */
  function tableLike(P, r, g, b) {
    const s = r + g + b + 1; let best = 9;
    for (const c of P.table) { const t = c[0] + c[1] + c[2] + 1, chroma = Math.hypot(r / s - c[0] / t, g / s - c[1] / t) * 3, lr = Math.abs(Math.log(s / t)); const dd = chroma * 4 + Math.max(0, lr - .07) * 3; if (dd < best) best = dd; }
    return best; /* about 0 = same as the table, above 1 = clearly not */
  }
  function houghQuads(P) {
    const { w, h, N, M, A } = P, diag = Math.hypot(w, h);
    /* strong edges, thinned along the gradient */
    const thr = P.thr;
    const TH = 180, RH = Math.ceil(diag) * 2 + 1, acc = new Float32Array(TH * RH), cosT = [], sinT = [];
    for (let t = 0; t < TH; t++) { cosT.push(Math.cos(t * Math.PI / TH)); sinT.push(Math.sin(t * Math.PI / TH)); }
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
      const i = y * w + x, m = M[i]; if (m < thr) continue;
      const a = A[i], dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
      if (M[i + dy * w + dx] > m || M[i - dy * w - dx] > m) continue;
      let t0 = Math.round(((a % Math.PI) + Math.PI) % Math.PI / Math.PI * TH);
      for (let k = -6; k <= 6; k++) { const t = ((t0 + k) % TH + TH) % TH, r = Math.round(x * cosT[t] + y * sinT[t] + diag); acc[t * RH + r] += Math.min(m, thr * 3) / thr; }
    }
    /* peaks */
    const peaks = [], minV = Math.min(w, h) * .1;
    for (let t = 0; t < TH; t++) for (let r = 2; r < RH - 2; r++) {
      const v = acc[t * RH + r]; if (v < minV) continue; let isMax = true;
      for (let dt = -3; dt <= 3 && isMax; dt++) for (let dr = -4; dr <= 4; dr++) { if (!dt && !dr) continue; const tt = (t + dt + TH) % TH, rr = r + dr; if (rr < 0 || rr >= RH) continue; if (acc[tt * RH + rr] > v) { isMax = false; break; } }
      if (isMax) peaks.push({ t, r: r - diag, v, th: t * Math.PI / TH });
    }
    peaks.sort((a, b) => b.v - a.v);
    const lines = peaks.slice(0, 40); P.lines = lines;
    /* the photo's own edges, for a sheet that runs off the frame */
    lines.push({ th: 0, r: 0, v: 0 }, { th: 0, r: w - 1, v: 0 }, { th: Math.PI / 2, r: 0, v: 0 }, { th: Math.PI / 2, r: h - 1, v: 0 });
    if (lines.length < 4) return [];
    const angd = (a, b) => { let d = Math.abs(a - b) % Math.PI; return Math.min(d, Math.PI - d); };
    const base = lines[0].th, pick = fam => fam.filter(l => l.v).slice(0, 16).concat(fam.filter(l => !l.v)), famA = pick(lines.filter(l => angd(l.th, base) < .6)), famB = pick(lines.filter(l => angd(l.th, base + Math.PI / 2) < .6));
    const meet = (l1, l2) => { const a1 = Math.cos(l1.th), b1 = Math.sin(l1.th), a2 = Math.cos(l2.th), b2 = Math.sin(l2.th), det = a1 * b2 - a2 * b1; if (Math.abs(det) < 1e-6) return null; return [(l1.r * b2 - l2.r * b1) / det, (a1 * l2.r - a2 * l1.r) / det]; };
    const out = [];
    for (let i = 0; i < famA.length; i++) for (let j = i + 1; j < famA.length; j++) for (let k = 0; k < famB.length; k++) for (let l = k + 1; l < famB.length; l++) {
      const c = [meet(famA[i], famB[k]), meet(famB[k], famA[j]), meet(famA[j], famB[l]), meet(famB[l], famA[i])];
      if (c.some(p => !p || p[0] < -w * .25 || p[1] < -h * .25 || p[0] > w * 1.25 || p[1] > h * 1.25)) continue;
      out.push(order(c));
    }
    return out;
  }
  function colorQuad(P) {
    const { w, h, N, f } = P, diag = Math.hypot(w, h);
    /* paper: not like the table, and brighter or plainer than the art; holes (the drawing) are filled after */
    let m = new Uint8Array(N);
    for (let i = 0; i < N; i++) m[i] = tableLike(P, f[i * 3], f[i * 3 + 1], f[i * 3 + 2]) > .7 ? 1 : 0;
    m = morph(morph(m, w, h, 2, false), w, h, 2, true);
    const { lab, comps } = components(m, w, h);
    let best = null, bs = -1;
    for (const c of comps) { if (c.n < N * .04) continue; const dc = Math.hypot(c.cx - w / 2, c.cy - h / 2) / diag, s = c.n * (1 - dc * 1.5); if (s > bs) { bs = s; best = c; } }
    if (!best) return null;
    let pm = new Uint8Array(N); for (let i = 0; i < N; i++) pm[i] = lab[i] === best.id ? 1 : 0;
    pm = fillHoles(pm, w, h);
    const edge = []; let pa = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!pm[i]) continue; pa++; if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !pm[i - 1] || !pm[i + 1] || !pm[i - w] || !pm[i + w]) edge.push([x + .5, y + .5]); }
    if (pa > N * .97) return null;
    const H = hull(edge); let Hs = H; if (H.length > 60) { const st = H.length / 60; Hs = []; for (let i = 0; i < H.length; i += st) Hs.push(H[Math.floor(i)]); }
    let q = maxQuad(Hs); if (!q) return null; q = order(q);
    return order(refine(q, edge, diag).q);
  }
  /* how well a four-cornered shape matches a sheet of paper in this photo */
  function score(P, q) {
    const { w, h, M, A, f } = P, N = w * h;
    if (!convex(q)) return null;
    const ar = area(q) / N; if (ar < .07 || ar > 1.6) return null;
    const ang = angles(q); if (ang.some(a => Math.abs(a - 90) > 40)) return null;
    /* paper-shaped: no long thin strips (an arm, a ruler, a table edge) */
    const Ls = [0, 1, 2, 3].map(i => Math.hypot(q[(i + 1) % 4][0] - q[i][0], q[(i + 1) % 4][1] - q[i][1])), asp = Math.max(Ls[0] + Ls[2], Ls[1] + Ls[3]) / Math.min(Ls[0] + Ls[2], Ls[1] + Ls[3]);
    if (asp > 2.3) return null;
    const thr = P.thr * .7;
    const cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4;
    let sides = [], brightIn = 0, brightN = 0;
    for (let s = 0; s < 4; s++) {
      const a = q[s], b = q[(s + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      if (nx * ((a[0] + b[0]) / 2 - cx) + ny * ((a[1] + b[1]) / 2 - cy) < 0) { nx = -nx; ny = -ny; } /* point outward */
      let hit = 0, n = 0;
      for (let k = 1; k < 32; k++) {
        const t = .06 + .88 * k / 32, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        n++;
        if (x < 2 || y < 2 || x > w - 3 || y > h - 3) { /* on the frame's own edge: counts only if the paper really runs off here */
          const xx = clamp(Math.round(x - nx * 4), 0, w - 1), yy = clamp(Math.round(y - ny * 4), 0, h - 1), o = (yy * w + xx) * 3;
          if (tableLike(P, f[o], f[o + 1], f[o + 2]) > .6) hit += .8; continue; }
        /* a real edge here, running along the side, with different color on the two sides */
        let ok = false;
        for (let o = -2; o <= 2 && !ok; o++) {
          const xx = Math.round(x + nx * o), yy = Math.round(y + ny * o); if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const i = yy * w + xx; if (M[i] < thr) continue;
          if (Math.abs(Math.cos(A[i]) * nx + Math.sin(A[i]) * ny) > .8) ok = true;
        }
        if (!ok) continue;
        const ox = Math.round(x + nx * 4), oy = Math.round(y + ny * 4), ix = Math.round(x - nx * 4), iy = Math.round(y - ny * 4);
        if (ox < 0 || oy < 0 || ox >= w || oy >= h || ix < 0 || iy < 0 || ix >= w || iy >= h) { hit++; continue; }
        const o = (oy * w + ox) * 3, i2 = (iy * w + ix) * 3;
        if (dist(f[o], f[o + 1], f[o + 2], [f[i2], f[i2 + 1], f[i2 + 2]]) > 18) { hit++; brightIn += (f[i2] + f[i2 + 1] + f[i2 + 2]) > (f[o] + f[o + 1] + f[o + 2]) ? 1 : 0; brightN++; }
      }
      sides.push(hit / n);
    }
    const minSide = Math.min(...sides), support = sides.reduce((a, b) => a + b) / 4;
    if (minSide < .3) return null;
    /* hands inside count against it */
    let sk = 0, inN = 0;
    /* only the outer ring: hands come in from the edge, faces in the drawing sit inside */
    for (let gy = 1; gy < 14; gy++) for (let gx = 1; gx < 14; gx++) {
      if (gx > 2 && gx < 12 && gy > 2 && gy < 12) continue;
      const u = gx / 14, v = gy / 14, x = Math.round((q[0][0] * (1 - u) + q[1][0] * u) * (1 - v) + (q[3][0] * (1 - u) + q[2][0] * u) * v), y = Math.round((q[0][1] * (1 - u) + q[1][1] * u) * (1 - v) + (q[3][1] * (1 - u) + q[2][1] * u) * v);
      if (x < 0 || y < 0 || x >= w || y >= h) continue; const o = (y * w + x) * 3; inN++; if (skin(f[o], f[o + 1], f[o + 2])) sk++;
    }
    const inSkin = inN ? sk / inN : 0, brighter = brightN ? brightIn / brightN : .5;
    /* paper is usually the brighter side of its own edge */
    return { support, minSide, inSkin, brighter, area: ar, s: Math.pow(support, 2) * Math.pow(ar, .5) * Math.pow(1 - Math.min(1, inSkin * 2), 2) * (.6 + .4 * brighter) };
  }
  /* is quad b inside quad a (allowing a little slack)? */
  function contains(a, b) {
    const cx = a.reduce((s, p) => s + p[0], 0) / 4, cy = a.reduce((s, p) => s + p[1], 0) / 4, A = a.map(p => [cx + (p[0] - cx) * 1.03, cy + (p[1] - cy) * 1.03]);
    const inside = (p) => { let sg = 0; for (let i = 0; i < 4; i++) { const u = A[i], v = A[(i + 1) % 4], z = (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]); if (!sg) sg = Math.sign(z); else if (Math.sign(z) !== sg) return false; } return true; };
    return b.every(inside);
  }
  function detect(img) {
    const P = prep(img), { w, h, sm } = P;
    const full = [[0, 0], [img.w - 1, 0], [img.w - 1, img.h - 1], [0, img.h - 1]];
    if (P.framePaper > .85) return { quad: full, conf: .9, why: "fills-frame", from: "frame" };
    const cands = houghQuads(P).map(q => ({ q, from: "edges" }));
    const cq = colorQuad(P); if (cq) cands.push({ q: cq, from: "color" });
    let best = null; const ok = [];
    for (const c of cands) { const sc = score(P, c.q); if (sc) { c.sc = sc; ok.push(c); if (!best || sc.s > best.sc.s) best = c; } }
    /* the paper is the outermost well-edged shape: the drawing's own border or a line of text inside it can score as well */
    if (best) for (const c of ok) if (c.sc.support >= best.sc.support * .85 && c.sc.minSide >= .5 && c.sc.inSkin < .08 && c.sc.area > best.sc.area * 1.08 && contains(c.q, best.q)) best = c;
    /* push each side out to a farther straight edge when that edge is just as real: a drawing's border, a line of text
       or a fold can stand in for the paper's edge */
    if (best && P.lines) {
      const lineOf = (a, b) => { const th = Math.atan2(b[0] - a[0], -(b[1] - a[1])); return { th, r: a[0] * Math.cos(th) + a[1] * Math.sin(th) }; };
      const meet = (l1, l2) => { const a1 = Math.cos(l1.th), b1 = Math.sin(l1.th), a2 = Math.cos(l2.th), b2 = Math.sin(l2.th), det = a1 * b2 - a2 * b1; if (Math.abs(det) < 1e-6) return null; return [(l1.r * b2 - l2.r * b1) / det, (a1 * l2.r - a2 * l1.r) / det]; };
      const angd = (a, b) => { let d = Math.abs(a - b) % Math.PI; return Math.min(d, Math.PI - d); };
      for (let round = 0; round < 4; round++) {
        let grew = false;
        for (let sd = 0; sd < 4; sd++) {
          const q = best.q, ls = [0, 1, 2, 3].map(i => lineOf(q[i], q[(i + 1) % 4])), cx = q.reduce((t, p) => t + p[0], 0) / 4, cy = q.reduce((t, p) => t + p[1], 0) / 4;
          const dOf = l => Math.abs(cx * Math.cos(l.th) + cy * Math.sin(l.th) - l.r), cur = dOf(ls[sd]);
          for (const L of P.lines) {
            if (angd(L.th, ls[sd].th) > .3 || dOf(L) < cur * 1.06) continue;
            const nl = ls.slice(); nl[sd] = L;
            const c = [meet(nl[3], nl[0]), meet(nl[0], nl[1]), meet(nl[1], nl[2]), meet(nl[2], nl[3])];
            if (c.some(p => !p || p[0] < -w * .25 || p[1] < -h * .25 || p[0] > w * 1.25 || p[1] > h * 1.25)) continue;
            const nq = order(c), sc = score(P, nq);
            if (sc && sc.support >= best.sc.support * .85 && sc.minSide >= .5 && sc.inSkin < .12 && sc.area > best.sc.area * 1.05) { best = { q: nq, sc, from: best.from + "+grown" }; grew = true; break; }
          }
        }
        if (!grew) break;
      }
    }
    /* last, snap each side onto the edge pixels along it (a straight-line fit), for corners accurate to a pixel */
    if (best) {
      const q = best.q, { M, A } = P, lines = [];
      const cx = q.reduce((t, p) => t + p[0], 0) / 4, cy = q.reduce((t, p) => t + p[1], 0) / 4;
      for (let sd = 0; sd < 4; sd++) {
        const a = q[sd], b = q[(sd + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy, ny = ux, pts = [];
        for (let t = L * .08; t < L * .92; t += .5) for (let o = -4; o <= 4; o++) {
          const x = Math.round(a[0] + ux * t + nx * o), y = Math.round(a[1] + uy * t + ny * o); if (x < 1 || y < 1 || x > w - 2 || y > h - 2) continue;
          const i = y * w + x; if (M[i] < P.thr * .7 || Math.abs(Math.cos(A[i]) * nx + Math.sin(A[i]) * ny) < .85) continue;
          pts.push([x, y, M[i]]);
        }
        let line = null;
        if (pts.length > L * .4) {
          /* weighted total least squares, twice, dropping far points */
          let use = pts;
          for (let it = 0; it < 2; it++) {
            let sw = 0, mx = 0, my = 0; for (const p of use) { sw += p[2]; mx += p[0] * p[2]; my += p[1] * p[2]; } mx /= sw; my /= sw;
            let sxx = 0, syy = 0, sxy = 0; for (const p of use) { const u = p[0] - mx, v = p[1] - my; sxx += p[2] * u * u; syy += p[2] * v * v; sxy += p[2] * u * v; }
            const th = .5 * Math.atan2(2 * sxy, sxx - syy); line = { mx, my, ux: Math.cos(th), uy: Math.sin(th) };
            use = pts.filter(p => Math.abs((p[0] - mx) * -line.uy + (p[1] - my) * line.ux) < 1.6); if (use.length < 10) break;
          }
        }
        lines.push(line || { mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2, ux, uy });
      }
      const out = [];
      for (let sd = 0; sd < 4; sd++) {
        const A1 = lines[(sd + 3) % 4], B1 = lines[sd], det = A1.ux * B1.uy - A1.uy * B1.ux;
        if (Math.abs(det) < 1e-3) { out.length = 0; break; }
        const t = ((B1.mx - A1.mx) * B1.uy - (B1.my - A1.my) * B1.ux) / det; out.push([A1.mx + A1.ux * t, A1.my + A1.uy * t]);
      }
      if (out.length === 4 && Math.max(...out.map((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1]))) < Math.hypot(w, h) * .04) {
        const sc = score(P, out); if (sc && sc.s >= best.sc.s * .9) best = { q: out, sc, from: best.from + "+snapped" };
      }
    }
    if (typeof process !== "undefined" && process.env && process.env.AFX_DEBUG) console.log(ok.sort((a, b) => b.sc.s - a.sc.s).slice(0, 8).map(c => c.from + " " + JSON.stringify(c.sc) + " " + JSON.stringify(c.q.map(p => p.map(Math.round)))).join("\n"));
    if (!best) return { quad: full, conf: 0, why: "no-paper" };
    const { support, minSide } = best.sc;
    let conf = clamp((support - .45) / .3, 0, 1) * clamp((minSide - .3) / .25, .4, 1);
    conf = Math.round(conf * 100) / 100;
    const S = 1 / sm.s, quad = best.q.map(p => [p[0] * S, p[1] * S]);
    return { quad, conf, why: conf > .55 ? "ok" : "unsure", from: best.from, support: +support.toFixed(2) };
  }

  /* ---------- 2. straighten ---------- */
  function homography(src, dst) {
    /* maps dst (output rectangle) -> src (photo) */
    const A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = dst[i], [u, v] = src[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    for (let c = 0; c < 8; c++) {
      let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]];[b[c], b[p]] = [b[p], b[c]];
      for (let r = 0; r < 8; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let k2 = c; k2 < 8; k2++) A[r][k2] -= k * A[c][k2]; b[r] -= k * b[c]; }
    }
    const h = b.map((v, i) => v / A[i][i]); h.push(1); return h;
  }
  const RATIOS = [11 / 8.5, 12 / 9, 1.414, 18 / 12, 1, 14 / 11];
  function outSize(q, maxSide) {
    const L = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const wd = (L(q[0], q[1]) + L(q[3], q[2])) / 2, ht = (L(q[0], q[3]) + L(q[1], q[2])) / 2;
    let r = Math.max(wd, ht) / Math.min(wd, ht);
    /* snap to a real paper shape when it is close: perspective makes the measured shape a little off */
    for (const R of RATIOS) if (Math.abs(r - R) / R < .07) { r = R; break; }
    const big = Math.min(maxSide, Math.max(wd, ht) * 1.15);
    return wd >= ht ? [Math.round(big), Math.round(big / r)] : [Math.round(big / r), Math.round(big)];
  }
  function warp(img, quad, maxSide, inset) {
    inset = inset == null ? .012 : inset;
    const [w, h] = outSize(quad, maxSide), ix = w * inset, iy = h * inset;
    const H = homography(quad, [[-ix, -iy], [w - 1 + ix, -iy], [w - 1 + ix, h - 1 + iy], [-ix, h - 1 + iy]]);
    const out = new Uint8ClampedArray(w * h * 4), s = img.data, W = img.w, Hh = img.h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const z = H[6] * x + H[7] * y + 1, u = (H[0] * x + H[1] * y + H[2]) / z, v = (H[3] * x + H[4] * y + H[5]) / z;
      const o = (y * w + x) * 4;
      /* the part of a sheet that ran off the photo: leave it blank paper */
      if (u < -.5 || v < -.5 || u > W - .5 || v > Hh - .5) { out[o] = out[o + 1] = out[o + 2] = 0; out[o + 3] = 0; continue; }
      const x0 = clamp(Math.floor(u), 0, W - 2), y0 = clamp(Math.floor(v), 0, Hh - 2), fx = clamp(u - x0, 0, 1), fy = clamp(v - y0, 0, 1);
      const i00 = (y0 * W + x0) * 4, i10 = i00 + 4, i01 = i00 + W * 4, i11 = i01 + 4;
      for (let c = 0; c < 3; c++) out[o + c] = (s[i00 + c] * (1 - fx) + s[i10 + c] * fx) * (1 - fy) + (s[i01 + c] * (1 - fx) + s[i11 + c] * fx) * fy;
      out[o + 3] = 255;
    }
    return { data: out, w, h, H };
  }

  /* ---------- 3. take a hand back out ---------- */
  /* Only skin that reaches in from outside the sheet counts as a hand, so a peach crayon at the edge stays. */
  function removeHand(out, img, quad) {
    const { w, h, data: d, H } = out, mark = new Uint8Array(w * h), st = new Int32Array(w * h); let sp = 0, seeds = 0;
    const at = (x, y) => { const z = H[6] * x + H[7] * y + 1; return [(H[0] * x + H[1] * y + H[2]) / z, (H[3] * x + H[4] * y + H[5]) / z]; };
    const srcSkin = (u, v) => { u = Math.round(u); v = Math.round(v); if (u < 0 || v < 0 || u >= img.w || v >= img.h) return false; const i = (v * img.w + u) * 4; return skin(img.data[i], img.data[i + 1], img.data[i + 2]); };
    const cx = w / 2, cy = h / 2, step = Math.max(1, Math.round(Math.min(w, h) / 300));
    const border = [];
    for (let x = 0; x < w; x += step) { border.push([x, 0]); border.push([x, h - 1]); }
    for (let y = 0; y < h; y += step) { border.push([0, y]); border.push([w - 1, y]); }
    for (const [x, y] of border) {
      const i = y * w + x; if (mark[i] || !skin(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) continue;
      /* look a little way outside the sheet, along the line from the middle */
      const ox = x + (x - cx) * .06, oy = y + (y - cy) * .06, [u, v] = at(ox, oy);
      if (!srcSkin(u, v)) continue;
      mark[i] = 1; st[sp++] = i; seeds++;
    }
    if (!seeds) return 0;
    let n = 0;
    while (sp) {
      const p = st[--sp], x = p % w, y = (p / w) | 0; n++;
      const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
      for (const q of nb) if (q >= 0 && !mark[q] && skin(d[q * 4], d[q * 4 + 1], d[q * 4 + 2])) { mark[q] = 1; st[sp++] = q; }
    }
    /* too big to be a few fingers: it is probably the art itself, leave it */
    if (n > w * h * .2 || n < w * h * .0008) return 0;
    /* grow a little to catch the soft edge and shadow of the fingers, then paint with nearby paper */
    let m = morph(mark, w, h, Math.max(3, Math.round(Math.min(w, h) * .012)), true);
    inpaint(out, m);
    return n / (w * h);
  }
  /* fill a hole from its edges inward, so the art and the paper around a removed finger close over it */
  function inpaint(img, m) {
    const { data: d, w, h } = img; let front = [];
    for (let i = 0; i < w * h; i++) if (m[i]) { const x = i % w, y = (i / w) | 0; if ((x > 0 && !m[i - 1]) || (x < w - 1 && !m[i + 1]) || (y > 0 && !m[i - w]) || (y < h - 1 && !m[i + w])) front.push(i); }
    const hole = m.slice();
    while (front.length) {
      const next = [], done = [], inQ = new Uint8Array(w * h);
      for (const i of front) {
        if (!hole[i]) continue; const x = i % w, y = (i / w) | 0; let r = 0, g = 0, b = 0, n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (hole[j] || !d[j * 4 + 3]) continue; r += d[j * 4]; g += d[j * 4 + 1]; b += d[j * 4 + 2]; n++; }
        if (n) { d[i * 4] = r / n; d[i * 4 + 1] = g / n; d[i * 4 + 2] = b / n; done.push(i); }
      }
      for (const i of done) hole[i] = 0;
      for (const i of done) { const x = i % w, y = (i / w) | 0; for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && hole[j] && !inQ[j]) { inQ[j] = 1; next.push(j); } }
      if (!done.length) break; front = next;
    }
  }
  function paperColor(img, skip) {
    const { data: d, w, h } = img, r = [], g = [], b = [];
    for (let i = 0; i < w * h; i += 7) { if (skip && skip[i] || !d[i * 4 + 3]) continue; const R = d[i * 4], G = d[i * 4 + 1], B = d[i * 4 + 2]; if (sat(R, G, B) < .2) { r.push(R); g.push(G); b.push(B); } }
    const top = a => { a.sort((x, y) => x - y); return a.length ? a[Math.floor(a.length * .8)] : 235; };
    return [top(r), top(g), top(b)];
  }

  /* ---------- 4. even light, white paper, true colors ---------- */
  /* Is this a white sheet? Counts the pixels that could be bare white paper (no color, and at least half as bright as the brightest marks,
     so a shadow still counts), on the whole sheet and along its edge. Chalk stars on black paper or white dabs on a painted sky are too few. */
  function whiteSheet(img) {
    const { data: d, w, h } = img, L = [], S = [], E = [], m = Math.min(w, h) * .05, st = Math.max(1, Math.round(Math.min(w, h) / 260));
    for (let y = 0; y < h; y += st) for (let x = 0; x < w; x += st) { const i = (y * w + x) * 4; if (!d[i + 3]) continue;
      L.push(.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]); S.push(sat(d[i], d[i + 1], d[i + 2])); E.push(x < m || y < m || x > w - m || y > h - m); }
    if (!L.length) return true;
    const ref = Float32Array.from(L).sort()[Math.floor(L.length * .97)] * .5; let n = 0, en = 0, e = 0;
    L.forEach((v, i) => { const b = v > ref && S[i] < .22; if (b) n++; if (E[i]) { en++; if (b) e++; } });
    return n / L.length > .32 || n / L.length > .12 && en && e / en > .5;
  }
  /* a black, colored or fully painted sheet: only the exposure is set, one amount for the whole sheet, so its paper and its colors stay */
  function keepSheet(img) {
    const { data: d, w, h } = img, hi = [], lo = [], N = w * h; let r = [], g = [], b = [];
    for (let i = 0; i < N; i += 13) { const o = i * 4; if (!d[o + 3]) continue; hi.push(Math.max(d[o], d[o + 1], d[o + 2])); lo.push(.299 * d[o] + .587 * d[o + 1] + .114 * d[o + 2]); r.push(d[o]); g.push(d[o + 1]); b.push(d[o + 2]); }
    if (!hi.length) return img;
    hi.sort((x, y) => x - y); lo.sort((x, y) => x - y);
    const black = Math.min(24, lo[Math.floor(lo.length * .005)] * .7), k = clamp(248 / Math.max(1, hi[Math.floor(hi.length * .995)] - black), 1, 1.5), pc = [median(r), median(g), median(b)];
    for (let i = 0; i < N * 4; i += 4) for (let c = 0; c < 3; c++) d[i + c] = ((d[i + 3] ? d[i + c] : pc[c]) - black) * k;
    for (let i = 3; i < N * 4; i += 4) d[i] = 255;
    return img;
  }
  function light(img) {
    const { data: d, w, h } = img, G = 24, gw = Math.ceil(w / G), gh = Math.ceil(h / G);
    /* the brightness of the bare paper in each patch: shadows, fold shading and phone shade all show up here */
    const cell = new Float32Array(gw * gh).fill(-1), lum = (i) => .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
    let all = [];
    for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) {
      const v = [];
      for (let y = cy * G; y < Math.min(h, cy * G + G); y += 2) for (let x = cx * G; x < Math.min(w, cx * G + G); x += 2) { const i = (y * w + x) * 4; if (d[i + 3] && sat(d[i], d[i + 1], d[i + 2]) < .22) v.push(lum(i)); }
      if (v.length > G * G / 4 * .15) { v.sort((a, b) => a - b); cell[cy * gw + cx] = v[Math.floor(v.length * .9)]; all.push(cell[cy * gw + cx]); }
    }
    if (all.length < 4) return img;
    /* patches that are all crayon: borrow from neighbors, then reject patches that read darker than the paper around them */
    const med = median(all);
    for (let i = 0; i < cell.length; i++) if (cell[i] >= 0 && cell[i] < med * .55) cell[i] = -1;
    for (let pass = 0; pass < gw + gh; pass++) {
      let left = 0;
      for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) {
        const i = cy * gw + cx; if (cell[i] >= 0) continue;
        let s = 0, n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= gw || y >= gh) continue; const v = cell[y * gw + x]; if (v >= 0) { s += v; n++; } }
        if (n) cell[i] = -2 - s / n; else left++;
      }
      for (let i = 0; i < cell.length; i++) if (cell[i] <= -2) cell[i] = -2 - cell[i];
      if (!left) break;
    }
    for (let i = 0; i < cell.length; i++) if (cell[i] < 0) cell[i] = med;
    /* smooth the light map: light changes slowly; a sharp drop is a crayon area, not a shadow */
    let sm = cell;
    for (let k = 0; k < 3; k++) { const t = new Float32Array(sm.length); for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) { let s = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= gw || y >= gh) continue; s += sm[y * gw + x]; n++; } t[cy * gw + cx] = s / n; } sm = t; }
    /* paper tint: neutral when the paper is white-ish, kept when it is construction paper */
    const pc = paperColor(img), ps = sat(...pc), wb = ps < .16 ? pc.map(v => (pc[0] + pc[1] + pc[2]) / 3 / Math.max(30, v)) : [1, 1, 1];
    const target = ps < .16 ? 250 : Math.min(245, (pc[0] + pc[1] + pc[2]) / 3 * 1.08);
    for (let y = 0; y < h; y++) {
      const gy = clamp((y - G / 2) / G, 0, gh - 1), y0 = Math.floor(gy), y1 = Math.min(gh - 1, y0 + 1), fy = gy - y0;
      for (let x = 0; x < w; x++) {
        const gx = clamp((x - G / 2) / G, 0, gw - 1), x0 = Math.floor(gx), x1 = Math.min(gw - 1, x0 + 1), fx = gx - x0;
        const L = (sm[y0 * gw + x0] * (1 - fx) + sm[y0 * gw + x1] * fx) * (1 - fy) + (sm[y1 * gw + x0] * (1 - fx) + sm[y1 * gw + x1] * fx) * fy;
        const k = target / Math.max(40, L), i = (y * w + x) * 4;
        for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * k * wb[c];
      }
    }
    /* deepen the darkest marks a little and give crayon its color back after the phone washed it out */
    const ls = []; for (let i = 0; i < w * h; i += 13) if (d[i * 4 + 3]) ls.push(lum(i * 4)); ls.sort((a, b) => a - b);
    const lo = Math.min(60, ls[Math.floor(ls.length * .005)]), span = 255 - lo;
    for (let i = 0; i < w * h * 4; i += 4) {
      let r = (d[i] - lo) * 255 / span, g = (d[i + 1] - lo) * 255 / span, b = (d[i + 2] - lo) * 255 / span;
      const y = .299 * r + .587 * g + .114 * b, k = 1.12;
      r = y + (r - y) * k; g = y + (g - y) * k; b = y + (b - y) * k;
      /* plain light gray (a crease, the soft shade at the paper's edge) eases into clean white; pencil and color stay */
      if (ps < .16) { const L2 = .299 * r + .587 * g + .114 * b, sa = sat(clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255));
        if (sa < .14 && L2 > 188) { const t = clamp((L2 - 188) / 42, 0, 1) * (1 - sa / .14 * .5); r += (255 - r) * t; g += (255 - g) * t; b += (255 - b) * t; } }
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
      if (!d[i + 3]) { d[i] = d[i + 1] = d[i + 2] = ps < .16 ? 255 : target; d[i + 3] = 255; }
    }
    return img;
  }

  /* ---------- 5. fold lines ---------- */
  /* A fold leaves a thin, faint line straight across the page. Rows and columns where most pixels are a little darker than
     the pixels 3 above and below get those pixels lifted to their neighbors. Pencil lines are much darker and stay. */
  function creases(img) {
    const { data: d, w, h } = img, lum = new Float32Array(w * h), ok = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; lum[i] = .299 * r + .587 * g + .114 * b; ok[i] = sat(r, g, b) < .35 && lum[i] > 110 ? 1 : 0; }
    let fixed = 0;
    for (const vert of [false, true]) {
      const n = vert ? w : h, len = vert ? h : w, at = (line, k) => vert ? k * w + line : line * w + k;
      for (let line = 5; line < n - 5; line++) {
        let hit = 0, seen = 0;
        for (let k = 0; k < len; k += 2) { const i = at(line, k); if (!ok[i]) continue; seen++; const a = lum[at(line - 4, k)], b = lum[at(line + 4, k)], c = lum[i], m = Math.min(a, b); if (m - c > 6 && m - c < 115) hit++; }
        if (seen < len * .25 || hit < len / 2 * .4) continue;
        for (let k = 0; k < len; k++) {
          const i = at(line, k); if (!ok[i]) continue; const a = at(line - 4, k), b = at(line + 4, k), m = Math.min(lum[a], lum[b]);
          if (m - lum[i] > 4 && m - lum[i] < 120) { for (let c = 0; c < 3; c++) d[i * 4 + c] = (d[a * 4 + c] + d[b * 4 + c]) / 2; fixed++; }
        }
      }
    }
    return fixed;
  }

  /* ---------- all together ---------- */
  function fix(img, opt) {
    opt = opt || {};
    const det = opt.quad ? { quad: opt.quad, conf: 1, why: "parent" } : detect(img);
    const out = warp(img, det.quad, opt.maxSide || 1600, det.why === "fills-frame" || det.conf === 0 && !opt.quad ? 0 : opt.inset);
    const hand = opt.keepHands ? 0 : removeHand(out, img, det.quad);
    const white = whiteSheet(out);
    if (white) { light(out); creases(out); } else keepSheet(out);
    return { data: out.data, w: out.w, h: out.h, quad: det.quad, conf: det.conf, why: det.why, hand, white };
  }

  /* ---------- browser helpers ---------- */
  function fromCanvas(cv) { const cx = cv.getContext("2d", { willReadFrequently: true }); const id = cx.getImageData(0, 0, cv.width, cv.height); return { data: id.data, w: cv.width, h: cv.height }; }
  function toCanvas(r) { const cv = document.createElement("canvas"); cv.width = r.w; cv.height = r.h; const id = new ImageData(new Uint8ClampedArray(r.data.buffer || r.data), r.w, r.h); cv.getContext("2d").putImageData(id, 0, 0); return cv; }
  async function loadFile(file, maxSide) {
    const bm = await createImageBitmap(file), s = Math.min(1, (maxSide || 2400) / Math.max(bm.width, bm.height));
    const cv = document.createElement("canvas"); cv.width = Math.round(bm.width * s); cv.height = Math.round(bm.height * s);
    cv.getContext("2d").drawImage(bm, 0, 0, cv.width, cv.height); const W = bm.width, H = bm.height; if (bm.close) bm.close();
    return { cv, W, H };
  }
  const api = { _prep: prep, _score: score, _hough: houghQuads, detect, warp, removeHand, whiteSheet, light, keepSheet, creases, fix, outSize, homography, fromCanvas, toCanvas, loadFile, skin };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HHArtFix = api;
})(typeof window !== "undefined" ? window : globalThis);
