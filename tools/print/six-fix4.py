"""Who Took the Six, Dec 29: a chick looks out of the egg, the big basket stands beside the hen, no flowers behind the first words.
python3 tools/print/six-fix4.py <print pictures> <out>   (the smaller snail of the evening: six-evening.py)"""
import sys, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from paint import Paint, curve
I, O = sys.argv[1:3]; L = lambda n: Image.open(f'{I}/{n}.webp'); K = .7143; X, Y = 1700, 1450
box = L('big-box').convert('RGB')
# the basket with six whole eggs, cut out
p = Paint(box, X, Y, K); p.clone([(405, 540), (690, 540), (690, 790), (405, 806)], 318, 12, 14); q = np.asarray(p.image()).copy()
S = 2; m = Image.new('L', (900 * S, 1020 * S), 0); d = ImageDraw.Draw(m); T = lambda P: [((x * K + 40) * S, (y * K + 20) * S) for x, y in curve(P, closed=True)]
d.polygon([tuple(v) for v in T([(35, 590), (50, 480), (75, 370), (130, 235), (190, 150), (280, 75), (390, 28), (520, 10), (640, 20), (760, 65), (870, 145), (960, 245), (1020, 370), (1050, 500), (1057, 625), (1090, 645), (1121, 700), (1119, 750), (1087, 805), (1080, 900), (1055, 1010), (1010, 1130), (960, 1210), (880, 1265), (760, 1307), (600, 1329), (430, 1319), (290, 1285), (200, 1230), (130, 1160), (80, 1060), (45, 960), (20, 850), (5, 800), (-12, 740), (-6, 690), (12, 655), (34, 635)])], fill=255)
d.polygon([tuple(v) for v in T([(124, 575), (131, 500), (150, 420), (175, 340), (225, 240), (300, 167), (390, 118), (500, 94), (600, 97), (700, 127), (790, 184), (868, 262), (918, 342), (948, 440), (970, 540), (976, 592), (962, 594), (940, 556), (890, 512), (840, 504), (810, 510), (800, 465), (770, 418), (730, 386), (695, 378), (645, 390), (632, 376), (600, 333), (553, 315), (500, 333), (460, 382), (410, 378), (350, 398), (310, 448), (293, 494), (250, 490), (200, 498), (155, 536)])], fill=0)
m = m.filter(ImageFilter.MinFilter(9)).resize((900, 1020), Image.LANCZOS); b = Image.fromarray(q).crop((X - 40, Y - 20, X + 860, Y + 1000)).convert('RGBA'); b.putalpha(m); z = .69; b = b.resize((round(900 * z), round(1020 * z)), Image.LANCZOS)
at = (1915 - round(33 * z), 1874 - round(27 * z)); sh = Image.new('L', (2625, 2625), 0); ImageDraw.Draw(sh).ellipse((1985, 2440, 2540, 2545), fill=105); sh = sh.filter(ImageFilter.GaussianBlur(7))
for n in ('wall-empty', 'wall'):
    i = L(n); a = i.convert('RGBA'); al = a.getchannel('A'); g = Image.new('RGBA', a.size, (70, 36, 20, 0)); g.putalpha(sh); r = a.copy(); r.alpha_composite(g); r.alpha_composite(b, at)
    if i.mode == 'RGBA' or n == 'wall': r.save(f'{O}/{n}.png')
    else: r.convert('RGB').save(f'{O}/{n}.png')
# a chick looks out of the egg on the seventh birthday
p = Paint(box, X, Y, K); p.fill([(520, 640), (545, 618), (585, 614), (612, 632), (628, 668), (612, 706), (585, 722), (552, 724), (522, 702), (508, 672)], (247, 204, 84), 1.5, smooth=True); p.fill([(530, 700), (560, 712), (600, 706), (616, 690), (606, 716), (580, 726), (545, 724)], (222, 164, 54), 4)
for x in (548, 592):
    c = lambda r, dx=0, dy=0: [(x + dx + r * np.cos(t), 660 + dy + r * np.sin(t)) for t in np.linspace(0, 6.28, 24)[:-1]]
    p.fill(c(16), (38, 24, 18)); p.fill(c(12.5), (255, 253, 246), grain=0); p.fill(c(6.5, -3, 1), (30, 20, 16), grain=0)
p.fill([(548, 684), (570, 676), (592, 684), (570, 708)], (38, 24, 18)); p.fill([(556, 685), (570, 680), (584, 685), (570, 701)], (240, 138, 44), grain=0)
p.image().save(f'{O}/big-box.png')
# the hall: no flowers where the first words stand
a = np.asarray(L('hall').convert('RGB')).astype(np.float32); x0, y0, x1, y1 = 2700, 90, 3860, 1800; r = a[y0:y1, x0:x1]; s = cv2.resize(r, None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8); s = cv2.GaussianBlur(cv2.medianBlur(s, 31).astype(np.float32), (0, 0), 3); base = cv2.resize(s, (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC)
print(a.shape); f = (np.abs(cv2.GaussianBlur(r, (0, 0), 2) - base).max(2) > 5).astype(np.uint8); M = np.zeros(f.shape, np.float32); M[60:-90, 190:-70] = 1; M[1000:, :330] *= 1; f = cv2.dilate(cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((5, 5))), np.ones((25, 25))).astype(np.float32); t = (cv2.GaussianBlur(f, (0, 0), 6) * cv2.GaussianBlur(M, (0, 0), 20))[..., None]
gr = np.random.default_rng(5).normal(0, 1, f.shape).astype(np.float32); gr = cv2.GaussianBlur(gr, (0, 0), 2); r[:] = r * (1 - t) + (base + (gr / gr.std() * 1.5)[..., None]) * t; Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{O}/hall.png')
for n in ('hall', 'big-box'): i = Image.open(f'{O}/{n}.png'); i.putalpha(L(n).convert('RGBA').getchannel('A')); i.save(f'{O}/{n}.png')  # the child's hands and neck stay open
