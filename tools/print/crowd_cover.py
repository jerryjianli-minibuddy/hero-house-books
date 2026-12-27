"""More stadium to the left and right of the cover drawing of And the Crowd Goes Wild: the stands go on with the animals of the other side, joined along the line where both match best, so nobody is cut in half or has two heads."""
import numpy as np
from PIL import Image
from scipy import ndimage as N
W = 2816                          # all numbers below are for a drawing this wide
ROOF, DECK, FREE = 920, 1580, 1860   # the roof's edge, the lower edge of the upper stand, where the lower crowd is untouched
def rise(a, s, d):
    """the roof moved up by s and the upper stand's lower edge by d, the lower crowd left where it is"""
    y = np.arange(a.shape[0]); src = np.interp(y, [0, ROOF - s, DECK - d, FREE, a.shape[0]], [0, ROOF, DECK, FREE, a.shape[0]]); i = np.floor(src).astype(int).clip(0, a.shape[0] - 2); f = (src - i)[:, None, None]
    return a[i] * (1 - f) + a[i + 1] * f
def join(l, r, n):
    """l and r share n columns; the cut runs from top to bottom through the best match"""
    e = ((l[:, -n:] - r[:, :n]) ** 2).sum(2); e = e + 40; c = e.copy()
    for y in range(1, len(c)):
        p = np.pad(c[y - 1], 1, constant_values=1e12); c[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    x = np.zeros(len(c), int); x[-1] = c[-1].argmin()
    for y in range(len(c) - 2, -1, -1):
        k = x[y + 1]; lo = max(0, k - 1); x[y] = lo + c[y, lo:k + 2].argmin()
    m = ((np.arange(n)[None] - x[:, None]) / 5 + .5).clip(0, 1)[..., None]
    return np.concatenate([l[:, :-n], l[:, -n:] * (1 - m) + r[:, :n] * m, r[:, n:]], 1)
def fit(o, to, n, s0=0, d0=0):
    """how far a piece of stand has to rise so that its roof and its lower edge go on in the picture beside it"""
    e = lambda s, d, y0, y1: ((rise(o[:, -n:], s, d)[y0:y1] - to[y0:y1, :n]) ** 2).mean()
    s = min(range(s0, s0 + 100, 2), key=lambda s: e(s, s * .4, 750, 1200)); d = min(range(d0, d0 + 70, 2), key=lambda d: e(s, d, 1440, 1660)); return s, d
def left(a, more, cut=60, ov=130, edge=44, high=224, n=36):
    """a with `more` columns added on its left"""
    o = a[:, ::-1]; low = join(o[:, edge:edge + more + cut + ov], a[:, cut:], ov); up = a[:, 44:]; s = d = 0; k = a.shape[1] + more
    while up.shape[1] < k: s, d = fit(o[:, edge:high], up, n, s, d); up = join(rise(o[:, edge:high], s, d), up, n)
    up = up[:, -k:]; f = ((np.arange(a.shape[0]) - 1795) / 30).clip(0, 1)[:, None, None]
    return up * (1 - f) + low * f
def wider(im, l, r):
    a = np.asarray(im.convert('RGB').resize((W, W), Image.LANCZOS)).astype(float)
    a = left(a, l)[:, ::-1]; a = left(a, r)[:, ::-1]
    # one calm sky over the joints: softened sideways, except close to the roof
    s = a[:800]; c = N.gaussian_filter1d(N.median_filter(s[::4, ::4], (9, 9, 1)), 34, axis=1, mode='nearest'); c = np.stack([np.asarray(Image.fromarray(c[..., i].astype('float32')).resize((s.shape[1], 800), Image.BICUBIC)) for i in range(3)], 2)
    x, y = np.arange(s.shape[1]), np.arange(800); m = np.maximum(((l + 170 - x) / 110).clip(0, 1), ((x - (l + W - 170)) / 110).clip(0, 1))[None] * ((790 - y) / 250).clip(0, 1)[:, None]; m = m * (((s.max(2) - c.max(2)) > -60))
    a[:800] = s * (1 - m[..., None]) + (c + np.random.default_rng(3).normal(0, 1.6, s.shape[:2])[..., None]) * m[..., None]
    return Image.fromarray(a.round().clip(0, 255).astype('uint8')).crop((0, round(W * .015), l + W + r, round(W * .985)))
