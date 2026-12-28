"""The pictures of And the Crowd Goes Wild for {Kid}: finished scenes, one page or two pages wide, and the giant screen with a hole for the photo.

    python3 crowd.py <pictures dir> <out dir> <page width in px, 1100 for the site, 2625 for print> <folder with the big child's poses>"""
from pictures import *
from PIL import ImageDraw, ImageFilter
KEEP = {}; write = save
def save(im, n, q=88): KEEP[n] = im; write(im, n, q)
from crowd_cover import wider
DARK = (15, 32, 62)
def half(im, x):
    """one page out of a picture two pages wide, x = its left edge, 0 to 1 of a page"""
    return im.crop((round(PX * x), 0, round(PX * x) + PX, PX))

def lower(im, a=.15, d=.035):
    """the sky down to a (share of the page height) stretched, so everything under it sits d lower and the words above stay clear"""
    h = im.height; k = round(h * (a + d)); out = im.copy(); out.paste(im.crop((0, 0, im.width, round(h * a))).resize((im.width, k), Image.LANCZOS), (0, 0)); out.paste(im.crop((0, round(h * a), im.width, h)), (0, k)); return out

for n in 'booth booth-coats no-voice scoreboard'.split(): save(square(get(n)), n)
SKY = {'stadium': (4, 3, 97, 37), 'silent-cheer': (4, 3, 196, 13.5)}
for n in 'stadium wild snacks silent-cheer stadium-dark'.split():
    im = wide(edge(get(n)))
    if n == 'snacks': im = lower(im)
    save(unstar(im, *SKY[n]) if n in SKY else im, n)
def dusk(im, k=.6, a=.17, b=.32):
    """a darker sky behind the words: k at the top, back to the picture between a and b of the page"""
    y = np.linspace(0, 1, im.height); t = ((y - a) / (b - a)).clip(0, 1); f = (k + (1 - k) * t * t * (3 - 2 * t))[:, None, None]
    return Image.fromarray((np.asarray(im.convert('RGB')) * f).round().astype('uint8'))
save(unstar(half(wide(get('stadium-empty')), .95), 4, 3, 48, 28), 'stadium-empty'); save(dusk(half(wide(get('parking-lot')), .9)), 'parking-lot')
def matte(im, m):
    """the crowd in front of the screen as one solid layer: only the white of the screen itself opens (up to the ink around ears, paws and popcorn, and the bits between antlers and fingers), and the rim between white and ink gets the ink's color instead of a pale seam. Returns the picture and the opening"""
    a = np.asarray(im.convert('RGB')).astype(np.float32); low = a.min(2); y, x = np.where(np.asarray(m) > 128); r = max(2, round(PX / 420)); box = np.s_[max(0, y.min() - 2 * r):y.max() + 2 * r, max(0, x.min() - 2 * r):x.max() + 2 * r]
    white = np.zeros(low.shape, bool); white[box] = (low[box] > 243) & (np.ptp(a[box], 2) < 8); l, k = N.label(white); size = N.sum(white, l, range(1, k + 1)); big = 1 + int(np.argmax(size)); near = N.binary_dilation(l == big, iterations=round(PX * .012))
    keep = {big} | {i for i in np.unique(l[near]) if i and size[i - 1] > (PX / 1100) ** 2 * 14 and N.mean(low, l, i) > 250 and N.center_of_mass(l == i)[0] > y.max() - .018 * PX}; white = np.isin(l, list(keep))  # further up it's the white of the popcorn
    white |= N.binary_dilation(white, iterations=r) & (low > 231) & (np.ptp(a, 2) < 12); solid, k = N.label(~white); size = N.sum(~white, solid, range(1, k + 1)); white |= np.isin(solid, 1 + np.flatnonzero(size < (PX / 1100) ** 2 * 80))  # no specks left hanging in the air
    solid, k = N.label(~white); size = N.sum(~white, solid, range(1, k + 1))
    for i in 1 + np.flatnonzero(size < (PX / 1100) ** 2 * 1500):  # popcorn in the air stays whole where its ink line has a gap
        white &= ~N.binary_fill_holes(N.binary_closing(solid == i, iterations=4 * r))
    rim = N.binary_dilation(white, iterations=r) & ~white; i = N.minimum_filter(low, 2 * r + 1); yy, xx = np.where(rim); F = a.copy(); D = np.full(len(yy), 999.); C = np.zeros((len(yy), 3), np.float32)  # the ink nearest by
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            u, v = np.clip(yy + dy, 0, low.shape[0] - 1), np.clip(xx + dx, 0, low.shape[1] - 1); t = low[u, v]; b = t < D; D[b] = t[b]; C[b] = a[u, v][b]
    al = np.zeros(low.shape, np.float32); al[white] = 1; al[yy, xx] = ((low[yy, xx] - D) / np.maximum(252 - D, 12)).clip(0, 1); F[yy, xx] = C; ink = N.distance_transform_edt(white, return_indices=True)[1]; F[white] = F[ink[0][white], ink[1][white]]
    return Image.fromarray(F.clip(0, 255).astype('uint8')), Image.fromarray((al * 255).astype('uint8'))
