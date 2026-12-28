"""The pictures of The Museum of {Kid}: finished scenes, one page or two pages wide. Where a photo hangs, the picture gets a hole with the photo behind it.

    python3 museum.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

The pictures dir holds the drawings as they were delivered (or enlarged with pictures-daily/tools/enlarge.py for print). The script prints the place of every hole in percent of its picture: that is `win` in assets/gifts.js."""
from pictures import *

def higher(im, by=25.5):
    """the red line and its crayon further up on the board, so that the child's own rule has room below"""
    a = np.asarray(im).astype(np.float32); u = PX / 100; x0, x1, y0, y1 = round(8.6 * u), round(61 * u), round(56 * u), round(80 * u); d = round(by * u)
    c = a[y0:y1, x0:x1]; t = np.linspace(0, 1, y1 - y0)[:, None, None]; rim = lambda y: np.median(a[y - PX // 90:y + PX // 90, x0:x1], 0)[None]; bare = rim(y0) * (1 - t) + rim(y1) * t
    ink = c - bare; on = np.abs(ink).max(2) > 15; on[:, :round(.7 * u)] &= (c[..., 0] - c[..., 1] > 34)[:, :round(.7 * u)] & (np.abs(ink).max(2) > 24)[:, :round(.7 * u)]; on = N.binary_dilation(on, iterations=max(2, PX // 500)); ink[~on] = 0; soft = np.minimum(1, np.minimum(np.arange(y1 - y0), np.arange(y1 - y0)[::-1]) / (2 * u))[:, None, None]
    a[y0:y1, x0:x1] = np.where(on[..., None], bare, c); a[y0 - d:y1 - d, x0:x1] += ink * soft
    return Image.fromarray(a.clip(0, 255).astype('uint8'))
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
def hang_up(im):
    """the bat is the one who says "it's nicer from here", so she hangs from the rope, as in Room One; the bat on the floor becomes wall and floor again"""
    a = np.asarray(im).astype(np.float32); u = PX / 100; r = lambda v: round(v * u); x0, x1, y0 = r(171.3), r(180.7), r(78); mean = lambda x: np.median(a[y0:, r(x) - r(.25):r(x) + r(.25) + 1], 1, keepdims=True)
    t = np.linspace(0, 1, x1 - x0)[None, :, None] * (np.arange(y0, PX) > r(83.6))[:, None, None]; back = mean(171.1) * (1 - t) + mean(181) * t; wall = r(83.6) - y0
    m = np.zeros((PX - y0, x1 - x0), np.float32); m[:, r(.3):-r(.3)] = 1; m[:wall, r(179.3) - x0:] = 0; m = N.gaussian_filter(m, (0, u / 8))[..., None]; a[y0:, x0:x1] = a[y0:, x0:x1] * (1 - m) + back * m
    b = np.asarray(wide(fold(edge(get('room-leaf'), .006), .4785))).astype(int); l, q, t, d = r(163.9), r(171.9), r(73.2), r(85.6); c = b[t:d, l:q]; k = max(1, PX // 700); dark = (c.max(2) < 205) & (c.max(2) - c.min(2) < 48); dark[:r(2.8), :r(2.5)] = 0; dark[:r(2.8), r(5.3):] = 0; dark[:, :r(.17)] = 0  # without the outline of the old rope
    core = N.binary_opening(dark, iterations=k); n, _ = N.label(core); core = n == np.bincount(n.ravel())[1:].argmax() + 1; bat = N.binary_fill_holes(N.binary_propagation(core, mask=dark & N.binary_dilation(core, iterations=2 * k)))
    im = Image.fromarray(a.clip(0, 255).astype('uint8')); im.paste(Image.fromarray(c.astype('uint8')), (r(161.6) - (q - l) // 2, r(58.1 + 13.05) - r(1.1)), Image.fromarray((bat * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(PX / 3000))); return im
QUIET = {'dome-one-shoe': [(23, 1, 83, 15)], 'heap': [(4, 15, 92, 29)]}  # the moldings behind the words
for n, at in {'cheeks': 1, 'dome': 1, 'dome-one-shoe': 1, 'entrance': 1, 'row-of-cheeks': 1, 'stare': 1, 'honk': .5, 'heap': 1, 'sign': .5, 'curtain': 1}.items():
    if has(n):
        im = square(get(n), at)
        if n == 'heap': im = heal(im, [(14.33, 84.0, 1.95, 2.3), (13.2, 81.1, .8, 1.35)])  # Mr. Plunk has taken off his badge
        if n == 'stare': im = no_badge(im)
        if n == 'sign': im = higher(im)
        save(quiet(im, QUIET[n], .22) if n in QUIET else im, n)
save(wide(get('building')), 'building')
evening()
for n in 'room-leaf room-three upside-down'.split():
    if has(n): 
        im = wide(fold(edge(get(n), .006), {'room-leaf': .4785, 'room-three': .4927}.get(n, .5)))
        if n == 'upside-down': im = hang_up(im)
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
