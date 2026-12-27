"""The pictures of {Kid} Do It!: one octopus, eight shoes and plain colored grounds, one file each, which the page puts together (see `scenes` in assets/gifts.js, and `on` in assets/site.js).

    python3 do-it.py <pieces dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

A spread is 200 units wide and 100 high. Only the grounds and the line around the photos are made here."""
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

for n, c in {'pink': (250, 200, 212), 'mint': (183, 230, 212), 'butter': (252, 238, 165), 'lilac': (215, 203, 240), 'sky': (161, 215, 243), 'cream': (255, 246, 224)}.items(): Image.new('RGB', (PX * 2, PX) if PX > 2000 else (400, 200), c).save(f'{OUT}/g-{n}.webp', lossless=True)

# name -> the widest it ever stands on a page
PIECES = {'hello': 164, 'nothing': 48, 'noodles': 96, 'ball': 96, 'hats': 98, 'button': 98, 'clap': 90, 'close-book': 84, 'help-cut': 40, 'all-cut': 140, 'spoon': 90, 'shoe-1-sneaker': 34, 'shoe-2-rainboot': 34, 'shoe-3-sandal': 34, 'shoe-4-slipper': 34, 'shoe-5-ballet': 34, 'shoe-6-snowboot': 34, 'shoe-7-clog': 34, 'shoe-8-baby': 24}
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
save(c, 'cover-fr'); g = Image.new('RGBA', c.size, (255, 246, 224, 255)); g.alpha_composite(c); save(g.convert('RGB'), 'cover')
