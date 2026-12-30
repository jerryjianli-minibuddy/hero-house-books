"""Corrections of Dec 30 on the finished Museum pictures, after museum.py and museum-fix.py:

    python3 museum-fix2.py <folder with the finished print pictures> <out dir>

back: Mr. Plunk's far wing is one smooth shape. room-three: the inner edge of the gold frame is a straight ink line."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D, OUT = sys.argv[1:3]

im = Image.open(f'{D}/back.webp'); mode = im.mode; im = im.convert('RGBA'); W = im.width; z = W / 2625 / 2.83; S = 4; bx = (round(.22 * W), round(.76 * W)); n = (round(520 * z), round(891 * z)); c = im.crop((*bx, bx[0] + n[0], bx[1] + n[1])); T = lambda l: [(x * z * S, y * z * S) for x, y in l]
new = Image.new('RGB', (n[0] * S, n[1] * S)); d = ImageDraw.Draw(new); m = Image.new('L', new.size, 0); e = ImageDraw.Draw(m)
light, dark, ink = (186, 200, 214), (72, 91, 113), (30, 33, 42)
def curve(p, k=40):
    """a smooth line through the points"""
    p = np.array(p, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); t = np.linspace(0, 1, k)[:, None]; return [tuple(v) for i in range(1, len(q) - 2) for v in .5 * (2 * q[i] + (q[i + 1] - q[i - 1]) * t + (2 * q[i - 1] - 5 * q[i] + 4 * q[i + 1] - q[i + 2]) * t ** 2 + (3 * q[i] - q[i - 1] - 3 * q[i + 1] + q[i + 2]) * t ** 3)]
seam = curve([(262, 236), (300, 306), (340, 380), (366, 440), (380, 510), (384, 580), (372, 650)]); right = curve([(377, 366), (396, 420), (407, 470), (411, 530), (404, 592), (389, 636), (368, 658)]); left = curve([(257, 400), (262, 470), (276, 520), (298, 572), (326, 622), (350, 648), (368, 658)])
e.polygon(T([(258, 232), *seam[:120], *right, *left[::-1], (256, 400)]), fill=255); d.rectangle((0, 0, *new.size), fill=light)
d.polygon(T([(258, 420), (262, 470), *left, (352, 640), (322, 596), (300, 546), (284, 470), (280, 420)]), fill=(168, 184, 201)); d.polygon(T([*seam, *right[::-1], (377, 366), (340, 300)]), fill=dark)
for l, w in ((seam, 7), (right, 9), (left, 9)): d.line(T(l), fill=ink, width=round(w * z * S), joint='curve'); e.line(T(l), fill=255, width=round(w * z * S)) if l is not seam else None
new = new.resize(n, Image.LANCZOS); m = np.asarray(m.resize(n, Image.LANCZOS)).astype(np.float32)[..., None] / 255; a = np.asarray(c).astype(np.float32); b = np.asarray(new).astype(np.float32); Y = np.mgrid[:n[1], :n[0]][0][..., None] / z
keep = np.clip((110 - a[..., :3].max(2, keepdims=True)) / 50, 0, 1) * np.clip((395 - Y) / 20, 0, 1); a[..., :3] = np.where(m > 0, a[..., :3] * (1 - m) + (b * (1 - keep) + np.minimum(a[..., :3], b) * keep) * m, a[..., :3])
# above the old step the upper part of the dark band stays as it was painted
old = np.asarray(c).astype(np.float32); X = np.mgrid[:n[1], :n[0]][1][..., None] / z; line = np.interp(Y[..., 0], [236, 306, 380, 440], [262, 300, 340, 366])[..., None]; up = np.clip((405 - Y) / 40, 0, 1) * (X > line + 2); a[..., :3] = a[..., :3] * (1 - up) + old[..., :3] * up
im.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)), bx); im.convert(mode).save(f'{OUT}/back.webp', quality=90, method=4)

f = Image.open(f'{D}/room-three-fr.webp').convert('RGBA'); g = Image.open(f'{D}/room-three.webp').convert('RGB'); w, h = f.size; A = np.asarray(f)[..., 3] < 128; ys, xs = np.where(A)
y0, y1 = (int(np.median(v[(v > 0)])) for v in (A.argmax(0)[xs.min() + 40:xs.max() - 40], h - A[::-1].argmax(0)[xs.min() + 40:xs.max() - 40])); x0, x1 = (int(np.median(v)) for v in (A.argmax(1)[ys.min() + 40:ys.max() - 40], w - A[:, ::-1].argmax(1)[ys.min() + 40:ys.max() - 40]))
t = round(h * .0019); print('hole', x0, y0, x1, y1, t)
for q in (f, g):
    d = ImageDraw.Draw(q); d.rectangle((x0 - t, y0 - t, x1 + t - 1, y1 + t - 1), outline=(52, 33, 18) + ((255,) if q.mode == 'RGBA' else ()), width=t)
al = np.asarray(f).copy(); al[y0 + 1:y1 - 1, x0 + 1:x1 - 1, 3] = 0; Image.fromarray(al).save(f'{OUT}/room-three-fr.webp', quality=90, method=4); g.save(f'{OUT}/room-three.webp', quality=90, method=4)
