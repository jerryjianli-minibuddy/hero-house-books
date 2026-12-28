"""The pictures of Who Took {Kid}'s Six?: finished scenes, one page or two pages wide. Where a photo goes (a card, the lens, the four cards on the wall), the picture gets a hole with the photo behind it.

    python3 who-took-six.py <pictures dir> <out dir> <page width in px, 1100 for the site, 2625 for print> <folder with the big child's poses>

The place of every hole is printed in percent of its picture: that is `win` in assets/gifts.js."""
from pictures import *
KEEP = {}; write = save
def save(im, n, q=88): KEEP[n] = im; write(im, n, q)

for n, at in {'doormat': 1, 'basket': 1, 'list-eyes': 1, 'big-box': 1}.items():
    if has(n): save(square(get(n), at), n)
# the night: the snail (and the fly) close up in the lamplight, the dark wall above them runs out into plain night, where the words stand
for n, o, s, l, t in (('night-1', 'night-alone', 1.2, .167, .51),):
    im = square(get(o), 1); b = im.resize((round(PX * s),) * 2, Image.LANCZOS); x, y = round(PX * s * l), round(PX * s * t); b = b.crop((x, y, x + PX, y + round(PX * .52))); m = Image.linear_gradient('L').resize((PX, round(PX * .14))); f = Image.new('L', b.size, 255); f.paste(m, (0, 0)); p = Image.new('RGB', (PX, PX), (31, 37, 56)); p.paste(b, (0, PX - b.height), f); save(p, n)
