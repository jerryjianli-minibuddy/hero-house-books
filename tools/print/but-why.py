"""The pictures of But Why, {Kid}?: four drawings two pages wide, the cover, plain colored grounds, and cut-out pieces that the page puts together (see `scenes` in assets/gifts.js).

    python3 but-why.py <dir> <out dir> <page width in px, 1100 for the site, 2625 for print> <folder with the child's poses>

The dir holds the drawings (book-house, loose-pages, three-places-fixed, cover) and the pieces cut out by cut.py and fix.py in gifts/birthday-new/source/but-why/. The place of every hole is printed: that is `win` in assets/gifts.js."""
from pictures import *

U = PX / 100
def piece(n): return Image.open(f'{P}/{n}.png').convert('RGBA')
def cream(im, wall=None):
    """his face and belly in the light cream of the other drawings (two of them came out peach); shadows and the pink of the ears keep their steps"""
    a = np.asarray(im).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; k = np.clip((r - 205) / 20, 0, 1) * np.clip((g - 150) / 15, 0, 1) * np.clip((b - 108) / 14, 0, 1) * np.clip((r - b - 40) / 12, 0, 1)
    if wall is not None: k = k * (np.abs(a[..., :3] - np.array(wall, np.float32)).max(2) > 9)
    out = a.copy(); out[..., :3] = a[..., :3] * (1 - k[..., None]) + np.minimum(a[..., :3] * np.array([255 / 250, 240 / 217, 212 / 175]), 255) * k[..., None]; return Image.fromarray(out.round().astype('uint8'), im.mode)
def fit(im, w):
    """w hundredths of a page wide, never larger than it was drawn"""
    W = min(round(w * U), im.width); return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS) if W < im.width else im

for n in 'book-house loose-pages'.split(): save(wide(get(n)), n)
save(wide(get('three-places-fixed')), 'three-places')

# piece -> the widest it ever stands on a page
for n, w in {'sweep': 36, 'sit': 80, 'hello': 80, 'proud': 80, 'puzzled': 60, 'tickled': 92, 'point': 80, 'asking': 70, 'asleep-on-book': 96, 'sun-slippers': 84, 'cloud-soup': 90, 'dog-two-sweaters': 66, 'rain-coat': 60, 'sand-house': 92, 'spaghetti-full': 92, 'car-song': 92}.items(): save(fit(cream(piece(n)) if n == 'sweep' else piece(n), w), n)
for n, w in {'frame': 76, 'frame-behind': 68, 'frame-over-head': 76}.items():
    f = fit(piece(n), w); save(f, n); a = np.asarray(f); m = N.binary_fill_holes(a[..., 3] > 128) & (a[..., 3] < 250); g = Image.new('RGBA', f.size, (255, 255, 255, 0)); g.putalpha(Image.fromarray((m * 255).astype('uint8'))); g.alpha_composite(f); save(g, n + '-empty')  # the same frame, empty, for a photo that wasn't sent

INK = (62, 32, 20)
CREAM = (250, 239, 214)
def hug():
    """Hedgehog with his book, cut off the picture frame he stood on when the cover still had a photo in it"""
    import cv2
    c = get('cover').crop((1000, 600, 1900, 1560)); a = np.asarray(c).astype(int); g = np.median(a[:60].reshape(-1, 3), 0); m = np.abs(a - g).max(2) < 13; l, _ = N.label(m); out = l == l[5, 5]
    out |= l == l[860, 440]; keep = ~out; keep[877:] = False; f = np.zeros(keep.shape, np.uint8)
    for foot in ([(289, 870), (292, 890), (302, 905), (330, 914), (360, 917), (386, 914), (395, 903), (395, 893), (388, 880), (380, 870)], [(489, 870), (490, 886), (500, 896), (530, 902), (570, 903), (596, 899), (605, 888), (603, 876), (597, 870)]): cv2.fillPoly(f, [np.array(foot)], 1)
    keep |= f > 0; l, _ = N.label(keep); keep = l == l[600, 450]; keep = N.binary_fill_holes(N.binary_erosion(keep, iterations=1)) & ~(l == 0)
    r, gr, b = (a[..., i].astype(np.float32) for i in range(3)); k = np.clip((r - gr - 80) / 15, 0, 1) * np.clip((b - 20) / 15, 0, 1); k[:430] = 0; k[:, :325] = 0; k[:, 640:] = 0; k = np.asarray(Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)))[..., None] / 255.
    v = (a * (1 - k) + a * np.array([163 / 222, 38 / 88, 44 / 71]) * k).clip(0, 255).astype('uint8'); v = np.asarray(cream(Image.fromarray(v))); im = Image.fromarray(np.dstack([v, np.asarray(Image.fromarray((keep * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)))])); return im.crop(im.getbbox())

# the child (Jian, Dec 28: "One cropped head can appear on so many pages"): the family's own cut-out head on a drawn body, see KID.md
import json
from PIL import ImageDraw
from kid import lay, lines, piece as pose
KID = sys.argv[4]; KIDS = {}; KP = {}; BIG = 1.12
def child(page, name, p, x, y, h, flip=False):
    """x = the middle of the egg, y = the soles, h = head to foot, in hundredths of a page"""
    im, KIDS[name], up = lay(page, f'{KID}/{p}.png', x * U, y * U, h * U, flip=flip, big=BIG); save(im, name)
    if up: save(up, name + '-top')
def put(page, im, x, y, w):
    im = im.resize((round(w * U), round(w * U * im.height / im.width)), Image.LANCZOS); page.alpha_composite(im, (round(x * U), round(y * U) - im.height))
