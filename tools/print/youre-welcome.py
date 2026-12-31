"""The pages of You're Welcome, {Kid}: cut-out monsters (stickers with a white edge) on flat colors, and a frame for each family photo.

    python3 youre-welcome.py <stickers dir> <wide pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print] [Bricolage Grotesque Bold as .ttf] [folder with the child's poses]

The child (Jian, Dec 28: "There should be a holder for the kids head, using head crop"): a drawn body with a blank egg, laid on a page like a sticker. kid.py takes the egg out and opens the skin; the numbers for gifts.js are printed at the end.
Places are in 800ths of a page. The printer cuts 12 of them off every side, so a sticker that isn't meant to run off the page stays 28 away from it. A photo page is made twice: `p3.webp`, what prints when there is no photo, and `p3-fr.webp`, the page with a
hole in it that lies on top of the photo, so a monster can hold on to its edge. The photo's window and tilt for gifts.js are printed at the end."""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ST, WIDE, OUT = sys.argv[1:4]
PX = int(sys.argv[4]) if len(sys.argv) > 4 else 1100
FONT = sys.argv[5]
K = PX / 800
KID = sys.argv[6]
from kid import lay, lines
os.makedirs(OUT, exist_ok=True)

ORANGE, YELLOW, SKY, GREEN, PINK, CREAM, LILAC, GRAY = '#ff6b3d', '#ffd23f', '#8fd3e8', '#a9d96c', '#ffb3c7', '#fff8ea', '#cdb9f2', '#cdd8dd'

def whole(m):
    """a pinhole in the white edge would show a fleck of the page"""
    from scipy import ndimage as N; import numpy as np
    a = np.asarray(m).copy(); lab, n = N.label(a[..., 3] < 250); size = N.sum(lab > 0, lab, range(n + 1)); bad = N.binary_dilation(np.isin(lab, [i for i in range(1, n + 1) if size[i] < 60 * K * K]), iterations=1) & (a[..., 3] < 255)
    q = a[bad].astype(int); q[:, :3] = (q[:, :3] * q[:, 3:] + 255 * (255 - q[:, 3:])) // 255; q[:, 3] = 255; a[bad] = q; return Image.fromarray(a)
def sticker(page, name, x, y, w, flip=False, rot=0):
    m = Image.open(f'{ST}/{name}.png').convert('RGBA')
    if flip: m = m.transpose(Image.FLIP_LEFT_RIGHT)
    W = round(w * K)
    m = m.resize((W, round(m.height * W / m.width)), Image.LANCZOS); m = whole(m)
    if rot: m = m.rotate(rot, Image.BICUBIC, expand=True)
    page.alpha_composite(m, (max(0, round(x * K)), max(0, round(y * K)))) if x >= 0 and y >= 0 else page.alpha_composite(m, (0, 0), (max(0, round(-x * K)), max(0, round(-y * K))))

def flat(color): return Image.new('RGBA', (PX, PX), color)

def box(x, y, w, h, rot, color, soft=0):
    """a tilted rectangle as a mask or a color, smooth at the edges"""
    s = 2; m = Image.new('L', (round(w * K * s), round(h * K * s)), 255); m = m.rotate(rot, Image.BICUBIC, expand=True)
    full = Image.new('L', (PX * s, PX * s), 0); cx, cy = (x + w / 2) * K * s, (y + h / 2) * K * s
    full.paste(m, (round(cx - m.width / 2), round(cy - m.height / 2)))
    full = full.resize((PX, PX), Image.LANCZOS)
    return full.filter(ImageFilter.GaussianBlur(soft * K)) if soft else full

def save(im, name, alpha=False):
    im = im if alpha else im.convert('RGB'); im.save(f'{OUT}/{name}.webp', quality=88, method=4)

