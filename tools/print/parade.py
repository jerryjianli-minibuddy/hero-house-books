"""The pictures of The {Kid} Parade: cut-out wagons, animals and things, one file each, which the page puts together (see `scenes` in assets/gifts.js, and `on` in assets/site.js).

    python3 parade.py <pieces dir> <streets dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

Only three kinds of pictures are put together here: the rows of animals who watch, the streets, and the cover. A spread is 200 units wide and 100 high."""
import os, random, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N

P, BIG, OUT = sys.argv[1:4]
PX = int(sys.argv[4]) if len(sys.argv) > 4 else 1100
U = PX / 100
os.makedirs(OUT, exist_ok=True)
get = lambda n: Image.open(f'{P}/{n}.png').convert('RGBA')
def save(im, n, q=88): im.save(f'{OUT}/{n}.webp', quality=q, method=4)
def fit(im, w):
    """w units wide, never larger than it was drawn"""
    W = min(round(w * U), im.width); return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS) if W < im.width else im

# name -> the widest it ever stands on a page
PIECES = {'wagon': 82, 'long': 118, 'ladder': 13, 'shade': 60, 'frame': 57, 'huge': 77, 'team-ostrich': 88, 'team-pigs': 88, 'team-bear': 62, 'team-raccoon': 96, 'bear-solo': 38, 'raccoon-proud': 58, 'ostrich-solo': 52, 'hippo': 46,
  'racA': 34, 'racB': 52, 'goose-loud': 80, 'goose-list': 32, 'goose-lick': 62, 'goose-hush': 34, 'rope': 21, 'rope-up': 30, 'mouse-up': 14, 'mouse-point': 14, 'tortoise': 44, 'pig-faint': 22}
THINGS = 'tooth bike wave shoes food school net bed paper flowers scissors cast hands bandage music basket bottle house book suitcase teddy stage slide star'.split()
for n, w in PIECES.items(): save(fit(get(n), w), n)
for n in THINGS: save(fit(get(n), 42), 't-' + n)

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
C = dict(x=39, y=78.5, w=45)
def cover(photo):
    k = 1.12; s = Image.open(f'{BIG}/street-town.png').convert('RGBA'); s = s.resize((round(PX * 2 * k), round(PX * k)), Image.LANCZOS); p = s.crop((round(28 * U), round(5 * U), round(28 * U) + PX, round(5 * U) + PX))
    put(p, 'shade', 14, 103, 74); put(p, 'wagon', 13, 100, 76); put(p, 'goose-loud', 12, 78.5, 31)
    if photo: # everything but the hole in the frame; the photo goes under it
        hole = Image.new('L', p.size, 0); h = C['w'] * 1456 / 1464; x, y = C['x'] + C['w'] * .07, C['y'] - h + h * .07
        ImageDraw.Draw(hole).rectangle((x * U, y * U, (x + C['w'] * .85) * U, (y + h * .86) * U), fill=255); p.putalpha(hole.point(lambda v: 255 - v))
    put(p, 'frame', C['x'], C['y'], C['w'])
    for n, x in (('wave-9', 8), ('wave-1', 27), ('wave-15', 42), ('wave-10', 61), ('wave-4', 76)):
        # 6.5 units higher than on the pages, so the faces stay above the fold; the bodies go on below, in the part that folds over
        m = get(n); w = m.width / 28.16 * 1.2; h = w * m.height / m.width; m = m.resize((round(w * U), round(h * U)), Image.LANCZOS); y = round((94 - h) * U)
        t = Image.new('RGBA', p.size); r = m.crop((0, m.height - 3, m.width, m.height - 2)); t.paste(r.resize((m.width, PX - y - m.height + 3)), (round(x * U), y + m.height - 3)); t.paste(m.crop((0, 0, m.width, m.height - 2)), (round(x * U), y)); p.alpha_composite(t)
    return p
save(cover(False).convert('RGB'), 'cover'); save(cover(True), 'cover-fr')
h = C['w'] * 1456 / 1464; print('cover win', [round(v, 2) for v in (C['x'] + C['w'] * .0765, C['y'] - h + h * .0762, C['w'] * .8388, h * .8503)])
