"""The pictures of But Why, {Kid}?: four drawings two pages wide, the cover, plain colored grounds, and cut-out pieces that the page puts together (see `scenes` in assets/gifts.js).

    python3 but-why.py <dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

The dir holds the drawings (book-house, loose-pages, three-places-fixed, cover) and the pieces cut out by cut.py and fix.py in gifts/birthday-new/source/but-why/. The place of every hole is printed: that is `win` in assets/gifts.js."""
from pictures import *

U = PX / 100
def piece(n): return Image.open(f'{P}/{n}.png').convert('RGBA')
def fit(im, w):
    """w hundredths of a page wide, never larger than it was drawn"""
    W = min(round(w * U), im.width); return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS) if W < im.width else im

for n in 'book-house loose-pages'.split(): save(wide(get(n)), n)
save(wide(get('three-places-fixed')), 'three-places')

# piece -> the widest it ever stands on a page
for n, w in {'sweep': 36, 'sit': 80, 'hello': 80, 'proud': 80, 'puzzled': 60, 'tickled': 92, 'point': 80, 'asking': 70, 'asleep-on-book': 96, 'sun-slippers': 84, 'cloud-soup': 90, 'dog-two-sweaters': 66, 'rain-coat': 60, 'sand-house': 92, 'spaghetti-full': 92, 'car-song': 92}.items(): save(fit(piece(n), w), n)
for n, w in {'frame': 76, 'frame-behind': 68, 'frame-over-head': 76}.items():
    f = fit(piece(n), w); save(f, n); a = np.asarray(f); m = N.binary_fill_holes(a[..., 3] > 128) & (a[..., 3] < 250); g = Image.new('RGBA', f.size, (255, 255, 255, 0)); g.putalpha(Image.fromarray((m * 255).astype('uint8'))); g.alpha_composite(f); save(g, n + '-empty')  # the same frame, empty, for a photo that wasn't sent

# the cover: a little smaller and to the left, because the board isn't in the middle of the sheet. The outer 7.5 hundredths fold around it.
c = get('cover').resize((PX, PX), Image.LANCZOS); z, mx, by = .84, 46.4, 88; d = PX // 5; a = np.pad(np.asarray(c), ((d, d), (d, d), (0, 0)), 'edge'); c = Image.fromarray(a); c = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS)
x, y = round((.507 * PX + d) * z - mx * U), round((.919 * PX + d) * z - by * U); c = c.crop((x, y, x + PX, y + PX))
# the empty wall gets one even color, or the enlarged paper shows faint stripes
a = np.asarray(c.convert('RGB')).astype(np.int16); g = np.median(a[:PX // 6].reshape(-1, 3), 0); m = np.abs(a - g).max(2) < 9; l, _ = N.label(m); m = l == l[5, 5]; k = np.asarray(Image.fromarray((N.binary_erosion(m, iterations=PX // 900, border_value=1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(PX / 1300)))[..., None] / 255; c = Image.fromarray((a * (1 - k) + g * k).round().astype('uint8')); save(c, 'cover'); frame(c, hole(c), 'cover-fr')
plain({'last': (249, 238, 213), 'cream': (250, 239, 214), 'red': (163, 38, 44), 'dusk': (201, 189, 226), 'rose': (246, 190, 176), 'butter': (250, 217, 128), 'mint': (176, 217, 197), 'sky': (172, 212, 233), 'peach': (248, 205, 165)})
