"""The pictures of {Kid}: Based on a True Kid: finished scenes, one page or two pages wide, the three movies as wide pictures on a dark page, and the movie screen with a hole for the photo.

    python3 true-kid.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]"""
from pictures import *
from PIL import ImageDraw
from scipy.interpolate import CubicSpline
DARK = (24, 38, 46)

def bare_head(im):
    """Howard from behind without his wig: he took it off three pages earlier. The wig and the two ears become screen and wall again, and he gets the smooth round head that he has on the other pages, in the colors of this picture."""
    a = np.asarray(im.convert('RGB')).copy(); u = PX / 949; X = lambda v: round((v + 793.5) * u); Y = lambda v: round((v + 645) * u); S = 3
    x0, x1, y0, y1 = X(40), X(270), Y(25), Y(212); c = a[y0:y1, x0:x1].astype(np.float32); at = lambda x, y, r=4: np.median(a[Y(y) - round(r * u):Y(y) + round(r * u) + 1, X(x) - round(r * u):X(x) + round(r * u) + 1].reshape(-1, 3), 0)
    teal, line, lit = at(155, 160), at(82, 185, 2), at(97.5, 160, 1.5)
    l, r = np.median(a[y0:y1, X(56):X(66)], 1), np.median(a[y0:y1, X(244):X(254)], 1); wall = Y(118) - y0; ground = at(82, 185, 2); t = np.linspace(0, 1, x1 - x0)[None, :, None]  # row by row, because the screen and the wall are level
    back = l[:, None] * (1 - t) + r[:, None] * t; back[wall:] = ground; back += np.random.default_rng(1).normal(0, 1.2, back.shape[:2])[..., None]
    gone = Image.new('L', c.shape[1::-1]); d = ImageDraw.Draw(gone); d.polygon([(X(x) - x0, Y(y) - y0) for x, y in [(70, 36), (241, 36), (241, 164), (221, 164.5), (217.5, 134), (217, 130), (95, 130), (94, 134), (90.5, 164.5), (70, 164)]], fill=255); g = np.asarray(gone.filter(ImageFilter.GaussianBlur(u / 2))).astype(np.float32)[..., None] / 255; c = c * (1 - g) + back * g
    half = [(92, 170), (94, 146), (95, 126), (99, 106), (107.5, 87), (120.5, 71), (137, 61), (156, 57.5)]; k = np.array(half + [(312 - x, y) for x, y in half[-2::-1]], float); s = np.arange(len(k)); f = np.linspace(0, len(k) - 1, 400); pts = [((x + 793.5) * u - x0, (y + 645) * u - y0) for x, y in zip(CubicSpline(s, k[:, 0])(f), CubicSpline(s, k[:, 1])(f))]
    big = Image.new('L', (c.shape[1] * S, c.shape[0] * S + round(60 * u) * S)); ImageDraw.Draw(big).polygon([(x * S, y * S) for x, y in pts], fill=255); inner = N.distance_transform_edt(np.asarray(big) > 0)[:c.shape[0] * S] / S / u  # how deep inside the head, in the drawing's own pixels
    deep = np.asarray(Image.fromarray(inner.astype(np.float32)).resize(c.shape[1::-1], Image.BOX)); yy = (np.arange(y0, y1) / u - 645)[:, None]; step = lambda v, soft: np.clip(v / soft + .5, 0, 1)[..., None]; soft = max(.5, 1 / u)
    rim = 4.6 + 5 * np.clip((yy - 62) / 75, 0, 1) + .9 * np.sin(yy * 2.1) * np.sin(yy * .9)  # the light of the screen on the edge, thin on top
    head = lit * (1 - step(deep - rim, soft * 1.6)) + teal * step(deep - rim, soft * 1.6); head = line * (1 - step(deep - 3, soft)) + head * step(deep - 3, soft); head += np.random.default_rng(2).normal(0, 1.5, deep.shape)[..., None]
    on = step(deep - .55, soft) * np.clip((140 - yy) / 6, 0, 1)[..., None]; a[y0:y1, x0:x1] = (c * (1 - on) + head * on).clip(0, 255); return Image.fromarray(a)

for n, at in {'desk': .6, 'mirror': 1, 'make-up-chair': .5, 'wig-off': 1, 'one-card': .5}.items(): save(square(get(n), at), n)
save(unstar(square(get('popcorn'), .5), 0, 0, 100, 34), 'popcorn')
for n in 'studio lunch rocket'.split(): save(wide(get(n)), n)
save(quiet(wide(get('theater')), [(6, 0, 94, 24)], .12), 'theater')  # the two beams of light, behind the words
save(bare_head(wide(get('screen-dark'))), 'screen-dark')
# the movies: black above and below, like on a real screen
for i in (1, 2, 3):
    p = Image.new('RGB', (PX, PX), DARK); p.paste(wide(edge(get(f'movie-{i}'), .02)).resize((PX, PX // 2), Image.LANCZOS), (0, round(PX * .15))); save(p, f'movie-{i}')
im = bare_head(wide(get('screen'))); im, m = split(im, hole(im), DARK, DARK, True); save(im, 'screen'); frame(im, m, 'screen-fr')
# the cover is a movie poster: the drawing above, a band for the title below
im = cover(get('cover'), .72, .119, .07, .025, .03); im.paste((217, 83, 47), (0, round(PX * .788), PX, PX)); im.paste(DARK, (0, round(PX * .785), PX, round(PX * .788))); save(im, 'cover'); 
m = np.asarray(box(hole(im, 215), im)) > 128; y, x = np.where(m); b = [x.min(), y.min(), x.max() + 1, y.max() + 1]; low = b[3] - round(PX * .06)  # the llama's ears stand in front of the screen
q = np.asarray(im).astype(int)[low:b[3], b[0]:b[2]]; ink = np.pad(q.sum(2) < 480, ((0, 1), (0, 0)), constant_values=True); l, k = N.label(ink, np.ones((3, 3))); ears = N.binary_opening(N.binary_fill_holes(l == l[-1, 0])[:-1], iterations=max(1, PX // 700)); ears[-max(2, PX // 300):] &= N.binary_dilation(ears[-max(3, PX // 200)], iterations=2)
r = np.zeros(m.shape, 'uint8'); r[b[1]:b[3], b[0]:b[2]] = 255; r[low:b[3], b[0]:b[2]][ears] = 0; frame(im, Image.fromarray(r).filter(ImageFilter.GaussianBlur(PX / 2200)), 'cover-fr')
plain({'cream': (247, 239, 221), 'teal': (39, 112, 118), 'dark': DARK, 'card': (255, 255, 255)})
stickers({n: n for n in 'ball bandage goggles guitar hammer leash microphone peg-with-rope rope school-bag spoon suitcase thick-book'.split()}, 34)
stickers({'card': 'card'}, 78)
# Vivian's thumb, which lies on top of the photo in her hand
a = np.asarray(square(get('one-card'), .5)); u = PX / 1384; x0, y0, x1, y1 = [round(v * u) for v in (566, 512, 616, 556)]; c = a[y0:y1, x0:x1]; t = np.dstack([c, ((190 - c.min(2).astype(int)) * 2).clip(0, 255).astype('uint8')]); save(Image.fromarray(t), 't-thumb', 92); print('thumb', [round(v / PX * 100, 2) for v in (x0, y0, x1 - x0, y1 - y0)])
