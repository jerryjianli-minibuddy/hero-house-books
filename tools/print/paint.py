"""Small repairs on finished pictures: fill, borrow a patch, close a hole, draw an ink line. Coordinates are those of an enlarged look at a part: Paint(picture, x0, y0, s) means picture = x0 + u*s, y0 + v*s."""
import numpy as np, cv2
from PIL import Image
S = 4
def curve(P, n=14, closed=False):
    P = np.asarray(P, float); Q = np.vstack([P[-1], P, P[:2]]) if closed else np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o if closed else o + [P[-1]])
class Paint:
    def __init__(s, img, x0=0, y0=0, k=1): s.a = np.asarray(img).astype(np.float32).copy() if not isinstance(img, np.ndarray) else img; s.at(x0, y0, k)
    def at(s, x0, y0, k=1): s.o = np.array((x0, y0), float); s.k = k; return s
    def pts(s, P): return np.asarray(P, float) * s.k + s.o
    def _mask(s, draw, box):
        x0, y0, x1, y1 = box; m = np.zeros(((y1 - y0) * S, (x1 - x0) * S), np.uint8); draw(m, np.array((x0, y0))); return cv2.resize(m, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    def _box(s, Q, pad): H, W = s.a.shape[:2]; return (max(0, int(Q[:, 0].min() - pad)), max(0, int(Q[:, 1].min() - pad)), min(W, int(Q[:, 0].max() + pad + 1)), min(H, int(Q[:, 1].max() + pad + 1)))
    def mask(s, P, soft=0, smooth=False):
        Q = s.pts(curve(P, closed=True) if smooth else P); b = s._box(Q, 3 * soft + 3); m = s._mask(lambda m, o: cv2.fillPoly(m, [np.round((Q - o) * S).astype(np.int32)], 255), b); return (cv2.GaussianBlur(m, (0, 0), soft) if soft else m), b
    def _put(s, m, b, c, alpha=False):
        r = s.a[b[1]:b[3], b[0]:b[2]]; t = m[..., None]; r[..., :3] = r[..., :3] * (1 - t) + c * t
        if alpha and s.a.shape[2] == 4: r[..., 3] = np.maximum(r[..., 3], 255 * m)
    def fill(s, P, col, soft=.6, smooth=False, grain=3, alpha=False):
        m, b = s.mask(P, soft, smooth); r = np.random.default_rng(7).normal(0, 1, m.shape).astype(np.float32); n = cv2.GaussianBlur(r, (0, 0), 14); n = n / (n.std() + 1e-6) * grain; s._put(m, b, np.array(col, np.float32) + n[..., None], alpha); return s
    def clone(s, P, dx, dy, soft=4, smooth=False):
        m, b = s.mask(P, soft, smooth); d = np.round(np.array((dx, dy)) * s.k).astype(int); s._put(m, b, s.a[b[1] + d[1]:b[3] + d[1], b[0] + d[0]:b[2] + d[0], :3].copy()); return s
    def heal(s, P, r=9, smooth=False):
        """close a hole from its edges, with a little of the paper's grain"""
        m, b = s.mask(P, 0, smooth); b2 = s._box(s.pts(P), 60); x0, y0, x1, y1 = b2; M = np.zeros((y1 - y0, x1 - x0), np.float32); M[b[1] - y0:b[3] - y0, b[0] - x0:b[2] - x0] = m; H = (M > .02).astype(np.uint8)
        c = s.a[y0:y1, x0:x1]; q = cv2.inpaint(c[..., :3].clip(0, 255).astype(np.uint8), H * 255, r, cv2.INPAINT_TELEA).astype(np.float32); q = np.where(H[..., None] > 0, cv2.GaussianBlur(q, (0, 0), 5), q); g = cv2.GaussianBlur(np.random.default_rng(3).normal(0, 1, H.shape).astype(np.float32), (0, 0), 3); q += (g / g.std() * 1.6)[..., None]
        t = cv2.GaussianBlur(H.astype(np.float32), (0, 0), 1.2)[..., None]; c[..., :3] = c[..., :3] * (1 - t) + q * t; return s
    def ink(s, P, w=6, col=(12, 14, 20), taper=(0, 0), alpha=False, smooth=True):
        """a line, w wide in picture points; taper = how much thinner each end gets (0 to 1)"""
        Q = s.pts(curve(P) if smooth and len(P) > 2 else P); b = s._box(Q, w + 2)
        if len(Q) < 12: Q = np.array([Q[i] + (Q[i + 1] - Q[i]) * t for i in range(len(Q) - 1) for t in np.arange(20) / 20] + [Q[-1]])
        n = len(Q)
        def d(m, o):
            for i in range(n - 1):
                u = i / (n - 1); f = min(1, 1 - taper[0] * max(0, 1 - u / .35), 1 - taper[1] * max(0, 1 - (1 - u) / .35)); A, B = [tuple(int(v) for v in np.round((q - o) * S)) for q in (Q[i], Q[i + 1])]; cv2.line(m, A, B, 255, max(1, round(w * f * S)), cv2.LINE_AA)
        s._put(s._mask(d, b), b, np.array(col, np.float32), alpha); return s
    def image(s): return Image.fromarray(s.a.clip(0, 255).astype(np.uint8))
