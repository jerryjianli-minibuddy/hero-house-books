"""What museum.py, true-kid.py and crowd.py share: a drawing cut to one page or two, and the hole where a photo shows through.

    python3 <book>.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N

P, OUT = sys.argv[1:3]
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 1100
os.makedirs(OUT, exist_ok=True)
has = lambda n: os.path.exists(f'{P}/{n}.png')
get = lambda n: Image.open(f'{P}/{n}.png').convert('RGB')
def save(im, n, q=88): im.save(f'{OUT}/{n}.webp', quality=q, method=4)
def square(im, at=.5):
    s = min(im.size); y = round((im.height - s) * at); x = (im.width - s) // 2; return im.crop((x, y, x + s, y + s)).resize((PX, PX), Image.LANCZOS)
def wide(im):
    h = min(im.height, im.width // 2); x = (im.width - 2 * h) // 2; return im.crop((x, 0, x + 2 * h, h)).resize((PX * 2, PX), Image.LANCZOS)

def hole(im, white=249):
    """the largest plain white field, with a soft edge that reaches a hair under the drawn frame; white=225 for a cream screen"""
    a = np.asarray(im).min(2) > white; l, k = N.label(a); i = 1 + int(np.argmax(N.sum(a, l, range(1, k + 1)))); m = N.binary_fill_holes(l == i)
    r = max(1, PX // 700); m = N.binary_opening(m, iterations=r); near = N.binary_dilation(m, iterations=6 * r) & (np.asarray(im).min(2) > white - 15); m = N.binary_dilation(N.binary_fill_holes(m | near), iterations=r); return Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r * .6))
def frame(im, m, n):
    y, x = np.where(np.asarray(m) > 128); w, h = im.size; b = (x.min(), y.min(), x.max() + 1, y.max() + 1)
    print(n, 'win:[%.2f,%.2f,%.2f,%.2f] ratio:%.4f' % (b[0] / w * 100, b[1] / h * 100, (b[2] - b[0]) / w * 100, (b[3] - b[1]) / h * 100, (b[2] - b[0]) / (b[3] - b[1])))
    r = im.convert('RGBA'); r.putalpha(m.point(lambda v: 255 - v)); save(r, n, 90)
def fill(im, m, color):
    """the white field in one color, for a photo that wasn't sent"""
    a = np.asarray(im).astype(np.float32); k = np.asarray(m)[..., None] / 255.; return Image.fromarray((a * (1 - k) + np.array(color, np.float32) * k).clip(0, 255).astype('uint8'))
