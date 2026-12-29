"""The pictures of {Kid} Is Coming This Way: rooms, mice and things, one file each, which the page puts together (see `scenes` in assets/gifts.js, and `on` in assets/site.js).

    python3 coming.py <pieces dir> <out dir> [page width in px, 1100 for the site, 2625 for print] <folder with the baby's poses and the rooms>

A spread is 200 units wide and 100 high. Only the line around the photos, the falling food and the cover are put together here."""
import json, os, random, sys
from kid import lay, lines, piece
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

P, OUT = sys.argv[1:3]
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 1100
U = PX / 100
KID = sys.argv[4]
BIG = 1.1  # a baby's egg is large already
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

def tossed(im):
    """the paper Pearl drops: three short lines behind it and its shadow far below"""
    w, h = im.size; W, H = round(w * 1.35), round(h * 2.3); s = 3; t = Image.new('RGBA', (W, H)); x = W - w
    sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).ellipse((x + w * .12, H - h * .3, x + w * .9, H - h * .1), fill=95); t.paste((92, 52, 40, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(w * .02)))
    l = Image.new('L', (W * s, H * s), 0); d = ImageDraw.Draw(l)
    for y, a, b in ((.2, .02, .24), (.42, -.02, .2), (.64, .04, .2)): d.arc(((a * w - w * .1) * s, (y * h) * s, (a * w + (b + .3) * w) * s, (y * h + h * .5) * s), 215, 285, fill=255, width=round(.5 * U * s))
    t.paste(INK, (0, 0), l.resize((W, H), Image.LANCZOS)); t.alpha_composite(im, (x, 0)); return t
save(tossed(fit(get('newspaper'), 24)), 'newspaper')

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
def sticks():
    """carrots, the food most families leave in, look like carrots: the stick from the tray of the high chair, turned"""
    s = Image.open(f'{KID}/highchair.png').convert('RGBA').crop((618, 1210, 790, 1286)); m = Image.new('L', (s.width * 4, s.height * 4), 0)
    ImageDraw.Draw(m).polygon([(4 * (x - 618), 4 * (y - 1210)) for x, y in ((622, 1262), (623, 1250), (629, 1244), (640, 1241), (764, 1215.5), (772, 1217), (781, 1226), (784, 1238), (782, 1247), (776, 1251), (650, 1280), (640, 1280), (628, 1273))], fill=255); s.putalpha(m.resize(s.size, Image.LANCZOS))
    r = random.Random(4); im = Image.new('RGBA', (round(92 * U), round(48 * U)))
    for x, y in ((7, 7), (44, 5), (52, 18), (86, 6), (6, 27), (45, 33), (87, 25), (9, 42), (49, 44), (86, 41), (68, 4), (28, 4)):
        w = round(8 * U); t = s.resize((w, round(w * s.height / s.width)), Image.LANCZOS).rotate(r.uniform(0, 360), Image.BICUBIC, expand=True); im.alpha_composite(t, (max(0, min(im.width - t.width, round(x * U - t.width / 2))), max(0, min(im.height - t.height, round(y * U - t.height / 2)))))
    return im
save(sticks(), 'drops-carrots')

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

# the baby (Jian, Dec 28: "One cropped head can appear on so many pages"): without a photo, the mice see the drawn baby in the same opening, a little nearer every month
KIDS = {}; KP = {}; AT = {}
room = lambda n: Image.open(f'{KID}/{n}.png').convert('RGB')
def rounded(im):
    """nothing of the room outside the round corners of the dark line"""
    s = 3; t = round(1.1 * U * s); m = Image.new('L', (im.width * s, im.height * s), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, m.width - 1, m.height - 1), radius=t * 1.4, fill=255); im = im.convert('RGBA'); im.putalpha(m.resize(im.size, Image.LANCZOS)); return im
