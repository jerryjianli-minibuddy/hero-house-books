"""The pictures of {Kid}: Based on a True Kid: finished scenes, one page or two pages wide, the three movies as wide pictures on a dark page, and the movie screen with a hole for the photo.

    python3 true-kid.py <pictures dir> <out dir> <page width in px, 1100 for the site, 2625 for print> <folder with the big child's poses>"""
from pictures import *
KEEP = {}; write = save
def save(im, n, q=88): KEEP[n] = im; write(im, n, q)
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

# the child (Jian, Dec 28: "One cropped head can appear on so many pages"): the family's own cut-out head on a drawn body, see KID.md
import json, tempfile
from kid import lay, lines, piece as pose, shirt
from rooms import rooms, room, PLACES
KID = sys.argv[4]; KIDS = {}; KP = {}; BIG = 1.2; U = PX / 100; TMP = tempfile.mkdtemp()
POSES = 'hips wave cheer jump read ball stage cook suitcase build hike towel'.split()
for n in POSES + ['director']: q = Image.open(f'{KID}/{n}.png'); shirt(q, (244, 176, 46)).save(f'{TMP}/{n}.png', compress_level=1)
def child(page, name, p, x, y, h, front=None):
    """x = the middle of the egg, y = the soles, h = head to foot, in hundredths of a page; front = a layer that stands before the child, such as the frame of the screen"""
    im, KIDS[name], up = lay(page.convert('RGBA'), f'{TMP}/{p}.png', x * U, y * U, h * U, big=BIG)
    if front: im.alpha_composite(front)
    save(im, name)
    if up: save(up, name + '-top')
def shadow(page, x, y, w, k=80):
    e = Image.new('L', page.size, 0); ImageDraw.Draw(e).ellipse([v * U for v in (x - w / 2, y - 1.1, x + w / 2, y + 1.4)], fill=k); page.paste((60, 34, 20), (0, 0), e.filter(ImageFilter.GaussianBlur(U * .5)))
# the cover: the child on the movie screen
c = KEEP['cover'].convert('RGB'); c.paste(room(PX, *PLACES['stage']), (round(6 * U), round(8 * U))); child(c, 'cover', 'hips', 48, 89, 72, Image.open(f'{OUT}/cover-fr.webp').convert('RGBA'))
def no_chair(im):
    """the studio without Vivian's empty chair, the lamp's foot and the bit of cardboard at the spine: wall, floor, the line between them and the cable go on"""
    a = np.asarray(im.convert('RGB')).astype(np.float32); y, x = np.mgrid[:PX, :PX] / U; edge = 80 - .1135 * x; wall = np.median(a[round(30 * U):round(45 * U), round(10 * U):round(40 * U)].reshape(-1, 3), 0); low = np.median(a[round(64 * U):round(68 * U), round(50 * U):round(60 * U)].reshape(-1, 3), 0); floor = np.median(a[round(80 * U):round(84 * U), round(50 * U):round(60 * U)].reshape(-1, 3), 0)
    k = ((y - 45) / 20).clip(0, 1)[..., None]; new = np.where(((y < edge) & (x < 93))[..., None], wall * (1 - k) + low * k, floor) + np.random.default_rng(4).normal(0, 1.4, (PX, PX, 1)); new = Image.fromarray(new.clip(0, 255).astype('uint8')); S = 3; q = new.resize((PX * S, PX * S)); d = ImageDraw.Draw(q); z = U * S; ink = (43, 30, 24)
    d.line([(0, 80 * z), (92.5 * z, (80 - .1135 * 92.5) * z)], fill=ink, width=round(.32 * z))
    def cable(pts, w):
        t = np.linspace(0, len(pts) - 1, 200); c = CubicSpline(range(len(pts)), np.array(pts, float))(t) * z
        for r, col in ((w, ink), (w - .5, (92, 72, 63))):
            for u, v in c:
                if r > 0: d.ellipse((u - r * z / 2, v - r * z / 2, u + r * z / 2, v + r * z / 2), fill=col)
    cable([(10.6, 87.8), (15, 87.2), (22, 86.8), (32, 86.9), (39, 87.6), (43.4, 88.3)], 1.35); cable([(91, 73.7), (94, 73.9), (97, 73.7), (101, 73.3)], .4); d.line([(93.6 * z, 63 * z), (101 * z, 63.4 * z)], fill=ink, width=round(.25 * z))
    m = Image.new('L', (PX, PX), 0); d = ImageDraw.Draw(m)
    for box in ([(7.6, 49), (31, 47.5), (46, 61), (46, 85.6), (0, 85), (0, 80.6), (7.6, 79.6)], [(11, 84), (43, 84), (43, 91), (11, 91)], [(5, 90.4), (42, 90.4), (46, 91), (42, 97.5), (5, 97.5)], [(94, 62), (101, 62), (101, 88), (90.4, 88), (90.4, 78.5), (94, 75)]): d.polygon([(u * U, v * U) for u, v in box], fill=255)
    return Image.composite(q.resize((PX, PX), Image.LANCZOS), im.convert('RGB'), m.filter(ImageFilter.GaussianBlur(U * .25)))
