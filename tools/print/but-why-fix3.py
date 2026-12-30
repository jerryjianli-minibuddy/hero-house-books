"""But Why, Dec 29: Hedgehog's book says "Because." in real words, whole words only around the sleeping body, the pencil lies on the spines, dot eyes on every page.
python3 tools/print/but-why-fix3.py <folder with the three print pictures> <folder with w3-*.png from words3.cjs> <out folder> <asleep-on-book without words>"""
import sys, glob, numpy as np, cv2
from PIL import Image
from scipy import ndimage as N
I, WD, O = sys.argv[1:4]; INK = np.array((47, 85, 155), np.float32); LINE = (76, 41, 26)
load = lambda n: np.asarray(Image.open(f'{I}/{n}.webp').convert('RGBA')).astype(np.float32)
save = lambda a, n: Image.fromarray(a.clip(0, 255).astype('uint8')).save(f'{O}/{n}.png')

def unblue(a, box):
    x0, y0, x1, y1 = box; c = a[y0:y1, x0:x1]; b = N.binary_dilation(c[..., 2] > c[..., 0] - 4, iterations=5) & (c[..., 3] > 200); g = (~b & (c[..., :3].min(2) > 165)).astype(np.float32)
    w = N.gaussian_filter(g, 14) + 1e-6
    for k in range(3): c[..., k] = np.where(b, N.gaussian_filter(c[..., k] * g, 14) / w, c[..., k])

def words(a, name, quad, bulge, seen=None):
    H, W = a.shape[:2]
    for f in sorted(glob.glob(f'{WD}/w3-{name}-*.png')):
        im = np.asarray(Image.open(f).convert('L')); h, w = im.shape; v, u = np.mgrid[0:h, 0:w].astype(np.float32); im = cv2.remap(im, u, v + bulge(u / w, v / h) * h, cv2.INTER_LINEAR)
        M = cv2.getPerspectiveTransform(np.float32([(0, 0), (w, 0), (w, h), (0, h)]), np.float32(quad)); t = cv2.warpPerspective(im, M, (W, H), flags=cv2.INTER_AREA).astype(np.float32) / 255
        if seen is not None and (t * ~seen).sum() > .002 * t.sum(): continue
        t = (t * .88)[..., None]; a[..., :3] = a[..., :3] * (1 - t) + INK * t

# the sleeping page
a = np.asarray(Image.open(sys.argv[4]).convert('RGBA')).astype(np.float32); k = a.shape[1] / 1500  # the drawing without words
light = (a[..., :3].min(2) > 135) & (a[..., 3] > 200); l, _ = N.label(light); q = lambda p: [(x * k, y * k) for x, y in p]
for n, quad, s in (('r', [(900, 560), (1425, 640), (985, 918), (552, 815)], (950, 850)), ('l', [(360, 550), (690, 730), (462, 828), (105, 682)], (250, 680))):
    m = N.binary_erosion(l == l[int(s[1] * k), int(s[0] * k)], iterations=round(3 * k)); words(a, n, q(quad), lambda u, v: .2 * np.sin(np.pi * u) * v, m)
save(a, 'asleep-on-book')

