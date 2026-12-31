"""And the Crowd Goes Wild: the elephant in front of the screen keeps the trunk below the screen, so the tip isn't between the legs of the child on it.  crowd-trunk.py <in folder> <out folder>  (close, close-fr, screen, screen-fr; lossless png)"""
import sys, numpy as np, cv2
from PIL import Image
I, O = sys.argv[1:3]; X0, Y0, W, H = 950, 1600, 500, 550; S = 4
P = [(292, 200), (290, 237), (287, 270), (278, 300), (271, 340), (271, 375), (279, 405), (297, 430), (334, 452), (334, 500), (185, 500), (163, 460), (149, 420), (149, 380), (160, 330), (180, 290), (203, 255), (213, 232), (213, 200)]
m = np.zeros((H * S, W * S), np.uint8); cv2.fillPoly(m, [np.array(P) * S], 255); low = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
fr = np.asarray(Image.open(f'{I}/close-fr.webp').convert('RGBA'))[Y0:Y0 + H, X0:X0 + W, 3].astype(np.float32) / 255; T = low.copy(); T[:225] = fr[:225]; T[225:237] = np.minimum(1, low[225:237]); T[:, :140] = 0; T[:225, 330:] = 0
v = np.arange(H, dtype=np.float32); src = np.interp(v, [0, 255, 335, 475, H], [-180, 75, 155, 475, H]).astype(np.float32); mx, my = np.meshgrid(np.arange(W, dtype=np.float32), src); warp = lambda a: cv2.remap(a, mx, my, cv2.INTER_AREA if 0 else cv2.INTER_LINEAR, borderValue=0)
for n in ('close', 'close-fr', 'screen', 'screen-fr'):
    f = np.asarray(Image.open(f'{I}/{n}.webp').convert('RGBA')).astype(np.float32).copy(); x = X0 + (2585 if n[0] == 's' else 0); c = f[Y0:Y0 + H, x:x + W]; o = c.copy(); b = c.copy(); gone = cv2.dilate(T, np.ones((7, 7))); gone[:330] = cv2.dilate(T, np.ones((21, 21)))[:330]; gone[330:, 325:] = 0
    if n.endswith('fr'): b[:237][gone[:237] > 0] = (0, 0, 0, 0)
    else: b[:237][gone[:237] > 0] = c[60, 330]
    for y in range(237, 476):
        k = np.where(gone[y] > 0)[0]
        if len(k): l, r = k[0] - 4, k[-1] + 4; t = ((k - l) / (r - l))[:, None]; b[y, k] = b[y, l - 3:l + 1].mean(0) * (1 - t) + b[y, r:r + 4].mean(0) * t
    b[237:476] = np.where((gone[237:476] > 0)[..., None], cv2.GaussianBlur(b, (0, 0), 1.2)[237:476], b[237:476])
    if n.endswith('fr'): b[237:, :, 3] = c[237:, :, 3]
    t = warp(T)[..., None]; w = warp(c); w[..., :3] = np.where(t > 0, w[..., :3], 0); q = b.copy(); q[..., :3] = b[..., :3] * (1 - t) + w[..., :3] * t; q[..., 3:] = np.maximum(b[..., 3:], 255 * t); q[476:] = c[476:]
    f[Y0:Y0 + H, x:x + W] = q; i = Image.fromarray(f.clip(0, 255).astype('uint8')); (i if n.endswith('fr') else i.convert('RGB')).save(f'{O}/{n}.png')
