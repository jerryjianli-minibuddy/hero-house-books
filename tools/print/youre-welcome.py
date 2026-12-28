"""The pages of You're Welcome, {Kid}: cut-out monsters (stickers with a white edge) on flat colors, and a frame for each family photo.

    python3 youre-welcome.py <stickers dir> <wide pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print] [Bricolage Grotesque Bold as .ttf]

Places are in 800ths of a page. The printer cuts 12 of them off every side, so a sticker that isn't meant to run off the page stays 28 away from it. A photo page is made twice: `p3.webp`, what prints when there is no photo, and `p3-fr.webp`, the page with a
hole in it that lies on top of the photo, so a monster can hold on to its edge. The photo's window and tilt for gifts.js are printed at the end."""
import os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ST, WIDE, OUT = sys.argv[1:4]
PX = int(sys.argv[4]) if len(sys.argv) > 4 else 1100
FONT = sys.argv[5]
K = PX / 800
os.makedirs(OUT, exist_ok=True)

ORANGE, YELLOW, SKY, GREEN, PINK, CREAM, LILAC, GRAY = '#ff6b3d', '#ffd23f', '#8fd3e8', '#a9d96c', '#ffb3c7', '#fff8ea', '#cdb9f2', '#cdd8dd'

def sticker(page, name, x, y, w, flip=False, rot=0):
    m = Image.open(f'{ST}/{name}.png').convert('RGBA')
    if flip: m = m.transpose(Image.FLIP_LEFT_RIGHT)
    W = round(w * K)
    m = m.resize((W, round(m.height * W / m.width)), Image.LANCZOS)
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
def photo(name, color, snap, front, bare=()):
    """snap = x, y, w, h of the white print, its border, its tilt (counterclockwise)"""
    x, y, w, h, b, r = snap
    p = flat(color)
    shade = box(x, y + 9, w, h, r, None, 12).point(lambda v: round(v * .3)); p.paste(Image.new('RGBA', p.size, '#2a1c0a'), (0, 0), shade)
    p.paste(Image.new('RGBA', p.size, '#ffffff'), (0, 0), box(x, y, w, h, r, None))
    hole = box(x + b, y + b, w - 2 * b, h - 2 * b, r, None); p.putalpha(hole.point(lambda v: 255 - v))
    for s in front: sticker(p, *s)
    save(p, name + '-fr', True)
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

# the cover's outer 60 fold around the board, so its monsters stay 80 away from the edge
photo('cover', ORANGE, (240, 262, 297, 306, 13, 3), [('side', 496, 291, 148, False, 3), ('push', 278, 529, 221), ('boss', 83, 367, 171, True), ('peep', 530, 520, 148), ('jump', 94, 543, 148)])
def through(p, box):
    """a drawn wall or ceiling line runs on behind a hand: the white rim of the sticker doesn't cut it, only the figure itself does"""
    x0, y0, x1, y1 = [round(v * K) for v in box]; q = p.crop((x0, y0, x1, y1)).convert('RGB'); r, g, b = q.split(); span = ImageChops.subtract(ImageChops.lighter(ImageChops.lighter(r, g), b), ImageChops.darker(ImageChops.darker(r, g), b)); m = span.point(lambda v: max(0, min(255, (58 - v) * 12)))
    p.paste(Image.new('RGBA', q.size, '#2a2320'), (x0, y0), m)
p = flat(SKY); d = ImageDraw.Draw(p); d.rectangle((718 * K, 0, PX, PX), fill='#fff8ea'); d.rectangle((714 * K, 0, 719 * K, PX), fill='#2a2320')
for s in [('bow', 40, 70, 280), ('list', 335, 50, 245), ('fshrug', 60, 440, 262), ('wavepip', 375, 462, 166), ('side', 572, 290, 194, True)]: sticker(p, *s)
through(p, (714, 270, 719, 690)); save(p, 'p1')
p = flat(YELLOW); d = ImageDraw.Draw(p); d.rectangle((0, 0, PX, round(74 * K) - 1), fill='#fff8ea'); d.rectangle((0, round(74 * K), PX, round(80 * K) - 1), fill='#2a2320'); sticker(p, 'ceil', 205, 62, 390); through(p, (180, 74, 620, 80)); save(p, 'p2')
page('t3', GREEN, [('late', 420, 500, 290)])
photo('p3', GREEN, (120, 60, 560, 620, 16, -1.5), [('whistle', 28, 520, 212), ('jump', 562, 540, 196, False, -6)], [('boss', 60, 300, 350), ('jump', 470, 150, 225)])
photo('p4', SKY, (70, 70, 560, 620, 16, 1.5), [('side', 575, 190, 186, False, 1.5), ('boss', 28, 560, 212, True)], [('lookup', 450, 110, 250), ('whistle', 60, 330, 370)])
page('t4', SKY, [('hat', 60, 480, 240), ('bow', 300, 490, 250), ('hide', 565, 510, 200)])
def puddles(d):
    """under each dripping shoe, drawn like the stickers: white rim, ink line, a light"""
    for cx, cy in ((196, 640), (604, 640)):
        for grow, c in ((13, '#ffffff'), (5, '#1b1a1f'), (0, '#8fd3e8')): d.ellipse(((cx - 62 - grow) * K, (cy - 17 - grow) * K, (cx + 62 + grow) * K, (cy + 17 + grow) * K), fill=c)
        d.arc(((cx - 44) * K, (cy - 9) * K, (cx + 40) * K, (cy + 12) * K), 185, 265, fill='#ffffff', width=max(1, round(3 * K)))