# the back: the director's chair, with the right director in it. The logo stands at 75 to 88, 81 to 89
b = no_chair(KEEP['studio'].crop((0, 0, PX, PX))); shadow(b, 27, 94, 34); child(b, 'back', 'director', 25, 95, 68)
# opening night: on the red carpet
b = KEEP['theater'].convert('RGB'); shadow(b, 126, 95, 13); child(b, 'theater', 'hips', 126, 96, 40)
for n in POSES:
    im, KP[n], up = pose(f'{TMP}/{n}.png', 80 * U, big=BIG); save(im, 'kid-' + n)
    if up: save(up, f'kid-{n}-top')
rooms(save, PX, 'room park board stage kitchen road camp burst', f'{KID}/../crowd/stickers/tent.png')
for n in 'room park board stage kitchen road camp burst'.split(): r = KEEP['in-' + n]; save(r.crop(((r.width - r.height) // 2, 0, (r.width + r.height) // 2, r.height)).resize((PX // 2, PX // 2), Image.LANCZOS), 'sq-' + n)  # the same places, square, for the four small pictures
# the photo of what happened: a page with a hole in it
m = Image.new('L', (PX, PX), 0); ImageDraw.Draw(m).rectangle([round(v * U) for v in (11, 15.5, 89, 71.5)], fill=255); g = Image.new('RGB', (PX, PX), (247, 239, 221)); ImageDraw.Draw(g).rectangle([round(v * U) for v in (10.6, 15.1, 89.4, 71.9)], fill=(52, 34, 20)); g = g.convert('RGBA'); g.putalpha(m.point(lambda v: 255 - v)); save(g, 'photo-fr', 90)
def at(n, mid, y, h):
    k = KP[n]; H = h / (1 - 2 * k['foot'] / 100); return f"kid-{n} {mid - H * k['asp'] / 2 + H * (k['kid'][0] + k['kid'][2]) / 200:.1f} {y:.1f} {h:.1f}"
SIT = ('read', 'build')
def spot(mid, t, h):
    """in a photo: whoever stands is cut off by its edge at the knees, whoever sits is all there"""
    out = {}
    for n in POSES: z = h * (.82 if n in SIT else 1 if n in ('suitcase', 'hike', 'jump') else 1.15); out[n] = at(n, mid, t + h - 2.5 if n in SIT else t + h * .15 + z, z)
    return out
small = lambda mid, y: {n: at(n, mid, y, 33 if n in SIT else 39) for n in POSES}  # four pictures on one page: everybody whole
print('at ' + json.dumps({'mid': spot(50, 15.5, 56), 'left': spot(37, 15.5, 56), 's1': small(24.8, 47.6), 's2': small(75.2, 47.6), 's3': small(24.8, 98), 's4': small(75.2, 98)})); print(lines(KP, 'kidp')); print(lines(KIDS))