def calm(im, end):
    """the flowers of the wallpaper paler where words stand on them; end = how far down on the left and on the right page, in hundredths"""
    a = np.asarray(im).astype(np.float32); k = 2 * (PX // 24) + 1; s = im.resize((PX // 2, PX // 4)); base = np.asarray(s.filter(ImageFilter.ModeFilter(9)).filter(ImageFilter.MedianFilter(41)).filter(ImageFilter.GaussianBlur(PX / 90)).resize(im.size, Image.BICUBIC)).astype(np.float32)
    f = np.zeros(a.shape[:2], np.float32); Y = np.mgrid[0:PX, 0:1][0] * 100 / PX
    for i, e in enumerate(end): f[:, i * PX:(i + 1) * PX] = np.clip((e - Y) / 5, 0, 1)
    f = np.asarray(Image.fromarray((f * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(PX / 30))).astype(np.float32)[..., None] / 255 * .72; return Image.fromarray((a * (1 - f) + base * f).clip(0, 255).astype('uint8'))
if has('night-close'):  # a little smaller and lower, so that no word stands on his eyes; the wall runs out into the same plain night
    z, ground = .77, (31, 37, 56); b = square(get('night-close'), 1).resize((round(PX * z),) * 2, Image.LANCZOS); h = b.width; Y, X = np.mgrid[0:h, 0:h] / h
    # beside Marge the wall goes on: its light and the skirting board as they are at the edge, its flowers from one pattern step further left
    a = np.asarray(b).astype(np.float32); soft = np.asarray(b.filter(ImageFilter.GaussianBlur(h / 22))).astype(np.float32); D = a - soft; join, end = round(h * .957), round(h * .985); top = np.s_[round(h * .12):round(h * .44)]
    miss = lambda m, n: float(((m - n) ** 2).mean()); g = D[top].mean(2); right = round(h * .93)
    step = min(range(round(h * .13), round(h * .19)), key=lambda k: miss(g[:, k:right], g[:, :right - k])); drop = min(range(round(h * .15), round(h * .2)), key=lambda k: miss(D[round(h * .3):round(h * .44), :right].mean(2), D[round(h * .3) - k:round(h * .44) - k, :right].mean(2)))
    W = PX - join; e = np.concatenate([a, np.repeat(a[:, -1:], PX - h, 1)], 1); edge = np.median(a[:, round(h * .966):end], 1); light = np.median(soft[:, round(h * .966):end], 1); wall = round(h * .685); y = np.arange(wall); y2 = np.maximum(y - 2 * drop, 0); up = np.clip((y / h - .35) / .09, 0, 1)[:, None]; low = round(h * .735); edge[low:] = N.gaussian_filter1d(edge[low:], h / 14, axis=0); light[round(h * .61):wall] = light[round(h * .61)]  # no brown of the skirting board on the wall
    rng = np.random.default_rng(7); n = np.asarray(Image.fromarray((rng.random((h // 5, W // 5)) * 255).astype('uint8')).resize((W, h), Image.BICUBIC)).astype(np.float32)
    for x in range(join, PX):
        sx = x
        while sx >= right: sx -= step
        new = edge + (n[:, x - join, None] - 128) / 45; new[:wall] = light[:wall] + D[y, sx] * (1 - up) + D[y2, sx] * up; k = min(1, (x - join) / (end - join)); e[:, x] = a[:, x] * (1 - k) + new * k if x < h else new
    # the floorboards go on too: their gaps all come from one point high above the middle, a fifth of a page apart, with two fine lines of grain on each board
    Y, X = np.mgrid[0:h, 0:PX] / h; far = (Y - .496) / (1 - .496); u = (X - .5) / np.maximum(far, .1) / .1218; side = np.clip((X * h - join) / (end - join), 0, 1) * (Y > .7365); wob = .012 * np.sin(Y * 31 + X * 9)
    for shift, thick, dark in ((0, .0021, .62), (.33, .0008, .3), (.71, .0008, .24)):
        d = np.abs((u + shift + wob * (shift > 0) + .5) % 1 - .5) * .1218 * far; k = np.clip((thick * (.6 + .6 * far) - d) * h / 1.2 + .5, 0, 1) * side * dark; k = k * (np.clip(np.sin(Y * 23 + np.floor(u) * 2.1) * 3 + 1.2, 0, 1) if shift else 1); e = e * (1 - k[..., None]) + np.array((58, 34, 26), np.float32) * k[..., None]
    b = Image.fromarray(e.clip(0, 255).astype('uint8')); Y, X = np.mgrid[0:h, 0:PX] / h
    f = np.clip((Y - .1) / .37, 0, 1); f = f * f * (3 - 2 * f); p = Image.new('RGB', (PX, PX), ground); p.paste(b, (0, PX - h), Image.fromarray((f * 255).astype('uint8'))); save(p, 'night-2')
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
def sky(im, top, at=(.026, .034), pane=None):
    """more room over the garden for the words: door, frame and wall run on upward from a row where their lines are whole, the sky runs on evenly; pane = left and right side of the glass in the door"""
    a = np.asarray(im).astype(np.float32); r0, r1 = [round(PX * v) for v in at]; row = np.median(a[r0:r1], 0); t = round(PX * top) + r0; up = np.repeat(row[None], t, 0); Y, X = np.mgrid[0:t, 0:2 * PX].astype(np.float32); wall = round(PX * .6)
    if pane:  # the light on the window slants out of it on the right; above, the glass is plain
        u, v = [round(PX * q) for q in pane]; up[:, u:v] = np.median(row[u:u + (v - u) // 2], 0)
    s = N.gaussian_filter1d(row[wall:], PX / 30, axis=0, mode='nearest'); far = np.median(row[wall:], 0); f = np.clip(Y[:, :1] / t, 0, 1); f = (f * f * (3 - 2 * f))[..., None]; up[:, wall:] = far * (1 - f) + s[None] * f + (np.random.default_rng(1).random((t, 2 * PX - wall, 1), np.float32) - .5) * 2
    j = PX // 60; g = np.linspace(1, 0, j)[:, None, None]; low = a[r0:].copy(); low[:j, wall:] = s * g + low[:j, wall:] * (1 - g); return Image.fromarray(np.concatenate([up, low])[:PX].clip(0, 255).astype('uint8'))
save(quiet(six(wide(get('hall'))), [(105, 2, 150, 68)], .25), 'hall'); save(sky(wide(get('garden-noon')), .1, pane=(.2095, .3785)), 'garden-noon'); save(sky(wide(get('garden-evening')), .05, (.005, .012)), 'garden-evening'); save(quiet(wide(get('from-above')).point(lambda v: min(255, round(v * 1.2))), [(102, 0, 166, 42), (100, 78, 142, 96)], .5), 'from-above'); save(calm(wide(get('eye-to-eye')), (40, 50)), 'eye-to-eye')

STEP = .1317  # the wallpaper's flowers repeat after this part of a page
def unpin(im, *spots):
    """the drawn nails and their shadows go: each nail stood in the middle of the paper's upper edge, where a photo has the child's head. Wallpaper, edge and paper come from one flower further along, moved until their lines meet. spots = left, top, right, bottom of a nail and the side to copy from, in parts of a page"""
    a = np.asarray(im).astype(np.float32); out = a.copy()
    for x0, y0, x1, y1, side in spots:
        x0, y0, x1, y1 = [round(v * PX) for v in (x0, y0, x1, y1)]; r = PX // 90; old = a[y0:y1, x0:x1]; g = max(1, PX // 1300); best = None
        for dx in range(round(PX * (STEP - .004)), round(PX * (STEP + .004)) + 1, g):  # the paper's edge isn't quite straight: how far up or down is found for the left and the right rim apart
            fit = []
            for rim in (np.s_[:, :r], np.s_[:, -r:]):
                fit.append(min((float(np.abs(a[y0 + dy:y1 + dy, x0 + side * dx:x1 + side * dx][rim] - old[rim]).mean()), dy) for dy in range(-(PX // 110), PX // 110 + 1, g)))
            if best is None or fit[0][0] + fit[1][0] < best[0]: best = (fit[0][0] + fit[1][0], dx, fit[0][1], fit[1][1])
        _, dx, d0, d1 = best; X = np.arange(x0, x1); d = d0 + (d1 - d0) * (X - x0) / (x1 - x0); Y = np.arange(y0, y1)[:, None] + d[None]; new = np.dstack([N.map_coordinates(a[..., c], [Y, np.broadcast_to(X + side * dx, Y.shape)], order=1) for c in range(3)])
        k = np.zeros(old.shape[:2], np.float32); k[r // 2:-(r // 2), r // 2:-(r // 2)] = 1; k = np.asarray(Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r / 5))).astype(np.float32)[..., None] / 255
        out[y0:y1, x0:x1] = old * (1 - k) + new * k
    return Image.fromarray(out.clip(0, 255).astype('uint8'))
def tape(im, spots, w):
    """a strip of paper tape over each upper corner; spots = the corners in hundredths of a page, left ones first in each pair; w = its length in hundredths"""
    from PIL import ImageDraw
    z = 4; L, H, ink = round(w * PX / 100) * z, round(w * PX / 100 * .36) * z, max(1, round(PX * .0021)) * z; im = im.copy()
    for i, (x, y) in enumerate(spots):
        t = Image.new('RGBA', (L + 4 * ink, L + 4 * ink), (52, 34, 20, 0)); d = ImageDraw.Draw(t); c = t.width // 2; n = 6; q = H / n; zig = lambda X, s: [(X + (s * q * .32 if j % 2 else 0), c - H / 2 + j * q) for j in range(n + 1)]
        pts = zig(c - L / 2, 1) + zig(c + L / 2, -1)[::-1]; d.polygon(pts, fill=(250, 243, 219, 255)); d.line(pts + pts[:2], fill=(52, 34, 20, 255), width=ink, joint='curve')
        t = t.rotate((41, -38)[i % 2], Image.BICUBIC).resize((t.width // z,) * 2, Image.LANCZOS); p = (round(x * PX / 100) - t.width // 2, round(y * PX / 100) - t.height // 2)
        lay = Image.new('RGBA', im.size, (52, 34, 20, 0)); lay.paste(t, p); had = im.mode; im = Image.alpha_composite(im.convert('RGBA'), lay).convert(had)
    return im
def corners(m, d=.4):
    """the two upper corners of a hole, a little inside"""
    y, x = np.where(np.asarray(m) > 128); return [(x.min() / PX * 100 + d, y.min() / PX * 100 + d), (x.max() / PX * 100 - d, y.min() / PX * 100 + d)]
def outline(im, m, t=.0024):
    """the whole ink line around a small photo, or the photo eats bits of the drawn one"""
    h = np.asarray(m) > 128; r = max(1, round(t * PX)); e = Image.fromarray(((N.binary_dilation(h, N.generate_binary_structure(2, 1), iterations=r) & ~N.binary_erosion(h, iterations=max(1, r // 2))) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(PX / 2600)); im = im.copy(); a = im.getchannel('A') if im.mode == 'RGBA' else None
    im.paste((52, 34, 20) + ((255,) if a else ()), (0, 0), e); return im
def holes(im, k):
    """the k largest pale fields, in reading order: each cut a hair under its drawn outline"""
    a = np.asarray(im); lo = a.min(2); m = (lo > 214) & (a.max(2) - lo < 26); m = N.binary_opening(m, iterations=max(1, PX // 500)); l, n = N.label(m); size = N.sum(m, l, range(1, n + 1)); pick = sorted(1 + np.argsort(size)[::-1][:k], key=lambda i: (round(N.center_of_mass(l == i)[0] / PX * 5), N.center_of_mass(l == i)[1]))
    return [Image.fromarray((N.binary_dilation(N.binary_fill_holes(l == i), iterations=max(1, PX // 1300)) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(PX / 2600)) for i in pick]
def frame(im, m, n, sticky=(), w=10, line=False):
    """like the one in pictures.py, with tape and a whole ink line on top of the photo"""
    y, x = np.where(np.asarray(m) > 128); b = (x.min(), y.min(), x.max() + 1, y.max() + 1); print(n, 'win:[%.2f,%.2f,%.2f,%.2f] ratio:%.4f' % tuple([v / PX * 100 for v in (b[0], b[1], b[2] - b[0], b[3] - b[1])] + [(b[2] - b[0]) / (b[3] - b[1])]))
    r = im.convert('RGBA'); r.putalpha(m.point(lambda v: 255 - v)); r = outline(r, m) if line else r; save(tape(r, sticky, w), n, 90)
def clue(n, im):
    if n == 'clue-pin': im = unpin(im, (.480, .058, .590, .185, 1))
    m = hole(im); sticky = corners(m) if n in ('clue-pin', 'clue-fly') else []; save(tape(im, sticky, 10), n + '-empty')
    if n == 'clue-fly':  # around Marge the card is cut close to her ink, so that wings, feelers and eyes stay whole; the bits of card between her legs are photo too
        q = np.asarray(im).astype(int); w = (q.min(2) > 238) & (q.max(2) - q.min(2) < 12); l, k = N.label(w); c = N.center_of_mass(w, l, range(1, k + 1)); size = N.sum(w, l, range(1, k + 1)); big = 1 + int(np.argmax(size)); keep = [big] + [i + 1 for i in range(k) if size[i] > PX * PX * 2e-5 and .705 < c[i][0] / PX < .78 and .66 < c[i][1] / PX < .8]
        w = N.binary_dilation(np.isin(l, keep), iterations=max(1, PX // 1300)); w = np.asarray(Image.fromarray((w * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(PX / 2600))); M = np.asarray(m).copy(); at = lambda v: round(v * PX); box = np.s_[at(.60):at(.722), at(.62):at(.83)]; M[box] = w[box]; low = np.s_[at(.722):at(.752), at(.62):at(.80)]; M[low] = w[low]; m = Image.fromarray(M)
    frame(im, m, n, sticky)
for n in 'clue-pin clue-lens clue-rug clue-fly'.split(): clue(n, square(get(n), 1))
# the evidence bags, for a clue without a photo: as wide as they ever stand on a page
import os
for f in sorted(os.listdir(f'{P}/stickers')):
    if f.startswith('bag-'): b = Image.open(f'{P}/stickers/{f}').convert('RGBA'); w = min(b.width, round(PX * .56)); save(b.resize((w, round(b.height * w / b.width)), Image.LANCZOS), 'e-' + f[4:-4])

# the wall with everybody's four photos
if has('wall'): im = square(get('wall'), 1)
else: w = wide(get('morning')); im = w.crop((round(PX * .33), 0, round(PX * 1.33), PX))
im = unpin(im, *[(x, y, x + .066, y + .082, k) for x, y, k in ((.268, .062, 1), (.675, .062, 1), (.268, .390, 1), (.675, .390, 1))]); every = Image.new('L', im.size, 0); sticky = []
for i, m in enumerate(holes(im, 4), 1):
    y, x = np.where(np.asarray(m) > 128); print('wall %d win:[%.2f,%.2f,%.2f,%.2f] ratio:%.4f' % (i, x.min() / PX * 100, y.min() / PX * 100, (x.max() + 1 - x.min()) / PX * 100, (y.max() + 1 - y.min()) / PX * 100, (x.max() + 1 - x.min()) / (y.max() + 1 - y.min()))); every = Image.fromarray(np.maximum(np.asarray(every), np.asarray(m))); sticky += corners(m, .2)
save(tape(im, sticky, 5.6), 'wall-empty'); r = im.convert('RGBA'); r.putalpha(every.point(lambda v: 255 - v)); save(tape(outline(r, every), sticky, 5.6), 'wall', 90)
# the cover: the drawing, moved a little to the left and up because the board isn't in the middle of the sheet, and the taped card on its wall
c = get('cover'); c = c.crop((8, 8, c.width - 8, c.height - 8)).resize((PX, PX), Image.LANCZOS); z = .93; d = PX // 5
# more room around it: the wall runs on sideways and up, the floorboards run on along their own lines, away from the point where they'd meet
import cv2
Y, X = (np.mgrid[0:PX + 2 * d, 0:PX + 2 * d].astype(np.float32) - d) / PX; vx, vy, floor = .479, .587, .853; e = 1e-6
t = np.minimum(1, np.where(Y > floor, np.minimum((1 - vy) / np.maximum(Y - vy, e), np.where(X > .5, (1 - vx) / np.maximum(X - vx, e), vx / np.maximum(vx - X, e))), 1)); sx = np.where(Y > floor, vx + (X - vx) * t, X); sy = np.where(Y > floor, np.maximum(vy + (Y - vy) * t, floor), Y)
c = Image.fromarray(cv2.remap(np.asarray(c), (sx * (PX - 1)).astype(np.float32), (sy * (PX - 1)).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)); c = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS)
x, y = round((.5 * PX + d) * z - .476 * PX), round((.93 * PX + d) * z - .905 * PX); c = c.crop((x, y, x + PX, y + PX))
# the child (Jian, Dec 28: "One cropped head can appear on so many pages"): the family's own cut-out head on a drawn body, see KID.md
import json, os, tempfile
from PIL import ImageDraw
from kid import lay, lines, piece as pose, shirt
KID = sys.argv[4]; KIDS = {}; KP = {}; BIG = 1.2; INK = (52, 34, 20); U = PX / 100; BLUE = (58, 128, 200); TMP = tempfile.mkdtemp()
POSES = 'hips wave sit cheer helmet read towel ball stage cook suitcase cast build'.split()
for n in POSES: q = Image.open(f'{KID}/{n}.png'); shirt(q, BLUE).save(f'{TMP}/{n}.png', compress_level=1)
def child(page, name, p, x, y, h, flip=False):
    """x = the middle of the egg, y = the soles, h = head to foot, in hundredths of a page"""
    im, KIDS[name], up = lay(page.convert('RGBA'), f'{TMP}/{p}.png', x * U, y * U, h * U, flip=flip, big=BIG); save(im, name)
    if up: save(up, name + '-top')
def shadow(page, x, y, w):
    e = Image.new('L', page.size, 0); ImageDraw.Draw(e).ellipse([v * U for v in (x - w / 2, y - 1.3, x + w / 2, y + 1.7)], fill=90); page.paste((60, 34, 20), (0, 0), e.filter(ImageFilter.GaussianBlur(U * .5)))
# the cover: the child beside the pale six, with the detective
c = calm(c, (25,)); shadow(c, 83, 89, 19); child(c, 'cover', 'hips', 83, 90, 57)
# the back: he'll be there after lunch. The child waits in front of the house. The logo stands at 75 to 88, 81 to 89
b = KEEP['garden-noon']; b = b.crop((round(73.1 * U), 0, round(73.1 * U) + PX, PX)); shadow(b, 28, 92.3, 40); child(b, 'back', 'sit', 28, 93, 47)
# two pages wide: at the pale six in the morning, and at the door in the evening; and at the box with the Seven
for name, p, x, y, h, w, f in (('hall', 'hips', 31, 89, 70, 22, 0), ('garden-evening', 'wave', 27, 85.5, 62, 20, 0), ('big-box', 'wave', 13.5, 63.5, 50, 15, 1)): b = KEEP[name].convert('RGB'); shadow(b, x, y - .8, w); child(b, name, p, x, y, h, f)
# caught: a round light on the red wall
s = 2; b = Image.new('RGB', (PX * s, PX * s), (178, 58, 46)); d = ImageDraw.Draw(b); d.ellipse([v * U * s for v in (7, 4, 93, 90)], fill=(250, 214, 120)); d.ellipse([v * U * s for v in (12, 84, 88, 97)], fill=(250, 214, 120)); b = b.resize((PX, PX), Image.LANCZOS); shadow(b, 50, 91.5, 28); save(b, 'caught')
for n in POSES:
    im, KP[n], up = pose(f'{TMP}/{n}.png', 80 * U, big=BIG); save(im, 'kid-' + n)
    if up: save(up, f'kid-{n}-top')
# what stands behind the child in the clue photos
def room(name, wall, floor, more=None, line=68):
    s = 2; w, h = round(84 * U), round(68 * U); im = Image.new('RGB', (w * s, h * s), wall); d = ImageDraw.Draw(im); u = h * s / 100; d.rectangle((0, line * u, w * s, h * s), fill=floor); d.line((0, line * u, w * s, line * u), fill=INK, width=round(.7 * u))
    if more: more(d, u, w * s / u)
    save(im.resize((w, h), Image.LANCZOS), 'in-' + name)
def park(d, u, W):
    for x, r in ((8, 13), (24, 16), (42, 11), (W - 12, 15), (W - 30, 12)): d.ellipse([v * u for v in (x - r, 66 - r * 1.1, x + r, 66 + r)], fill=(126, 172, 98), outline=INK, width=round(.7 * u))
    d.rectangle((0, 66 * u, W * u, 100 * u), fill=(160, 204, 116)); d.line((0, 66 * u, W * u, 66 * u), fill=INK, width=round(.7 * u))
def pool(d, u, W):
    d.rectangle((0, 58 * u, W * u, 74 * u), fill=(120, 196, 224)); d.line((0, 58 * u, W * u, 58 * u), fill=INK, width=round(.7 * u)); d.line((0, 74 * u, W * u, 74 * u), fill=INK, width=round(.7 * u))
    for x in range(4, int(W), 15): d.arc([v * u for v in (x, 63, x + 8, 68)], 200, 340, fill=(222, 242, 250), width=round(.8 * u))
def curtain(d, u, W):
    for x in range(0, int(W) + 9, 9): d.line((x * u, 0, x * u, 70 * u), fill=(130, 36, 44), width=round(.7 * u))
    d.rectangle((0, 70 * u, W * u, 100 * u), fill=(214, 164, 104)); d.line((0, 70 * u, W * u, 70 * u), fill=INK, width=round(.7 * u))
def tiles(d, u, W):
    for y in range(8, 68, 12): d.line((0, y * u, W * u, y * u), fill=(196, 222, 212), width=round(.6 * u))
    for x in range(6, int(W), 12): d.line((x * u, 0, x * u, 67.5 * u), fill=(196, 222, 212), width=round(.6 * u))
def road(d, u, W):
    d.polygon([v * u for v in (0, 66, 18, 44, 38, 60, 60, 36, 84, 58, 104, 46, W, 60, W, 68, 0, 68)], fill=(158, 178, 210)); d.line([v * u for v in (0, 66, 18, 44, 38, 60, 60, 36, 84, 58, 104, 46, W, 60)], fill=INK, width=round(.7 * u)); d.rectangle((0, 68 * u, W * u, 100 * u), fill=(226, 204, 160)); d.line((0, 68 * u, W * u, 68 * u), fill=INK, width=round(.7 * u))
room('room', (190, 220, 206), (216, 178, 134)); room('park', (196, 226, 242), (160, 204, 116), park); room('pool', (232, 242, 244), (226, 214, 190), pool); room('stage', (176, 56, 62), (214, 164, 104), curtain); room('kitchen', (222, 238, 230), (216, 178, 134), tiles); room('road', (204, 230, 244), (226, 204, 160), road)
def at(n, mid, y, h):
    k = KP[n]; H = h / (1 - 2 * k['foot'] / 100); return f"kid-{n} {mid - H * k['asp'] / 2 + H * (k['kid'][0] + k['kid'][2]) / 200:.1f} {y:.1f} {h:.1f}"
# how large in the photo: the standing child is cut off by its edge at the knees, whoever sits is all there
TALL = {'sit': .82, 'read': .82, 'build': .84, 'stage': 1.08, 'suitcase': .92, 'cheer': 1.08, 'wave': 1.12, 'cook': 1.12}
def spot(l, t, w, h, head):
    out = {}
    for n in POSES: z = h * TALL.get(n, 1.15); z = z * (.93 if head > 2.5 and n in TALL else 1); out[n] = at(n, l + w / 2, t + head + .075 * z + z if n not in ('sit', 'read', 'build', 'suitcase') else t + h - (2 if head < 3 else 5), z)
    return out
WINS = {'c1': (12, 12.18, 77.36, 61, 2), 'c2': (19.91, 16.45, 60, 58.91, 4), 'c3': (12, 21.36, 60.27, 45.36, 1.6), 'c4': (16.82, 25.64, 66.09, 49.27, 1.6), 'w1': (11, 10.09, 35.55, 27.91, .8), 'w2': (51.91, 10.09, 35.55, 27.91, .8), 'w3': (11, 43, 35.55, 27.91, .8), 'w4': (51.91, 43, 35.55, 27.91, .8)}
print('at ' + json.dumps({k: spot(*v) for k, v in WINS.items()})); print(lines(KP, 'kidp')); print(lines(KIDS))
plain({'wall': (248, 218, 132), 'night': (31, 37, 56), 'cream': (247, 236, 211), 'red': (178, 58, 46)})
