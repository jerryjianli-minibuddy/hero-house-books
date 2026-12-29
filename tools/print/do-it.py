"""The pictures of {Kid} Do It!: one octopus, eight shoes and plain colored grounds, one file each, which the page puts together (see `scenes` in assets/gifts.js, and `on` in assets/site.js).

    python3 do-it.py <pieces dir> <out dir> [page width in px, 1100 for the site, 2625 for print] <folder with the child's poses>

A spread is 200 units wide and 100 high. Only the grounds and the line around the photos are made here.
Where the child is (Jian, Dec 28: "There should be a holder for the kids head"), the ground is a picture of its own, `k-...`, with the drawn child on it, ready for the cut-out head (kid.py)."""
import os, sys
from kid import lay, lines
from PIL import Image, ImageDraw

P, OUT = sys.argv[1:3]
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 1100
U = PX / 100
KID = sys.argv[4]
os.makedirs(OUT, exist_ok=True)
get = lambda n: Image.open(f'{P}/{n}.png').convert('RGBA')
def save(im, n, q=88): im.save(f'{OUT}/{n}.webp', quality=q, method=4)
def fit(im, w):
    """w units wide, never larger than it was drawn"""
    W = min(round(w * U), im.width); return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS) if W < im.width else im
INK = (58, 24, 16, 255)

GROUND = {'pink': (250, 200, 212), 'mint': (183, 230, 212), 'butter': (252, 238, 165), 'lilac': (215, 203, 240), 'sky': (161, 215, 243), 'cream': (255, 246, 224)}
for n, c in GROUND.items(): Image.new('RGB', (PX * 2, PX) if PX > 2000 else (400, 200), c).save(f'{OUT}/g-{n}.webp', lossless=True)

# name -> the widest it ever stands on a page
PIECES = {'hello': 164, 'nothing': 48, 'noodles': 96, 'ball': 96, 'hats': 98, 'button': 88, 'clap': 90, 'close-book': 84, 'help-cut': 40, 'all-cut': 140, 'spoon': 90, 'shoe-1-sneaker': 34, 'shoe-2-rainboot': 34, 'shoe-3-sandal': 34, 'shoe-4-slipper': 34, 'shoe-5-ballet': 34, 'shoe-6-snowboot': 34, 'shoe-7-clog': 34, 'shoe-8-baby': 24}
for n, w in PIECES.items(): save(fit(get(n), w), n)

save(get('knot').convert('RGB').resize((PX * 2, PX), Image.LANCZOS), 'knot', 86)  # the one spread that is one picture

def frame(w, h, line=1.2, white=2.6):
    """a photo stuck on the page: an ink line, a white edge, and the hole for the photo"""
    s = 3; W, H = round(w * U), round(h * U); r = lambda im, i, c, k: ImageDraw.Draw(im).rounded_rectangle((i * U * s, i * U * s, W * s - i * U * s - 1, H * s - i * U * s - 1), radius=k * U * s, fill=c)
    im = Image.new('RGBA', (W * s, H * s)); r(im, 0, INK, 4); r(im, line, (255, 255, 255, 255), 3); r(im, line + white, INK, 1.6); r(im, line + white + .7, (0, 0, 0, 0), 1.1); return im.resize((W, H), Image.LANCZOS)
F = dict(w=78, h=78); save(frame(**F), 'frame')
print('frame win', [round(100 * v, 2) for v in (4.2 / 78, 4.2 / 78, 1 - 8.4 / 78, 1 - 8.4 / 78)])

# the cover: Octopus behind an empty frame, drawn in one piece. The outer 7.5 units fold around the board.
SHIFT = 3.6  # the board isn't in the middle of the sheet: moved left, so that Octopus stands under the title
c = get('cover-fr').resize((PX, PX), Image.LANCZOS); m = Image.new('RGBA', c.size, c.getpixel((PX - 3, PX // 2))); d = round(SHIFT * U); m.paste(c.crop((d, 0, PX, PX)), (0, 0)); z = .93; ground = m.getpixel((PX - 3, PX // 2)); c = Image.new('RGBA', m.size, ground); s = m.resize((round(PX * z), round(PX * z)), Image.LANCZOS); x, y = round(46.4 * U * (1 - z)), round(22.3 * U * (1 - z)); c.paste(s, (x, y))  # a little smaller, so that the lowest arms stay clear of the board's edge
save(c, 'cover-fr'); g = Image.new('RGBA', c.size, (255, 246, 224, 255)); KIDS = {}
def child(page, name, pose, x, y, h, flip=False, big=1.25, over=None, **more):
    """x = the middle of the egg, y = the soles, h = head to foot, in hundredths of a page"""
    im, KIDS[name], up = lay(page, f'{KID}/{pose}.png', x * U, y * U, h * U, flip=flip, big=big, **more)
    if over: im.alpha_composite(over)
    save(im, name)
    if up: save(up, name + '-top')
def push(w, h):
    """a wall button seen from the front"""
    s = 3; W, H = round(w * U * s), round(h * U * s); im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); l = .75 * U * s
    d.rounded_rectangle((0, 0, W - 1, H - 1), radius=2.4 * U * s, fill=INK); d.rounded_rectangle((l, l, W - l, H - l), radius=1.7 * U * s, fill=(196, 200, 206, 255))
    c = lambda x, y, r, f: d.ellipse((x - r, y - r, x + r, y + r), fill=f); r = .36 * W; c(W / 2, H / 2 + l, r, INK); c(W / 2, H / 2, r, INK); c(W / 2, H / 2, r - l, (255, 206, 58, 255)); return im.resize((round(w * U), round(h * U)), Image.LANCZOS)
# the child looks out of the empty frame, from the waist up
child(g, 'cover', 'wave', 46.4, 100, 56, over=c, big=1.12, deep=.6)
for name, color, pose, x, y, h in [('hello', 'mint', 'wave', 150, 96, 44), ('spoon', 'pink', 'spoon', 150, 81, 64), ('ball', 'butter', 'kick', 146, 81, 68), ('hat', 'lilac', 'hat', 150, 81, 68), ('button', 'mint', 'button', 142, 81, 68), ('busy', 'butter', 'pull', 116, 88, 62), ('sail', 'sky', 'more', 154, 77, 37), ('today', 'mint', 'push-book', 48, 60, 47)]:
    page = Image.new('RGBA', (PX * 2, PX), GROUND[color] + (255,)); more = {}
    if name == 'button': o = push(17, 24); page.alpha_composite(o, (round(157.5 * U), round(7 * U)))  # the finger lies on it
    if name == 'busy': o = fit(get('help-cut'), 48); page.alpha_composite(o, (round(143.5 * U), round(85 * U) - o.height)); more = dict(dx=.28, deep=0)  # Octopus is at the other end of the shoe
    child(page, 'k-' + name, pose, x, y, h, **more)
# the back cover: off they go, in two different shoes. The outer 7.5 fold around the board, and the logo stands at 75 to 88, 81 to 89
b = Image.new('RGBA', (PX, PX), GROUND['butter'] + (255,)); o = fit(get('close-book'), 40); b.alpha_composite(o, (round(9 * U), round(79 * U) - o.height)); child(b, 'back', 'two-shoes', 70, 79, 47)
print(lines(KIDS))