def window(name, w, h, bg, cx=.5, cy=1., zoom=1.):
    """what is seen through an opening of w x h units: a piece of the room, with the dark line around it"""
    r = room(bg); H = r.height / zoom; W = H * w / h
    if W > r.width: W = r.width; H = W * h / w
    x, y = (r.width - W) * cx, (r.height - H) * cy; im = r.crop((round(x), round(y), round(x + W), round(y + H))).resize((round(w * U), round(h * U)), Image.LANCZOS).convert('RGBA'); im.alpha_composite(opening(w, h).resize(im.size)); save(rounded(im), name)
# the first weeks: the baby looks over the edge of the bassinet. The front of the basket is a layer of its own, before the baby
def basket():
    r = room('bassinet'); N = r.width / 900; box = [round(v * N) for v in (985, 125, 1740, 880)]; box = [box[0] - round(906 * N), box[1], box[2] - round(906 * N), box[3]]; n = round(47 * U)
    im = r.crop(box).resize((n, n), Image.LANCZOS); f = im.convert('RGBA'); k = 755; s = 4; m = Image.new('L', (n * s, n * s), 0); g = n * s / k
    rim = [(42, 328), (60, 352), (100, 376), (160, 396), (240, 408), (330, 413), (375, 414), (430, 412), (520, 404), (600, 390), (660, 370), (696, 346), (712, 326)]
    ImageDraw.Draw(m).polygon([(x * g, y * g) for x, y in rim + [(755, 326), (755, 755), (0, 755), (0, 328)]], fill=255); f.putalpha(m.resize((n, n), Image.LANCZOS)); e = opening(47, 47).resize((n, n)); im = im.convert('RGBA'); im.alpha_composite(e); f.alpha_composite(e); save(rounded(im), 'win-first'); f = Image.fromarray(np.dstack([np.asarray(f)[..., :3], np.minimum(np.asarray(f)[..., 3], np.asarray(rounded(im))[..., 3])])); save(f, 'win-first-fr')
basket()
window('win-lie', 56, 56, 'blanket'); window('win-a', 56, 56, 'room-low', .1); window('win-b', 62, 62, 'room-low', .8); window('win-eat', 66, 66, 'room-low', .33); window('win-move', 71, 71, 'room-low', .55); window('win-hold', 71, 71, 'room-low', 1); window('win-now', 84, 71.5, 'room-low', 1)  # whoever stands holds on to the armchair
def wood(im):
    """the chair a little darker: its light wood is almost the color of the hands, and skin is found by its color"""
    a = np.asarray(im).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = (r > 150) & (r - g > 14) & (r - g < 52) & (r - b > 45) & (r - b < 105) & (b > 80)
    light = (a[..., :3].sum(-1) > 400).astype(np.uint8) * 255  # the two hands stay as they are: everything light inside their outline
    for box, seed in (((330, 1100, 560, 1290), (430, 1190)), ((760, 1100, 990, 1290), (860, 1190))):
        q = light[box[1]:box[3], box[0]:box[2]].copy(); cv2.floodFill(q, None, (seed[0] - box[0], seed[1] - box[1]), 128); m[box[1]:box[3], box[0]:box[2]] &= cv2.dilate((q == 128).astype(np.uint8), np.ones((5, 5), np.uint8)) == 0
    a[m, :3] *= (.86, .84, .82); return Image.fromarray(a.astype(np.uint8))
