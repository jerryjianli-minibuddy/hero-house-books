"""The pictures of The {Kid} Parade: cut-out wagons, animals and things, one file each, which the page puts together (see `scenes` in assets/gifts.js, and `on` in assets/site.js).

    python3 parade.py <pieces dir> <streets dir> <out dir> [page width in px, 1100 for the site, 2625 for print] <folder with the child's poses>

Only three kinds of pictures are put together here: the rows of animals who watch, the streets, and the cover. A spread is 200 units wide and 100 high."""
import os, random, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N
from kid import lay, lines, piece

P, BIG, OUT = sys.argv[1:4]
PX = int(sys.argv[4]) if len(sys.argv) > 4 else 1100
U = PX / 100
KID = sys.argv[5]
os.makedirs(OUT, exist_ok=True)
INK = (24, 20, 22)
def ground_shade(im, right=1):
    """the drawn patch of shadow under a thing is pale and has a hard edge, and shines on the brown wagon: it becomes a real shadow, dark and see-through"""
    a = np.asarray(im).astype(np.float32).copy(); c = a[..., :3]; pale = (a[..., 3] > 40) & (c.min(2) > 165) & (np.ptp(c, 2) < 34) & (c.max(2) < 243); air = a[..., 3] <= 40
    low = np.zeros(pale.shape, bool); low[round(.72 * im.height):] = True; m = N.binary_propagation(N.binary_dilation(air, iterations=4) & pale & low, mask=pale & low); m[:, round(right * im.width):] = False; m = N.binary_opening(m, iterations=1)
    lab, n = N.label(m); size = N.sum(m, lab, range(n + 1)); m = np.isin(lab, [i for i in range(1, n + 1) if size[i] > 600]); s = N.gaussian_filter(m.astype(np.float32), 5) * 70; keep = N.binary_dilation(m, iterations=2) & (c.min(2) > 120); a[keep] = 0; a[..., 3] = np.maximum(a[..., 3], np.where(a[..., 3] < 60, s, 0)); d = (a[..., 3] <= 70) & (s > 0); a[d, :3] = (52, 38, 34); return Image.fromarray(a.astype(np.uint8))
def rope(a, pts, w):
    """a drawn rope from point to point, in the colors of the other ropes"""
    k = 3; im = Image.new('RGBA', (a.width * k, a.height * k)); d = ImageDraw.Draw(im); t = np.linspace(0, 1, 60); p0, p1, p2 = (np.array(v, float) for v in pts); q = [((1 - u) ** 2 * p0 + 2 * u * (1 - u) * p1 + u * u * p2) * k for u in t]
    for r, col in ((w + 5, INK), (w - 4, (196, 152, 98))):
        for x, y in np.concatenate([np.linspace(q[i], q[i + 1], 14) for i in range(59)]): d.ellipse((x - r * k / 2, y - r * k / 2, x + r * k / 2, y + r * k / 2), fill=col)
    for i in range(3, 58, 4): v = (q[i + 1] - q[i - 1]); v = v / np.hypot(*v); n = np.array([-v[1], v[0]]); A, B = q[i] - n * w * .36 * k - v * 7 * k, q[i] + n * w * .36 * k + v * 7 * k; d.line((*A, *B), fill=(120, 84, 48), width=round(2.5 * k))
    a.alpha_composite(im.resize(a.size, Image.LANCZOS)); return a
