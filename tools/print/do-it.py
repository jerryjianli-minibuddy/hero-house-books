"""The pictures of {Kid} Do It!: one octopus, eight shoes and plain colored grounds, one file each, which the page puts together (see `scenes` in assets/gifts.js, and `on` in assets/site.js).

    python3 do-it.py <pieces dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

A spread is 200 units wide and 100 high. Only the grounds, the line around the photos and the cover are put together here."""
import os, sys
from PIL import Image, ImageDraw

P, OUT = sys.argv[1:3]
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 1100
U = PX / 100
os.makedirs(OUT, exist_ok=True)
get = lambda n: Image.open(f'{P}/{n}.png').convert('RGBA')
def save(im, n, q=88): im.save(f'{OUT}/{n}.webp', quality=q, method=4)
def fit(im, w):
    """w units wide, never larger than it was drawn"""
    W = min(round(w * U), im.width); return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS) if W < im.width else im
INK = (58, 24, 16, 255)

for n in ('nothing-to-do', 'all-shoes', 'knot'):
    if os.path.exists(f'{P}/{n}.png'): save(get(n).convert('RGB').resize((PX * 2, PX), Image.LANCZOS), n, 88)
for n, c in {'pink': (250, 200, 212), 'mint': (183, 230, 212), 'butter': (252, 238, 165), 'lilac': (215, 203, 240), 'sky': (161, 215, 243), 'cream': (255, 246, 224)}.items(): Image.new('RGB', (400, 200), c).save(f'{OUT}/g-{n}.webp', lossless=True)

# name -> the widest it ever stands on a page
PIECES = {'hello': 206, 'noodles': 96, 'ball': 96, 'hats': 98, 'button': 98, 'clap': 90, 'close-book': 84, 'sad': 60, 'spoon': 90, 'shoe-1-sneaker': 34, 'shoe-2-rainboot': 34, 'shoe-3-sandal': 34, 'shoe-4-slipper': 34, 'shoe-5-ballet': 34, 'shoe-6-snowboot': 34, 'shoe-7-clog': 34, 'shoe-8-baby': 24}
for n, w in PIECES.items(): save(fit(get(n), w), n)

def frame(w, h, line=1.2, white=2.6):
    """a photo stuck on the page: an ink line, a white edge, and the hole for the photo"""
    s = 3; W, H = round(w * U), round(h * U); r = lambda im, i, c, k: ImageDraw.Draw(im).rounded_rectangle((i * U * s, i * U * s, W * s - i * U * s - 1, H * s - i * U * s - 1), radius=k * U * s, fill=c)
    im = Image.new('RGBA', (W * s, H * s)); r(im, 0, INK, 4); r(im, line, (255, 255, 255, 255), 3); r(im, line + white, INK, 1.6); r(im, line + white + .7, (0, 0, 0, 0), 1.1); return im.resize((W, H), Image.LANCZOS)
F = dict(w=78, h=78); save(frame(**F), 'frame')
print('frame win', [round(100 * v, 2) for v in (4.2 / 78, 4.2 / 78, 1 - 8.4 / 78, 1 - 8.4 / 78)])

# the cover: Octopus behind the photo. The outer 7.5 units fold around the board.
C = dict(x=25, y=36, w=50, h=50)
def cover(photo):
    p = Image.new('RGBA', (PX, PX), (183, 230, 212, 255)); o = fit(get('hello'), 118); m = Image.new('RGBA', p.size); m.paste(o, (round(-9 * U), round(24 * U))); p.alpha_composite(m)
    f = frame(C['w'], C['h']); t = Image.new('RGBA', p.size); t.paste(f, (round(C['x'] * U), round(C['y'] * U))); p.alpha_composite(t)
    if photo:
        a = Image.new('L', p.size, 255); i = 4.2; ImageDraw.Draw(a).rounded_rectangle(((C['x'] + i) * U, (C['y'] + i) * U, (C['x'] + C['w'] - i) * U, (C['y'] + C['h'] - i) * U), radius=1.1 * U, fill=0); p.putalpha(a)
    return p
save(cover(False).convert('RGB'), 'cover'); save(cover(True), 'cover-fr')
