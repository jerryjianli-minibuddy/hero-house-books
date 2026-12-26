"""Product photo for a ready-made story: puts its real cover and one real spread into the nightstand photo.
Run: python3 tools/mockup/make-mockup.py <nightstand photo> <cover.pdf> <interior.pdf> <left page number> <out.jpg>
To change only the open page of a photo already made: <that photo, 1152 px wide> keep <spread.png> 0 <out.jpg>, spread.png from flat-spread.mjs. The closed cover stays as it is.
The PDFs come from tools/print/make-story-book.mjs. Needs opencv, scipy, numpy and pdftoppm.
Points below were traced on shopify/images/goodnight-little-hero.jpg as first made (tools/mockup/nightstand.jpg)."""
import subprocess, sys, tempfile, os
import cv2, numpy as np
from scipy.interpolate import CubicSpline, LinearNDInterpolator
photo, cover, inside, left, out = sys.argv[1:6]
left = int(left)
S = 1152 / 1536  # points were read off a 1536 px wide copy
P = lambda *a: np.array(a, float) * S
def page(pdf, n, dpi=140):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm', '-r', str(dpi), '-f', str(n), '-l', str(n), '-png', '-singlefile', pdf, d + '/p'], check=True)
        return cv2.imread(d + '/p.png'), dpi
im = cv2.imread(photo).astype(np.float32); H, W = im.shape[:2]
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
    warp *= shade(uv[..., 0], uv[..., 1])[..., None] * np.array([.80, .90, .97], np.float32)  # lamp light is warm (blue, green, red)
    a = ok.astype(np.float32); size = (x1 - x0, y1 - y0)
    warp = cv2.resize(warp * a[..., None], size, interpolation=cv2.INTER_AREA); a = cv2.resize(a, size, interpolation=cv2.INTER_AREA)[..., None]
    im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - a) + warp
orig = im.copy()
if inside.endswith('.png'):
    flat = cv2.imread(inside); tl, tr = np.hsplit(flat, 2)
else:
    tl, tr = page(inside, left)[0], page(inside, left + 1)[0]
    b = int(.125 * 140); tl, tr = tl[b:-b, b:-b], tr[b:-b, b:-b]
STRIP = {(720, 602): (59, 73, 91), (740, 604): (57, 70, 79), (780, 613): (42, 56, 69), (820, 628): (53, 62, 76)}  # page edges under the right page: blue, green, red
gut = lambda d: 1 - .42 * np.exp(-d / .07)
LB, RB = [(470, 690), (600, 700), (745, 742), (820, 768), (865, 796)], [(866, 796), (935, 787), (1060, 805), (1200, 860), (1357, 921)]
# half of the photos already made have pages that reach straight down to the board, with no page edges showing under them: look at that strip
if cover == 'keep' and np.mean([np.abs(orig[y, x] - e).mean() for (x, y), e in STRIP.items()]) > 12:
    LB, RB = [(469, 690), (600, 725), (745, 763), (802, 779), (865, 796)], [(865, 795), (971, 823), (1104, 856), (1237, 891), (1357, 920)]
paste(tl, [(607, 384), (740, 390), (880, 408), (950, 435), (1000, 477)], LB, lambda u, v: gut(1 - u) * .93)
paste(tr, [(1002, 477), (1060, 448), (1140, 452), (1270, 490), (1424, 542)], RB, lambda u, v: gut(u) * (.97 - .1 * v))
# the closed book lies on top of the open one: put its whole photo area back, then its new cover
quad = P((134, 572), (658, 480), (800, 905), (800, 942), (222, 1054), (205, 1030)).astype(np.int32)
m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [quad], 255); m = cv2.GaussianBlur(m, (3, 3), 0)[..., None] / 255.
im[:] = im * (1 - m) + orig * m
if cover != 'keep':
    cv, dpi = page(cover, 1, 100); h, w = cv.shape[:2]
    front = cv[int(.75 * dpi):int(-.75 * dpi), int(w / 2 + .125 * dpi):int(-.75 * dpi)]
    paste(front, [(137, 573), (311, 543), (485, 513), (659, 483)], [(209, 1030), (404, 988), (600, 947), (795, 905)], lambda u, v: (.84 + .1 * u) * (1 - .30 * np.exp(-((u - .055) / .012) ** 2)))
cv2.imwrite(out, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