# three places: the standing book
a = load('three-places'); F = lambda p: [((x * 1.05 - 1000) * 1900 / 1100 + 2800, y * 1.05 * 1900 / 1100 + 420) for x, y in p]
(x0, y0), (x1, y1) = F([(1085, 125), (1860, 935)]); unblue(a, tuple(map(round, (x0, y0, x1, y1))))
words(a, 'L', F([(1112, 205), (1440, 122), (1440, 805), (1112, 925)]), lambda u, v: 0 * u); words(a, 'R', F([(1538, 128), (1832, 205), (1832, 915), (1538, 795)]), lambda u, v: 0 * u)
# the pencil: whole, lying on the spines
S = 4; cx, cy, cw = 950 + 290, 1300 + 300, 370; c = a[cy:cy + 260, cx:cx + cw]; loc = lambda p: np.array([(x * 1.05 - 290, y * 1.05 - 300) for x, y in p])
src = a[cy + 175:cy + 435, cx:cx + cw, :3]; m = np.zeros((260 * S, cw * S), np.uint8); cv2.fillPoly(m, [np.round(loc([(296, 338), (372, 330), (420, 330), (500, 330), (620, 330), (600, 395), (505, 425), (440, 420), (350, 398), (292, 364)]) * S).astype(np.int32)], 255)
m = N.gaussian_filter(cv2.resize(m, (cw, 260), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, 2.5)[..., None]
keep = np.zeros((260 * S, cw * S), np.uint8); cv2.fillPoly(keep, [np.round(loc([(352, 330), (430, 242), (562, 268), (462, 386)]) * S).astype(np.int32)], 255); keep = (cv2.resize(keep, (cw, 260), interpolation=cv2.INTER_AREA) / 255.)[..., None]
m = m * (1 - keep); c[..., :3] = c[..., :3] * (1 - m) + src * m
d = np.array((-.643, .767)); n = np.array((.767, .643)); L0 = np.array((388., 322.)) + n * 3; wd = 92; P = lambda s, t: L0 + n * wd * s + d * t
big = cv2.resize(c[..., :3], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC).clip(0, 255).astype('uint8').copy(); pt = lambda p: np.round(loc([p]) * S).astype(np.int32)[0]
poly = lambda ps, col: cv2.fillPoly(big, [np.array([pt(p) for p in ps])], col, cv2.LINE_AA); line = lambda ps, w: cv2.polylines(big, [np.array([pt(p) for p in ps])], False, (86, 43, 30), round(w * S), cv2.LINE_AA)
B, FE, E = 62, 92, 128
poly([P(0, -12), P(1, -12), P(1, B), P(0, B)], (240, 166, 66)); poly([P(0, -12), P(.69, -12), P(.69, B), P(0, B)], (253, 191, 80)); poly([P(0, B), P(1, B), P(1, FE), P(0, FE)], (170, 168, 170)); poly([P(0, B), P(.45, B), P(.45, FE), P(0, FE)], (200, 198, 200))
r = [P(.5 + .5 * np.sign(np.cos(t)) * abs(np.cos(t)) ** .55, E - 18 + 18 * np.sin(t) ** .7) for t in np.linspace(0, np.pi, 40)]; poly([P(1, FE)] + r + [P(0, FE)], (246, 150, 150))
line([P(1, -14)] + [P(1, FE)] + r + [P(0, FE), P(0, -14)], 15); line([P(0, B), P(1, B)], 8); line([P(0, FE), P(1, FE)], 8); line([P(.305, -14), P(.305, B)], 5); line([P(.69, -14), P(.69, B)], 5)
c[..., :3] = cv2.resize(big, (cw, 260), interpolation=cv2.INTER_AREA); save(a, 'three-places')

# the asking Hedgehog: dot eyes, plain cream face
a = load('asking'); z = a.shape[1] / 700; Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]] / z; el = lambda x, y, rx, ry: np.clip((1 - np.sqrt(((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2)) * min(rx, ry) * z / 1.5 + .5, 0, 1)[..., None]
sk = np.median(a[round(300 * z):round(330 * z), round(200 * z):round(260 * z), :3].reshape(-1, 3), 0); mouth = el(351, 339, 25, 33); m = np.maximum.reduce([el(254, 257, 38, 40), el(446, 257, 38, 40), el(350, 290, 62, 56)]) * (1 - mouth); a[..., :3] = a[..., :3] * (1 - m) + sk * m
for e in ((254, 257, 14.5, 19), (446, 257, 14.5, 19), (350, 264, 25, 18)): m = el(*e); a[..., :3] = a[..., :3] * (1 - m) + np.array(LINE) * m
save(a, 'asking')
