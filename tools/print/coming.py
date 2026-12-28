"""The pictures of {Kid} Is Coming This Way: rooms, mice and things, one file each, which the page puts together (see `scenes` in assets/gifts.js, and `on` in assets/site.js).

    python3 coming.py <pieces dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

A spread is 200 units wide and 100 high. Only the line around the photos, the falling food and the cover are put together here."""
import os, random, sys
from PIL import Image, ImageDraw, ImageFilter

P, OUT = sys.argv[1:3]
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 1100
U = PX / 100
os.makedirs(OUT, exist_ok=True)
get = lambda n: Image.open(f'{P}/{n}.png').convert('RGBA')
def save(im, n, q=88): im.save(f'{OUT}/{n}.webp', quality=q, method=4)
def fit(im, w):
    """w units wide, never larger than it was drawn"""
    W = min(round(w * U), im.width); return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS) if W < im.width else im
INK = (52, 26, 22, 255)

for n in ('under', 'view', 'room-day', 'room-night', 'dim', 'stay', 'full'):
    im = get(n).convert('RGB').resize((PX * 2, PX), Image.LANCZOS)
    if n == 'dim':  # the couch front a little darker, so that the light words are easy to read
        m = Image.new('L', (1, 100)); m.putdata([round(255 * .3 * min(1, max(0, (36 - y) / 6))) for y in range(100)]); im = Image.composite(Image.new('RGB', im.size, (40, 18, 20)), im, m.resize(im.size, Image.BICUBIC))
    save(im, n, 86)
save(get('gap-fr').resize((PX * 2, PX), Image.LANCZOS), 'gap-fr', 90)

def right_half(fr, room):
    """the same opening on the right page only, for a photo with the face in the middle: the wall of the room goes behind the mice, so no face lies in the fold"""
    W, H = fr.size; x = round(W * .509); t = max(2, round(W * .0027)); y0, y1 = round(H * .118), round(H * .869)
    im = fr.copy(); back = room.convert('RGBA').crop((0, 0, x, H)); back.alpha_composite(fr.crop((0, 0, x, H))); im.paste(back, (0, 0))
    ImageDraw.Draw(im).rectangle((x, y0, x + t, y1), fill=INK); return im
save(right_half(get('gap-fr').resize((PX * 2, PX), Image.LANCZOS), get('view').resize((PX * 2, PX), Image.LANCZOS)), 'gap1-fr', 90)

# name -> the widest it ever stands on a page
PIECES = {'pearl-reads': 54, 'pearl-drops': 54, 'pearl-statue': 46, 'pearl-umbrella': 42, 'dill-spoon': 52, 'dill-waves': 50, 'dill-bucket': 44, 'newspaper': 24, 'run': 86, 'suitcase': 74, 'wave': 60, 'backs': 40, 'thing-block': 20}
for n in ('ball', 'sock', 'bib', 'pacifier', 'rattle'):
    if os.path.exists(f'{P}/thing-{n}.png'): PIECES['thing-' + n] = 26
def ground(im):
    """a soft shadow under whatever touches the floor"""
    w, h = im.size; e = max(4, round(w * .035)); a = im.getchannel('A'); low = a.crop((0, round(h * .93), w, h)).resize((w, e), Image.BOX).point(lambda v: min(255, v * 2))
    m = Image.new('L', (w, h + e), 0); m.paste(low, (0, h - round(e * .45))); m = m.filter(ImageFilter.GaussianBlur(e * .3)).point(lambda v: round(v * .42))
    t = Image.new('RGBA', m.size, (92, 52, 40, 255)); t.putalpha(m); t.alpha_composite(im); return t
for n, w in PIECES.items(): save(fit(get(n), w) if n == 'newspaper' else ground(fit(get(n), w)), n)  # the newspaper flies

