"""Product photos for the made-for-you books: puts a book's real cover and one real spread into its photo (dock, rug, party table, ...).
Run: python3 tools/mockup/make-scenes.py <book> <photo> <cover.pdf> <interior.pdf> <out>   (add --outline to see the traced lines)
To change only the open pages of a photo already made (the books in O): python3 tools/mockup/make-scenes.py <book> <that photo> keep <spread.png from flat-spread.mjs> <out>
The PDFs come from tools/print/print.html (the finished example). Needs opencv, scipy, numpy and pdftoppm.
To change only the closed book's cover on a photo already made: python3 tools/mockup/make-scenes.py <book> <the empty photo> <cover.pdf> none <out> --onto=<that photo>
Every line below was traced once on that book's photo at 1152 x 864. (ox, X, oy, Y, s) turns a point measured on an enlarged part back into the photo."""
import subprocess, sys, tempfile
import cv2, numpy as np
from scipy.interpolate import CubicSpline, LinearNDInterpolator
YELLOW, NAVY = (74, 211, 255), (82, 41, 29)  # blue, green, red
S = {
 'big-sibling': dict(ink=YELLOW, covers=[dict(q=[(268.3,199),(577.5,236),(573,608),(280,545)])],
   tint=[[(253,197.5),(269,199),(281,545),(264.6,544.5)],[(608,204),(619,201),(611,567),(598,567.5)]]),
 'family-epic': dict(ink=YELLOW, page=4, T=(100,36,300,36,1.837),
   LT=[(35,205),(200,140),(330,92),(400,80),(450,88),(478,112)], LB=[(150,657),(330,583),(450,530),(560,480),(620,465),(655,470),(680,487)],
   RT=[(478,112),(510,85),(560,55),(650,30),(750,18),(905,2)], RB=[(680,487),(720,450),(800,415),(870,397),(1000,372),(1190,340)],
   covers=[dict(q=[(957,202),(1502,262),(1537,712),(868,618)], area=[(957,202),(1502,262),(1537,712),(1522,747),(866,648)])]),
 'fridge-gallery': dict(ink=YELLOW, page=4, T=(100,56,250,84,2.8125),
   LT=[(-18,492),(200,407),(400,312),(520,275),(640,264),(705,278),(742,300)], LB=[(240,995),(285,965),(450,900),(640,810),(800,745),(920,705),(1000,693),(1060,705),(1085,722)],
   RT=[(742,300),(790,258),(880,205),(1000,180),(1200,158),(1388,128)], RB=[(1085,722),(1120,690),(1180,640),(1280,600),(1400,575),(1550,553),(1815,512)],
   covers=[dict(T=(150,37,300,37,1.875), q=[(985,210),(1527,320),(1397,690),(765,545)], area=[(985,210),(1527,320),(1525,360),(1395,737),(762,585),(763,540)])]),
 'from-all-of-us': dict(ink=YELLOW, page=6, T=(100,112,350,112,2.8125),
   LT=[(35,310),(250,197),(400,143),(530,108),(650,97),(720,107),(765,127)], LB=[(235,885),(270,848),(450,770),(620,700),(780,630),(900,600),(980,597),(1030,607),(1052,620)],
   RT=[(765,127),(810,90),(880,50),(960,25),(1100,10),(1200,5),(1340,0),(1490,-8)], RB=[(1052,620),(1100,580),(1180,545),(1280,515),(1370,500),(1600,465),(1797,440)],
   covers=[dict(T=(100,75,350,18,1.875), q=[(970,128),(1512,207),(1447,632),(828,530)], area=[(970,128),(1512,207),(1443,667),(826,562)])]),
 'grandpas-stories': dict(ink=NAVY, page=4, T=(100,1096,300,111,1.556),
   LT=[(1060,210),(1200,155),(1300,115),(1380,98),(1440,103),(1480,120)], LB=[(1140,590),(1200,560),(1300,518),(1400,478),(1500,445),(1560,437),(1590,442),(1605,452)],
   RT=[(1480,120),(1510,95),(1570,70),(1660,55),(1780,45),(1858,33)], RB=[(1605,452),(1640,425),(1700,400),(1780,383),(1865,370),(2055,335)],
   covers=[dict(T=(100,134,300,67,1.685), q=[(1045,112),(1553,202),(1507,640),(917,525)], area=[(1045,112),(1553,202),(1499,668),(913,550)])]),
 'in-loving-memory': dict(ink=NAVY, covers=[
   dict(T=(250,113,100,113,2.831), q=[(570,68),(1464,133),(1418,944),(585,862)]),
   dict(q=[(200,451.4),(538.6,379.8),(711,577.6),(324,684)])],
   tint=[[(403.3,77.7),(411.4,84),(417,364.6),(411,357)],[(200,451.4),(324,684),(324,709),(200,480)]]),
 'our-pet': dict(ink=YELLOW, page=4, T=(100,96,300,753,1.555),
   LT=[(75,867),(180,812),(290,768),(390,748),(440,752),(478,765)], LB=[(187,1218),(300,1170),(400,1125),(500,1085),(560,1067),(610,1066),(645,1080)],
   RT=[(478,765),(520,725),(570,702),(650,688),(750,682),(862,670)], RB=[(645,1080),(690,1040),(740,1018),(800,1003),(875,990),(1085,952)],
   covers=[dict(T=(100,71,300,71,1.782), q=[(1025,127),(1557,207),(1537,643),(920,540)], area=[(1025,127),(1557,207),(1537,643),(1527,672),(917,565)])]),
 'in-my-words': dict(ink=YELLOW, page=12, under=True,
   LT=[(321,624),(445,587),(489,571),(523.5,562.6),(552,560),(575.6,562),(600,569.5)], LB=[(441,780),(515,759),(584,729),(628,711),(671,699),(715,695),(741,702),(763.5,719)],
   RT=[(600,569.5),(623.5,555),(649.6,544),(680,538.7),(719,536.5),(767,537.5),(823.5,536.5),(860.4,534.3)], RB=[(763.5,719),(775.6,711),(793,696),(823.5,681),(858,672.5),(910,669.5),(975.6,665.7),(1062.6,656.5)],
   covers=[dict(q=[(143,178.5),(572,155.8),(572,568),(166,627)])]),
 'two-sides': dict(ink=YELLOW, page=14,
   LT=[(555.5,390.5),(600,393),(650,396.5),(690,401),(720,407),(745,416),(765,427),(776,433)], LB=[(452,588),(500,592),(546,596.5),(620,602),(659,612),(683,625),(702,638)],
   RT=[(776,433),(790,429.5),(806,427.5),(822,428),(860,436),(900,446),(960,461),(1015,475)], RB=[(702,638),(715,636),(735,635.5),(760,637),(800,645),(850,660),(900,675),(958,692)],
   covers=[dict(q=[(98.7,350),(463.5,300),(563.4,664.5),(187,752.5)])]),
 'the-year-you-were': dict(ink=YELLOW, page=4, T=(100,1094,350,775,1.504),
   LT=[(1072,886),(1200,830),(1320,785),(1410,764),(1450,768),(1482,783)], LB=[(1190,1195),(1215,1175),(1300,1138),(1400,1098),(1500,1060),(1580,1035),(1620,1035),(1655,1048)],
   RT=[(1482,783),(1520,750),(1580,725),(1660,712),(1760,705),(1850,695)], RB=[(1655,1048),(1690,1020),(1740,1000),(1800,985),(1860,975),(2060,940)],
   covers=[dict(T=(100,36,350,73,1.837), q=[(1030,160),(1567,247),(1523,677),(888,562)], area=[(1030,160),(1567,247),(1523,677),(1515,707),(886,590)])]),
 'welcome-baby': dict(ink=YELLOW, page=6, T=(100,0,200,40,2),
   LT=[(60,195),(200,165),(350,135),(532,103)], LB=[(195,745),(350,705),(500,665),(664,627)],
   RT=[(535,103),(600,88),(800,50),(995,12)], RB=[(664,627),(700,612),(800,590),(910,567),(1138,520)],
   covers=[dict(q=[(1000,252),(1537,307),(1455,835),(868,748)], area=[(1000,252),(1537,307),(1458,855),(878,775)])]),
}
# the edges of the boards that show around the pages and under the closed book, in the photo's own pixels: outer line, width inward (left of the line's direction is +)
B = {
 'big-sibling': [([(619,203),(420,197),(274,194)],2.5)],
 'family-epic': [([(92,520),(142,661)],9),([(142,661),(300,612),(478,551)],9),([(552,633),(909,687)],9)],
 'fridge-gallery': [([(65,392),(75,424),(161,584)],11),([(161,584),(451,492.5),(478,481),(616,442)],6),([(725,392),(585,267)],8),([(537,592),(874,673)],6)],
 'from-all-of-us': [([(64,427),(139,633)],9),([(139,633),(423,547),(449,538),(546,511)],6),([(672,420),(590,309)],8),([(501,640),(830,696)],6)],
 'grandpas-stories': [([(66,373),(122,615)],9),([(122,615),(411,531),(443,521),(591,483)],6),([(647,328),(597,249)],7),([(562,587),(910,657)],6)],
 'in-loving-memory': [([(700,52),(404,78)],3.5),([(324,709),(709,606)],6)],
 'our-pet': [([(62,388),(140,620)],7),([(140,620),(447,520),(469,512),(598,472)],7),([(673,333),(601,244)],6),([(575,577),(917,637)],6)],
 'the-year-you-were': [([(82,428),(162,633)],9),([(162,633),(463,545),(484,540),(603,506)],8),([(693,393),(606,296)],8),([(563,631),(905,696)],8)],
 'welcome-baby': [([(112,275),(182,562)],8),([(182,562),(425,505),(440,499),(553,468)],5),([(353,230),(112,275)],4),([(633,307),(597,184)],6),([(539,568),(829,608)],5)],
}
# the birthday books share the party table; ink = the color of the closed book (blue, green, red), page = the open left page
for b, c, n in [('youre-welcome', (61, 107, 255), 8), ('kid-parade', (203, 236, 244), 8), ('coming-this-way', (125, 81, 96), 18), ('do-it', (73, 214, 251), 8), ('knock-knock', (47, 64, 211), 26), ('but-why', (44, 38, 163), 30), ('who-took-six', (46, 58, 178), 10), ('crowd', (76, 41, 20), 32), ('museum', (77, 51, 38), 8), ('true-kid', (118, 112, 39), 10), ('ten-years', (114, 74, 60), 30), ('bear-smaller', YELLOW, 32)]: S[b] = dict(S['the-year-you-were'], ink=c, page=n); B[b] = B['the-year-you-were']
for b in ('kid-parade', 'coming-this-way', 'do-it', 'knock-knock', 'crowd', 'but-why', 'who-took-six', 'museum', 'true-kid', 'ten-years'): S[b].update(LB=[(1190,1195),(1655,1048)], RB=[(1655,1048),(2060,940)])  # the finished photo of the old birthday book is the base here; its pages end in a straight line
S['stork'] = dict(S['from-all-of-us'], page=24); B['stork'] = B['from-all-of-us']  # the sunflower table
S['first-everything'] = dict(S['from-all-of-us'], page=10, ink=(238, 224, 191)); B['first-everything'] = B['from-all-of-us']
# photos whose open pages alone are changed: lines traced on the shop's own webp; hold = the closed book that lies or stands in front of the pages, paper = the page to read the paper's color from
O = {
 'stork': dict(paper='R', hold=[(574,408.5),(880,452),(880,765),(499,765),(499,618)],
   LT=[(72.5,420),(100,403),(153,380),(198,363),(242,349),(287,344),(315,347),(333.5,354.6)], LB=[(144.5,623),(161,609.5),(222,587.5),(297,558.5),(352,532),(380,525),(414,525),(432.5,530.5)],
   RT=[(333.5,354.6),(352,336),(380,322.6),(407,316),(462,312),(545,307.5),(593,308)], RB=[(432.5,530.5),(452,513),(476,503),(514,493),(545,488),(620,478),(700,468)]),
 'thank-you-coach': dict(T=(483,0,475,0,2.4),
   LT=[(435,103),(520,97),(620,93),(720,92),(790,97),(840,115),(880,142),(903,163)], LB=[(183,377),(300,373),(400,371),(470,376),(560,391),(640,410),(700,435),(742,459)],
   RT=[(903,163),(930,145),(965,133),(1010,130),(1080,135),(1200,161),(1330,197),(1433,230)], RB=[(742,459),(780,440),(830,432),(880,434),(960,446),(1100,485),(1250,530),(1393,571)]),
 'boring-day': dict(paper='R', LT=[(588,549),(660,548),(720,546),(775,545.5),(810,553),(840,567),(862,585)], LB=[(488,740),(600,741),(680,739),(720,741),(760,751),(780,765),(793.6,780)],
   RT=[(862,585),(880,577),(905,573),(935,573.5),(980,579),(1060,598),(1143,612.5)], RB=[(793.6,780),(815,774),(845,771.5),(880,775),(960,788),(1040,805),(1115,822)]),
 'night-shift': dict(LT=[(648,631),(700,631),(750,627),(795,624),(830,628),(865,640),(895,660)], LB=[(518,782),(560,783),(620,783),(680,779),(710,779),(750,785),(785,797),(815,816)],
   RT=[(895,660),(920,648),(950,643),(985,645),(1050,659),(1120,677),(1158,686)], RB=[(815,816),(840,805),(880,799),(920,801),(1000,817),(1080,837),(1124,853)]),
}
book, photo, cover, inside, out = [a for a in sys.argv[1:] if a[0] != '-'][:5]
keep = cover == 'keep'; d = O[book] if keep else S[book]; im = cv2.imread(photo).astype(np.float32); H, W = im.shape[:2]
def pt(p, T): return np.array(p, float) if not T else np.array([((x - T[1]) / T[4] + T[0], (y - T[3]) / T[4] + T[2]) for x, y in p])
def page(pdf, n, dpi):
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['pdftoppm', '-r', str(dpi), '-f', str(n), '-l', str(n), '-png', '-singlefile', pdf, t + '/p'], check=True)
        return cv2.imread(t + '/p.png')
