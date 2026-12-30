"""Repairs of Dec 28 on the painted pages of {Kid} Is Coming This Way, once, after coming-fix.py: the mice run farther apart, one suitcase, no white spot under Pearl's arm, everything on the last picture clear of the edges, a clean line under the couch.

    python3 coming-fix2.py <pieces dir as it was> <pieces dir to write>"""
import sys
import cv2
import numpy as np

A, B = sys.argv[1:3]
rd = lambda n: cv2.imread(f'{A}/{n}.png', cv2.IMREAD_UNCHANGED)
wr = lambda n, im: cv2.imwrite(f'{B}/{n}.png', im)
def inside(im, pts, soft=0):
    m = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(m, [np.round(np.array(pts, np.float32) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return (cv2.GaussianBlur(m, (0, 0), soft) if soft else m).astype(np.float32) / 255
bgr = lambda r, g, b: np.array((b, g, r), np.float32)

# the run: Dill stays with his whiskers a little behind, and Pearl's tail ends in the air
r = rd('run'); k = r.shape[1] / 1500; DX = 170; Y, X = np.mgrid[:r.shape[0], :r.shape[1]]; q = lambda l: [(560 * k + x / 2, 330 * k + y / 2) for x, y in l]
tail = inside(r, q([(60, 780), (330, 800), (520, 715), (690, 580), (835, 470), (900, 552), (820, 620), (705, 712), (560, 850), (400, 960), (60, 1010)])) > .5
pearl = tail | (X < 700 * k) | (X < 800 * k) & (Y > 640 * k)
out = np.zeros((r.shape[0], r.shape[1] + DX, 4), np.uint8); d = r.copy(); d[pearl] = 0; d[inside(r, q([(480, 392), (770, 385), (800, 405), (880, 488), (935, 535), (1000, 583), (1100, 624), (1085, 660), (1000, 712), (900, 732), (862, 680), (760, 668), (708, 688), (480, 900)])) > .5] = 0; out[:, DX:] = d
s = 4; x0, y0 = map(round, q([(0, 0)])[0]); pad = np.zeros((560 * s, 760 * s, 4), np.uint8); v = lambda l: [np.round(np.array([((x - x0) * s, (y - y0) * s) for x, y in q(l)])).astype(np.int32)]
ink, pink = (22, 18, 58, 255), (172, 178, 246, 255)
# the end of the tail: it goes on, thinner and thinner
up_, low_ = [(790, 521), (832, 497), (890, 465), (950, 440), (1010, 427), (1060, 424)], [(1060, 424), (1020, 445), (975, 475), (925, 516), (882, 549), (840, 577)]
cv2.fillPoly(pad, v(up_ + low_), pink, cv2.LINE_AA); [cv2.polylines(pad, v(l), False, ink, 11 * s, cv2.LINE_AA) for l in (up_, low_)]
pad = cv2.resize(pad, None, fx=1 / s, fy=1 / s, interpolation=cv2.INTER_AREA).astype(np.float32); a = pad[..., 3:] / 255
def over(dst, src, a, x, y): h, w = src.shape[:2]; t = dst[y:y + h, x:x + w].astype(np.float32); al = a + t[..., 3:] / 255 * (1 - a); c = (src[..., :3] * a + t[..., :3] * t[..., 3:] / 255 * (1 - a)) / np.maximum(al, 1e-4); dst[y:y + h, x:x + w] = np.dstack([c, al * 255]).round().clip(0, 255).astype(np.uint8)
mine = r.copy(); mine[~pearl] = 0; over(out, mine[..., :3].astype(np.float32), mine[..., 3:].astype(np.float32) / 255, 0, 0); over(out, pad[..., :3], a, x0, y0)
# the line under Dill's chin, where the tail was
line = np.zeros((560 * s, 760 * s, 4), np.uint8); cv2.polylines(line, v([(850, 440), (880, 474), (912, 505), (948, 536), (990, 562)]), False, ink, 11 * s, cv2.LINE_AA); line = cv2.resize(line, None, fx=1 / s, fy=1 / s, interpolation=cv2.INTER_AREA).astype(np.float32); over(out, line[..., :3], line[..., 3:] / 255, x0 + DX, y0)
wr('run', out)

# the packing: gray under the arm, and the suitcase of the later pages: tan corners and brass-colored locks
p = rd('suitcase'); f = p[..., :3].astype(np.float32); k = p.shape[1] / 1500; g = f.sum(2)
box = (slice(round((1350 - 836) * k), round((1445 - 836) * k)), slice(round(350 * k), round(412 * k))); c = f[box]; w = np.clip((c.min(2) - 178) / 25, 0, 1)[..., None]; w = cv2.dilate(w, np.ones((5, 5)))[..., None] * (c.min(2) > 60)[..., None]
f[box] = c * (1 - w) + np.median(f[round((1450 - 836) * k):round((1500 - 836) * k), round(280 * k):round(330 * k)].reshape(-1, 3), 0) * w
z = 1575 / 1356; at = lambda l: [(60 * k + x * z, 720 * k + (y - 1119) * z) for x, y in l]; hi, lo = f.max(2), f.min(2)
for l in ([(470, 1348), (580, 1352), (574, 1398), (528, 1434), (482, 1398)], [(474, 1694), (488, 1650), (528, 1630), (567, 1648), (586, 1697), (528, 1712)], [(130, 1236), (192, 1238), (176, 1288), (134, 1312)], [(134, 1488), (170, 1518), (184, 1572), (132, 1552)], [(1122, 1240), (1180, 1240), (1180, 1310), (1140, 1292)], [(1178, 1486), (1178, 1552), (1126, 1564), (1138, 1512)]):
    m = inside(p, at(l), 1)[..., None] * np.clip((hi - 95) / 25, 0, 1)[..., None]; f[:] = f * (1 - m) + np.minimum(255, f * bgr(1.33, 1.42, 1.5)) * m
for l in ([(600, 1395), (710, 1395), (710, 1590), (600, 1590)], [(1010, 1320), (1120, 1320), (1120, 1495), (1025, 1495)], [(745, 1450), (1000, 1450), (1000, 1545), (745, 1545)]):
    m = inside(p, at(l), 1)[..., None] * (np.clip((lo - 95) / 25, 0, 1) * np.clip((52 - (hi - lo)) / 12, 0, 1))[..., None]; f[:] = f * (1 - m) + f * bgr(1.03, .82, .55) * m
p[..., :3] = f.round().clip(0, 255); wr('suitcase', p)

# the suitcase beside Pearl a fifth larger, so that it is the one she sat on
t = rd('stay')[..., :3]; e = 521 / 900; K = 1.2; P = np.array([(3887 + x * e, 2026 + y * e) for x, y in ((91, 395), (100, 374), (240, 327), (328, 300), (334, 240), (368, 200), (420, 180), (530, 174), (566, 200), (582, 231), (775, 266), (801, 290), (804, 800), (790, 832), (345, 1036), (310, 1031), (100, 962), (90, 900))])
cx, by = P[:, 0].mean(), P[:, 1].max(); M = np.float32([[K, 0, cx - 6 - K * cx], [0, K, by + 26 - K * by]]); m = inside(t, P, .8); big = cv2.warpAffine(t, M, (t.shape[1], t.shape[0]), flags=cv2.INTER_CUBIC); m = cv2.warpAffine(m, M, (t.shape[1], t.shape[0]))[..., None]
wr('stay', (t * (1 - m) + big * m).round().clip(0, 255).astype(np.uint8))

# the last picture a little smaller, so that the ball, the bib and the sock stand clear of the edges. Wall, couch and floor go on at the sides and below
u = rd('full')[..., :3]; H, W = u.shape[:2]; z = .925; sm = cv2.resize(u, (round(W * z), round(H * z)), interpolation=cv2.INTER_AREA); h, w = sm.shape[:2]; x = (W - w) // 2; L = sm[:, 14:20].mean(1); R = sm[:, -20:-14].mean(1)
low = np.arange(h) > h * .301; L[low] = R[low]  # at the left edge stand a couch leg and the ball: the wall and the floor come from the right side
full = np.zeros_like(u); full[:h, x:x + w] = sm; full[:h, :x] = L[:, None]; full[:h, x + w:] = R[:, None]
for c in range(60): full[round(h * .93):h, x + c] = full[round(h * .93):h, x + c] * (c / 60) + L[round(h * .93):] * (1 - c / 60)
row = full[h - 6:h].astype(np.float32).mean(0, keepdims=True); far = cv2.blur(cv2.blur(row, (901, 1)), (901, 1)); near = cv2.blur(row, (41, 1)); t = np.clip(np.arange(H - h) / 150, 0, 1)[:, None, None]; full[h:] = (near * (1 - t) + far * t).round()
cv2.ellipse(full, (541, 1954), (335, 342), 0, 112, 248, (18, 26, 58), 13, cv2.LINE_AA)  # the ball touched the edge: its line there
wr('full', full)

# the opening under the couch: nothing hangs from the line at the top
g = rd('gap-fr'); H = g.shape[0]; col = g[round(.09 * H):round(.14 * H), round(1.2 * H)].copy(); g[round(.09 * H):round(.14 * H), round(1.35 * H):round(1.6 * H), 3] = col[:, None, 3]; e = np.where(col[:, 3] > 250)[0].max() + round(.09 * H); g[e - 4:e + 3, round(1.35 * H):round(1.6 * H), :3] = g[e - 4:e + 3, round(1.2 * H)][:, None, :3]; wr('gap-fr', g)
