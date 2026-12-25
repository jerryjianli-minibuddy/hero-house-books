"""Product photo for a graduation book: puts its real cover and one real spread into the desk photo with the cap and flowers.
Run: python3 tools/mockup/make-graduation.py <graduation photo> <cover.pdf> <interior.pdf> <left page number> <out.jpg>
The PDFs come from tools/print/print.html. Needs opencv, scipy, numpy and pdftoppm.
Points below were traced on tools/mockup/graduation.jpg, on a part 860 px wide shown at 2000 px."""
import subprocess, sys, tempfile, os
import cv2, numpy as np
from scipy.interpolate import CubicSpline, LinearNDInterpolator
photo, cover, inside, left, out = sys.argv[1:6]
left = int(left)
def page(pdf, n, dpi=140):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm', '-r', str(dpi), '-f', str(n), '-l', str(n), '-png', '-singlefile', pdf, d + '/p'], check=True)
        return cv2.imread(d + '/p.png'), dpi
im = cv2.imread(photo).astype(np.float32); H, W = im.shape[:2]
P = lambda *a: (np.array(a, float) * .43 + (40, 200)) * W / 1022
def curve(pts):
    pts = P(*pts); t = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]; return CubicSpline(t / t[-1], pts)
def paste(tex, top, bottom, shade):
    """texture between two curves, straight up and down between them"""
    th, tw = tex.shape[:2]; n = 60
    u = np.linspace(0, 1, n); v = np.linspace(0, 1, n); U, V = np.meshgrid(u, v)
    A, B = curve(top)(U.ravel()), curve(bottom)(U.ravel()); X = A * (1 - V.ravel()[:, None]) + B * V.ravel()[:, None]
    x0, y0 = np.floor(X.min(0)).astype(int); x1, y1 = np.ceil(X.max(0)).astype(int) + 1
    ss = 2; gx, gy = np.meshgrid(np.arange(x0, x1, 1 / ss), np.arange(y0, y1, 1 / ss))
    uv = LinearNDInterpolator(X, np.c_[U.ravel(), V.ravel()])(np.c_[gx.ravel(), gy.ravel()]).reshape(*gx.shape, 2).astype(np.float32)
    ok = ~np.isnan(uv[..., 0]) & (np.nan_to_num(uv[..., 1]) < .9995); uv = np.nan_to_num(uv, nan=-1)
    small = cv2.GaussianBlur(tex, (0, 0), max(.3, tw / (x1 - x0) / ss / 2.2))
    warp = cv2.remap(small, uv[..., 0] * (tw - 1), uv[..., 1] * (th - 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    warp *= shade(uv[..., 0], uv[..., 1])[..., None] * np.array([.96, .98, 1], np.float32)  # daylight, a little warm (blue, green, red)
    a = ok.astype(np.float32); size = (x1 - x0, y1 - y0)
    warp = cv2.resize(warp * a[..., None], size, interpolation=cv2.INTER_AREA); a = cv2.resize(a, size, interpolation=cv2.INTER_AREA)[..., None]
    im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - a) + warp
orig = im.copy()
tl, tr = page(inside, left)[0], page(inside, left + 1)[0]
b = int(.125 * 140); tl, tr = tl[b:-b, b:-b], tr[b:-b, b:-b]
gut = lambda d: 1 - .22 * np.exp(-d / .06)
paste(tl, [(80, 381), (300, 290), (480, 217), (600, 196), (686, 216)], [(216, 1000), (400, 907), (600, 818), (780, 748), (920, 754)], lambda u, v: gut(1 - u) * (.88 + .09 * u))
paste(tr, [(686, 216), (790, 143), (950, 105), (1120, 84), (1256, 62)], [(920, 754), (1000, 705), (1210, 643), (1380, 610), (1551, 578)], lambda u, v: gut(u) * (.99 - .05 * v))
# the closed book lies on top of the open one: put its whole photo area back, then its new cover
quad = P((1291, 361), (1947, 468), (1895, 1097), (1870, 1096), (1148, 962), (1147, 930)).astype(np.int32)
m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [quad], 255); m = cv2.GaussianBlur(m, (3, 3), 0)[..., None] / 255.
im[:] = im * (1 - m) + orig * m
cv, dpi = page(cover, 1, 100); h, w = cv.shape[:2]
front = cv[int(.75 * dpi):int(-.75 * dpi), int(w / 2 + .125 * dpi):int(-.75 * dpi)]
paste(front, [(1291, 362), (1509, 397), (1728, 433), (1946, 469)], [(1149, 932), (1397, 977), (1645, 1023), (1893, 1069)], lambda u, v: (.98 - .05 * v) * (1 - .22 * np.exp(-((u - .055) / .010) ** 2)))
cv2.imwrite(out, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