def mend(n, im):
    if n in ('slide', 'net'):  # paper left over between the bars
        a = np.asarray(im).copy(); X = np.arange(im.width)[None]; Y = np.arange(im.height)[:, None]; m = (a[..., :3].min(2) > 228) & (np.ptp(a[..., :3].astype(int), 2) < 14) & (a[..., 3] > 0) & ((X < .45 * im.width) & (Y > .5 * im.height) if n == 'slide' else (X > .815 * im.width) & (X < .885 * im.width + .06 * Y) & (X < .97 * im.width))
        if n == 'net': m &= X < .86 * im.width + (Y - .3 * im.height) * .13 * im.width / (.5 * im.height); m &= Y < .84 * im.height
        a[N.binary_dilation(m, iterations=2) & (a[..., :3].min(2) > 170)] = 0; im = Image.fromarray(a)
    if n in ('shoes', 'bed', 'net', 'school'): return ground_shade(im, .745 if n == 'net' else 1)
    if n == 'team-ostrich':  # the rope ran on to the hippo's neck and seemed to go through the bird: the ostrich pulls alone, with the rope around it, and the hippo drums
        a = np.asarray(im).copy(); r = a[..., 0].astype(int); b = a[..., 2].astype(int); Y, X = np.mgrid[:im.height, :im.width]; line = 736 - (X - 1090) * .485; m = (X > 1086) & (X < 1335) & (np.abs(Y - line) < 34); a[m] = 0; return rope(Image.fromarray(a), ((700, 878), (930, 905), (1080, 742)), 19)
    if n == 'goose-lick':  # there is still some jam on the list
        k = 4; j = Image.new('RGBA', (im.width * k, im.height * k)); d = ImageDraw.Draw(j); blob = [(818, 452, 33), (852, 462, 27), (797, 478, 23), (838, 484, 24), (858, 494, 12), (806, 508, 9), (806, 524, 11), (846, 548, 9), (792, 560, 7)]
        for e, col in ((5, INK), (0, (190, 30, 48))):
            for x, y, r in blob: d.ellipse([(v) * k for v in (x - r - e, y - r - e, x + r + e, y + r + e)], fill=col)
        d.ellipse([v * k for v in (804, 430, 828, 442)], fill=(236, 120, 128)); d.ellipse([v * k for v in (852, 446, 864, 454)], fill=(236, 120, 128)); im.alpha_composite(j.resize(im.size, Image.LANCZOS)); a = np.asarray(im).copy(); q = a[385:460, 635:690]; q[(q[..., 3] > 60) & (q[..., :3].sum(2) > 420), :3] = (214, 44, 62); return Image.fromarray(a)
    if n == 'frog':
        pts = [(978, 706), (970, 709), (958, 710), (944, 716), (934, 729), (928, 745), (927, 757), (913, 769), (903, 783), (899, 800), (902, 817), (911, 838), (924, 857), (941, 877), (936, 905), (934, 930), (921, 922), (905, 917), (895, 920), (886, 929), (881, 940), (883, 955), (892, 978), (900, 987), (912, 1000), (930, 1013), (858, 1018), (855, 1060), (890, 1075), (930, 1090), (1178, 1094), (1178, 690), (990, 690)]
        m = Image.new('L', (im.width * 3, im.height * 3)); ImageDraw.Draw(m).polygon([(x * 3, y * 3) for x, y in pts], fill=255); a = np.asarray(im).copy(); a[..., 3] = np.minimum(a[..., 3], np.asarray(m.resize(im.size, Image.LANCZOS))); a[(a[..., :3].min(2) > 205)] = 0; f = Image.fromarray(a); return f.crop(f.getbbox())
    if n in ('pencil', 'banner'):  # a long name does not fit the standing scroll: it runs along the wagon on an unrolled one, and the pencil stands alone
        a = np.asarray(im).copy(); lab, c = N.label(a[..., 3] > 40); size = N.sum(lab > 0, lab, range(c + 1)); two = sorted(np.argsort(size)[-2:], key=lambda i: np.where(lab == i)[1].mean()); a[~N.binary_dilation(lab == two[n == 'banner'], iterations=2)] = 0; f = Image.fromarray(a); f = f.crop(f.getbbox())
        if n == 'pencil': return f
        f = f.transpose(Image.ROTATE_90); f = f.resize((round(f.width * 390 / f.height), 390), Image.LANCZOS); e = round(f.width * .34); mid = f.crop((e, 0, f.width - e, 390)).resize((1950 - 2 * e, 390), Image.LANCZOS); o = Image.new('RGBA', (1950, 390)); o.paste(f.crop((0, 0, e, 390)), (0, 0)); o.paste(mid, (e, 0)); o.paste(f.crop((f.width - e, 0, f.width, 390)), (1950 - e, 0)); return o
    if n == 'goose-loud': a = np.asarray(im).copy(); a[round(.6 * im.height):, round(.88 * im.width):] = 0; return Image.fromarray(a)  # a loose tick beside the feet
    if n == 'wave-0': a = np.asarray(im).copy(); lab, c = N.label(a[..., 3] > 40); size = N.sum(lab > 0, lab, range(c + 1)); a[lab != np.argmax(size)] = 0; return Image.fromarray(a)
    return im
SAME = {'frog': 'music', 'pencil': 'paper', 'banner': 'paper'}
def get(n):
    im = mend(n, Image.open(f'{P}/{SAME.get(n, n)}.png').convert('RGBA'))
    if n != 'huge': return im
    # the big frame was joined from two halves: the join in the lower bar becomes a slow change, and a smudge beside the left bar goes
    a = np.asarray(im).copy(); a[125:1340, 122:1755, 3] = 0; x, d = 1163, 190; y0, y1 = 1374, 1440; t = np.linspace(0, 1, 2 * d)[None, :, None]
    a[y0:y1, x - d:x + d, :3] = (a[y0:y1, x - d - 40:x - d, :3].mean(1, keepdims=True) * (1 - t) + a[y0:y1, x + d:x + d + 40, :3].mean(1, keepdims=True) * t).round(); return Image.fromarray(a)
