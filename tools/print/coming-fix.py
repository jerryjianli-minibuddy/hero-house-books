"""Repairs on the painted pages of {Kid} Is Coming This Way, once: Dill's two extra hands on the blanket, and the broken pattern in the strip of light.

    python3 coming-fix.py <pieces dir as drawn> <pieces dir to write>"""
import sys
import cv2
import numpy as np

A, B = sys.argv[1:3]
S = 3  # drawn larger, then made smaller, for smooth lines


def patch(im, box, draw):
    x0, y0, x1, y1 = box; c = cv2.resize(im[y0:y1, x0:x1], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC); mask = np.zeros(c.shape[:2], np.uint8)
    draw(c, mask); m = cv2.resize(cv2.GaussianBlur(mask, (0, 0), 1.6), (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)[..., None] / 255.
    im[y0:y1, x0:x1] = (im[y0:y1, x0:x1] * (1 - m) + cv2.resize(c, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA) * m).round().astype(np.uint8)


night = cv2.imread(f'{A}/room-night.png'); OX, OY = 4250, 1560
P = lambda pts, bx, by: (np.array(pts, np.float32) - (bx, by)) * S
def curve(pts):
    x, y = np.array(pts, float).T; f = np.polyfit(x, y, 2); q = np.linspace(x[0], x[-1], 80); return list(zip(q, np.polyval(f, q)))
def hand(edge, hull, up, low, extra=()):
    """the hand inside `hull` goes: fur above the edge of the blanket, blanket below it, and the dark edge drawn through"""
    xs = [p[0] for p in hull] + [p[0] for p in edge]; ys = [p[1] for p in hull] + [p[1] for p in edge]; b = (int(min(xs)) - 14, int(min(ys)) - 14, int(max(xs)) + 14, int(max(ys)) + 14)
    def draw(c, mask):
        I = lambda pts: np.round(P(pts, b[0], b[1])).astype(np.int32); full = np.zeros(mask.shape, np.uint8); cv2.fillPoly(full, [I(hull)], 255); full = cv2.dilate(full, np.ones((9 * S, 9 * S), np.uint8)); q = curve(edge)
        above = np.zeros(mask.shape, np.uint8); cv2.fillPoly(above, [I(q + [(edge[-1][0], b[1]), (edge[0][0], b[1])])], 255)
        n = np.random.default_rng(3).normal(0, 1.1, mask.shape)[..., None]
        for sel, col in ((above > 0, up), (above == 0, low)): t = (full > 0) & sel; c[t] = np.clip(np.array(col[::-1]) + n[t], 0, 255)
        cv2.polylines(c, [I(q)], False, (24, 16, 26), 10 * S, cv2.LINE_AA); cv2.polylines(full, [I(q)], False, 255, 11 * S)
        for l in extra: cv2.polylines(c, [I(l)], False, (22, 14, 27), 6 * S, cv2.LINE_AA)
        mask[:] = full
    patch(night, (b[0] + OX, b[1] + OY, b[2] + OX, b[3] + OY), draw)
px = lambda x, y: tuple(int(v) for v in np.median(night[OY + y - 3:OY + y + 4, OX + x - 3:OX + x + 4].reshape(-1, 3), 0)[::-1])
hand([(172, 332), (180, 326), (262, 280), (282, 272)], [(181, 318), (183, 300), (190, 284), (204, 280), (222, 272), (240, 269), (256, 272), (268, 282), (279, 298), (279, 314), (266, 328), (250, 330), (240, 344), (222, 345), (205, 338), (196, 326)], px(170, 300), px(230, 360))
hand([(436, 236.5), (450, 236), (540, 243), (556, 245)], [(454, 236), (462, 222), (474, 213), (496, 213), (524, 215), (534, 224), (542, 242), (540, 262), (530, 272), (518, 272), (506, 280), (492, 278), (484, 271), (470, 273), (456, 260)], px(500, 205), px(500, 290), [[(446, 211), (462, 221), (474, 234)]])
cv2.imwrite(f'{B}/room-night.png', night)

dim = cv2.imread(f'{A}/dim.png'); y0, y1, x1 = 2300, 2738, 2500
# the strip of light has no detail: every row becomes smooth along its length, and the edges stay
r = dim[y0:y1, :x1]; k = cv2.blur(cv2.copyMakeBorder(r, 0, 0, 160, 160, cv2.BORDER_REFLECT), (321, 1))[:, 160:-160]; k = cv2.GaussianBlur(k, (1, 13), 0, sigmaY=4)
w = np.clip((x1 - np.arange(x1)) / 500, 0, 1)[None, :, None]; h = np.clip(np.arange(y1 - y0) / 30, 0, 1)[:, None, None]; w = w * h
dim[y0:y1, :x1] = (r * (1 - w) + (k + np.random.default_rng(5).normal(0, .8, r.shape[:2])[..., None]) * w).round().clip(0, 255).astype(np.uint8)
cv2.imwrite(f'{B}/dim.png', dim)
