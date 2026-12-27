"""The pictures of Who Took {Kid}'s Six?: finished scenes, one page or two pages wide. Where a photo goes (a card, the lens, the four cards on the wall), the picture gets a hole with the photo behind it.

    python3 who-took-six.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

The place of every hole is printed in percent of its picture: that is `win` in assets/gifts.js."""
from pictures import *

for n, at in {'doormat': 1, 'basket': 1, 'list-eyes': 1, 'big-box': 1}.items():
    if has(n): save(square(get(n), at), n)
# the night: the snail (and the fly) close up in the lamplight, the dark wall above them runs out into plain night, where the words stand
for n, o, s, l, t in (('night-1', 'night-alone', 1.2, .167, .51), ('night-2', 'night-both', 1.9, .34, .485)):
    im = square(get(o), 1); b = im.resize((round(PX * s),) * 2, Image.LANCZOS); x, y = round(PX * s * l), round(PX * s * t); b = b.crop((x, y, x + PX, y + round(PX * .52))); m = Image.linear_gradient('L').resize((PX, round(PX * .14))); f = Image.new('L', b.size, 255); f.paste(m, (0, 0)); p = Image.new('RGB', (PX, PX), (31, 37, 56)); p.paste(b, (0, PX - b.height), f); save(p, n)
if has('night-close'): save(square(get('night-close'), 1), 'night-2')
def six(w):
    """the pale six on the wall, half as large again: its lightening is taken off the wallpaper and put back larger, with the nail on top"""
    import cv2
    a = np.asarray(w).astype('float32'); S = PX / 900; x0, y0, x1, y1 = [round(v * S) for v in (900 + 325, 108, 900 + 560, 425)]; b = a[y0:y1, x0:x1]; wall = np.median(a[y0:y1, round(1160 * S):round(1220 * S)].reshape(-1, 3), 0)
    lift = cv2.GaussianBlur(cv2.medianBlur(np.clip(b[..., 2], 0, 255).astype('uint8'), 2 * round(9 * S) + 1), (0, 0), 2 * S).astype('float32'); pale = np.percentile(lift, 97); m = np.clip((lift - wall[2]) / (pale - wall[2]), 0, 1); m = np.clip((m - .3) / .4, 0, 1); six_c = np.median(b[m > .95].reshape(-1, 3), 0)
    nail = [round(v * S) for v in (900 + 415, 112, 900 + 462, 147)]; dark = np.zeros(a.shape[:2], 'uint8'); g = a[nail[1]:nail[3], nail[0]:nail[2]].copy(); d = (g.max(2) < 200) | (g[..., 0] - g[..., 2] < 45) & (g.max(2) < 235); d = cv2.dilate(d.astype('uint8'), np.ones((round(3 * S) | 1,) * 2)); dark[nail[1]:nail[3], nail[0]:nail[2]] = cv2.dilate(d, np.ones((round(5 * S) | 1,) * 2))
    a = cv2.inpaint(a.astype('uint8'), dark, 5 * S, cv2.INPAINT_TELEA); b = a[y0:y1, x0:x1]; base = np.dstack([cv2.medianBlur(b[..., c], 2 * round(11 * S) + 1) for c in range(3)]).astype('float32'); res = b.astype('float32') - base; n, l, st, _ = cv2.connectedComponentsWithStats((res.sum(2) < -75).astype('uint8')); drawn = np.isin(l, [i for i in range(1, n) if st[i][4] > 14 * S * S]); ink = cv2.GaussianBlur(cv2.dilate(drawn.astype('float32'), np.ones((round(2 * S) | 1,) * 2)), (0, 0), .6 * S)[..., None]
    # the bare wall behind the old six: its slow change of light, taken from the wall around it, and the drawn flowers on top
    h, v = m.shape; Y, X = np.mgrid[0:h, 0:v] / h; T = np.dstack([np.ones_like(X), X, Y, X * Y, X * X, Y * Y]); far = (cv2.dilate(m, np.ones((round(12 * S) | 1,) * 2)) < .02) & (abs(res.sum(2)) < 9); far[:round(45 * S)] = False
    bare = T @ np.linalg.lstsq(T[far], base[far], rcond=None)[0]; near = cv2.GaussianBlur(cv2.dilate((m > .05).astype('float32'), np.ones((round(14 * S) | 1,) * 2)), (0, 0), 3 * S)[..., None]; a = a.astype('float32'); a[y0:y1, x0:x1] = b * (1 - near) + (bare + res * ink) * near; k = six_c - wall
    e = lambda q: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * round(q * S) + 1,) * 2); m = cv2.morphologyEx(cv2.morphologyEx((m > .5).astype('float32'), cv2.MORPH_CLOSE, e(14)), cv2.MORPH_OPEN, e(14)); m = cv2.GaussianBlur((cv2.GaussianBlur(m, (0, 0), 7 * S) > .47).astype('float32'), (0, 0), 1.2 * S)
    M = cv2.resize(m, None, fx=1.5, fy=1.5, interpolation=cv2.INTER_CUBIC); X, Y = round((900 + 398) * S), round(75 * S); a[Y:Y + M.shape[0], X:X + M.shape[1]] += np.clip(M, 0, 1)[..., None] * k
    nx, ny = X + round(215 * S), Y + round(22 * S); q = cv2.GaussianBlur(d.astype('float32'), (0, 0), max(.5, S * .5))[..., None]; h, v = d.shape; z = a[ny:ny + h, nx:nx + v]; a[ny:ny + h, nx:nx + v] = z * (1 - q) + g * q
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
save(six(wide(get('hall'))), 'hall')
for n in 'garden-noon garden-evening from-above eye-to-eye'.split(): save(wide(get(n)), n)

