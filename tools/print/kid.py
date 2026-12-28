"""The child in a drawing, ready for the family's own head. A drawing with a blank white egg for a head becomes a page picture without the egg, and with holes where the skin is: the page puts the color of the child's own skin behind it and the cut-out head on top (kidSkin and kidHead in assets/site.js).

    python3 kid.py <drawing without the child.png> <the same drawing with the child.png> <out.png> <x,y in the egg, in parts of the picture>

Both drawings must be the same apart from the child. Prints where the egg was, as kid:[left, top, right, bottom] in hundredths of the page, for gifts.js."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as N

def kid(o, k, seed, skin=None):
    """o, k: the drawing without and with the child, uint8 RGB, same size. Returns RGBA and the egg's box in parts of the picture"""
    H, W = k.shape[:2]; u = H / 1408; f = k.astype(np.float32); r = lambda v: max(1, round(v * u))
    lab, _ = N.label((f.min(2) > 236) & (np.ptp(f, 2) < 16)); egg = N.binary_fill_holes(lab == lab[round(seed[1] * H), round(seed[0] * W)]) if lab[round(seed[1] * H), round(seed[0] * W)] else None
    if egg is None: raise SystemExit('no white egg at ' + str(seed))
    egg = N.binary_opening(egg, iterations=r(3)); ys, xs = np.where(egg); box = [xs.min(), ys.min(), xs.max() + 1, ys.max() + 1]
    # skin: flat light peach, only where the child is
    new = N.binary_dilation(np.abs(f - o).max(2) > 14, iterations=r(2)); lab, _ = N.label(new); new = lab == lab[(ys.min() + ys.max()) // 2, (xs.min() + xs.max()) // 2]
    peach = new & ~egg & (f[..., 0] > 215) & (f[..., 0] - f[..., 2] > 32) & (f[..., 0] - f[..., 2] < 125) & (f[..., 0] - f[..., 1] > 18) & (f[..., 0] - f[..., 1] < 75)
    lab, n = N.label(N.binary_opening(peach, iterations=r(1))); size = N.sum(peach, lab, range(n + 1)); keep = np.isin(lab, [i for i in range(1, n + 1) if size[i] > 20 * u * u])
    tone = np.median(f[keep], 0); keep &= np.abs(f - tone).max(2) < 60
    # everything between the skin and the ink lines around it is a mix of the two; the darkest it gets there is the ink
    ink = np.array([58, 30, 48], np.float32); d = ink - tone; near = N.binary_dilation(keep, iterations=r(4)); a = ((f - tone) @ d / (d @ d)).clip(0, 1)
    off = np.abs(f - (tone + a[..., None] * d)).max(2); mix = near & (off < 34) | keep; a = np.where(a < .05, 0, a)
    out = np.dstack([f, np.full((H, W), 255, np.float32)]); out[mix, :3] = ink; out[mix, 3] = a[mix] * 255
    # the egg goes, with its line: what was behind it comes back
    ring = N.binary_dilation(egg, iterations=max(r(9), round(.045 * (box[3] - box[1])))); low = box[3] + r(10); ring[low:] = False; soft = N.gaussian_filter(ring.astype(np.float32), .7 * u)[..., None]
    back = np.dstack([o.astype(np.float32), np.full((H, W), 255, np.float32)]); out = np.where(soft > .5, back, out)
    # the neck goes on up, under the chin that will be there
    mid = (box[0] + box[2]) // 2; row = min(H - 1, low + r(1)); span = slice(mid - r(60), mid + r(60)); c = out[row, span]; hole = np.where(c[:, 3] < 128)[0]
    if len(hole):
        x0, x1 = span.start + hole[0] - r(5), span.start + hole[-1] + r(6); out[row - r(34):row, x0:x1] = out[row, x0:x1]
    return out.clip(0, 255).astype(np.uint8), [*(float(v) for v in (box[0] / W, box[1] / H, box[2] / W, box[3] / H))], tone

def hands(im, o, k, b):
    """Hands that are up beside the head belong in front of big hair. im, b: what kid() gave. Returns the layer (only the arms, RGBA) and their shape as an SVG path in hundredths of the page, for kidTop in gifts.js: the skin color lies in that shape. None when no hand is up"""
    H, W = k.shape[:2]; u = H / 1408; x0, y0, x1, y1 = b[0] * W, b[1] * H, b[2] * W, b[3] * H; e = y1 - y0; r = lambda v: max(1, round(v * u))
    d = N.binary_opening(np.abs(k.astype(int) - o).max(2) > 14, iterations=r(1)); lab, _ = N.label(N.binary_dilation(d, iterations=r(2))); d = N.binary_fill_holes(d & (lab == lab[round((y0 + y1) / 2), round((x0 + x1) / 2)]))
    Y, X = np.mgrid[:H, :W]; g = .06 * e; m = d & (Y < y1 + .34 * e) & ((X < x0 - g) | (X > x1 + g)) & (Y > y0 - .3 * e); lab, n = N.label(m); keep = np.zeros_like(m); path = []
    import cv2
    for i in range(1, n + 1):
        c = lab == i; ys = np.where(c)[0]
        if ys.min() > y1 - .1 * e or c.sum() < 200 * u * u: continue
        keep |= c; q = cv2.approxPolyDP(max(cv2.findContours(N.binary_erosion(c, iterations=r(2)).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len), 1.5 * u, True)[:, 0]
        path.append('M' + 'L'.join(f'{x / H * 100:.2f} {y / H * 100:.2f}' for x, y in q) + 'Z')
    if not path: return None
    top = im.copy(); top[..., 3] = (top[..., 3] * N.gaussian_filter(keep.astype(np.float32), .6 * u)).astype(np.uint8); return top, ''.join(path)

if __name__ == '__main__':
    A, B, O, S = sys.argv[1:5]; k = Image.open(B).convert('RGB'); o = Image.open(A).convert('RGB').resize(k.size, Image.LANCZOS)
    im, b, t = kid(np.asarray(o), np.asarray(k), tuple(map(float, S.split(',')))); Image.fromarray(im).save(O); print('kid:', [round(v * 100, 2) for v in b], 'skin', t.round())