WIN = {}
def photo(name, color, snap, front, bare=None):
    """snap = x, y, w, h of the white print, its border, its tilt (counterclockwise)"""
    x, y, w, h, b, r = snap
    p = flat(color)
    shade = box(x, y + 9, w, h, r, None, 12).point(lambda v: round(v * .3)); p.paste(Image.new('RGBA', p.size, '#2a1c0a'), (0, 0), shade)
    p.paste(Image.new('RGBA', p.size, '#ffffff'), (0, 0), box(x, y, w, h, r, None))
    hole = box(x + b, y + b, w - 2 * b, h - 2 * b, r, None); p.putalpha(hole.point(lambda v: 255 - v))
    for s in front: sticker(p, *s)
    save(p, name + '-fr', True)
    if bare is not None:
        q = flat(color)
        for s in bare: sticker(q, *s)
        save(q, name)
    e = 1.5 # the photo runs a little way under the white border, so no gap can show
    WIN[name] = dict(win=[round(v / 8, 2) for v in (x + b - e, y + b - e, w - 2 * b + 2 * e, h - 2 * b + 2 * e)], tilt=-r, ratio=round((w - 2 * b) / (h - 2 * b), 3), inch=round((w - 2 * b) / 800 * 8.75, 1))

def page(name, color, items, before=None):
    p = flat(color)
    if before: before(ImageDraw.Draw(p))
    for s in items: sticker(p, *s)
    save(p, name)

KIDS = {}
def child(p, name, pose, x, y, h, after=(), flip=False, big=1.18, over=None, **more):
    """the child on the finished page p: x = the middle of the egg, y = the soles, h = head to shoe, in 800ths. White edge around the body only: the cut-out head brings its own"""
    im, meta, top_ = lay(p, f'{KID}/{pose}.png', x * K, y * K, h * K, rim=7 * K, flip=flip, big=big, **more)
    if over: im.alpha_composite(over)
    for s_ in after: sticker(im, *s_)
    im.save(f'{OUT}/{name}.webp', quality=88, method=4); KIDS[name] = meta
    if top_: top_.save(f'{OUT}/{name}-top.webp', quality=88, method=4)
def lay_plain(p, c, x, y, h):
    """a cut-out drawing with the same white edge as the monsters: x = its middle, y = where it sits, h = how tall"""
    from scipy import ndimage as N; import numpy as np
    c = c.resize((round(c.width * h * K / c.height), round(h * K)), Image.LANCZOS); full = Image.new('RGBA', p.size); full.alpha_composite(c, (round(x * K - c.width / 2), round(y * K) - c.height)); d = N.distance_transform_edt(np.asarray(full)[..., 3] < 128); gap, n = N.label(d > 7 * K); size = N.sum(gap > 0, gap, range(n + 1)); d[np.isin(gap, [i for i in range(1, n + 1) if size[i] < 400 * K * K])] = 0  # no flecks of the page between the spokes
    p.paste(Image.new('RGBA', p.size, '#ffffff'), (0, 0), Image.fromarray((np.clip(7 * K + .5 - d, 0, 1) * 255).astype(np.uint8))); p.alpha_composite(full); return p
def ground(color, items, before=None):
    p = flat(color)
    if before: before(ImageDraw.Draw(p))
    for s in items: sticker(p, *s)
    return p

# the cover's outer 60 fold around the board, and the bottom edge folds at 740, so its monsters stay 90 away from the sides and end at 716
child(ground(ORANGE, [('lookup', 562, 385, 122), ('proud', 86, 544, 138), ('boss', 78, 392, 150, True), ('peep', 535, 548, 145), ('jump', 236, 610, 96)]), 'cover', 'proud', 400, 705, 410, big=1.12)
def through(p, box):
    """a drawn wall or ceiling line runs on behind a hand: the white rim of the sticker doesn't cut it, only the figure itself does"""
    x0, y0, x1, y1 = [round(v * K) for v in box]; x1 = int(box[2] * K) + (box[2] - box[0] < 20); q = p.crop((x0, y0, x1, y1)).convert('RGB'); r, g, b = q.split(); span = ImageChops.subtract(ImageChops.lighter(ImageChops.lighter(r, g), b), ImageChops.darker(ImageChops.darker(r, g), b)); m = span.point(lambda v: max(0, min(255, (58 - v) * 12)))
    p.paste(Image.new('RGBA', q.size, '#2a2320'), (x0, y0), m)
def tidy(p, box, wall):
    """right of a door line only Lou's fingers show: the straight cut of the sticker, its ink and its white edge go"""
    from scipy import ndimage as N; import numpy as np
    x0, y0, x1, y1 = [int(v * K) for v in box]; x0 += 1; a = np.asarray(p.crop((x0, y0, x1, y1)).convert('RGB')).astype(int); blue = N.binary_opening((a[..., 2] - a[..., 0] > 40), iterations=max(1, round(K)))
    lab, n = N.label(blue); size = N.sum(blue, lab, range(n + 1)); blue = np.isin(lab, [i for i in range(1, n + 1) if size[i] > 60 * K * K]); far = N.distance_transform_edt(~blue) - 11 * K
    p.paste(Image.new('RGBA', (x1 - x0, y1 - y0), wall), (x0, y0), Image.fromarray((np.clip(far + .5, 0, 1) * 255).astype(np.uint8)))