def split(im, m, board, line, dark=False):
    """a frame or screen that lies across the fold: a plain field for words in its left half, the photo only in the right half, so that no face lies in the fold"""
    c = round(PX * 1.02); g = max(2, round(PX * .006)); m = np.asarray(m)
    if dark:  # on a dark board the light rim around ears and hair would show
        near = np.asarray(Image.fromarray(m).filter(ImageFilter.MaxFilter(2 * (PX // 90) + 1))) > 0; low = np.asarray(im).min(2).astype(np.float32); near = N.binary_dilation(N.binary_propagation(m > 0, mask=(m > 0) | near & (low > 178)), iterations=max(1, PX // 1300))  # only up to the drawn outline, never the fur inside it
        m = np.maximum(m, near * ((low - 110) / 125 * 255).clip(0, 255)).astype('uint8')
    l = m.copy(); l[:, c:] = 0; r = m.copy(); r[:, :c] = 0
    b = l.copy(); b[:, :c - g] = 0; return fill(fill(im, Image.fromarray(l), board), Image.fromarray(b), line), Image.fromarray(r)
def unstar(im, x0, y0, x1, y1, lift=9):
    """take the stars out of a piece of sky (hundredths of a page): behind words they look like periods"""
    u = PX / 100; b = [round(v * u) for v in (x0, y0, x1, y1)]; b[2] = min(b[2], im.width); c = im.crop(b).convert('RGB'); a = np.asarray(c).astype(int); w = max(5, round(PX * .016)) | 1
    k = 1 if PX < 1500 else 3; s = np.asarray(c.resize((max(1, c.width // k), max(1, c.height // k)), Image.BOX)); q = max(5, w // k) | 1
    calm = np.asarray(Image.fromarray(np.dstack([N.median_filter(s[..., i], q) for i in range(3)])).filter(ImageFilter.GaussianBlur(q / 6)).resize(c.size, Image.BICUBIC)).astype(int)
    star = (a - calm).min(2) > lift; l, n = N.label(star); z = np.bincount(l.ravel()); ok = np.flatnonzero(z >= max(2, (PX / 1100) ** 2 * 2)); star = np.isin(l, ok[ok > 0])
    m = Image.fromarray((N.binary_dilation(star, iterations=max(2, round(PX * .0028))) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(max(.8, PX * .0008))); im = im.convert('RGB').copy(); im.paste(Image.fromarray(calm.astype('uint8')), b[:2], m); return im
def plain(colors):
    for n, c in colors.items(): Image.new('RGB', (PX * 2, PX) if PX > 2000 else (400, 200), c).save(f'{OUT}/g-{n}.webp', lossless=True)
def fold(im, at):
    """the picture a little larger, so that its line `at` (0 to 1) lies in the fold, where nobody may stand"""
    f = 2 * min(at, 1 - at); w = im.width * f; h = im.height * f; x = im.width * at - w / 2; return im.crop((round(x), round(im.height - h), round(x + w), im.height))
def edge(im, part=.015):
    """without the outermost strip, where some drawings show the end of the paint"""
    x, y = round(im.width * part), round(im.height * part); return im.crop((x, y, im.width - x, im.height - y))
def box(m, im):
    """a straight frame: the hole is a plain rectangle, grown on each side as far as the field stays pale"""
    y, x = np.where(np.asarray(m) > 128); b = [x.min(), y.min(), x.max() + 1, y.max() + 1]; a = np.asarray(im).min(2); most = PX // 100; dx, dy = (b[2] - b[0]) // 10, (b[3] - b[1]) // 10
    line = lambda i, v: np.median(a[b[1] + dy:b[3] - dy, v] if i % 2 == 0 else a[v, b[0] + dx:b[2] - dx])
    for i, d in enumerate((-1, -1, 1, 1)):
        for _ in range(most):
            if line(i, b[i] + (d if d < 0 else 0)) < 190: break
            b[i] += d
    r = np.zeros(a.shape, 'uint8'); r[b[1]:b[3], b[0]:b[2]] = 255; return Image.fromarray(r).filter(ImageFilter.GaussianBlur(max(1, PX // 700) * .6))
def cover(im, size, left, top, side=.05, over=.06, calm=False, pull=0):
    """a square cover drawing made smaller, because the board of the printed cover shows only 7.5 to 88.4 percent of the picture's width and 7.5 to 92.5 of its height. The wall or sky around it goes on: the outermost strips (side, over: their width) are laid out again and again, mirrored. calm: without the stars, which would stand there in rows. pull: above and below, only a strip this high is pulled longer instead, where a mirror would double the feet or bend a pillar."""
    w = round(PX * size); im = np.asarray(im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)); h = im.shape[0]; l, t = round(PX * left), round(PX * top); r, b = PX - l - w, PX - t - h; a, c = round(w * side), round(w * over)
    if r > 0: im = np.concatenate([im[:, :-a], np.pad(im[:, -a:], ((0, 0), (0, r), (0, 0)), 'symmetric')], 1)
    if l > 0: im = np.concatenate([np.pad(im[:, :a], ((0, 0), (l, 0), (0, 0)), 'symmetric'), im[:, a:]], 1)
    if pull:
        k = round(h * pull); draw = lambda c, n: np.asarray(Image.fromarray(c).resize((c.shape[1], n), Image.BICUBIC)); im = np.concatenate([draw(im[:k], k + max(t, 0)), im[k:-k], draw(im[-k:], k + max(b, 0))], 0); return Image.fromarray(im[:PX, :PX])
    if t > 0:
        up = np.pad(im[:c], ((t, 0), (0, 0), (0, 0)), 'symmetric')[:t]
        if calm: up = np.asarray(Image.fromarray(up).resize((PX // 4, t // 4), Image.BOX).filter(ImageFilter.MedianFilter(2 * (PX // 200) + 1)).resize((PX, t), Image.BICUBIC))
        im = np.concatenate([up, im], 0)
    if b > 0: im = np.concatenate([im[:-c], np.pad(im[-c:], ((0, b), (0, 0), (0, 0)), 'symmetric')], 0)
    return Image.fromarray(im[:PX, :PX])
def stickers(names, width, prefix='t-', small='stickers'):
    """cut-out things: names = {name in the book: file}, width in percent of a page. For print from <pictures dir>/stickers, enlarged by tools/print/stickers-big.py; for the site from the folder beside large/."""
    d = f'{P}/{small}' if os.path.isdir(f'{P}/{small}') else f'{P}/../{small}'
    for n, f in names.items():
        im = Image.open(f'{d}/{f}.png').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()); k = PX * width / 100 / max(im.size)
        save(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS), prefix + n, 88)
def heal(im, spots):
    """paint out small things on a plain light ground: spots = ovals (middle x, middle y, half width, half height) in hundredths of a page; each is filled smoothly from the light part of its rim, never from a drawn line."""
    a = np.asarray(im.convert('RGB')).astype(np.float32); u = PX / 100
    for x, y, rx, ry in spots:
        x0, y0, x1, y1 = (round(v * u) for v in (x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1)); c = a[y0:y1, x0:x1]; Y, X = np.mgrid[y0:y1, x0:x1] / u; m = ((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2 < 1; r = max(1, PX // 700)
        dark = N.binary_dilation((c.min(2) < 200) & ~m, iterations=r); w = (~m & ~dark).astype(np.float32); f = np.zeros_like(c); got = np.zeros(m.shape, bool)
        for s in (2 * r, 5 * r, 12 * r, 30 * r, 90 * r):  # near the rim its own color, further in a wider mean
            d = N.gaussian_filter(w, s); new = (d > .02) & ~got; f[new] = (N.gaussian_filter(c * w[..., None], (s, s, 0)) / np.maximum(d, 1e-6)[..., None])[new]; got |= new
        f = np.where((w > 0)[..., None], c, f)
        for _ in range(60): f = np.where((w > 0)[..., None], c, N.gaussian_filter(f, (2 * r, 2 * r, 0)))
        a[y0:y1, x0:x1] = np.where(m[..., None], f, c)
    return Image.fromarray(a.clip(0, 255).astype('uint8'))
def quiet(im, boxes, keep=.25, lift=0):
    """behind words: small drawn things paler and, with lift, the ground lighter; boxes in hundredths of a page, with soft edges"""
    a = np.asarray(im).astype(np.float32)
    for b in boxes:
        x0, y0, x1, y1 = [round(v * PX / 100) for v in b]; e = round(PX * .03); c = a[y0:y1, x0:x1]; S = 8 if PX > 2000 else 3; s = Image.fromarray(c.astype('uint8')).resize((c.shape[1] // S, c.shape[0] // S), Image.BOX); base = np.dstack([N.gaussian_filter(N.percentile_filter(np.asarray(s)[..., i], 65, size=max(5, round(PX * .05 / S))).astype(np.float32), PX / 90 / S) for i in range(3)]); base = np.asarray(Image.fromarray(base.astype('uint8')).resize(c.shape[1::-1], Image.BICUBIC)).astype(np.float32); base += (255 - base) * lift
        Y, X = np.mgrid[0:c.shape[0], 0:c.shape[1]]; f = np.minimum(np.minimum(X, c.shape[1] - X), np.minimum(Y if y0 > 0 else e, c.shape[0] - Y)) / e; f = np.clip(f, 0, 1); f = (f * f * (3 - 2 * f) * (1 - keep))[..., None]; a[y0:y1, x0:x1] = c * (1 - f) + base * f
    return Image.fromarray(a.clip(0, 255).astype('uint8'))
def grow(im, m, reach=.035):
    """the hole of a gold frame also takes in the pale painted shadow along the frame's edge, or a light strip stands between the photo and the gold"""
    a = np.asarray(im).astype(int); m = np.asarray(m) > 128; lo = a.min(2); pale = (lo > 150) & (a.max(2) - lo < 45); near = N.distance_transform_edt(~m) < PX * reach
    l, k = N.label(m | (pale & near)); g = l == np.bincount(l[m]).argmax(); r = max(1, PX // 900); g = N.binary_fill_holes(N.binary_opening(g, iterations=r) | m); g = N.binary_dilation(g, iterations=r)
    return Image.fromarray((g * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r * .7))
def doorway(m):
    """an opening whose edges have no drawn line: four smooth edges through the ragged ones"""
    m = np.asarray(m) > 128; h, w = m.shape; ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); d = (x1 - x0) // 12
    def fit(t, v, deg):
        t, v = t.astype(float), v.astype(float); ok = np.ones(len(t), bool)
        for _ in range(6): c = np.polyfit(t[ok], v[ok], deg); e = np.abs(np.polyval(c, t) - v); ok = e <= max(1, np.median(e[ok]) * 2.5)
        return c
    X = np.arange(x0 + d, x1 - d // 2); top = fit(X, m[:, X].argmax(0), 2); bot = fit(X, h - 1 - m[::-1, X].argmax(0), 1); Y = np.arange(y0 + 3 * d, y1 - d); left = fit(Y, m[Y].argmax(1), 1); right = fit(Y, w - 1 - m[Y, ::-1].argmax(1), 1)
    yy, xx = np.mgrid[0:h, 0:w]; g = (yy >= np.polyval(top, xx)) & (yy <= np.polyval(bot, xx)) & (xx >= np.polyval(left, yy)) & (xx <= np.polyval(right, yy)); return Image.fromarray((g * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(max(.6, PX / 1600)))