def no_hand(im):
    """the pale hand between the elephant and the bear belongs to nobody: the dark seat goes on there"""
    import cv2
    u = PX / 100; m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([(x * u, y * u) for x, y in [(173, 90), (177.2, 89.6), (180, 94.5), (180.4, 97), (180.4, 100.5), (173.4, 100.5), (174, 97.5), (173.3, 95)]], fill=255)
    box = tuple(round(v * u) for v in (166, 84, 188, 100)); k = 550 / PX; c = im.convert('RGB').crop(box); s = (round(c.width * k), round(c.height * k)); f = cv2.inpaint(np.asarray(c.resize(s, Image.LANCZOS)), (np.asarray(m.crop(box).resize(s)) > 40).astype('uint8') * 255, 7, cv2.INPAINT_TELEA); out = im.convert('RGB'); out.paste(Image.fromarray(f).resize(c.size, Image.BICUBIC), box[:2], m.crop(box).filter(ImageFilter.GaussianBlur(u * .15))); return out
im = no_hand(wide(get('screen'))); im, every = matte(im, hole(im)); two, m = split(im, every, DARK, DARK)
a = np.asarray(two.convert('RGB')).astype(np.float32); h = np.asarray(every) > 200; rim = N.binary_dilation(h, np.ones((3, 1)), iterations=max(2, round(PX * .0055))); left = np.where(h[round(PX * .12)])[0].min() + round(PX * .003); rim[:, :left] = False; rim[:, PX:] = False; rim[round(PX * .12):] = False; t = (((a.min(2) - 72) / 24).clip(0, 1) * rim)[..., None]; two = Image.fromarray((a * (1 - t) + np.array(DARK) * t).round().astype('uint8'))  # no white scratches along the top of the dark half
save(fill(two, m, (255, 255, 255)), 'screen'); frame(two, m, 'screen-fr')
# the same screen from closer by, for one page: it runs on over the left edge
a, b = half(im, .985), half(every, .985); save(fill(a, b, (232, 240, 250)), 'close'); frame(a, b, 'close-fr')
im = cover(wider(get('cover'), 188, 327), 1, 0, .16, 0, .057, True); im = unstar(unstar(unstar(im, 0, 0, 100, 23), 0, 22, 12.4, 44), 83.6, 22, 100, 44); save(im, 'cover'); frame(im, box(hole(im, 238), im), 'cover-fr')
plain({'night': (20, 41, 76), 'dark': DARK})
stickers({'ball': 'ball', 'book': 'thick-book', 'goggles': 'goggles', 'recorder': 'recorder', 'crown': 'crown', 'whisk': 'whisk', 'bracelets': 'bracelets', 'wheel': 'wheel', 'glue': 'glue', 'leash': 'leash', 'suitcase': 'suitcase', 'tent': 'tent', 'bag': 'school-bag', 'magnet': 'magnet', 'can': 'watering-can', 'star': 'star'}, 52)
stickers({'cake': 'flat-cake', 'flat-ball': 'flat-ball', 'fallen-bike': 'bike-down', 'test': 'frown-paper', 'broken-recorder': 'broken-recorder', 'tower': 'fallen-blocks', 'rope': 'tangled-rope'}, 68, 'm-')
# the child (Jian, Dec 28: "One cropped head can appear on so many pages"): the family's own cut-out head on a drawn body, see KID.md
import json, tempfile
from PIL import ImageDraw
from kid import lay, lines, piece as pose, shirt
from rooms import rooms, room, PLACES
KID = sys.argv[4]; KIDS = {}; KP = {}; BIG = 1.2; U = PX / 100; TMP = tempfile.mkdtemp()
POSES = 'hips wave sit cheer jump helmet read towel ball stage cook suitcase paint hike'.split()
for n in POSES: q = Image.open(f'{KID}/{n}.png'); shirt(q, (238, 106, 58)).save(f'{TMP}/{n}.png', compress_level=1)
def child(page, name, p, x, y, h, front=None):
    """x = the middle of the egg, y = the soles, h = head to foot, in hundredths of a page; front = a layer that stands before the child, such as the frame of the screen"""
    im, KIDS[name], up = lay(page.convert('RGBA'), f'{TMP}/{p}.png', x * U, y * U, h * U, big=BIG)
    if front: im.alpha_composite(front)
    save(im, name)
    if up:
        if front: a = np.asarray(up).copy(); a[..., 3] = (a[..., 3] * (1 - np.asarray(front)[..., 3] / 255)).astype('uint8'); up = Image.fromarray(a)
        save(up, name + '-top')