def save(im, n, q=88): im.save(f'{OUT}/{n}.webp', quality=q, method=4)
def fit(im, w):
    """w units wide, never larger than it was drawn"""
    W = min(round(w * U), im.width); return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS) if W < im.width else im

# name -> the widest it ever stands on a page
PIECES = {'wagon': 82, 'long': 118, 'ladder': 13, 'shade': 60, 'frame': 57, 'huge': 77, 'team-ostrich': 88, 'team-pigs': 88, 'team-bear': 62, 'team-raccoon': 96, 'bear-solo': 38, 'raccoon-proud': 58, 'ostrich-solo': 52, 'hippo': 46,
  'racA': 34, 'racB': 52, 'goose-loud': 80, 'goose-list': 32, 'goose-lick': 62, 'goose-hush': 34, 'rope': 21, 'rope-up': 30, 'mouse-up': 14, 'mouse-point': 14, 'tortoise': 44, 'pig-faint': 22, 'frog': 15, 'banner': 62}
THINGS = 'tooth bike wave shoes food school net bed paper flowers scissors cast hands bandage music basket bottle house book suitcase teddy stage star pencil'.split()
for n, w in PIECES.items(): save(fit(get(n), w), n)
for n in THINGS: save(fit(get(n), 42), 't-' + n)
save(fit(get('slide'), 50), 't-slide')

# the animals who watch, from the drawn row: another order on every page. The tall ones stand in front of the wagon, the small ones in front of the feet.
ROWS = {
  'c1': ('wave', [0, 2, 1, 3, 5, 10, 11, 8, 7, 6, 14, 4, 10, 15, 13]),
  'c2': ('jump', [1, 3, 13, 9, 12, 4, 11, 6, 7, 14, 5, 8, 1, 4, 15, 0]),
  'c3': ('wave', [11, 5, 8, 3, 15, 9, 1, 6, 13, 4, 10, 14, 7, 8, 1, 2]),
  'c4': ('jump', [12, 0, 7, 2, 10, 3, 5, 13, 6, 14, 1, 8, 4, 11, 15]),
  'c5': ('wave', [3, 14, 0, 9, 7, 2, 4, 6, 1, 8, 13, 10, 5, 15, 1, 11]),
  'c6': ('hush', [2, 1, 3, 12, 5, 0, 7, 8, 6, 10, 14, 4, 13, 15, 1, 11]),
  'c7': ('jump', [9, 8, 2, 12, 14, 3, 6, 0, 4, 1, 10, 13, 7, 5, 11, 15])}
def row(kind, who, scale=.8):
    """half of them on each page, so nobody sits in the fold"""
    ms = [get(f'{kind}-{i}') for i in who]; half = 100 * 28.16 / scale; im = Image.new('RGBA', (round(2 * half), max(m.height for m in ms))); cut = min(range(1, len(ms)), key=lambda k: abs(sum(m.width for m in ms[:k]) - sum(m.width for m in ms[k:])))
    for side, l in enumerate((ms[:cut], ms[cut:])):
        gap = (half * .97 - sum(m.width for m in l)) / len(l); x = side * half + half * .015 + gap / 2
        for m in l: im.alpha_composite(m, (max(0, round(x)), im.height - m.height)); x += m.width + gap
    return im
for n, (k, who) in ROWS.items(): save(fit(row(k, who), 200), n)
# the same animals close up, when they wait
save(fit(row('hush', [0, 13, 3, 4, 7, 11, 5, 8, 2], 1.55), 200), 'c-wait')

# confetti on the empty street: the bits the tortoise sweeps, strewn wider
def confetti():
    t = get('tortoise'); lab, n = N.label(np.asarray(t)[..., 3] > 60); bits = [t.crop((b.start, a.start, b.stop, a.stop)) for i, (a, b) in enumerate(N.find_objects(lab)) if 150 < (lab[a, b] == i + 1).sum() < 1000]
    r = random.Random(4); im = Image.new('RGBA', (5520, 620))
    for k in range(230):
        b = r.choice(bits); y = r.random() ** .8; m = b.rotate(r.uniform(0, 360), Image.BICUBIC, expand=True); s = .7 + .5 * y; m = m.resize((max(4, round(m.width * s)), max(3, round(m.height * s * .75))), Image.LANCZOS); im.alpha_composite(m, (r.randrange(0, 5460), round(y * 570)))
    return im
save(fit(confetti(), 196), 'confetti')

for n in ('town', 'farm'):
    im = Image.open(f'{BIG}/street-{n}.png').convert('RGB').resize((PX * 2, PX), Image.LANCZOS); save(im, n, 86); save(im.transpose(Image.FLIP_LEFT_RIGHT), n + '-b', 86)