def back_of_chair(im):
    """the back of the chair goes on behind the head, for a narrow chin"""
    c = Image.open(f'{KID}/highchair.png').convert('RGBA'); b = c.getbbox(); H = round(74 * U); z = H / (b[3] - b[1]); m = round(H * .04); s = 3; q = lambda x, y: ((x - b[0]) * z + m, (y - b[1]) * z + m)
    top = [(330 + 13 * i, 575 + 34 * (abs(330 + 13 * i - 655) / 325) ** 2) for i in range(51)]; t = Image.new('RGBA', (im.width * s, im.height * s)); d = ImageDraw.Draw(t); v = lambda l: [(x * s, y * s) for x, y in (q(*k) for k in l)]
    x, y = map(round, q(384, 690)); wood_ = im.convert('RGB').getpixel((x, y)); d.polygon(v(top + [(990, 768), (320, 768)]), fill=wood_ + (255,)); d.line(v(top), fill=INK, width=round(7 * z * s)); t = t.resize(im.size, Image.LANCZOS)
    a = np.asarray(t).copy(); x0, y0 = map(round, q(655 - 70, 700)); x1, _ = map(round, q(655 + 70, 700)); a[y0:, x0:x1, 3] = 0  # the neck stays open for the color of the skin
    e = Image.new('L', im.size, 0); ImageDraw.Draw(e).ellipse((*q(330, 5), *q(985, 806)), fill=255); a[..., 3] = np.minimum(a[..., 3], np.asarray(e)); t = Image.fromarray(a); t.alpha_composite(im); return t
for n in ('swaddle', 'tummy', 'sit', 'wave', 'clap', 'highchair', 'crawl', 'stand', 'carried'):
    im, KP[n], up = piece(f'{KID}/{n}.png', 74 * U, big=BIG, recolor=wood if n == 'highchair' else None); save(back_of_chair(im) if n == 'highchair' else im, 'kid-' + n)
    if n == 'highchair': KP[n].pop('kidTop', None); up = None  # the whole chair is behind the head
    if up: save(up, f'kid-{n}-top')
