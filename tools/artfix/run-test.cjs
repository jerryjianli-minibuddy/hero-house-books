/* Scores assets/artfix.js on photos from make-test-photos.py: how often it finds the sheet (overlap with the true outline over 96%).
   Needs: npm i jpeg-js. Run: node tools/artfix/run-test.cjs <dir made by make-test-photos.py> */
const fs = require('fs'), path = require('path'), jpeg = require('jpeg-js'), AF = require('../../assets/artfix.js');
const dir = process.argv[2], truth = JSON.parse(fs.readFileSync(path.join(dir, 'truth.json')));
const inside = (q, x, y) => { let sg = 0; for (let i = 0; i < 4; i++) { const u = q[i], v = q[(i + 1) % 4], z = (v[0] - u[0]) * (y - u[1]) - (v[1] - u[1]) * (x - u[0]); if (!sg) sg = Math.sign(z); else if (Math.sign(z) !== sg) return false; } return true; };
let ok = 0, n = 0;
for (const f of Object.keys(truth)) {
  const raw = jpeg.decode(fs.readFileSync(path.join(dir, f)), { useTArray: true }), img = { data: raw.data, w: raw.width, h: raw.height };
  const r = AF.detect(img), T = truth[f].corners; let I = 0, U = 0;
  for (let y = 0; y < img.h; y += 6) for (let x = 0; x < img.w; x += 6) { const a = inside(T, x, y), b = inside(r.quad, x, y); if (a && b) I++; if (a || b) U++; }
  const iou = I / U; n++; if (iou > .96) ok++; else console.log(f, JSON.stringify(truth[f]).slice(0, 90), 'overlap', (iou * 100).toFixed(1) + '%', 'sure', r.conf);
}
console.log(`found the paper in ${ok} of ${n}`);
