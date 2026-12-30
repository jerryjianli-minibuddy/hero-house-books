"""The last picture of {Kid} Is Coming This Way (full): the strips at both sides, once smeared, are drawn like the rest: couch cushions, wall, floor and the light on it.
    python3 coming-fix3.py <full as it was, 2:1> <out.png>"""
import sys
import cv2
import numpy as np
f = cv2.imread(sys.argv[1])[..., :3]; f = cv2.resize(f, (5250, 2625), interpolation=cv2.INTER_AREA) if f.shape[1] != 5250 else f; o = f.astype(np.float32); g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY); H, W = g.shape; E = 206
def paste(x0, x1, tx0, tx1, D):
    """the couch front beside the middle seam, moved to a side seam"""
    t = g[150:690, tx0:tx1]; best = min(((np.abs(g[150 + dy:690 + dy, tx0 + d:tx1 + d].astype(int) - t).mean(), d, dy) for d in range(D - 60, D + 61, 3) for dy in range(-40, 41, 2))); best = min(((np.abs(g[150 + dy:690 + dy, tx0 + d:tx1 + d].astype(int) - t).mean(), d, dy) for d in range(best[1] - 3, best[1] + 4) for dy in range(best[2] - 2, best[2] + 3))); print(best); _, d, dy = best
    return o[np.clip(np.arange(700) + dy, 0, H - 1)][:, np.arange(x0, x1) + d]
def mix(y0, y1, x0, x1, new, side, w=40):
    """new over old, softly at the inner edge"""
    n = x1 - x0; m = np.clip((np.arange(n)[::-1] if side < 0 else np.arange(n)) / w, 0, 1)[None, :, None]; o[y0:y1, x0:x1] = o[y0:y1, x0:x1] * (1 - m) + new * m
keep = o[560:640].copy(); mix(0, 700, 0, E + 6, paste(0, E + 6, 206, 330, 2276), -1, 14); mix(0, 700, W - E - 6, W, paste(W - E - 6, W, W - 330, W - 206, -2276), 1, 14)
k = np.linspace(0, 1, 80)[:, None, None]; o[560:640] = o[560:640] * (1 - k) + keep * k; o[640:700] = f[640:700]  # the lower edge of the couch was fine
def column(x0, x1, y0, y1, s=30): c = np.median(f[y0:y1, x0:x1].astype(np.float32), 1); return cv2.GaussianBlur(np.pad(c, ((90, 90), (0, 0)), 'edge')[:, None], (1, 181), s)[90:-90]
n = np.random.default_rng(1).normal(0, 1.2, (H, 400, 1)).astype(np.float32)
o[727:744, :200] = f[752:769, 200:206].mean(1, keepdims=True); top, base = 742, 1706
c = column(200, 206, top, base); o[top:base, :200] = c + n[top:base, :200]; c = column(W - 262, W - 214, top, base); mix(top, base, W - E - 20, W, c + n[top:base, :E + 20], 1, 20)
# the floor: shade, and the light that falls on it down to the corners
Y, X = np.mgrid[:H, :W].astype(np.float32); y0 = 1732
def floor(sel, shade, light, line):
    k = np.clip((Y - line) / 26 + .5, 0, 1)[..., None]; new = shade * (1 - k) + light * k + np.random.default_rng(2).normal(0, 1, (H, W, 1)); m = cv2.GaussianBlur(sel.astype(np.float32), (0, 0), 7)[..., None]; m[:y0] = 0; o[:] = o * (1 - m) + new * m
shade = np.median(f[2130:2200, 205:225].reshape(-1, 3), 0); light = np.median(f[2420:2500, 420:520].reshape(-1, 3), 0)
ball = ((X - 518) / 332) ** 2 + ((Y - 1872) / 338) ** 2 < 1; shadow = ((X - 450) / 235) ** 2 + ((Y - 2165) / 85) ** 2 < 1
floor((X < 225) & ~ball & ~shadow | (X < 330) & (Y > 2300) | (X < 420) & (Y > 2420), shade, light, 2240 + (360 - X) * .8)
sr = np.median(f[2130:2300, W - 330:W - 240].reshape(-1, 3), 0); lr = np.median(f[2330:2420, 4590:4640].reshape(-1, 3), 0); floor((X > W - 215) | (X > 4780) & (Y > 2345), sr, lr, 2170 + (X - 4550) * .78)
o = o.clip(0, 255).astype(np.uint8); cv2.ellipse(o, (518, 1872), (321, 327), 0, 118, 242, tuple(int(v) for v in f[1545:1552, 505:515].reshape(-1, 3).min(0)), 13, cv2.LINE_AA)
cv2.imwrite(sys.argv[2], o)
