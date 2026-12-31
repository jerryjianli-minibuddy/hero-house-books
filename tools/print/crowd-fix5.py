# corrections of Dec 30 in And the Crowd Goes Wild, on the finished print set (2625 px per page)
#   python3 crowd-fix5.py <print set> <folder with two-blanket-cut.png and kid-stir-cut.png> <stadium-dark.png, the drawing> <out>
# - stadium-dark: child and rabbit from behind under one blanket; no face on the quiet page
# - kid-stir: the child from behind, already stirring the next cake; prints its numbers for kidp in gifts.js (back:true = no head is laid on)
# - booth: Linda has a microphone too, the one from booth-coats
# - back: no scribbles on the grass, no flag over the child's head
import sys, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
SET, NEW, DARK, OUT = sys.argv[1:5]; PX = 2625; U = PX / 100; os.makedirs(OUT, exist_ok=True)
L = lambda n: Image.open(f'{SET}/{n}.webp')
def save(im, n, q=90): im.save(f'{OUT}/{n}.webp', quality=q, method=4)

# the quiet page: what the sitting child covered comes back from the drawing
p = L('stadium-dark').convert('RGBA'); d = Image.open(DARK).convert('RGB').resize(p.size, Image.LANCZOS); a = np.asarray(p.convert('RGB')).astype(np.float32); b = np.asarray(d).astype(np.float32)
solid = np.asarray(p)[..., 3] > 250; away = np.zeros(solid.shape, bool); away[round(55 * U):round(90 * U), round(115 * U):round(163 * U)] = True; print('drawing and page differ by', np.abs(a - b)[solid & ~away].mean().round(2))
m = Image.new('L', p.size, 0); ImageDraw.Draw(m).rectangle([v * U for v in (119, 58, 159, 88)], fill=255); m = np.asarray(m.filter(ImageFilter.GaussianBlur(U)))[..., None] / 255
c = Image.fromarray((a * (1 - m) + b * m).round().astype(np.uint8))
def spot(im, box, color, k, soft):
    e = Image.new('L', im.size, 0); ImageDraw.Draw(e).ellipse([v * U for v in box], fill=k); im.paste(color, (0, 0), e.filter(ImageFilter.GaussianBlur(U * soft)))
cx, foot, h = 141, 83.4, 21.5
r = Image.open(f'{NEW}/two-blanket-cut.png').convert('RGBA'); r = r.crop(r.getbbox()); H = round(h * U); r = r.resize((round(r.width * H / r.height), H), Image.LANCZOS); w = r.width / U
spot(c, (cx - w / 2 - 3.4, foot - 5.4, cx + w / 2 + 3.4, foot + 2.2), (226, 238, 246), 122, .8); spot(c, (cx - w / 2 + .4, foot - 2.4, cx + w / 2 - .4, foot + .7), (10, 22, 44), 120, .5)
t = np.asarray(r).astype(np.float32); t[..., :3] *= (.80, .84, .96); r = Image.fromarray(t.clip(0, 255).astype(np.uint8)); c.paste(r, (round((cx - w / 2) * U), round(foot * U) - H), r); save(c, 'stadium-dark')

