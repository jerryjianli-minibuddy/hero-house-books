"""The pictures of The Museum of {Kid}: finished scenes, one page or two pages wide. Where a photo hangs, the picture gets a hole with the photo behind it.

    python3 museum.py <pictures dir> <out dir> <page width in px, 1100 for the site, 2625 for print> <folder with the big child's poses>

The pictures dir holds the drawings as they were delivered (or enlarged with pictures-daily/tools/enlarge.py for print). The script prints the place of every hole in percent of its picture: that is `win` in assets/gifts.js."""
from pictures import *
KEEP = {}; write = save
def save(im, n, q=88): KEEP[n] = im; write(im, n, q)

def strike(im):
    """the sign without its red line and crayon, and the line as a layer of its own, to lie on the letters. It ends at the tip of the child's crayon"""
    a = np.asarray(im).astype(np.float32); u = PX / 100; r = lambda v: round(v * u); x0, x1, y0, y1 = r(8.65), r(62), r(55), r(80.5); m = np.zeros((PX, PX), np.float32)
    line = a[r(74.4):r(79.2), r(8.9):r(48.8)].copy(); paper = np.median(np.concatenate([line[:r(.5)], line[-r(.5):]]), 0)[None]; red = np.array([206, 38, 44], np.float32); d = red - paper; k = (((line - paper) * d).sum(2) / (d * d).sum(2)); k = np.clip((k - .1) / .8, 0, 1)
    l = Image.new('RGBA', (line.shape[1], line.shape[0]), (206, 38, 44, 0)); l.putalpha(Image.fromarray((k * 235).astype('uint8')))
    m[y0:y1, x0:x1] = 1; m[y0:r(73), x0:r(47)] = 0; m = N.gaussian_filter(m, u / 4); m[:, :x0] = 0
    row = lambda y: N.gaussian_filter1d(np.median(a[r(y):r(y) + r(1), x0 + r(.2):x1], 0), 2 * u, axis=0, mode='nearest'); f = a.copy(); wide_ = lambda q: np.concatenate([np.repeat(q[:1], r(.2), 0), q]); v = np.clip((np.arange(y0, y1) - y0) / (y1 - y0), 0, 1)[:, None, None]
    f[y0:y1, x0:x1] = wide_(row(54))[None] * (1 - v) + wide_(row(80.6))[None] * v + np.random.default_rng(1).normal(0, 1.1, (y1 - y0, x1 - x0))[..., None]
    return Image.fromarray((a * (1 - m[..., None]) + f * m[..., None]).clip(0, 255).astype('uint8')), l