# the cover: one float, the goose, and the photo in the frame. The outer 7.5 units fold around the board.
def put(page, n, x, y, w, flip=False):
    m = get(n); m = m.transpose(Image.FLIP_LEFT_RIGHT) if flip else m; h = w * m.height / m.width
    m = m.resize((round(w * U), round(h * U)), Image.LANCZOS); t = Image.new('RGBA', page.size); t.paste(m, (round(x * U), round((y - h) * U))); page.alpha_composite(t)
# the child, one loose figure for each kind of float (Jian, Dec 28: "One cropped head can appear on so many pages"). The shirt is red here: blue would get lost in the sky
def red(im):
    a = np.asarray(im).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.clip((b - r - 40) / 50, 0, 1) * (b > 90); v = b / 196.; q = a.copy()
    for k, c in enumerate((214, 62, 52)): q[..., k] = a[..., k] * (1 - m) + np.minimum(255, c * v) * m
    return Image.fromarray(q.astype(np.uint8))
def tip(im):
    """the wood at the point of the pencil has the color of a hand, so it would take the child's skin: a little more yellow"""
    a = np.asarray(im).copy(); H, W = a.shape[:2]; q = a[round(.44 * H):round(.53 * H), :round(.11 * W)]; r, g, b = (q[..., k].astype(int) for k in range(3)); q[(r > 190) & (r - b > 25) & (r - b < 130) & (r - g > 12), :3] = (238, 224, 156); return red(Image.fromarray(a))
def blue(im):
    """their own shoes, and they are blue: only the upper part, the soles stay light"""
    a = np.asarray(red(im)).astype(np.float32).copy(); H = im.height; Y = np.arange(H)[:, None]; c = a[..., :3]; lum = c.sum(2) / 765; white = (Y > .78 * H) & (a[..., 3] > 100) & (np.ptp(c, 2) < 26)
    lab, k = N.label(white & (lum > .62)); size = N.sum(lab > 0, lab, range(k + 1)); tread = np.isin(lab, [i for i in range(1, k + 1) if np.median(lum[lab == i]) < .87 and size[i] > 200]); m = N.gaussian_filter((white & ~tread & (lum > .5)).astype(np.float32), .8)[..., None]
    a[..., :3] = c * (1 - m) + np.array([84, 122, 184], np.float32) * (lum[..., None] ** 1.6) * 1.06 * m; return Image.fromarray(a.clip(0, 255).astype(np.uint8))
POSES = 'wave jump arms proud fork pencil shoes backpack slide pool climb'.split(); KP = {}
for n in POSES:
    im, KP[n], up = piece(f'{KID}/{n}.png', 50 * U, recolor={'pencil': tip, 'shoes': blue}.get(n, red)); save(im, 'kid-' + n)
    if up: save(up, f'kid-{n}-top')
def cover():
    k = 1.12; s = Image.open(f'{BIG}/street-town.png').convert('RGBA'); s = s.resize((round(PX * 2 * k), round(PX * k)), Image.LANCZOS); p = s.crop((round(28 * U), round(5 * U), round(28 * U) + PX, round(5 * U) + PX))
    put(p, 'shade', 14, 103, 74); put(p, 'wagon', 13, 100, 76); put(p, 'goose-loud', 12, 78.5, 31)
    return p
def crowd(p):
    for n, x in (('wave-9', 5), ('wave-1', 25), ('wave-15', 39.5), ('wave-10', 61), ('wave-4', 75)):
        # near and large, so that the printed edge cuts real bodies: nothing is stretched, and the faces stay above the fold
        m = get(n); w = m.width / 28.16 * 1.62; put(p, n, x, 101, w)
    return p
red(Image.open(f'{KID}/wave.png').convert('RGBA')).save('/tmp/kid-red.png'); KIDS = {}
p, KIDS['cover'], up = lay(cover(), '/tmp/kid-red.png', 62 * U, 79.5 * U, 39 * U); save(crowd(p), 'cover'); up and save(crowd(up) if False else up, 'cover-top')
# the back cover: the last float drives off, the child waves. The outer 7.5 fold around the board, and the logo stands on the road at 75 to 88, 82 to 89
s = Image.open(f'{BIG}/street-farm.png').convert('RGBA').resize((PX * 2, PX), Image.LANCZOS); p = s.crop((round(20 * U), 0, round(20 * U) + PX, PX)); put(p, 'shade', 9, 84.5, 62); put(p, 'shade', 69.5, 81.6, 17); put(p, 'raccoon-proud', 58.5, 80, 28, True); put(p, 'wagon', 9, 79.5, 56)
p, KIDS['back'], up = lay(p, '/tmp/kid-red.png', 37 * U, 64.5 * U, 32 * U); save(p, 'back'); up and save(up, 'back-top')
print(lines(KP, 'kidp')); print(lines(KIDS))