p = flat(SKY); d = ImageDraw.Draw(p); d.rectangle((718 * K, 0, PX, PX), fill='#fff8ea'); d.rectangle((714 * K, 0, 719 * K, PX), fill='#2a2320')
for s in [('bow', 40, 70, 280), ('list', 335, 50, 245), ('fshrug', 60, 440, 262), ('wavepip', 375, 462, 166), ('side', 569, 290, 194, True)]: sticker(p, *s)
tidy(p, (719, 270, 775, 690), '#fff8ea'); through(p, (714, 270, 719, 690)); save(p, 'p1')
p = flat(YELLOW); d = ImageDraw.Draw(p); d.rectangle((0, 0, PX, round(74 * K) - 1), fill='#fff8ea'); d.rectangle((0, round(74 * K), PX, round(80 * K) - 1), fill='#2a2320'); sticker(p, 'ceil', 70, 62, 390); through(p, (45, 74, 485, 80)); child(p, 'p2', 'tall', 560, 712, 500, flip=True)
# the back cover: Lou leans in from behind a wall, the others have come along. The logo stands at 508 to 610, 610 to 670, so nobody is there. The outer 60 fold around the board
p = flat(ORANGE); d = ImageDraw.Draw(p); d.rectangle((664 * K, 0, PX, PX), fill='#fff8ea'); d.rectangle((660 * K, 0, 665 * K, PX), fill='#2a2320')
for s in [('side', 517, 262, 190, True), ('peep', 98, 186, 128), ('boss', 84, 352, 165, True), ('proud', 96, 540, 140), ('jump', 412, 622, 92)]: sticker(p, *s)
tidy(p, (665, 240, 720, 660), '#fff8ea'); through(p, (660, 240, 665, 660)); child(p, 'back', 'wave-right', 360, 715, 380)
page('t3', GREEN, [('late', 420, 500, 290)])
photo('p3', GREEN, (120, 60, 560, 620, 16, -1.5), [('whistle', 28, 520, 212), ('jump', 562, 540, 196, False, -6)])
child(ground(GREEN, [('boss', 50, 120, 215, True), ('jump', 590, 90, 160)]), 'p3', 'jump', 400, 695, 505)
# off the bike, so the helmet may hang on the handlebar: the child stands left of it, over the back wheel, so long hair leaves the helmet free
B_ = Image.open(f'{KID}/bike-whole.png').convert('RGBA'); B_ = B_.crop(B_.getbbox())
child(lay_plain(ground(GREEN, [('boss', 418, 62, 170), ('jump', 618, 120, 145)]), B_, 470, 712, 350), 'p3-bike', 'proud', 265, 705, 485)
photo('p4', SKY, (70, 70, 560, 620, 16, 1.5), [('side', 575, 190, 186, False, 1.5), ('boss', 28, 560, 212, True)])
child(ground(SKY, [('lookup', 590, 330, 150), ('whistle', 45, 460, 215, True)]), 'p4', 'stool', 400, 700, 545)
page('t4', SKY, [('hat', 60, 480, 240), ('bow', 300, 490, 250), ('hide', 565, 510, 200)])
def puddles(d):
    """under each dripping shoe, drawn like the stickers: white rim, ink line, a light"""
    for cx, cy in ((106, 590),):
        for grow, c in ((13, '#ffffff'), (5, '#1b1a1f'), (0, '#8fd3e8')): d.ellipse(((cx - 44 - grow) * K, (cy - 17 - grow) * K, (cx + 44 + grow) * K, (cy + 17 + grow) * K), fill=c)
        d.arc(((cx - 31) * K, (cy - 9) * K, (cx + 28) * K, (cy + 12) * K), 185, 265, fill='#ffffff', width=max(1, round(3 * K)))
