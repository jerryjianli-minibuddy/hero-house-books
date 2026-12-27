"""The pictures of Who Took {Kid}'s Six?: finished scenes, one page or two pages wide. Where a photo goes (a card, the lens, the four cards on the wall), the picture gets a hole with the photo behind it.

    python3 who-took-six.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

The place of every hole is printed in percent of its picture: that is `win` in assets/gifts.js."""
from pictures import *

for n, at in {'doormat': 1, 'basket': 1, 'list-eyes': 1, 'big-box': 1}.items():
    if has(n): save(square(get(n), at), n)
# the night: the snail (and the fly) close up in the lamplight, the dark wall above them runs out into plain night, where the words stand
for n, o in (('night-1', 'night-alone'), ('night-2', 'night-both')):
    im = square(get(o), 1); s = 1.2; b = im.resize((round(PX * s),) * 2, Image.LANCZOS); x = round(PX * .2); b = b.crop((x, round(PX * (s - .59)), x + PX, round(PX * (s - .07)))); m = Image.linear_gradient('L').resize((PX, round(PX * .14))); f = Image.new('L', b.size, 255); f.paste(m, (0, 0)); p = Image.new('RGB', (PX, PX), (31, 37, 56)); p.paste(b, (0, PX - b.height), f); save(p, n)
for n in 'hall garden-noon garden-evening from-above eye-to-eye'.split(): save(wide(get(n)), n)

def holes(im, k):
    """the k largest pale fields, in reading order: each cut a hair under its drawn outline"""
    a = np.asarray(im); lo = a.min(2); m = (lo > 214) & (a.max(2) - lo < 26); m = N.binary_opening(m, iterations=max(1, PX // 500)); l, n = N.label(m); size = N.sum(m, l, range(1, n + 1)); pick = sorted(1 + np.argsort(size)[::-1][:k], key=lambda i: (round(N.center_of_mass(l == i)[0] / PX * 5), N.center_of_mass(l == i)[1])); r = max(1, PX // 550)
    return [Image.fromarray((N.binary_dilation(N.binary_fill_holes(l == i), iterations=2 * r) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r * .6)) for i in pick]
def clue(n, im):
    m = hole(im); save(im, n + '-empty'); frame(im, m, n)
for n in 'clue-card clue-lens clue-rug clue-fly'.split(): clue(n, square(get(n if has(n) else 'clue-lens'), 1))

# the wall with everybody's four photos
if has('wall'): im = square(get('wall'), 1)
else: w = wide(get('morning')); im = w.crop((round(PX * .33), 0, round(PX * 1.33), PX))
every = Image.new('L', im.size, 0); save(im, 'wall-empty')
for i, m in enumerate(holes(im, 4), 1):
    y, x = np.where(np.asarray(m) > 128); print('wall %d win:[%.2f,%.2f,%.2f,%.2f] ratio:%.4f' % (i, x.min() / PX * 100, y.min() / PX * 100, (x.max() + 1 - x.min()) / PX * 100, (y.max() + 1 - y.min()) / PX * 100, (x.max() + 1 - x.min()) / (y.max() + 1 - y.min()))); every = Image.fromarray(np.maximum(np.asarray(every), np.asarray(m)))
r = im.convert('RGBA'); r.putalpha(every.point(lambda v: 255 - v)); save(r, 'wall', 90)

# the cover: the drawing, moved a little to the left and up because the board isn't in the middle of the sheet, and the pinned card on its wall
c = get('cover').resize((PX, PX), Image.LANCZOS); z, dx, dy = .93, round(-.0 * PX), round(.02 * PX); d = PX // 5; a = np.pad(np.asarray(c), ((d, d), (d, d), (0, 0)), 'edge'); c = Image.fromarray(a); c = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS)
x, y = round((.5 * PX + d) * z - .464 * PX), round((.93 * PX + d) * z - .905 * PX); c = c.crop((x, y, x + PX, y + PX)); save(c, 'cover')
plain({'wall': (248, 218, 132), 'night': (31, 37, 56), 'cream': (247, 236, 211), 'red': (178, 58, 46)})
