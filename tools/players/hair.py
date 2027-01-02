"""The twelve drawn hair styles as pieces for a real face (Jian, Jan 2, 2027: real hair, cartoon hair as a choice).
python3 tools/players/hair.py <folder with large/heads-girls.png and heads-boys.png> ; writes assets/heads/hair/<style>.webp and prints the numbers for HAIR in assets/heads.js.
Each picture holds no colors but three maps: red = how solid, green = hair (otherwise skin), blue = how light (0 = the ink line). heads.js gives them the colors."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = sys.argv[1]; OUT = os.path.join(os.path.dirname(__file__), '../../assets/heads/hair')
disk = lambda r: (lambda y, x: x * x + y * y <= r * r)(*np.ogrid[-r:r + 1, -r:r + 1])
def style(k, i):
    A = np.array(Image.open(f'{D}/large/heads-{k}.png').convert('RGB')).astype(float); c, r = i % 3, i // 3
    x0, x1, y0, y1 = [60, 660, 1330][c], [690, 1385, 1990][c], [270, 1040][r], [1040, 1830][r]; a = A[y0:y1, x0:x1]
    bg = np.abs(a - np.array([168, 230, 207])).sum(2) < 70; lab, n = nd.label(bg); ed = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}; bg = np.isin(lab, list(ed)) | (bg & (nd.sum(bg, lab, lab) > 150))
    lab, n = nd.label(~bg); z = nd.sum(~bg, lab, range(1, n + 1)); big = 1 + int(np.argmax(z)); H, W = bg.shape; cx, chin = [195, 511, 829][c] * 2 - x0, [441, 845][r] * 2 - y0
    for j in range(1, n + 1):  # a neighbor's hair
        if j != big and z[j - 1] < 2e4 and ((lab[:, :25] == j).any() or (lab[:, -25:] == j).any()): bg |= lab == j
    lum = a @ [.3, .59, .11]; skin = (a[..., 0] > 225) & (a[..., 2] > 135) & (a[..., 2] < 205) & (lum > 160) & ~bg
    solid = nd.binary_dilation(nd.binary_opening(~bg & ~skin, disk(8)), disk(3)) & ~bg & ~skin; lab, n = nd.label(solid); hair = np.zeros_like(solid); yy, xx = np.mgrid[:H, :W]
    for j in range(1, n + 1):
        m = lab == j; ys, xs = np.nonzero(m)
        if m.sum() > 400 and not (abs(xs.mean() - cx) < 170 and ys.mean() > chin - 260 and ys.max() < chin - 10): hair |= m
    zone = (((xx - cx) / 178) ** 2 + ((yy - (chin - 215)) / 222) ** 2 < 1) & ~hair
    dark = np.percentile(lum[hair], 70) < 45; hl = np.ones_like(lum) if dark else np.clip((lum - 30) / (np.percentile(lum[hair], 70) - 30), 0, 1)
    if dark: hl[hair & ~nd.binary_erosion(hair, disk(9))] = 0  # black hair has no ink line of its own
    light = np.where(hair, hl, np.clip((lum - 45) / 150, 0, 1)); light[skin | zone] = 1
    im = np.dstack([~bg, hair, light]).astype(float); im = np.dstack([nd.gaussian_filter(im[..., q], .9 if q < 2 else .5) for q in range(3)]); ys, xs = np.nonzero(~bg); q = 6
    bx = (max(0, xs.min() - q), max(0, ys.min() - q), min(W, xs.max() + q), min(H, ys.max() + q)); name = k[0] + str(i + 1)
    im[..., 2] = np.where(im[..., 2] > .88, 1, im[..., 2]); im = (im * 24).round() / 24  # small files
    Image.fromarray((im * 255).round().clip(0, 255).astype('uint8')).crop(bx).save(f'{OUT}/{name}.webp', lossless=True, method=6)
    print(f'{name}:[{cx - bx[0]},{chin - bx[1]}]', end=','); return name
for k in ('girls', 'boys'):
    for i in range(6): style(k, i)