def curve(p):
    t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    return CubicSpline(t / t[-1], p, bc_type='natural') if len(p) > 2 else (lambda u: p[0] + np.outer(u, p[1] - p[0]))
def put(src, back, ok, x0, y0, size):
    a = ok.astype(np.float32); s = cv2.resize(src * a[..., None], size, interpolation=cv2.INTER_AREA); a = cv2.resize(a, size, interpolation=cv2.INTER_AREA)[..., None]
    Y0, X0 = max(y0, 0), max(x0, 0); Y1, X1 = min(y0 + size[1], H), min(x0 + size[0], W); w = (slice(Y0 - y0, Y1 - y0), slice(X0 - x0, X1 - x0))
    back[Y0:Y1, X0:X1] = back[Y0:Y1, X0:X1] * (1 - a[w]) + s[w]
def paste(tex, uvmap, box, shade, light):
    x0, y0, x1, y1 = box; ss = 3; g = (np.arange(((y1 - y0) * ss)) + .5) / ss + y0 - .5, (np.arange((x1 - x0) * ss) + .5) / ss + x0 - .5
    gx, gy = np.meshgrid(g[1], g[0]); uv = uvmap(gx, gy).astype(np.float32); ok = np.isfinite(uv[..., 0]) & (uv.min(-1) >= 0) & (uv.max(-1) <= 1); uv = np.nan_to_num(uv, nan=-1)
    th, tw = tex.shape[:2]; k = tw / (x1 - x0) / ss / 2; t = cv2.GaussianBlur(tex, (0, 0), k) if k > .4 else tex
    w = cv2.remap(t, uv[..., 0] * (tw - 1), uv[..., 1] * (th - 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    put(w * shade(uv[..., 0], uv[..., 1])[..., None] * light, im, ok, x0, y0, (x1 - x0, y1 - y0))
def curved(tex, top, bottom, shade, light):
    u = np.linspace(0, 1, 50); U, V = np.meshgrid(u, u); A, B = curve(top)(U.ravel()), curve(bottom)(U.ravel()); X = A * (1 - V.ravel()[:, None]) + B * V.ravel()[:, None]
    f = LinearNDInterpolator(X, np.c_[U.ravel(), V.ravel()]); a, b = np.floor(X.min(0)).astype(int), np.ceil(X.max(0)).astype(int) + 1
    ring = np.r_[curve(top)(u), curve(bottom)(u)[::-1]].astype(np.float32)  # a bottom edge that curves inward: nothing of the page may be smeared below it
    def g(gx, gy):
        z = f(np.c_[gx.ravel(), gy.ravel()]).reshape(*gx.shape, 2); m = np.zeros(gx.shape, np.uint8); k = (len(gx) - 1) / (gy[-1, 0] - gy[0, 0])
        cv2.fillPoly(m, [np.round((ring - (gx[0, 0], gy[0, 0])) * k).astype(np.int32)], 1); z[m == 0] = np.nan; return z
    paste(tex, g, (*a, *b), shade, light)
def flat(tex, q, shade, light):
    M = cv2.getPerspectiveTransform(q.astype(np.float32), np.float32([(0, 0), (1, 0), (1, 1), (0, 1)])); a, b = np.floor(q.min(0)).astype(int), np.ceil(q.max(0)).astype(int) + 1
    def f(gx, gy):
        z = np.c_[gx.ravel(), gy.ravel(), np.ones(gx.size)] @ M.T; return (z[:, :2] / z[:, 2:]).reshape(*gx.shape, 2)
    paste(tex, f, (*a, *b), shade, light)
def mask(p):
    m = np.zeros((H * 4, W * 4), np.uint8); cv2.fillPoly(m, [np.round(np.array(p) * 4).astype(np.int32)], 255); return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA)[..., None] / 255.
def white(m):  # the color of bare paper in this light
    px = orig[m[..., 0] > .95]; l = px.mean(1); return px[(l > np.percentile(l, 80)) & (l < np.percentile(l, 97))].mean(0) / 255
def tint(m):  # recolor a cream board, keep its light and shadow
    im[:] = im * (1 - m) + m * np.array(d['ink'], np.float32) * np.clip(orig.mean(2, keepdims=True) / 225, 0, 1.05)
def strip(line, w):
    a = np.array(line, float); t = np.gradient(a, axis=0); t /= np.hypot(*t.T)[:, None]; return np.r_[a, (a + np.c_[t[:, 1], -t[:, 0]] * w)[::-1]]
orig = im.copy(); T = d.get('T'); lines = []
if keep: B = {}
for l, w in B.get(book, []): lines.append(strip(l, w))
for l, w in B.get(book, []): tint(mask(strip(l, w)))
for c in d.get('covers', []):  # the end of the spine, at the lower left of the closed book
    if 'area' in c:
        ct = c.get('T', T); q, a = pt(c['q'], ct), pt(c['area'], ct); low = a[-2] if len(a) == 6 else a[-1]; tint(mask([q[3], q[3] + (6, 1), low + (6, 1), low]))
base = im.copy()
def pages():
    global lines
    p = {k: pt(d[k], T) for k in ('LT', 'LB', 'RT', 'RB')}; b = 18; lines += list(p.values())
    L, R = np.hsplit(cv2.imread(inside), 2) if keep else (page(inside, d['page'] + i, 144)[b:-b, b:-b] for i in (0, 1)); ml = mask(np.r_[p['LT'], p['LB'][::-1]])
    lt = white(mask(np.r_[p['RT'], p['RB'][::-1]]) if d.get('paper') == 'R' else ml); gut = lambda x: 1 - .24 * np.exp(-x / .07)
    curved(L, p['LT'], p['LB'], lambda u, v: gut(1 - u) * (.95 + .05 * u), lt)
    curved(R, p['RT'], p['RB'], lambda u, v: gut(u) * (1 - .03 * v), lt)
if (keep or 'page' in d) and not d.get('under') and inside != 'none': pages()
for q in d.get('tint', []): tint(mask(q)); lines.append(np.array(q + q[:1], float))
for c in d.get('covers', []):
    ct = c.get('T', T); q = pt(c['q'], ct); lt = white(mask(q)); lines.append(np.r_[q, q[:1]])
    if 'area' in c:
        a = pt(c['area'], ct); m = mask(a); m = cv2.GaussianBlur(m, (3, 3), 0)[..., None]; im[:] = im * (1 - m) + base * m; lines.append(np.r_[a, a[:1]])
    if 'area' in c: q[[0, 3]] -= (2.5, 0)  # over the pale rim of the hinge
    C = page(cover, 1, 200); h, w = C.shape[:2]; F = C[150:-150, w // 2 + 25:-150]
    flat(F, q, lambda u, v: (1 - .04 * v) * (1 - .2 * np.exp(-((u - .06) / .009) ** 2)) * (1 + .10 * np.exp(-((u - .042) / .008) ** 2)), np.minimum(lt * 1.03, 1))
if d.get('under') and inside != 'none': pages()  # here the open book lies in front of the closed one
if 'hold' in d: m = cv2.GaussianBlur(mask(d['hold']), (3, 3), 0)[..., None]; im[:] = im * (1 - m) + orig * m
onto = [a[7:] for a in sys.argv if a.startswith('--onto=')]
if onto:
    m = sum(mask(pt(c['area'], c.get('T', T))) for c in d['covers']); m = cv2.GaussianBlur(np.clip(m, 0, 1), (3, 3), 0)[..., None]; im = cv2.imread(onto[0]).astype(np.float32) * (1 - m) + im * m
if '--outline' in sys.argv:
    im = orig.copy()
    for l in lines: cv2.polylines(im, [np.round(l * 8).astype(np.int32)], False, (0, 0, 255), 1, cv2.LINE_AA, 3)
cv2.imwrite(out, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])