def smooth(draw, color):
    """drawn at four times the size, so round lines have no steps"""
    global K; k = K; K = k * 4; big = Image.new('RGBA', (PX * 4, PX * 4), color); draw(ImageDraw.Draw(big)); K = k; return big.resize((PX, PX), Image.LANCZOS)
p = smooth(puddles, ORANGE); sticker(p, 'shoes', 120, 130, 570); save(p, 'p5')
page('t6', LILAC, [('full', 200, 480, 470)])
photo('p6', LILAC, (130, 95, 550, 550, 16, 1.5), [('peep', 28, 540, 194), ('me', 596, 520, 175)], [('peep', 330, 150, 340), ('me', 110, 440, 235)])
photo('p7', PINK, (50, 80, 520, 600, 16, -1.5), [('rope', 548, 290, 224, True)], [('hug-2', 215, 110, 390)])
page('t7', PINK, [('whistle', 90, 490, 240, True), ('jump', 480, 510, 230)])
photo('p9', GRAY, (170, 45, 460, 470, 16, 0), [('sit', 128, 478, 545)], [('sit', 60, 260, 680)])
photo('p10', YELLOW, (100, 40, 545, 665, 16, 1.5), [('jump', 572, 170, 200), ('boss', 28, 330, 196, True), ('push', 330, 575, 233)], [('push', 70, 395, 430), ('jump', 145, 105, 280), ('boss', 520, 210, 235)])
photo('p10-pool', YELLOW, (100, 40, 545, 665, 16, 1.5), [('jump', 572, 170, 200), ('boss', 28, 330, 196, True), ('wave', 100, 560, 192)], [('wave', 170, 285, 420), ('jump', 500, 60, 220), ('boss', 60, 60, 230, True)])
page('p11', CREAM, [('list', 90, 486, 255), ('me', 490, 500, 190)])
page('p12', CREAM, [('proud', 90, 470, 240), ('lookup', 530, 454, 145)])
page('p13', SKY, [('mshrug', 40, 60, 330), ('hide', 450, 70, 290), ('yell', 40, 440, 290), ('lookup', 370, 400, 165), ('innocent', 560, 480, 160)])
page('p13-pool', SKY, [('mshrug', 40, 60, 330), ('hide', 450, 70, 290), ('yell', 40, 440, 290), ('lookup', 350, 400, 165), ('ring', 525, 500, 235)])
photo('p14', CREAM, (110, 45, 581, 709, 18, 0), [])
page('p16', GREEN, [('hatoff-2', 118, 330, 205), ('hug-2', 390, 180, 304)])
photo('p17', ORANGE, (110, 60, 560, 640, 16, -1.5), [])
# without a photo the last picture is their new age, in the same white print
for n in range(1, 11):
    p = flat(ORANGE); p.paste(Image.new('RGBA', p.size, '#ffffff'), (0, 0), box(110, 60, 560, 640, -1.5, None)); p.paste(Image.new('RGBA', p.size, YELLOW), (0, 0), box(126, 76, 528, 608, -1.5, None))
    f = ImageFont.truetype(FONT, round((430 if n < 10 else 360) * K)); t = Image.new('L', p.size, 0); ImageDraw.Draw(t).text((390 * K, 380 * K), str(n), 255, f, 'mm'); t = t.rotate(-1.5, Image.BICUBIC, center=(390 * K, 380 * K))
    p.paste(Image.new('RGBA', p.size, '#1b1a1f'), (0, 0), t); save(p, f'p17-{n}')
page('t17', ORANGE, [('bye', 206, 458, 372)])
for n in ('nap', 'row'):
    im = Image.open(f'{WIDE}/{n}.png').convert('RGB'); im = im.resize((PX * 2, PX), Image.LANCZOS)
    if n == 'row': # a little smaller, on one flat red, so the words stay above the heads
        k = .74; red = im.resize((1, 1), Image.BOX, (0, 0, PX * 2, PX // 4)).getpixel((0, 0)); w, h = round(PX * 2 * k), round(PX * k); im = im.resize((w, h), Image.LANCZOS)
        far = ImageChops.difference(im, Image.new('RGB', im.size, red)).split(); far = ImageChops.lighter(ImageChops.lighter(far[0], far[1]), far[2]).point(lambda v: max(0, min(255, (v - 14) * 12)))
        ground = Image.new('RGB', (PX * 2, PX), red); ground.paste(im, ((PX * 2 - w) // 2, PX - h), far); im = ground
    im.save(f'{OUT}/{n}.webp', quality=86, method=4)
for k, v in WIN.items(): print(k, v)