def smooth(draw, color):
    """drawn at four times the size, so round lines have no steps"""
    global K; k = K; K = k * 4; big = Image.new('RGBA', (PX * 4, PX * 4), color); draw(ImageDraw.Draw(big)); K = k; return big.resize((PX, PX), Image.LANCZOS)
p = smooth(puddles, ORANGE); sticker(p, 'one-shoe', 60, 388, 290); child(p, 'p5', 'small-shoe', 560, 700, 520)
page('t6', LILAC, [('full', 200, 480, 470)])
photo('p6', LILAC, (130, 95, 550, 550, 16, 1.5), [('peep', 28, 540, 194), ('me', 596, 520, 175)])
for n, pose in (('p6', 'fork'), ('p6-soup', 'bowl')): child(ground(LILAC, [('peep', 45, 380, 240), ('me', 600, 500, 160)]), n, pose, 440, 695, 510, **({'reach': .3} if pose == 'bowl' else {}))
photo('p7', PINK, (50, 80, 520, 600, 16, -1.5), [('rope', 548, 290, 224, True)])
def note(p):
    """a note on the wall: the friend's name is set on it (tags in gifts.js)"""
    for m, c in ((box(478, 58, 262, 142, -4, None), '#1b1a1f'), (box(483, 63, 252, 132, -4, None), '#fffdf6')): p.paste(Image.new('RGBA', p.size, c), (0, 0), m)
    p.paste(Image.new('RGBA', p.size, YELLOW), (0, 0), box(580, 44, 62, 26, 5, None)); return p
child(note(ground(PINK, [('hug-2', 60, 170, 330)])), 'p7', 'arms-open', 555, 730, 470)
page('t7', PINK, [('whistle', 90, 490, 240, True), ('jump', 480, 510, 230)])
photo('p9', GRAY, (170, 45, 460, 470, 16, 0), [('sit', 128, 478, 545)])
# a day that wasn't good: no photo here, a laughing face stopped every reader. The child sits under a blanket, only the sneakers look out; without that drawing the page shows the five of them alone
if os.path.exists(f'{KID}/blanket.png'): p = ground(GRAY, [('sit', 46, 350, 440)]); b_ = Image.open(f'{KID}/blanket.png').convert('RGBA'); b_ = b_.crop(b_.getbbox()); save(lay_plain(p, b_, 622, 568, 256), 'p9')
else: page('p9', GRAY, [('sit', 150, 330, 500)])
photo('p10', YELLOW, (100, 40, 545, 665, 16, 1.5), [('jump', 572, 170, 200), ('boss', 28, 330, 196, True), ('push', 330, 575, 233)])
child(ground(YELLOW, [('push', 45, 480, 290), ('jump', 60, 70, 190), ('boss', 585, 330, 185)]), 'p10', 'jump', 440, 700, 520)
photo('p10-pool', YELLOW, (100, 40, 545, 665, 16, 1.5), [('jump', 572, 170, 200), ('boss', 28, 330, 196, True), ('wave', 100, 560, 192)])
def pool(cx, cy, rx, ry, hx, hr):
    """the deep end: an oval of water, a ring of ripples where somebody comes up. Returns the water, and the front of it that lies over whoever is in it"""
    def draw(d):
        e = lambda x, y, a, b, c: d.ellipse(((x - a) * K, (y - b) * K, (x + a) * K, (y + b) * K), fill=c)
        e(cx, cy, rx + 13, ry + 13, '#ffffff'); e(cx, cy, rx + 5, ry + 5, '#1b1a1f'); e(cx, cy, rx, ry, '#4fb4dc')
        for a, c in ((2.3, '#8fd3e8'), (2.17, '#4fb4dc'), (1.65, '#8fd3e8'), (1.5, '#4fb4dc')): e(hx, cy, hr * a, hr * a * .3, c)
        for x, y, w in ((-.72, -.28, 50), (.7, -.34, 44), (-.5, .62, 56), (.48, .66, 48), (.82, .2, 36), (-.86, .22, 34)): d.arc(((cx + x * rx - w) * K, (cy + y * ry - 9) * K, (cx + x * rx + w) * K, (cy + y * ry + 11) * K), 200, 340, fill='#dff4fb', width=round(5 * K))
    w = smooth(draw, YELLOW); top = smooth(lambda d: (draw(d), d.arc(((hx - hr - 6) * K, (cy - hr * .27 - 4) * K, (hx + hr + 6) * K, (cy + hr * .27 + 4) * K), 8, 172, fill='#dff4fb', width=round(6 * K))), YELLOW)  # a light ripple around the waist, no hole in the water
    m = smooth(lambda d: (d.rectangle((0, cy * K, 800 * K, 800 * K), fill='#ffffff'), d.ellipse(((hx - hr + 5) * K, (cy - hr * .27 + 5) * K, (hx + hr - 5) * K, (cy + hr * .27 - 5) * K), fill='#000000')), '#000000').convert('L')
    f = top.copy(); f.putalpha(m); return w, f
