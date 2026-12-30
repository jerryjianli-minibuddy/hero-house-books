"""Based on a True Kid, Dec 29: the same drawings on both walls, Keith's suit without a wing, a plain dark shape in the crowd, a string for things that hang.
python3 tools/print/true-kid-fix4.py <print pictures> <out>"""
import sys, cv2, numpy as np
from PIL import Image, ImageDraw
from paint import Paint
I, O = sys.argv[1:3]; L = lambda n: Image.open(f'{I}/{n}.webp').convert('RGB')
D = np.asarray(L('desk')).astype(np.float32); p = Paint(L('make-up-chair'))
def draw(src, dst, turn, pad=16, own=None):  # a drawing from the desk's wall, printed on the paper beside the mirror
    x0, y0, x1, y1 = src; s = D[y0:y1, x0:x1]; paper = np.percentile(s.reshape(-1, 3), 80, axis=0); m = (s / paper).clip(0, 1); m[np.abs(m - 1).max(2) < .05] = 1; m[-26:, -30:] = 1; a, b, c, d = dst
    e, f, g, h = own or (a - pad, b - pad, c + pad, d + pad); p.at(0, 0, 1).heal([(e, f), (g, f), (g, h), (e, h)], 9)
    z = min((c - a) / (x1 - x0), (d - b) / (y1 - y0)); M = cv2.getRotationMatrix2D(((x1 - x0) / 2, (y1 - y0) / 2), turn, z); w, h = c - a + 2 * pad, d - b + 2 * pad; M[:, 2] += (w / 2 - (x1 - x0) / 2, h / 2 - (y1 - y0) / 2)
    m = cv2.warpAffine(m, M, (w, h), flags=cv2.INTER_AREA, borderValue=(1, 1, 1)); r = p.a[b - pad:d + pad, a - pad:c + pad]; r *= m
draw((674, 915, 944, 1135), (2061, 299, 2303, 489), 0, 8)
# the cake has no cherry on the other wall, and a blue plate
p.at(2150, 480, 1 / 3); C = (250, 248, 238); p.clone([(584, 276), (736, 276), (736, 366), (584, 374)], 160, 0, 1.5); p.fill([(584, 376), (650, 368), (722, 370), (722, 448), (584, 448)], C, 1, grain=1); p.ink([(560, 380), (620, 371), (690, 368), (740, 372)], 4, (18, 12, 10))
p.fill([(440, 398), (500, 392), (590, 384), (590, 430), (440, 432)], (250, 248, 238), 2, grain=1); p.fill([(735, 396), (800, 396), (800, 428), (735, 428)], (250, 248, 238), 2, grain=1)
m, b = p.mask([(342, 662), (408, 632), (420, 700), (640, 738), (880, 690), (892, 632), (958, 662), (956, 706), (880, 745), (640, 774), (420, 756), (346, 716)]); r = p.a[b[1]:b[3], b[0]:b[2]]; w = r.min(2, keepdims=True) / 245; r[..., :3] = np.where((m > .5)[..., None] & (r.min(2, keepdims=True) > 150) & (np.ptp(r, 2)[..., None] < 52), np.float32([176, 205, 226]) * w, r)
p.image().save(f'{O}/make-up-chair.png')
# Keith has no wing in the other pictures
p = Paint(L('popcorn'), 1500 - 1000 * 1125 / 690, 1100, 1125 / 690); p.clone([(1372, 498), (1384, 486), (1408, 470), (1480, 560), (1478, 590), (1384, 596), (1374, 560), (1368, 520)], 102, 0, 1.5); p.ink([(1386, 506), (1370, 520), (1370, 560), (1377, 600), (1380, 632)], 9, (27, 24, 22)); p.image().save(f'{O}/popcorn.png')
# the figure behind the fox and the crocodile is a dark shape, like the others
t = Image.open(f'{I}/theater.webp'); p = Paint(t.convert('RGB'), 1150, 1400, 1.081); m, b = p.mask([(245, 118), (378, 118), (392, 240), (380, 296), (352, 380), (330, 470), (322, 560), (306, 612), (236, 664), (250, 500), (256, 380), (236, 270)]); r = p.a[b[1]:b[3], b[0]:b[2]]; v = r.max(2); g = (m > .5) & (r[..., 0] > 74) & (np.ptp(r, 2) < 46) & (v > 88); g = cv2.morphologyEx(g.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7))); g = cv2.dilate(g, np.ones((11, 11))) * (np.ptp(r, 2) < 80); g = cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.2)[..., None] * (m[..., None] > .5); r[:] = r * (1 - g) + np.float32([30, 68, 82]) * g
i = p.image(); i.putalpha(t.convert('RGBA').getchannel('A')); i.save(f'{O}/theater.png')
s = Image.new('RGBA', (26, 236)); ImageDraw.Draw(s).rectangle((10, 0, 16, 236), fill=(23, 38, 46, 255)); s.save(f'{O}/t-string.png')
