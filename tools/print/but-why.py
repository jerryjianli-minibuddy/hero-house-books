"""The pictures of But Why, {Kid}?: four drawings two pages wide, the cover, plain colored grounds, and cut-out pieces that the page puts together (see `scenes` in assets/gifts.js).

    python3 but-why.py <dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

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

# the cover: a little smaller and to the left, because the board isn't in the middle of the sheet. The outer 7.5 hundredths fold around it.
c = get('cover').resize((PX, PX), Image.LANCZOS); z, mx, by = .84, 46.4, 88; d = PX // 5; a = np.pad(np.asarray(c), ((d, d), (d, d), (0, 0)), 'edge'); c = Image.fromarray(a); c = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS)
x, y = round((.507 * PX + d) * z - mx * U), round((.919 * PX + d) * z - by * U); c = c.crop((x, y, x + PX, y + PX))
# the empty wall gets one even color, or the enlarged paper shows faint stripes
a = np.asarray(c.convert('RGB')).astype(np.int16); g = np.median(a[:PX // 6].reshape(-1, 3), 0); m = np.abs(a - g).max(2) < 9; l, _ = N.label(m); m = l == l[5, 5]; k = np.asarray(Image.fromarray((N.binary_erosion(m, iterations=PX // 900, border_value=1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(PX / 1300)))[..., None] / 255; c = Image.fromarray((a * (1 - k) + g * k).round().astype('uint8')); 
# the photo fills the frame up to the drawn line (the drawing had a pale rim inside it), and his book is the same deep red as everywhere else
a = np.asarray(c).copy(); l, _ = N.label(a.min(2) > 180); f = l == l[round(72 * U), round(46.4 * U)]; f = N.binary_fill_holes(f); a[f] = 255
r, g, b = (a[..., i].astype(np.float32) for i in range(3)); k = np.clip((r - g - 80) / 15, 0, 1) * np.clip((b - 20) / 15, 0, 1); box = np.zeros(k.shape, bool); box[round(41 * U):round(54 * U), round(42.5 * U):round(53 * U)] = True; k = (np.asarray(Image.fromarray((k * box * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(PX / 2600))) / 255.)[..., None]
c = Image.fromarray((a * (1 - k) + a * np.array([163 / 222, 38 / 88, 44 / 71]) * k).clip(0, 255).astype('uint8')); x0, y0, x1, y1 = round(35 * U), round(30 * U), round(56 * U), round(55.5 * U); c.paste(cream(c.crop((x0, y0, x1, y1)), c.getpixel((5, 5))), (x0, y0)); save(c, 'cover'); frame(c, hole(c), 'cover-fr')
plain({'last': (249, 238, 213), 'cream': (250, 239, 214), 'red': (163, 38, 44), 'dusk': (201, 189, 226), 'rose': (246, 190, 176), 'butter': (250, 217, 128), 'mint': (176, 217, 197), 'sky': (172, 212, 233), 'peach': (248, 205, 165)})
