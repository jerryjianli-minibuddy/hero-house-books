"""The pictures of The Museum of {Kid}: finished scenes, one page or two pages wide. Where a photo hangs, the picture gets a hole with the photo behind it.

    python3 museum.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

The pictures dir holds the drawings as they were delivered (or enlarged with pictures-daily/tools/enlarge.py for print). The script prints the place of every hole in percent of its picture: that is `win` in assets/gifts.js."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N

P, OUT = sys.argv[1:3]
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 1100
os.makedirs(OUT, exist_ok=True)
has = lambda n: os.path.exists(f'{P}/{n}.png')
get = lambda n: Image.open(f'{P}/{n}.png').convert('RGB')
def save(im, n, q=88): im.save(f'{OUT}/{n}.webp', quality=q, method=4)
def square(im, at=.5):
    s = min(im.size); y = round((im.height - s) * at); x = (im.width - s) // 2; return im.crop((x, y, x + s, y + s)).resize((PX, PX), Image.LANCZOS)
def wide(im):
    h = min(im.height, im.width // 2); x = (im.width - 2 * h) // 2; return im.crop((x, 0, x + 2 * h, h)).resize((PX * 2, PX), Image.LANCZOS)

def hole(im):
    """the largest plain white field, with a soft edge that reaches a hair under the drawn frame"""
    a = np.asarray(im).min(2) > 249; l, k = N.label(a); i = 1 + int(np.argmax(N.sum(a, l, range(1, k + 1)))); m = N.binary_fill_holes(l == i)
    r = max(1, PX // 700); m = N.binary_opening(m, iterations=r); near = N.binary_dilation(m, iterations=6 * r) & (np.asarray(im).min(2) > 234); m = N.binary_dilation(N.binary_fill_holes(m | near), iterations=r); return Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r * .6))
def frame(im, m, n):
    y, x = np.where(np.asarray(m) > 128); w, h = im.size; b = (x.min(), y.min(), x.max() + 1, y.max() + 1)
    print(n, 'win:[%.2f,%.2f,%.2f,%.2f] ratio:%.4f' % (b[0] / w * 100, b[1] / h * 100, (b[2] - b[0]) / w * 100, (b[3] - b[1]) / h * 100, (b[2] - b[0]) / (b[3] - b[1])))
    r = im.convert('RGBA'); r.putalpha(m.point(lambda v: 255 - v)); save(r, n, 90)

for n, at in {'cheeks': 1, 'dome': 1, 'dome-one-shoe': 1, 'entrance': 1, 'row-of-cheeks': 1, 'stare': 1, 'honk': .5, 'heap': 1, 'sign': .5}.items():
    if has(n): save(square(get(n), at), n)
for n in 'building house curtain'.split():
    if has(n): save(wide(get(n)), n)
for n in 'room room-round room-leaf upside-down'.split():
    if has(n): 
        im = wide(get(n)); save(im, n); m = hole(im); frame(im, m, n + '-fr')
        a = np.asarray(im).astype(np.float32); k = np.asarray(m)[..., None] / 255.; save(Image.fromarray((a * (1 - k) + np.array((222, 229, 236), np.float32) * k).astype('uint8')), {'upside-down': 'up'}.get(n, n) + '-bare')  # a room whose photo wasn't sent: the thing itself lies here

# until the cover is drawn: the right half of the first room
if not has('cover'):
    im = wide(get('room')); m = hole(im); b = (round(PX * .93), 0, round(PX * 1.93), PX); im, m = im.crop(b), m.crop(b); save(im, 'cover'); frame(im, m, 'cover-fr')

# the enormous frame of room four: words on a cream board in its left half, the photo in the right half, so that no face lies in the fold
im = wide(get('big-frame')); m = hole(im); a = np.asarray(im).astype(np.float32); mm = np.asarray(m)[..., None] / 255.
board = np.array((244, 233, 209), np.float32); cut = round(PX * 1.02); left = np.zeros_like(mm); left[:, :cut] = 1
a = a * (1 - mm * left) + board * (mm * left); g = max(2, round(PX * .006)); a[:, cut - g:cut] = np.where(mm[:, cut - g:cut] > .5, np.array((150, 105, 40), np.float32), a[:, cut - g:cut])
im = Image.fromarray(a.clip(0, 255).astype('uint8')); save(im, 'big-frame'); r = np.asarray(m).copy(); r[:, :cut] = 0; frame(im, Image.fromarray(r), 'big-frame-fr')

# the front door, wider than it was drawn, so that a whole child fits: only the empty opening grows, the wall beside it moves over
im = get('front-door'); w, h = im.size; x0, x1, more = round(w * .668), round(w * .764), round(w * .085)
c = Image.new('RGB', (w + more, h)); c.paste(im.crop((0, 0, x0, h)), (0, 0)); c.paste(im.crop((x0, 0, x1, h)).resize((x1 - x0 + more, h), Image.LANCZOS), (x0, 0)); c.paste(im.crop((x1, 0, w, h)), (x1 + more, 0))
im = wide(c.crop((round(more * .35), 0, round(more * .35) + w, h))); save(im, 'front-door'); frame(im, hole(im), 'front-door-fr')
for n, c in {'cream': (246, 243, 236), 'red': (163, 52, 56), 'navy': (38, 51, 77)}.items(): Image.new('RGB', (PX * 2, PX) if PX > 2000 else (400, 200), c).save(f'{OUT}/g-{n}.webp', lossless=True)
