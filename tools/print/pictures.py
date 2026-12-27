"""What museum.py, true-kid.py and crowd.py share: a drawing cut to one page or two, and the hole where a photo shows through.

    python3 <book>.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]"""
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
def fill(im, m, color):
    """the white field in one color, for a photo that wasn't sent"""
    a = np.asarray(im).astype(np.float32); k = np.asarray(m)[..., None] / 255.; return Image.fromarray((a * (1 - k) + np.array(color, np.float32) * k).clip(0, 255).astype('uint8'))
def split(im, m, board, line, dark=False):
    """a frame or screen that lies across the fold: a plain field for words in its left half, the photo only in the right half, so that no face lies in the fold"""
    c = round(PX * 1.02); g = max(2, round(PX * .006)); m = np.asarray(m)
    if dark:  # on a dark board the light rim around ears and hair would show
        near = np.asarray(Image.fromarray(m).filter(ImageFilter.MaxFilter(2 * (PX // 90) + 1))) > 0; low = np.asarray(im).min(2).astype(np.float32); m = np.maximum(m, near * ((low - 110) / 125 * 255).clip(0, 255)).astype('uint8')
    l = m.copy(); l[:, c:] = 0; r = m.copy(); r[:, :c] = 0
    b = l.copy(); b[:, :c - g] = 0; return fill(fill(im, Image.fromarray(l), board), Image.fromarray(b), line), Image.fromarray(r)
def plain(colors):
    for n, c in colors.items(): Image.new('RGB', (PX * 2, PX) if PX > 2000 else (400, 200), c).save(f'{OUT}/g-{n}.webp', lossless=True)