def shadow(page, x, y, w):
    e = Image.new('L', page.size, 0); ImageDraw.Draw(e).ellipse([v * U for v in (x - w / 2, y - 1.6, x + w / 2, y + 1.6)], fill=60); page.paste((120, 80, 50), (0, 0), e.filter(ImageFilter.GaussianBlur(U * .5)))
# the cover: the board isn't in the middle of the sheet, and the outer 7.5 fold around it
c = Image.new('RGBA', (PX, PX), CREAM + (255,)); shadow(c, 25.5, 89, 19); shadow(c, 63, 89.2, 22); put(c, hug(), 13, 89.4, 25); child(c, 'cover', 'ask', 63, 90, 54.5)
# the back: the child sits on the big book, Hedgehog stands behind. The logo stands at 75 to 88, 81 to 89
b = get('book-house'); q = b.height; t = b.resize((1, 1), Image.BOX, (0, 0, q // 2, q // 3)).getpixel((0, 0)); e = Image.new('RGB', (round(q * 2.3), q * 2), t); e.paste(b, (0, q // 2)); b = e; z = 1.45; x0 = round(q * .56); y0 = round(q * (.5 - .14)); b = b.crop((x0, y0, x0 + round(q * z), y0 + round(q * z))).resize((PX, PX), Image.LANCZOS).convert('RGBA'); child(b, 'back', 'edge', 34.5, 77.5, 36.5)
# loose figures for the pages, and the small rooms behind them in the picture frames
for n in ('ask', 'jacket', 'puddle', 'snow', 'more', 'spoon', 'edge'):
    im, KP[n], up = pose(f'{KID}/{n}.png', 90 * U, big=BIG); save(im, 'kid-' + n)
    if up: save(up, f'kid-{n}-top')
def room(name, wall, floor, line=True, more=None):
    s = 2; w = round(57 * U); im = Image.new('RGB', (w * s, w * s), wall); d = ImageDraw.Draw(im); u = w * s / 57
    d.rectangle((0, 42 * u, w * s, w * s), fill=floor)
    if line: d.line((0, 42 * u, w * s, 42 * u), fill=INK, width=round(.55 * u))
    if more: more(d, u)
    save(im.resize((w, w), Image.LANCZOS), 'in-' + name)
def water(d, u):
    d.ellipse((7 * u, 46 * u, 50 * u, 55 * u), fill=(150, 197, 224), outline=INK, width=round(.55 * u)); d.arc((14 * u, 48 * u, 43 * u, 53 * u), 200, 330, fill=(222, 240, 249), width=round(.6 * u))
    for x, y, r in ((11, 40, 1.5), (7, 34.5, 1.1), (46.5, 40, 1.5), (50.5, 35, 1.1), (15.5, 44, 1), (42, 44, 1)): d.polygon([(x * u, (y - 2.1 * r) * u), ((x + r * .85) * u, y * u), ((x - r * .85) * u, y * u)], fill=INK); d.ellipse(((x - r) * u, (y - r * .7) * u, (x + r) * u, (y + r * 1.2) * u), fill=(150, 197, 224), outline=INK, width=round(.45 * u)); d.polygon([(x * u, (y - 1.5 * r) * u), ((x + r * .5) * u, (y + .1) * u), ((x - r * .5) * u, (y + .1) * u)], fill=(150, 197, 224))
def flakes(d, u):
    for x, y, r in ((6, 8, 1), (13, 21, .8), (49, 7, .9), (52, 24, 1), (42, 14, .7), (16, 5, .7), (4, 33, .8), (51, 37, .7)): d.ellipse(((x - r) * u, (y - r) * u, (x + r) * u, (y + r) * u), fill=(255, 255, 255))
def grains(d, u):
    d.ellipse((3 * u, 47 * u, 22 * u, 60 * u), fill=(240, 212, 150), outline=INK, width=round(.5 * u)); d.ellipse((36 * u, 48 * u, 56 * u, 62 * u), fill=(240, 212, 150), outline=INK, width=round(.5 * u)); d.rectangle((0, 52.5 * u, 57 * u, 57 * u), fill=(240, 212, 150))
    r = __import__('random').Random(3)
    for _ in range(60): x, y = r.uniform(1, 56), r.uniform(43.5, 56); d.ellipse(((x - .22) * u, (y - .22) * u, (x + .22) * u, (y + .22) * u), fill=(196, 160, 98))
room('jacket', (250, 226, 190), (222, 184, 140)); room('puddle', (214, 226, 232), (188, 200, 176), more=water); room('snow', (176, 208, 230), (246, 250, 253), more=flakes); room('sand', (190, 224, 240), (240, 212, 150), more=grains); room('spoon', (247, 222, 208), (230, 200, 168))
def at(n, mid, y, h):
    k = KP[n]; H = h / (1 - 2 * k['foot'] / 100); return f"kid-{n} {mid - H * k['asp'] / 2 + H * (k['kid'][0] + k['kid'][2]) / 200:.1f} {y} {h}"
AT = {q: {n: at(n, m, y - z * d, h * z) for n, h, d in (('jacket', 54, 0), ('puddle', 53, 6), ('snow', 55, 0), ('more', 43, 0), ('spoon', 46, 0))} for q, m, y, z in (('p1', 159, 80.5, 1), ('p2', 149.8, 86.7, .857))}  # in the two picture frames
print('at ' + json.dumps(AT)); print(lines(KP, 'kidp')); print(lines(KIDS))
plain({'last': (249, 238, 213), 'cream': (250, 239, 214), 'red': (163, 38, 44), 'dusk': (201, 189, 226), 'rose': (246, 190, 176), 'butter': (250, 217, 128), 'mint': (176, 217, 197), 'sky': (172, 212, 233), 'peach': (248, 205, 165)})