def holes(im, k):
    """the k largest pale fields, in reading order: each cut a hair under its drawn outline"""
    a = np.asarray(im); lo = a.min(2); m = (lo > 214) & (a.max(2) - lo < 26); m = N.binary_opening(m, iterations=max(1, PX // 500)); l, n = N.label(m); size = N.sum(m, l, range(1, n + 1)); pick = sorted(1 + np.argsort(size)[::-1][:k], key=lambda i: (round(N.center_of_mass(l == i)[0] / PX * 5), N.center_of_mass(l == i)[1])); r = max(1, PX // 550)
    return [Image.fromarray((N.binary_dilation(N.binary_fill_holes(l == i), iterations=2 * r) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r * .6)) for i in pick]
def clue(n, im):
    m = hole(im); save(im, n + '-empty'); frame(im, m, n)
for n in 'clue-card clue-lens clue-rug clue-fly'.split(): clue(n, square(get(n if has(n) else 'clue-lens'), 1))

# the wall with everybody's four photos
if has('wall'): im = square(get('wall'), 1)
else: w = wide(get('morning')); im = w.crop((round(PX * .33), 0, round(PX * 1.33), PX))
every = Image.new('L', im.size, 0); save(im, 'wall-empty')
for i, m in enumerate(holes(im, 4), 1):
    y, x = np.where(np.asarray(m) > 128); print('wall %d win:[%.2f,%.2f,%.2f,%.2f] ratio:%.4f' % (i, x.min() / PX * 100, y.min() / PX * 100, (x.max() + 1 - x.min()) / PX * 100, (y.max() + 1 - y.min()) / PX * 100, (x.max() + 1 - x.min()) / (y.max() + 1 - y.min()))); every = Image.fromarray(np.maximum(np.asarray(every), np.asarray(m)))
r = im.convert('RGBA'); r.putalpha(every.point(lambda v: 255 - v)); save(r, 'wall', 90)

# the cover: the drawing, moved a little to the left and up because the board isn't in the middle of the sheet, and the pinned card on its wall
c = get('cover').resize((PX, PX), Image.LANCZOS); z, dx, dy = .93, round(-.0 * PX), round(.02 * PX); d = PX // 5; a = np.pad(np.asarray(c), ((d, d), (d, d), (0, 0)), 'edge'); c = Image.fromarray(a); c = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS)
x, y = round((.5 * PX + d) * z - .464 * PX), round((.93 * PX + d) * z - .905 * PX); c = c.crop((x, y, x + PX, y + PX)); save(c, 'cover')
plain({'wall': (248, 218, 132), 'night': (31, 37, 56), 'cream': (247, 236, 211), 'red': (178, 58, 46)})