W, FRONT = pool(440, 585, 330, 130, 444, 78)
for s_ in [('jump', 50, 50, 170), ('boss', 622, 40, 150)]: sticker(W, *s_)
child(W, 'p10-pool', 'swim-2', 446, 604, 380, over=FRONT, deep=.42); q_ = Image.open(f'{OUT}/p10-pool.webp').convert('RGBA'); sticker(q_, 'wave', 30, 545, 190); q_.save(f'{OUT}/p10-pool.webp', quality=88, method=4)
page('p11', CREAM, [('list', 90, 486, 255), ('me', 490, 500, 190)])
page('p12', CREAM, [('proud', 90, 470, 240), ('lookup', 530, 454, 145)])
page('p13', SKY, [('mshrug', 40, 60, 330), ('hide', 450, 70, 290), ('yell', 40, 440, 290), ('lookup', 370, 400, 165), ('innocent', 560, 480, 160)])
page('p13-pool', SKY, [('mshrug', 40, 60, 330), ('hide', 450, 70, 290), ('yell', 40, 440, 290), ('lookup', 350, 400, 165), ('ring', 525, 500, 235)])
photo('p14', CREAM, (110, 45, 581, 709, 18, 0), [])
child(flat(CREAM), 'p14', 'proud', 400, 748, 645, big=1.12)
child(ground(GREEN, [('hatoff-2', 50, 430, 180), ('hug-2', 545, 300, 215)]), 'p16', 'arms-open', 385, 712, 470)
photo('p17', ORANGE, (110, 60, 560, 640, 16, -1.5), [])
# without a photo the last picture is their new age, in the same white print
for n in [int(v) for v in os.environ.get("AGES", "1 2 3 4 5 6 7 8 9 10").split()]:
    p = flat(ORANGE); p.paste(Image.new('RGBA', p.size, '#ffffff'), (0, 0), box(110, 60, 560, 640, -1.5, None)); p.paste(Image.new('RGBA', p.size, YELLOW), (0, 0), box(126, 76, 528, 608, -1.5, None))
    f = ImageFont.truetype(FONT, round((430 if n < 10 else 360) * K)); t = Image.new('L', p.size, 0); ImageDraw.Draw(t).text((390 * K, 380 * K), str(n), 255, f, 'mm'); t = t.rotate(-1.5, Image.BICUBIC, center=(390 * K, 380 * K))
    p.paste(Image.new('RGBA', p.size, '#1b1a1f'), (0, 0), t); child(p, f'p17-{n}', 'wave-left', 610, 750, 400)
page('t17', ORANGE, [('bye', 206, 458, 372)])
for n in ('nap', 'row'):
    im = Image.open(f'{WIDE}/{n}.png').convert('RGB'); im = im.resize((PX * 2, PX), Image.LANCZOS)
    if n == 'row': # a little smaller, on one flat red, so the words stay above the heads
        k = .74; red = im.resize((1, 1), Image.BOX, (0, 0, PX * 2, PX // 4)).getpixel((0, 0)); w, h = round(PX * 2 * k), round(PX * k); im = im.resize((w, h), Image.LANCZOS)
        far = ImageChops.difference(im, Image.new('RGB', im.size, red)).split(); far = ImageChops.lighter(ImageChops.lighter(far[0], far[1]), far[2]).point(lambda v: max(0, min(255, (v - 14) * 12)))
        ground = Image.new('RGB', (PX * 2, PX), red); ground.paste(im, ((PX * 2 - w) // 2, PX - h), far); im = ground
    im.save(f'{OUT}/{n}.webp', quality=86, method=4)
for k, v in WIN.items(): print(k, v)
print(lines({('p17' if k == 'p17-6' else k): v for k, v in KIDS.items() if k == 'p17-6' or not k.startswith('p17')}))
