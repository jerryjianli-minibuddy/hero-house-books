"""Makes realistic messy phone photos of kids' drawings, with the true paper corners, to test assets/artfix.js.
Each photo: a drawing on letter paper, tilted and in perspective, on a table or fridge, with uneven light,
sometimes a fold, a phone shadow, a hand holding the edge, blur, noise and JPEG.
Run: python3 tools/artfix/make-test-photos.py OUTDIR   (writes NN.jpg and truth.json)"""
import json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
ART = ['assets/books/in-my-words/draw-bear.webp', 'assets/books/in-my-words/draw-chicken.webp', 'assets/books/in-my-words/draw-moon.webp',
       'assets/books/in-my-words/draw-work.webp', 'assets/books/two-sides/draw-sunset.webp', 'assets/books/two-sides/draw-ketchup.webp']

def paper(art, rng, colored=False):
    W, H = 850, 1100
    base = (235, 205, 120) if colored else tuple(int(v) for v in rng.integers(238, 252, 3))
    p = Image.new('RGB', (W, H), base)
    a = Image.open(os.path.join(R, art)).convert('RGB')
    if colored:  # drawing on yellow construction paper: multiply
        a = Image.fromarray((np.asarray(a, float) / 255 * np.array(base)).astype(np.uint8))
    full = 'moon' in art or 'sunset' in art
    s = 820 if full else 720
    a = a.resize((s, s))
    p.paste(a, ((W - s) // 2, 80 if full else 150))
    arr = np.asarray(p, float) + rng.normal(0, 3, (H, W, 3))  # paper grain
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

def fold(p, rng):
    a = np.asarray(p, float); H, W = a.shape[:2]
    vertical = rng.random() < .5
    pos = int((W if vertical else H) * rng.uniform(.4, .6))
    idx = np.arange(W if vertical else H)
    shade = np.where(idx < pos, 1 - .18 * np.exp(-(pos - idx) / 120), 1 - .05 * np.exp(-(idx - pos) / 60))
    shade[np.abs(idx - pos) < 2] *= .7  # the crease line
    a *= (shade[None, :, None] if vertical else shade[:, None, None])
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def table(kind, W, H, rng):
    if kind == 'wood':
        x = np.linspace(0, 1, W)[None, :]; y = np.linspace(0, 1, H)[:, None]
        g = np.sin((y * 40 + np.sin(x * 6) * 2) * math.pi) * .5 + .5
        c = np.array([150, 100, 60]) * (0.75 + .35 * g[..., None]) + rng.normal(0, 6, (H, W, 3))
    elif kind == 'counter':
        c = np.full((H, W, 3), [120, 124, 128], float) + rng.normal(0, 14, (H, W, 3))
    elif kind == 'fridge':  # light gray-silver, close to paper
        c = np.full((H, W, 3), [196, 200, 204], float) + rng.normal(0, 3, (H, W, 3))
    else:  # dark couch
        c = np.full((H, W, 3), [60, 70, 95], float) + rng.normal(0, 8, (H, W, 3))
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))

def coeffs(src, dst):
    # PIL perspective: maps output (dst) -> input (src)
    A = []; b = []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(b, float)).tolist()

def hand(d, corners, W, H, rng, tone):
    # a thumb and fingers coming in from the nearest frame edge over one side of the sheet
    s = rng.integers(0, 4); a, b = corners[s], corners[(s + 1) % 4]
    t = rng.uniform(.3, .7); px, py = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
    cx, cy = W / 2, H / 2; vx, vy = px - cx, py - cy; L = math.hypot(vx, vy); vx, vy = vx / L, vy / L
    # palm outside, fingers reaching onto the paper
    far = (px + vx * W, py + vy * W)
    nx, ny = -vy, vx
    wpx = 70
    d.polygon([(px + nx * wpx - vx * 40, py + ny * wpx - vy * 40), (px - nx * wpx - vx * 40, py - ny * wpx - vy * 40),
               (far[0] - nx * 140, far[1] - ny * 140), (far[0] + nx * 140, far[1] + ny * 140)], fill=tone)
    for k in (-1, 0, 1):  # three fingertips on the paper
        fx, fy = px + nx * k * 38 - vx * 70, py + ny * k * 38 - vy * 70
        d.ellipse([fx - 20, fy - 20, fx + 20, fy + 20], fill=tone)
        d.line([(fx, fy), (px + nx * k * 38 + vx * 20, py + ny * k * 38 + vy * 20)], fill=tone, width=40)

