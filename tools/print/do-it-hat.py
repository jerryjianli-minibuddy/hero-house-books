"""Do It!, "I'll get the hat": the striped hat seen from the side, crown up, instead of flat from above, where it looked like a plate. The fabric is the drawing's own.
    python3 do-it-hat.py <k-hat as it was, 5250 x 2625 RGBA> <out.png>"""
import sys
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as N
from scipy.interpolate import splev, splprep
im = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy(); X0, Y0, S = 3430, 880, 1000; c = im[Y0:Y0 + S, X0:X0 + S].copy(); o = c.astype(np.float32); s = 4
def cur(p, n=300): t, _ = splprep(np.array(p, float).T, s=0, k=min(3, len(p) - 1)); return np.array(splev(np.linspace(0, 1, n), t)).T
pts = lambda q: [np.round(np.asarray(q, float) * s).astype(np.int32)]
b = cv2.resize(c[..., :3], None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)
at = lambda x0, x1, y0, y1: tuple(int(v) for v in np.median(c[y0:y1, x0:x1, :3].reshape(-1, 3), 0))
INK, SKY, SUN, BLUE, STRAP = at(505, 512, 890, 894), at(20, 60, 700, 760), at(200, 240, 230, 260), at(330, 400, 960, 990), at(330, 350, 180, 220); print(INK, SKY, SUN, BLUE, STRAP)
fill = lambda q, col: cv2.fillPoly(b, pts(q), col, cv2.LINE_AA)
line = lambda q, w=13, closed=False: cv2.polylines(b, pts(q), closed, INK, round(w * s), cv2.LINE_AA)
mir = lambda q: [(1016 - x, y) for x, y in q]
ell = lambda cx, cy, rx, ry, a=0, e=360: np.array([(cx + rx * np.cos(np.radians(t)), cy + ry * np.sin(np.radians(t))) for t in np.linspace(a, e, 240)])
# the old hat goes: sky, then sleeves, sweater, overalls
fill(ell(508, 548, 362, 362), SKY)
side = cur([(262, 262), (244, 400), (224, 520), (207, 640), (201, 716)])
T = lambda f: f(side) if f is mir else side
fill([(302, 250), *side[:200], (190, 470), (178, 410), (205, 350), (250, 290)], SUN); fill(mir([(302, 250), *side[:200], (190, 470), (178, 410), (205, 350), (250, 290)]), SUN)
fill([*side, (201, 740), (815, 740), *mir(side)[::-1]], SUN)
fill([(374, 180), (642, 180), (642, 330), (374, 330)], SUN); bib = cur([(306, 225), (300, 300), (278, 380), (226, 470)])
fill([*bib, *side[120:], (207, 760), (300, 880), (509, 905), (716, 880), (809, 760), *mir(side[120:])[::-1], *mir(bib)[::-1], (642, 215), (642, 318), (374, 318), (374, 215)], BLUE)
fill([(207, 716), (212, 860), (240, 960), (420, 985), (462, 985), (476, 890), (509, 842), (542, 890), (556, 985), (596, 985), (780, 960), (806, 860), (811, 716)], BLUE)
for f in (lambda q: q, mir): fill(f([(417, 992), (420, 940), (438, 900), (482, 872), (470, 992)]), at(425, 450, 985, 998))
fill([(478, 905), (509, 846), (540, 905), (548, 960), (470, 960)], SKY)
line(cur([(464, 985), (474, 910), (488, 868), (509, 846), (530, 868), (544, 910), (554, 985)]), 12)
for f in (lambda q: q, mir):
    line(f(side)); line(f(bib)); line(f([(372, 185), (377, 262), (379, 318)])); line(f(cur([(201, 700), (206, 800), (216, 900), (222, 990)])))
line([(379, 318), (637, 318)])
# the brim: the same striped disk, tipped back; what was behind the ring stays under the crown
disk = c[..., :3]; r = 346; K = .27; src = disk[548 - r:548 + r, 508 - r:508 + r]; BY = 500; w = 2 * r * s; h = round(2 * r * K * s); q = cv2.resize(src, (w, h), interpolation=cv2.INTER_AREA)
white, stripe = (253, 253, 253), at(380, 640, 240, 256)
fab = np.full((2 * r, 2 * r, 3), white, np.uint8)
for y in range(2 * r): 
    if (y // 32) % 2 == 0: fab[y] = stripe
q = cv2.resize(fab, (w, h), interpolation=cv2.INTER_LINEAR); m = np.zeros((h, w), np.uint8); cv2.ellipse(m, (w // 2, h // 2), (w // 2 - 2, h // 2 - 2), 0, 0, 360, 255, -1, cv2.LINE_AA)
y0, x0 = round(BY * s - h / 2), round(508 * s - w / 2); a = m[..., None] / 255.; b[y0:y0 + h, x0:x0 + w] = (b[y0:y0 + h, x0:x0 + w] * (1 - a) + q * a).astype(np.uint8)
shade = b.copy(); cv2.fillPoly(shade, pts(ell(508, BY + 22, 235, 54)), (176, 190, 204), cv2.LINE_AA); b[:] = cv2.addWeighted(b, .45, shade, .55, 0)
line(ell(508, BY, r, r * K), closed=True)
# the crown
up = cur([(318, BY), (324, 400), (356, 318), (424, 268), (508, 254), (592, 268), (660, 318), (692, 400), (698, BY)]); low = ell(508, BY, 190, 46, 0, 180); crown = np.vstack([up, low]); cm = np.zeros(b.shape[:2], np.uint8); cv2.fillPoly(cm, pts(crown), 255, cv2.LINE_AA)
Y, X = np.mgrid[:b.shape[0], :b.shape[1]].astype(np.float32) / s; yy = Y - 46 * np.sqrt(np.clip(1 - ((X - 508) / 192) ** 2, 0, 1)); k = ((BY - yy) // 32).astype(int); t = np.where(((k % 2) == 1)[..., None], np.array(stripe, np.float32), np.array(white, np.float32)); band = yy > BY - 50; t[band] = at(290, 300, 500, 560)
dark = np.clip((X - 610 + (yy - 380) * .12) / 3, 0, 1)[..., None] * .13; t = t * (1 - dark) + np.array((60, 80, 120)) * dark; a = cm[..., None] / 255.; b[:] = b * (1 - a) + t * a
bl = ell(508, BY - 50, 188, 46, 2, 178); line(bl, 11); line(crown, 13, True)
n = cv2.resize(b, (S, S), interpolation=cv2.INTER_AREA).astype(np.float32); out = c.copy(); d = np.hypot(np.mgrid[:S, :S][1] - 508, np.mgrid[:S, :S][0] - 548)
# new inside the old hat and along the legs; hands, sleeves and everything else as they were
hole = c[..., 3] < 235; lab, k = N.label(hole); hands = np.isin(lab, [i for i in range(1, k + 1) if 390 < np.where(lab == i)[0].mean() < 600]); hands = N.binary_fill_holes(N.binary_dilation(hands, iterations=11))
new = (d < 361) | (np.mgrid[:S, :S][0] > 690) & (np.mgrid[:S, :S][0] < 985) & (np.mgrid[:S, :S][1] > 190) & (np.mgrid[:S, :S][1] < 830); new &= ~hands; m = N.gaussian_filter(new.astype(np.float32), .8)[..., None]; m[hands] = 0
out[..., :3] = (c[..., :3] * (1 - m) + n * m).clip(0, 255); out[..., 3] = np.where(new, 255, c[..., 3]); im[Y0:Y0 + S, X0:X0 + S] = out; Image.fromarray(im).save(sys.argv[2])