# the dark line around a photo: the opening the mice look out of
def opening(w, h, line=1.1):
    s = 3; W, H = round(w * U), round(h * U); im = Image.new('RGBA', (W, H))
    f = Image.new('L', (W * s, H * s), 0); t = round(line * U * s); ImageDraw.Draw(f).rounded_rectangle((0, 0, W * s - 1, H * s - 1), radius=t * 1.4, outline=255, width=t); f = f.resize((W, H), Image.LANCZOS); im.paste(INK, (0, 0), f); return im
save(opening(60, 60), 'edge'); save(opening(84, 71.5), 'edge-now')

# food in the air, in the color of what the family typed. Small round bits, so they can be anything.
FOOD = {'orange': (240, 150, 62), 'green': (140, 184, 92), 'pale': (240, 214, 150), 'red': (214, 78, 66)}
def drops(col):
    s = 2; r = random.Random(11); im = Image.new('RGBA', (round(92 * U * s), round(48 * U * s))); d = ImageDraw.Draw(im); k = U * s; hi = tuple(min(255, v + 34) for v in col)
    spots = [(5, 6), (46, 4), (52, 17), (88, 5), (4, 25), (45, 33), (89, 24), (7, 42), (49, 45), (88, 41), (68, 3), (30, 3)]
    for x, y in spots:
        q = r.uniform(1.5, 2.9); a, b = q * r.uniform(.85, 1.1), q * r.uniform(.9, 1.2); d.ellipse(((x - a) * k, (y - b) * k, (x + a) * k, (y + b) * k), fill=col + (255,), outline=INK, width=round(.42 * k)); d.ellipse(((x - a * .5) * k, (y - b * .55) * k, (x - a * .02) * k, (y - b * .1) * k), fill=hi + (255,))
    return im.resize((im.width // s, im.height // s), Image.LANCZOS)
for n, c in FOOD.items(): save(drops(c), 'drops-' + n)

# the cover: the front of the couch with the title, and the two mice looking out at the photo. At the top and bottom 7.5 units fold around the board, on the right everything past 88.
def put(page, m, x, y, w):
    h = w * m.height / m.width; m = m.resize((round(w * U), round(h * U)), Image.LANCZOS); t = Image.new('RGBA', page.size); t.paste(m, (round(x * U), round((y - h) * U))); page.alpha_composite(t)
C = dict(x=33, y=86, w=50.5, h=43)  # the board ends at 88.4, so the frame stays half an inch inside it
def cover(photo):
    v = get('view'); H = v.height; p = v.crop((H // 2, 0, H // 2 + H, H)).resize((PX, PX), Image.LANCZOS)
    d = round(2.8 * U); q = p.copy(); p.paste(q, (0, -d)); p.paste(q.crop((0, PX - d, PX, PX)).transpose(Image.FLIP_TOP_BOTTOM), (0, PX - d))  # the floor a little higher, so that the mice stand on it
    u = get('under'); x = round(H * .2), round(H * .9); part = lambda a, b, y, h: p.paste(u.crop((x[0], round(H * a), x[1], round(H * b))).resize((PX, round(h * U)), Image.LANCZOS), (0, round(y * U)))
    part(.16, .262, 0, 34.6); part(.295, .312, 34.5, 1.5)  # plain cloth behind the title, then the edge of the couch
    o = opening(C['w'], C['h'], .9)
    if photo:
        a = Image.new('L', p.size, 255); ImageDraw.Draw(a).rectangle(((C['x'] + .5) * U, (C['y'] - C['h'] + .5) * U, (C['x'] + C['w'] - .5) * U, (C['y'] - .5) * U), fill=0); p.putalpha(a)
    t = Image.new('RGBA', p.size); t.paste(o, (round(C['x'] * U), round((C['y'] - C['h']) * U))); p.alpha_composite(t)
    put(p, get('backs'), 10.5, 89, 33); return p
save(cover(False).convert('RGB'), 'cover'); save(cover(True), 'cover-fr')
print('cover win', [C['x'], C['y'] - C['h'], C['w'], C['h']])