def make(i, rng):
    W, H = (1200, 1600) if rng.random() < .55 else (1600, 1200)
    art = ART[i % len(ART)]
    kinds = ['wood', 'counter', 'fridge', 'couch']
    kind = kinds[i % 4]
    p = paper(art, rng, colored=(i % 9 == 8))
    if i % 3 == 1: p = fold(p, rng)
    pw, ph = p.size
    # where the sheet lands: scaled, rotated, with perspective
    sc = rng.uniform(.55, .85) * min(W / pw, H / ph)
    ang = math.radians(rng.uniform(-22, 22) * (1 if i % 5 else 0.2))
    cx, cy = W / 2 + rng.uniform(-.06, .06) * W, H / 2 + rng.uniform(-.06, .06) * H
    pts = []
    for (x, y) in [(-pw / 2, -ph / 2), (pw / 2, -ph / 2), (pw / 2, ph / 2), (-pw / 2, ph / 2)]:
        x *= sc; y *= sc
        k = 1 + rng.uniform(-.08, .08) + (y / (ph * sc)) * rng.uniform(0, .18)  # keystone: phone tipped back
        pts.append([cx + (x * math.cos(ang) - y * math.sin(ang)) * k, cy + (x * math.sin(ang) + y * math.cos(ang)) * k])
    img = table(kind, W, H, rng)
    warped = p.transform((W, H), Image.PERSPECTIVE, coeffs([(0, 0), (pw, 0), (pw, ph), (0, ph)], pts), Image.BICUBIC)
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon([tuple(q) for q in pts], fill=255)
    # a soft drop shadow under the sheet
    sh = mask.filter(ImageFilter.GaussianBlur(12)); img = Image.composite(Image.new('RGB', (W, H), (40, 35, 30)), img, sh.point(lambda v: v * .35))
    img.paste(warped, (0, 0), mask)
    hands = i % 2 == 0
    if hands:
        tone = [(224, 172, 140), (198, 134, 96), (141, 85, 60), (236, 188, 160)][i // 2 % 4]
        hl = Image.new('RGB', (W, H)); hm = Image.new('L', (W, H), 0)
        hand(ImageDraw.Draw(hm), pts, W, H, rng, 255)
        hm = hm.filter(ImageFilter.GaussianBlur(2))
        hc = np.asarray(Image.new('RGB', (W, H), tone), float) * (0.9 + .1 * rng.random((H, W, 1)))
        img = Image.composite(Image.fromarray(hc.astype(np.uint8)), img, hm)
    # light: a gradient across the frame and sometimes a phone's shadow
    a = np.asarray(img, float)
    gx = np.linspace(0, 1, W)[None, :]; gy = np.linspace(0, 1, H)[:, None]
    th = rng.uniform(0, 2 * math.pi)
    grad = 1 - rng.uniform(.15, .4) * ((gx - .5) * math.cos(th) + (gy - .5) * math.sin(th) + .5)
    a *= grad[..., None]
    if i % 4 == 3:
        m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse([W * .5, H * .1, W * 1.1, H * .6], fill=255)
        m = np.asarray(m.filter(ImageFilter.GaussianBlur(60)), float) / 255
        a *= (1 - .35 * m)[..., None]
    warm = np.array([1.04, 1.0, .9]) if i % 2 else np.array([.97, 1.0, 1.05])
    a = a * warm + rng.normal(0, 4, a.shape)
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))
    return out, pts, {'table': kind, 'fold': i % 3 == 1, 'hand': hands, 'shadow': i % 4 == 3, 'colored': i % 9 == 8, 'art': os.path.basename(art)}

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 7); truth = {}
    n = int(sys.argv[2]) if len(sys.argv) > 2 else 24
    for i in range(n):
        im, pts, info = make(i, rng)
        f = f'{i:02d}.jpg'; im.save(os.path.join(out, f), quality=82); info['corners'] = [[round(x, 1), round(y, 1)] for x, y in pts]; truth[f] = info
    json.dump(truth, open(os.path.join(out, 'truth.json'), 'w'), indent=1)
    print('made', n)
