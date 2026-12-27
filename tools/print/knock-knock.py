"""The pictures of Knock Knock. It's {Kid}.: finished scenes, one page or two pages wide, and the two rooms with a hole in the doorway for the photo.

    python3 knock-knock.py <pieces dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

The pieces come from cut.py (with the numbers on the street already set) and fix.py (the cups at night, the plate with the names, the green room, Rhino's leap). Only the cover, a closer look at the room, is put together here."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as N

P, OUT = sys.argv[1:3]
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 1100
os.makedirs(OUT, exist_ok=True)
get = lambda n: Image.open(f'{P}/{n}.png')
def save(im, n, q=88): im.save(f'{OUT}/{n}.webp', quality=q, method=4)

def lower(im, part):
    """the picture a little lower, with more wall on top: room for the words over the door"""
    d = round(part * PX); top = im.crop((0, 0, PX, max(2, PX // 60))).resize((8, 1), Image.BOX).resize((PX, d), Image.BICUBIC)
    c = Image.new(im.mode, im.size); c.paste(im.crop((0, 0, PX, PX - d)), (0, d)); c.paste(top, (0, 0)); return c
LOWER = {'chairs': .05, 'owl': .045, 'running': .02}
for n in 'ball chairs free-chair house laughing listening me me-green owl running'.split():
    im = get(n).convert('RGB').resize((PX, PX), Image.LANCZOS); save(lower(im, LOWER[n]) if n in LOWER else im, n)
for n in 'street night'.split(): save(get(n).convert('RGB').resize((PX * 2, PX), Image.LANCZOS), n)
r = get('room-open-fr').convert('RGBA'); save(r.resize((PX, PX), Image.LANCZOS), 'door-fr', 90)
f = get('door-open-fr').convert('RGBA').resize((PX * 2, PX), Image.LANCZOS); save(f, 'fly-fr', 90)
b = Image.new('RGB', f.size, (255, 246, 224)); b.paste(f, (0, 0), f); save(b, 'fly')  # the left page has no photo, so it needs no hole

# the cover: the same room, a little lower, so that the title has the wall to itself. The outer 7.5 units fold around the board.
r = r.resize((PX, PX), Image.LANCZOS); c = lower(r, .03)
def grow(im, cuts, new):
    """stretch only the empty edge strips, so that the lines of the floor run on: cuts and new in parts of the width"""
    c = Image.new(im.mode, (PX, PX)); a = [round(PX * v) for v in cuts]; b = [round(PX * v) for v in new]
    for i in range(len(a) - 1): c.paste(im.crop((a[i], 0, a[i + 1], PX)).resize((b[i + 1] - b[i], PX), Image.LANCZOS), (b[i], 0))
    return c
z = .93; at = lambda v, m: v * z + m * (1 - z)
c = grow(c, (0, .045, .9, 1), (0, at(.045, .46), at(.9, .46), 1)); c = grow(c.transpose(Image.TRANSPOSE), (0, .1, 1), (0, at(.1, .3), at(1, .3))).transpose(Image.TRANSPOSE)
# the floor runs on below, toward the same vanishing point, so that no plank bends
k = np.asarray(c).astype(np.float32); y0, end, vx, vy = (v * PX for v in (at(.952, .3), at(1, .3) - .002, at(.586, .46), at(.53, .3)))
Y, X = np.mgrid[round(y0):PX, 0:PX].astype(np.float32); S = y0 + (Y - y0) * (end - y0) / (PX - y0); XS = vx + (X - vx) * (S - vy) / (Y - vy)
k[round(y0):] = np.dstack([N.map_coordinates(k[..., i], [S, XS], order=1, mode='nearest') for i in range(k.shape[2])]); c = Image.fromarray(k.clip(0, 255).astype('uint8')); save(c, 'cover-fr', 90)  # a little smaller, so that Rhino and the door stay clear of the board's edge
b = Image.new('RGB', (PX, PX), (255, 246, 224)); b.paste(c, (0, 0), c); save(b, 'cover')
for n, c in {'lilac': (220, 205, 240), 'mint': (201, 232, 211), 'sky': (207, 233, 245), 'cream': (255, 246, 224)}.items(): Image.new('RGB', (PX * 2, PX) if PX > 2000 else (400, 200), c).save(f'{OUT}/g-{n}.webp', lossless=True)
