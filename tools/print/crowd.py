"""The pictures of And the Crowd Goes Wild for {Kid}: finished scenes, one page or two pages wide, and the giant screen with a hole for the photo.

    python3 crowd.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]"""
from pictures import *
from crowd_cover import wider
DARK = (15, 32, 62)
def half(im, x):
    """one page out of a picture two pages wide, x = its left edge, 0 to 1 of a page"""
    return im.crop((round(PX * x), 0, round(PX * x) + PX, PX))

for n in 'booth booth-coats no-voice scoreboard'.split(): save(square(get(n)), n)
SKY = {'stadium': (4, 3, 97, 37), 'silent-cheer': (4, 3, 196, 13.5)}
for n in 'stadium wild snacks silent-cheer stadium-dark'.split():
    im = wide(edge(get(n))); save(unstar(im, *SKY[n]) if n in SKY else im, n)
def dusk(im, k=.6, a=.17, b=.32):
    """a darker sky behind the words: k at the top, back to the picture between a and b of the page"""
    y = np.linspace(0, 1, im.height); t = ((y - a) / (b - a)).clip(0, 1); f = (k + (1 - k) * t * t * (3 - 2 * t))[:, None, None]
    return Image.fromarray((np.asarray(im.convert('RGB')) * f).round().astype('uint8'))
save(unstar(half(wide(get('stadium-empty')), .95), 4, 3, 48, 28), 'stadium-empty'); save(dusk(half(wide(get('parking-lot')), .9)), 'parking-lot')
im = wide(get('screen')); im, m = split(im, hole(im), DARK, DARK, True); save(im, 'screen'); frame(im, m, 'screen-fr')
# the same screen from closer by, for one page: its left edge is the dark strip beside the fold
a, b = half(im, .985), half(m, .985); save(fill(a, b, (232, 240, 250)), 'close'); frame(a, b, 'close-fr')
im = cover(wider(get('cover'), 188, 327), 1, 0, .16, 0, .057, True); im = unstar(unstar(unstar(im, 0, 0, 100, 23), 0, 22, 12.4, 44), 83.6, 22, 100, 44); save(im, 'cover'); frame(im, box(hole(im, 238), im), 'cover-fr')
plain({'night': (20, 41, 76), 'dark': DARK})
stickers({'ball': 'ball', 'book': 'thick-book', 'goggles': 'goggles', 'recorder': 'recorder', 'crown': 'crown', 'whisk': 'whisk', 'bracelets': 'bracelets', 'wheel': 'wheel', 'glue': 'glue', 'leash': 'leash', 'suitcase': 'suitcase', 'tent': 'tent', 'bag': 'school-bag', 'magnet': 'magnet', 'can': 'watering-can', 'star': 'star'}, 52)
stickers({'cake': 'flat-cake', 'flat-ball': 'flat-ball', 'fallen-bike': 'bike-down', 'test': 'frown-paper', 'broken-recorder': 'broken-recorder', 'tower': 'fallen-blocks', 'rope': 'tangled-rope'}, 68, 'm-')
# seen from much too close: a corner of the same thing, in dots
for f in [f[2:-5] for f in os.listdir(OUT) if f.startswith('t-')]:
    im = Image.open(f'{OUT}/t-{f}.webp').convert('RGBA'); g = Image.new('RGBA', im.size, (20, 41, 76)); g.alpha_composite(im); w, h = im.size; k = min(w, h) * .3; a = np.asarray(im.getchannel('A')) > 200
    d = N.distance_transform_edt(a); y, x = np.unravel_index(int(np.argmax(d)), d.shape); n = np.asarray(g.convert('RGB').crop((round(x - k * .8), round(y - k * .5), round(x + k * .8), round(y + k * .5))).resize((12, 7), Image.BOX)); s = PX * .88 / 12; W, H = round(PX * .88), round(PX * .55)
    yy, xx = np.mgrid[:H, :W]; i, j = (xx / s).astype(int).clip(0, 11), (yy / (H / 7)).astype(int).clip(0, 6); r = np.hypot(xx - (i + .5) * s, yy - (j + .5) * H / 7); o = np.dstack([n[j, i], ((s * .46 - r + .5).clip(0, 1) * 255)]).astype('uint8'); save(Image.fromarray(o, 'RGBA'), 'd-' + f, 85)
