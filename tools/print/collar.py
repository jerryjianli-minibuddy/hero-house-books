"""The shoulders behind the head. kid.py takes the blank egg out of a drawing, and with it a round bite of the shirt; beside a slim jaw the wall showed through that bite.
Here the shirt is drawn on, up to a line from shoulder to shoulder. The head lies in front of it.

    collar(im, kid, ends=None): im = RGBA picture, kid = its numbers in gifts.js (the egg in hundredths of the picture's height).
    ends = "flat" when the page has one plain color. ends = (left, right): where the shoulders meet the bite, as angles in degrees from straight down (a page with a painted background can't tell by itself)."""
import numpy as np
from PIL import Image
from scipy import ndimage as N

def collar(im, kid, ends=None, top=.2, skip=.035):
    a = np.asarray(im.convert('RGBA')).astype(np.float32); H, W = a.shape[:2]; x0, y0, x1, y1 = (v * H / 100 for v in kid[:4]); cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2; h = y1 - y0
    grow = .052 * h; at = lambda t, g: (cx + (rx + g) * np.sin(np.radians(t)), cy + (ry + g) * np.cos(np.radians(t)))
    sheet = a[int(np.clip(cy - ry - 2 * grow, 0, H - 1)), int(cx)]; plain = ends is None; solid = a[..., 3] > 60 if plain else (np.abs(a - sheet).max(2) > 24); ends = None if plain or isinstance(ends, str) else ends; val = lambda t, g: solid[tuple(int(np.clip(v, 0, m - 1)) for v, m in zip(at(t, g)[::-1], (H, W)))]
    if ends is None:
        ends = []
        for d in (-1, 1):
            t = 8
            while t < 100 and any(val(d * (t + e), grow + .03 * h) for e in (0, 2, 4)): t += 1
            ends.append(d * (t - 1))
    lim = y1 - top * h; e = []
    for t in ends:
        while at(t, grow)[1] < lim and abs(t) > 5: t -= np.sign(t)
        e.append(t)
    if e[1] - e[0] < 25: return im, ends
    (ax, ay), (bx, by) = at(e[0], grow * 1.25), at(e[1], grow * 1.25); Y, X = np.mgrid[:H, :W].astype(np.float32); s = ((X - ax) / (bx - ax)).clip(0, 1); line = ay + (by - ay) * s - .035 * h * 4 * s * (1 - s)
    inside = ((X - cx) / (rx + grow * 1.12)) ** 2 + ((Y - cy) / (ry + grow * 1.12)) ** 2 < 1; hole = inside & (Y > line) & (X > ax) & (X < bx)
    # the drawing itself, a little away from the bite, is carried on toward the middle
    ring = ((X - cx) / (rx + grow + skip * h)) ** 2 + ((Y - cy) / (ry + grow + skip * h)) ** 2 >= 1
    mid = np.abs(X - cx) < .5 * (Y - cy)  # under the chin the neckline's own dark line is not carried on
    turn = np.degrees(np.arctan2((X - cx) / rx, (Y - cy) / ry)); src = ring & (turn > e[0] + 1) & (turn < e[1] - 1) & ~(mid & (a[..., :3].sum(2) < 260)) & (a[..., 3] > 250) & (Y > np.minimum(ay, by) - .02 * h); box = (slice(max(0, int(min(ay, by) - .1 * h)), min(H, int(y1 + .4 * h))), slice(max(0, int(ax - .3 * h)), min(W, int(bx + .3 * h))))
    i, j = N.distance_transform_edt(~src[box], return_distances=False, return_indices=True); near = a[box][i, j]; out = a.copy()
    if plain: out[inside & (Y <= line) & (X > ax) & (X < bx), 3] = 0  ; wide = ((X - cx) / (rx + 2.2 * grow)) ** 2 + ((Y - cy) / (ry + 2.2 * grow)) ** 2 < 1; near_ = N.binary_dilation(np.abs(a[..., :3] - (150, 205, 175)).max(2) < 14, iterations=max(2, round(.012 * h))); out[wide & near_ & (Y <= line) & (X > ax) & (X < bx), 3] = 0  # loose strokes and bits of the work sheet left over in the bite
    # everything between the kept drawing and the bite, below the line, is new: one piece, no seam
    band = ~ring & (Y > line) & (X > ax - .02 * h) & (X < bx + .02 * h); m = N.gaussian_filter(band[box].astype(np.float32), .0022 * h)[..., None]; nick = band & (np.abs(X - cx) < .7 * rx); m = np.where((hole | nick)[box][..., None], 1, m * (a[box][..., 3:] > 250)); out[box] = out[box] * (1 - m) + near * m; out[box][..., 3] = np.maximum(a[box][..., 3], np.where((hole | nick)[box], 255, 0))
    # the ink line along the shoulders
    dark = a[box][(a[box][..., 3] > 250)]; dark = dark[np.argsort(dark[:, :3].sum(1))[:max(50, len(dark) // 200)]].mean(0)[:3]; pen = .0105 * h; d = np.abs(Y - line - pen); q = ((pen + .5 - d).clip(0, 1) * ((X > ax - pen) & (X < bx + pen)))[..., None]; out[..., :3] = out[..., :3] * (1 - q) + dark * q; out[..., 3:] = np.maximum(out[..., 3:], q * 255)
    return Image.fromarray(out.clip(0, 255).astype(np.uint8)), ends