def light(page, x, y, w, h, k=.5):
    """a pool of light on the ground"""
    e = Image.new('L', page.size, 0); ImageDraw.Draw(e).ellipse([v * U for v in (x - w / 2, y - h / 2, x + w / 2, y + h / 2)], fill=round(255 * k)); page.paste((226, 238, 246), (0, 0), e.filter(ImageFilter.GaussianBlur(U * .8)))
def friend(im):
    """the small rabbit who sat alone, cut off its mint ground, in the light of a dark stadium, with a little light under it"""
    a = np.asarray(im.convert('RGB')).astype(np.float32); bg = np.median(a[:40].reshape(-1, 3), 0); d = np.abs(a - bg).max(2); far = d > 26; l, k = N.label(~far); keep = ~np.isin(l, [i for i in range(1, k + 1) if i == l[0, 0] or (l == i).sum() > 3000 and np.abs(a[l == i].mean(0) - bg).max() < 8]); l, k = N.label(keep); keep = l == 1 + int(np.argmax(N.sum(keep, l, range(1, k + 1))))
    soft = N.gaussian_filter(N.binary_erosion(keep, iterations=2).astype(np.float32), 1.2); i = N.distance_transform_edt(~N.binary_erosion(keep, iterations=5), return_indices=True)[1]; a = np.where(N.binary_erosion(keep, iterations=5)[..., None], a, a[i[0], i[1]]) * np.array([.74, .8, .92], np.float32)
    o = Image.fromarray(np.dstack([a, soft * 255]).clip(0, 255).astype('uint8')); o = o.crop(o.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()); w = round(15.5 * U); h = round(o.height * w / o.width); W = round(19 * U); H = h + round(2 * U); g = Image.new('L', (W, H), 0)
    ImageDraw.Draw(g).ellipse([round(1.2 * U), H - round(5.4 * U), W - round(1.2 * U), H - round(.8 * U)], fill=95); r = Image.new('RGBA', (W, H), (226, 238, 246, 0)); r.putalpha(g.filter(ImageFilter.GaussianBlur(U * .5))); e = Image.new('L', (W, H), 0); ImageDraw.Draw(e).ellipse([round(3 * U), H - round(3.6 * U), W - round(2.4 * U), H - round(1.6 * U)], fill=110); q = Image.new('RGBA', (W, H), (10, 22, 44, 0)); q.putalpha(e.filter(ImageFilter.GaussianBlur(U * .4))); r.alpha_composite(q)
    r.alpha_composite(o.resize((w, h), Image.LANCZOS), ((W - w) // 2, H - round(2.4 * U) - h)) if H - round(2.4 * U) - h >= 0 else r.alpha_composite(o.resize((w, h), Image.LANCZOS), ((W - w) // 2, 0)); return r
def shadow(page, x, y, w, k=110):
    e = Image.new('L', page.size, 0); ImageDraw.Draw(e).ellipse([v * U for v in (x - w / 2, y - 1.1, x + w / 2, y + 1.4)], fill=k); page.paste((10, 22, 44), (0, 0), e.filter(ImageFilter.GaussianBlur(U * .5)))
# the cover: the child on the giant screen, live
c = KEEP['cover'].convert('RGB'); g = room(PX, *PLACES['burst']); c.paste(g, (round(6 * U), round(14 * U))); child(c, 'cover', 'cheer', 48, 105, 72, Image.open(f'{OUT}/cover-fr.webp').convert('RGBA'))
# the back: everybody has gone home, and the child still stands on the field. The logo stands at 75 to 88, 81 to 89
b = lower(half(wide(get('stadium-empty')), .04), .06, .13); b = unstar(unstar(b, 0, 0, 100, 19), 33, 19, 76, 29); light(b, 38, 87, 50, 11, .3); shadow(b, 38, 87.6, 17); child(b, 'back', 'wave', 38, 88.5, 50)
# the quiet one: one light in the dark stadium
b = KEEP['stadium-dark'].convert('RGB'); light(b, 139, 80.5, 30, 8, .5); shadow(b, 139, 81.5, 15); child(b, 'stadium-dark', 'sit', 139, 82.5, 24)
for n in POSES:
    im, KP[n], up = pose(f'{TMP}/{n}.png', 80 * U, big=BIG); save(im, 'kid-' + n)
    if up: save(up, f'kid-{n}-top')
save(friend(Image.open(f'{KID}/../crowd/friend.png')), 't-friend', 92)
rooms(save, PX, 'room park pool stage kitchen road camp burst', f'{KID}/../crowd/stickers/tent.png')
# the same picture again, but closer: a night with a hole in it
s = 4; m = Image.new('L', (PX, PX), 0); q = Image.new('L', (PX, PX), 0); ImageDraw.Draw(m).rounded_rectangle([v * U for v in (12, 38, 88, 88)], round(1.2 * U), fill=255); ImageDraw.Draw(q).rounded_rectangle([v * U for v in (10.6, 36.6, 89.4, 89.4)], round(2.2 * U), fill=255)
g = Image.new('RGB', (PX, PX), (20, 41, 76)); g.paste((86, 112, 146), (0, 0), q); g = g.convert('RGBA'); g.putalpha(m.filter(ImageFilter.GaussianBlur(PX / 2600)).point(lambda v: 255 - v)); save(g, 'again-fr', 90)
def at(n, mid, y, h):
    k = KP[n]; H = h / (1 - 2 * k['foot'] / 100); return f"kid-{n} {mid - H * k['asp'] / 2 + H * (k['kid'][0] + k['kid'][2]) / 200:.1f} {y:.1f} {h:.1f}"
# how tall on the screen: whoever stands is cut off by its edge at the knees, whoever sits is all there
def spot(mid, t, h, close=1):
    out = {}
    for n in POSES:
        egg = (KP[n]['kid'][3] - KP[n]['kid'][1]) / 100; z = min(h * (1.12 if n not in ('sit', 'read') else .74), h * .28 / egg) * close; top = KP[n]['kid'][1] / 100 - KP[n]['foot'] / 100; y = t + h * (.18 if close == 1 else .2) + (1 - top) * z if close > 1 or n not in ('sit', 'read') else t + h - 7; out[n] = at(n, mid, y, z)
    return out
print('at ' + json.dumps({'mid': spot(39.5, 8.36, 62.27), 'left': spot(27, 8.36, 62.27), 'near': spot(50, 38, 50, 1.75)})); print(lines(KP, 'kidp')); print(lines(KIDS))