def chair(col):
    """the same high chair for any other food: a plain bib, and a few round bits on the tray"""
    def go(im):
        a = np.asarray(im).copy(); rgb = a[..., :3]; m = np.zeros(a.shape[:2], np.uint8)
        for x0, y0, x1, y1 in ((488, 850, 570, 976), (756, 828, 838, 956), (616, 932, 712, 1048), (500, 1002, 582, 1094), (726, 982, 822, 1096)):  # the five carrots on the bib
            q = rgb[y0:y1, x0:x1].astype(int); m[y0:y1, x0:x1] = ((q[..., 0] - q[..., 2] > 72) | (q.sum(2) < 560)) * 255
        m = cv2.dilate(m, np.ones((9, 9), np.uint8)); m[1096:] = 0; b = cv2.inpaint(rgb.copy(), m, 7, cv2.INPAINT_TELEA)
        t = Image.new('L', im.size, 0); ImageDraw.Draw(t).polygon([(553, 1170), (690, 1170), (735, 1192), (736, 1206), (788, 1212), (794, 1262), (640, 1284), (505, 1283), (508, 1228)], fill=255); t = np.asarray(t) > 0
        col0 = rgb[1172:1284, 748:752].mean(1); col0[24:] = rgb[1196:1202, 744:756].reshape(-1, 3).mean(0); rows = np.clip(np.arange(a.shape[0]) - 1172, 0, 111); b[t] = col0[rows][:, None].repeat(a.shape[1], 1)[t]
        a[..., :3] = b; im = Image.fromarray(a); s = 4; l = Image.new('RGBA', (340 * s, 130 * s)); d = ImageDraw.Draw(l); hi = tuple(min(255, v + 34) for v in col)
        for x, y, r in ((590, 1222, 15), (628, 1240, 18), (668, 1216, 14), (706, 1244, 17), (742, 1220, 14)):
            x, y = x - 480, y - 1160; d.ellipse(((x - r * .8) * s, (y + r * .5) * s, (x + r * 1.5) * s, (y + r * 1.25) * s), fill=(190, 140, 100, 120)); d.ellipse(((x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s), fill=col + (255,), outline=(78, 38, 28, 255), width=4 * s); d.ellipse(((x - r * .5) * s, (y - r * .55) * s, x * s, (y - r * .1) * s), fill=hi + (255,))
        im.alpha_composite(l.resize((340, 130), Image.LANCZOS), (480, 1160)); return wood(im)
    return go
for n, c in FOOD.items():
    k = 'highchair-' + n; im, KP[k], up = piece(f'{KID}/highchair.png', 74 * U, big=BIG, recolor=chair(c)); save(back_of_chair(im), 'kid-' + k)
    KP[k].pop('kidTop', None)
def at(n, mid, y, h):
    """the line for `on`: the whole figure in the middle at `mid`, not only its head"""
    k = KP[n]; H = h / (1 - 2 * k['foot'] / 100); return f"kid-{n} {mid - H * k['asp'] / 2 + H * (k['kid'][0] + k['kid'][2]) / 200:.1f} {y} {h}"
AT = {'first': at('swaddle', 49.6, 79.3, 30), 'lie': at('swaddle', 45, 81, 42), 'eat': at('highchair', 49, 85.4, 58), 'now': at('stand', 60.5, 85.4, 58),
  'a': {'tummy': at('tummy', 65, 83, 43), 'sit': at('sit', 64, 83, 45)},
  'b': {n: at(n, 45, 84, 51) for n in ('sit', 'wave', 'clap')},
  'move': {'crawl': at('crawl', 48.5, 83, 55), 'tummy': at('tummy', 48.5, 83.5, 52), 'sit': at('sit', 48.5, 83, 56), 'stand': at('stand', 58, 85.6, 60), 'carried': f"kid-carried {83.4 - (lambda H, k: H * (k['asp'] - k['foot'] / 100 - (k['kid'][0] + k['kid'][2]) / 200))(62 / (1 - 2 * KP['carried']['foot'] / 100), KP['carried']):.1f} 82.5 62"}}

def child(page, name, pose, x, y, h, over=None, flip=False, front=None):
    im, KIDS[name], up = lay(page, f'{KID}/{pose}.png', x * U, y * U, h * U, flip=flip, big=BIG)
    if over: im.alpha_composite(over)
    save(im, name)
    if front: up = up or Image.new('RGBA', im.size); up.alpha_composite(front)  # who stands in front of long hair
    if up: save(up, name + '-top')
# the cover: the baby comes toward the two mice
fr = cover(True); r = room('room-low'); q = r.height; b = r.crop((round((r.width - q) * .52), 0, round((r.width - q) * .52) + q, q)).resize((round(C['w'] * U), round(C['w'] * U)), Image.LANCZOS)
p = Image.new('RGBA', (PX, PX), (60, 30, 30, 255)); p.paste(b, (round(C['x'] * U), round(C['y'] * U) - b.height)); m = Image.new('RGBA', (PX, PX)); put(m, get('backs'), 10.5, 89, 33); child(p, 'cover', 'crawl', 52, 83, 33, over=fr, front=m)
# the face under the couch: the largest baby in the book, on the right page, with the two mice in front
g = get('gap-fr').resize((PX * 2, PX), Image.LANCZOS); r = room('room-low'); r = r.crop((0, round(r.height * .09), round(r.width * .91), r.height)).resize((PX * 2, PX), Image.LANCZOS).convert('RGBA')
# on the tummy, propped on the arms, so the collar is right under the chin and a photo from the front sits straight on the neck
child(r, 'k-gap', 'tummy', 141, 85.5, 58, over=g)
# the back cover: the same couch from the other side. The outer 7.5 fold around the board, and the logo stands at 75 to 88, 81 to 89
b = room('couch-front').resize((PX, PX), Image.LANCZOS).convert('RGBA'); e = Image.new('L', (100, 100), 0); ImageDraw.Draw(e).ellipse((66, 73, 110, 100), fill=165)
b.paste((66, 36, 34), (0, 0), e.filter(ImageFilter.GaussianBlur(7)).resize((PX, PX), Image.BICUBIC)); child(b, 'back', 'crawl', 49.5, 90, 31)  # the floor a little darker under the logo
print(lines(KP, 'kidp')); print(lines(KIDS)); print('at ' + json.dumps(AT))