# stirring the next one
s = Image.open(f'{NEW}/kid-stir-cut.png').convert('RGBA'); s = s.crop(s.getbbox()); H = round(80 * U); s = s.resize((round(s.width * H / s.height), H), Image.LANCZOS); q = round(H * .02); f = Image.new('RGBA', (s.width + 2 * q, H + 2 * q), (0, 0, 0, 0)); f.paste(s, (q, q)); a = np.asarray(f).copy(); W, H = f.size
x = a.astype(np.float32); rg, gb, rb = x[..., 0] - x[..., 1], x[..., 1] - x[..., 2], x[..., 0] - x[..., 2]
skin = (a[..., 3] > 250) & (x[..., 0] > 205) & (rg > 22) & (rg < 85) & (rb > 45) & (rb < 135) & (gb < 58) & (gb > 8); skin = N.binary_opening(skin, iterations=2)
X, Y = np.arange(W)[None, :] / W * 100, np.arange(H)[:, None] / H * 100
where = ((X > 25) & (X < 56) & (Y > 18) & (Y < 31)) | ((X > 76) & (X < 92) & (Y > 32) & (Y < 45) & ~((X > 81.5) & (Y < 36.6))) | ((X > 52) & (X < 69) & (Y > 44) & (Y < 53)); skin &= where
lab, n = N.label(skin); size = N.sum(skin, lab, range(n + 1)); print('skin pieces', [(i, int(size[i]), [round(v / W * 100, 1) if k else round(v / H * 100, 1) for k, v in enumerate(N.center_of_mass(lab == i))]) for i in range(1, n + 1) if size[i] > 900])
skin = np.isin(lab, [i for i in range(1, n + 1) if size[i] > 900]); fat = N.binary_dilation(N.binary_fill_holes(skin), iterations=3)
tone = np.median(x[skin][:, :3], 0); lum = (x[..., :3] @ [.3, .59, .11]) / (tone @ [.3, .59, .11]); dark = (1 - lum).clip(0, 1)  # ink and shade stay on the picture, the flat color opens
al = np.where(fat, np.where(lum > .97, 0, (dark * 1.35).clip(0, 1)), a[..., 3] / 255); ink = np.where(fat[..., None], np.minimum(x[..., :3], (60, 34, 48)), x[..., :3]); o = np.dstack([ink, al * 255]).clip(0, 255).astype(np.uint8); save(Image.fromarray(o), 'kid-stir')
poly = []
for t in cv2.findContours(N.binary_dilation(fat, iterations=1).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
    if cv2.contourArea(t) > 900: poly.append(cv2.approxPolyDP(t, 1.5, True)[:, 0] + .5)
asp = W / H; print(f'"stir":{{back:true,asp:{asp:.4f},kid:[{30 * asp:.2f},3,{54 * asp:.2f},24,1.2],foot:{100 * q / H:.2f},clip:"' + ';'.join(','.join(f'{100 * u / W:.1f}% {100 * v / H:.1f}%' for u, v in t) for t in poly) + '"}')

# Linda's microphone
A = L('booth').convert('RGB'); B = L('booth-coats').convert('RGB'); K = 1.725; ox, oy = 900, 1700  # the numbers below were read in a picture of this corner, 1000 wide
S = 2; m = Image.new('L', (1000 * S, 536 * S), 0); g = ImageDraw.Draw(m); z = lambda l: [(x * S, y * S) for x, y in l]
g.ellipse([v * S for v in (473, 63, 561, 153)], fill=255); g.polygon(z([(476, 122), (548, 150), (505, 200), (448, 262), (418, 287), (396, 272), (412, 240), (430, 195)]), fill=255); g.polygon(z([(456, 180), (488, 180), (490, 325), (458, 325)]), fill=255); g.ellipse([v * S for v in (407, 306, 541, 357)], fill=255)
g.line(z([(408, 272), (394, 292), (391, 318), (398, 345), (414, 378), (427, 408), (433, 440), (430, 480), (424, 540)]), fill=255, width=17 * S, joint='curve')
region = np.asarray(m.resize((1725, 925), Image.LANCZOS)) > 128; crop = np.asarray(B.crop((ox, oy, ox + 1725, oy + 925))).astype(np.float32)
sat = crop.max(2) - crop.min(2); gray = (crop.max(2) < 150) & (sat < 34) | (crop.max(2) < 70); keep = N.binary_fill_holes(N.binary_closing(region & gray, iterations=5)) & region; lab, n = N.label(keep); keep = lab == 1 + int(np.argmax(N.sum(keep, lab, range(1, n + 1)))); keep = N.binary_opening(keep, iterations=2)
mic = Image.fromarray(np.dstack([crop, N.gaussian_filter(keep.astype(np.float32), .8) * 255]).clip(0, 255).astype(np.uint8)); f_ = .84; mic = mic.resize((round(1725 * f_), round(925 * f_)), Image.LANCZOS)
bx, by = 474 * K * f_, 335 * K * f_; tx, ty = ox + 420 * K, oy + 333 * K; pos = (round(tx - bx), round(ty - by)); sh = Image.new('L', A.size, 0); ImageDraw.Draw(sh).ellipse((tx - 30, ty - 22, tx + 150, ty + 40), fill=95); A.paste((70, 88, 122), (0, 0), sh.filter(ImageFilter.GaussianBlur(9)))
end = pos[1] + mic.height; tail = mic.crop((0, mic.height - 44, mic.width, mic.height - 42)).resize((mic.width, 220))
mic = mic.crop((0, 0, mic.width, mic.height - 43)); A.paste(mic, pos, mic); A.paste(tail, (pos[0], end - 43), tail); save(A, 'booth')

# the back cover
b = L('back').convert('RGBA'); a = np.asarray(b).copy(); rgb = a[..., :3].copy(); hole = np.zeros(a.shape[:2], np.uint8)
for x0, y0, x1, y1 in ((1460, 2362, 1880, 2440), (1370, 2475, 1590, 2540)): hole[y0:y1, x0:x1] = 255
small = cv2.inpaint(rgb, hole, 9, cv2.INPAINT_TELEA); soft = cv2.GaussianBlur(small, (0, 0), 9); rng = np.random.default_rng(3); grain = cv2.GaussianBlur(rng.normal(0, 1, hole.shape).astype(np.float32), (0, 0), 1.6) * 6
k = cv2.GaussianBlur((hole > 0).astype(np.float32), (0, 0), 6)[..., None]; k = np.where(hole[..., None] > 0, np.maximum(k, 1), k * 0); a[..., :3] = (rgb * (1 - k) + (soft + grain[..., None]) * k).clip(0, 255).astype(np.uint8)
for x0, y0, x1, y1 in ((1016, 916, 1092, 1006), (1260, 944, 1332, 1030)):  # the sky beside it, a little higher, because the roof falls to the right
    dx, dy = 84, 10; q = np.zeros(a.shape[:2], np.float32); q[y0:y1, x0:x1] = 1; q = cv2.GaussianBlur(q, (0, 0), 3)[..., None]; s = np.roll(a[..., :3], (dy, dx), (0, 1)); a[..., :3] = (a[..., :3] * (1 - q) + s * q).astype(np.uint8)
save(Image.fromarray(a), 'back')