def evening(size=.82, ground=.092):
    """the house a little smaller, with more sky for the words and more wall at its foot, where the family's gold plaque hangs. plaque.png is the small empty one between the floors, enlarged; its old place is wall again."""
    im = wide(get('evening-house')); w, h = im.size; X, Y = lambda v: round(v * w / 1600), lambda v: round(v * h / 784)
    x0, x1, y0, y1 = X(742), X(858), Y(514), Y(555); gold = get('plaque'); a = np.asarray(im).copy(); t = np.linspace(0, 1, x1 - x0)[None, :, None]; a[y0:y1, x0:x1] = a[y0:y1, x0 - X(12):x0 - X(4)].mean(1, keepdims=True) * (1 - t) + a[y0:y1, x1 + X(4):x1 + X(12)].mean(1, keepdims=True) * t
    s = np.asarray(Image.fromarray(a).resize((round(w * size), round(h * size)), Image.LANCZOS)); g = round(h * ground); up = h - g - s.shape[0]; l = (w - s.shape[1]) // 2; r = w - l - s.shape[1]
    s = np.pad(s, ((0, 0), (l, r), (0, 0)), 'symmetric'); s = np.concatenate([np.pad(s[:PX // 8], ((up, 0), (0, 0), (0, 0)), 'symmetric')[:up], s, np.pad(s[-round(PX * .02):], ((0, g), (0, 0), (0, 0)), 'symmetric')[-g:]]); im = Image.fromarray(s)
    H = round(PX * .112); W = round(PX * .5); k = H / gold.height; e = gold.resize((round(gold.width * k), H), Image.LANCZOS); c = round(H * .5); p = Image.new('RGB', (W, H)); p.paste(e.crop((c, 0, e.width - c, H)).resize((W - 2 * c, H), Image.BICUBIC), (c, 0)); p.paste(e.crop((0, 0, c, H)), (0, 0)); p.paste(e.crop((e.width - c, 0, e.width, H)), (W - c, 0))
    im.paste(p, (round(PX * 1.07), round(PX * .846))); save(im, 'evening-house')
def no_badge(im, x=52.4, y=68.4, r=3.8, middle=48.98):
    """Mr. Plunk has just taken off his badge. It lay half under his wing, so its place is filled with the same piece of the other side of his belly, mirrored."""
    a = np.asarray(im).astype(np.float32); u = PX / 100; x0, x1, y0, y1 = (round(v * u) for v in (x - r - .5, x + r + .5, y - r - .5, y + r + .5)); c = a[y0:y1, x0:x1]; k = max(1, PX // 900)
    twin = a[y0:y1, round(2 * middle * u) - np.arange(x0, x1)]; Y, X = np.mgrid[y0:y1, x0:x1] / u; far = np.hypot(X - x, Y - y); wing = N.binary_dilation(N.binary_opening((c[..., 2] > c[..., 0] + 8) & (c.max(2) < 170), iterations=k), iterations=4 * k)
    m = N.gaussian_filter((~wing).astype(np.float32), PX / 2600) * np.clip((r - far) / .5, 0, 1); a[y0:y1, x0:x1] = c * (1 - m[..., None]) + twin * m[..., None]; return Image.fromarray(a.clip(0, 255).astype('uint8'))
QUIET = {'dome-one-shoe': [(23, 1, 83, 15)], 'heap': [(4, 15, 92, 29)]}  # the moldings behind the words
for n, at in {'cheeks': 1, 'dome': 1, 'dome-one-shoe': 1, 'entrance': 1, 'row-of-cheeks': 1, 'stare': 1, 'honk': .5, 'heap': 1, 'sign': .5, 'curtain': 1}.items():
    if has(n):
        im = square(get(n), at)
        if n == 'heap': im = heal(im, [(14.33, 84.0, 1.95, 2.3), (13.2, 81.1, .8, 1.35)])  # Mr. Plunk has taken off his badge
        if n == 'stare': im = no_badge(im)
        if n == 'sign': im, LINE = strike(im)
        save(quiet(im, QUIET[n], .22) if n in QUIET else im, n)
save(wide(get('building')), 'building')
evening()
for n in 'room-leaf room-three upside-down'.split():
    if has(n): 
        im = wide(fold(edge(get(n), .006), {'room-leaf': .4785, 'room-three': .4927}.get(n, .5)))
        save(im, n); m = grow(im, hole(im)); frame(im, m, n + '-fr')
        save(fill(im, m, (222, 229, 236)), {'upside-down': 'up'}.get(n, n) + '-bare')  # a room whose photo wasn't sent: the thing itself lies here

# room two is the other way around, photo on the left page
im = wide(edge(get('room-round'), .006).transpose(Image.FLIP_LEFT_RIGHT)); m = grow(im, hole(im)); save(im, 'room-two'); frame(im, m, 'room-two-fr'); save(fill(im, m, (222, 229, 236)), 'room-two-bare')

im = cover(get('cover'), .88, .039, .059, .04, .05, pull=.011); save(im, 'cover'); frame(im, box(hole(im, 238), im), 'cover-fr')

# the enormous frame of room four: words on a cream board in its left half, the photo in the right half, so that no face lies in the fold
im = wide(get('big-frame')); im, m = split(im, grow(im, hole(im)), (244, 233, 209), (150, 105, 40)); save(im, 'big-frame'); frame(im, m, 'big-frame-fr')

# the front door, wider than it was drawn, so that a whole child fits: only the empty opening grows, the wall beside it moves over
im = get('front-door'); w, h = im.size; x0, x1, more = round(w * .668), round(w * .764), round(w * .085)
c = Image.new('RGB', (w + more, h)); c.paste(im.crop((0, 0, x0, h)), (0, 0)); c.paste(im.crop((x0, 0, x1, h)).resize((x1 - x0 + more, h), Image.LANCZOS), (x0, 0)); c.paste(im.crop((x1, 0, w, h)), (x1 + more, 0))
im = heal(wide(c.crop((round(more * .35), 0, round(more * .35) + w, h))), [(39.28, 75.8, 1.36, 1.65)]); save(im, 'front-door'); frame(im, doorway(hole(im)), 'front-door-fr')
plain({'cream': (246, 243, 236), 'red': (163, 52, 56), 'navy': (38, 51, 77)})
stickers({'ball': 'ball', 'whisk': 'whisk', 'hats': 'party-hats', 'wheel': 'wheel', 'goggles': 'goggles', 'book': 'thick-book', 'recorder': 'recorder', 'curtain': 'stage', 'tape': 'tape', 'leash': 'leash-bowl', 'rattle': 'rattle', 'suitcase': 'suitcase', 'tooth': 'tooth', 'tent': 'tent', 'brick': 'brick', 'bag': 'school-bag', 'hill': 'hill', 'empty': 'empty-cushion'}, 32)

# the child (Jian, Dec 28: "One cropped head can appear on so many pages"): the family's own cut-out head on a drawn body, see KID.md
import json, tempfile
import kid as K
from kid import lay, lines, piece as pose, shirt
from rooms import rooms, room, PLACES
KID = sys.argv[4]; KIDS = {}; KP = {}; BIG = 1.2; U = PX / 100; TMP = tempfile.mkdtemp()
POSES = 'wave cheer hips read ball stage cook suitcase hike towel helmet paint sit run'.split()
for n in POSES: q = Image.open(f'{KID}/{n}.png'); shirt(q, (196, 58, 60)).save(f'{TMP}/{n}.png', compress_level=1)
def child(page, name, p, x, y, h, front=None):
    """x = the middle of the egg, y = the soles, h = head to foot, in hundredths of a page; front = a layer that stands before the child, such as the frame"""
    im, KIDS[name], up = lay(page.convert('RGBA'), f'{TMP}/{p}.png', x * U, y * U, h * U, big=BIG)
    if front: im.alpha_composite(front)
    save(im, name)
    if up: save(up, name + '-top')
# the cover: the child waves out of the gold frame
c = KEEP['cover'].convert('RGB'); c.paste(room(PX, *PLACES['park']).resize((round(50 * U), round(41 * U)), Image.LANCZOS), (round(23 * U), round(30 * U))); child(c, 'cover', 'wave', 48.5, 91, 55, Image.open(f'{OUT}/cover-fr.webp').convert('RGBA'))
# the sign: the child draws the red line, and stands in front of it, cut off below the knees
q = Image.open(f'{KID}/crayon.png'); shirt(q, (196, 58, 60)).save(f'{TMP}/crayon.png', compress_level=1); c = q.crop(q.getbbox()); a = np.asarray(c)[..., 3] > 128; ty = np.where(a[:, :max(3, c.width // 200)].any(1))[0].mean() / c.height; tall = 66
child(KEEP['sign'], 'sign', 'crayon', 76, 51.6 + (1 - ty) * tall, tall); e = KIDS['sign']['kid']; e_ = np.asarray(c).astype(int); lab, n = N.label((e_[..., :3].min(2) > 236) & (e_[..., 3] > 250)); xs = np.where(lab == 1 + int(np.argmax(N.sum(lab > 0, lab, range(1, n + 1)))))[1]; tip = 76 - (xs.min() + xs.max()) / 2 / c.height * tall
l = LINE.resize((round((tip + .5 - 9.6) * U), LINE.height), Image.LANCZOS); im = Image.new('RGBA', (PX, PX), (206, 38, 44, 0)); im.paste(l, (round(9.6 * U), round(51.6 * U - l.height / 2))); save(im, 'strike', 90)
# the back: the child sits on the lower edge of the empty frame; drawn in one piece, so the wall behind the child is put together here
b = shirt(square(get('back')), (196, 58, 60)).convert('RGB'); k = np.asarray(b); f = k.astype(np.float32); r = lambda v: round(v * U); y0, y1, x0, x1 = r(38), r(67.6), r(37), r(64.5); t = np.linspace(0, 1, x1 - x0)[None, :, None]; side = lambda x: N.gaussian_filter1d(np.median(f[y0:y1, r(x) - r(.4):r(x) + r(.4)], 1), U, axis=0)[:, None]
f[y0:y1, x0:x1] = side(36.6) * (1 - t) + side(65) * t; f[y1:r(87), r(38.5):r(58)] = (240, 230, 210); im, box_, _ = K.kid(f.clip(0, 255).astype(np.uint8), k, (.5, .48)); K.close(im, k); up = K.hands(im, f.clip(0, 255).astype(np.uint8), k, box_)
KIDS['back'] = dict(kid=[round(v * 100, 2) for v in box_] + [BIG]); save(Image.fromarray(im), 'back')
if up: KIDS['back']['kidTop'] = up[1]; save(Image.fromarray(up[0]), 'back-top')
for n in POSES:
    im, KP[n], up = pose(f'{TMP}/{n}.png', 80 * U, big=BIG); save(im, 'kid-' + n)
    if up: save(up, f'kid-{n}-top')
rooms(save, PX, 'room park pool stage kitchen road burst')
def at(n, mid, y, h):
    k = KP[n]; H = h / (1 - 2 * k['foot'] / 100); return f"kid-{n} {mid - H * k['asp'] / 2 + H * (k['kid'][0] + k['kid'][2]) / 200:.1f} {y:.1f} {h:.1f}"
def spot(mid, t, h):
    """in a frame: whoever stands is cut off by its lower edge, whoever sits is all there"""
    return {n: at(n, mid, t + h - 2 if n in ('read', 'sit') else t + h * (.17 if n in ('suitcase', 'hike') else .15) + z, z) for n in POSES for z in [h * (.8 if n in ('read', 'sit') else 1 if n in ('suitcase', 'hike') else 1.18)]}
print('at ' + json.dumps({'r1': spot(145.6, 21.7, 43.5), 'r2': spot(58.8, 26.5, 40), 'r3': spot(143.2, 18.5, 46.3), 'up': spot(141.4, 19.4, 46), 'r1l': spot(141, 21.7, 43.5), 'r2l': spot(54.5, 26.5, 40), 'r3l': spot(134, 18.5, 46.3), 'upl': spot(132.2, 19.4, 46), 'door': {'wave': at('wave', 146.5, 80.5, 55)}, 'tour': {'run': at('run', 143.5, 61.8, 11.5)}})); print(lines(KP, 'kidp')); print(lines(KIDS))
