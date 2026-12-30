"""And the Crowd Goes Wild, Dec 29: one tie end, no mouth microphone, a paw for the pretzel, no gray ball, the rabbit's arm, no cut popcorn, a clean screen edge.
python3 tools/print/crowd-fix4.py <print pictures> <out> [screen.png from crowd-trunk.py]"""
import sys, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from paint import Paint
I, O = sys.argv[1:3]; L = lambda n: Image.open(f'{I}/{n}.webp')
# Buck's tie hangs, once
p = Paint(L('no-voice').convert('RGB'), 930 - 3 * .8245, 1720 - 3 * .8245, .8245); W = (249, 247, 240); B = (73, 113, 181)
p.fill([(126, 66), (160, 112), (205, 164), (252, 208), (300, 230), (340, 207), (398, 157), (458, 135), (522, 134), (515, 165), (517, 205), (531, 250), (556, 288), (590, 312), (640, 326), (655, 356), (600, 354), (548, 330), (500, 310), (450, 294), (402, 310), (352, 345), (300, 361), (250, 365), (200, 360), (150, 300), (100, 210), (60, 110), (60, 74)], W)
p.fill([(470, 146), (520, 140), (517, 205), (531, 250), (556, 288), (520, 285), (490, 230)], (222, 224, 230), 2)
p.fill([(330, 235), (350, 230), (366, 340), (345, 345)], (214, 218, 228), 2)
p.fill([(52, 78), (130, 70), (152, 150), (180, 250), (208, 358), (212, 385), (150, 330), (90, 330), (62, 250)], B, 1.2)
p.fill([(84, 330), (190, 330), (208, 430), (212, 480), (120, 480), (80, 450)], B, 16)
p.fill([(56, 80), (92, 78), (100, 180), (120, 300), (110, 335), (64, 300)], (96, 141, 208), 6)
p.ink([(130, 66), (150, 145), (178, 248), (207, 358)], 8, taper=(.2, 0)); p.ink([(92, 82), (97, 118), (108, 158)], 5, taper=(0, .8))
p.fill([(274, 190), (300, 190), (312, 365), (287, 365)], (112, 112, 116), .5); p.ink([(275, 188), (279, 280), (286, 366)], 7); p.ink([(300, 188), (304, 280), (312, 366)], 7); p.ink([(354, 170), (362, 250), (372, 345)], 7)
p.image().save(f'{O}/no-voice.png')
# Buck's headset without a mouth microphone
p = Paint(L('booth').convert('RGB'), 0, 500, 1.3); p.heal([(652, 184), (700, 192), (752, 222), (768, 262), (757, 304), (720, 318), (690, 294), (694, 262), (728, 256), (730, 246), (698, 224), (651, 210)]); p.at(700, 640, 1 / 3)
p.clone([(958, 262), (1000, 262), (1010, 450), (912, 450), (908, 400), (921, 335), (945, 290)], 90, 60, 3); p.ink([(964, 274), (936, 316), (918, 358), (909, 405)], 7); p.image().save(f'{O}/booth.png')
# snacks
p = Paint(L('snacks').convert('RGB'), 400 - 3 * .5585, 1130 - 642 * .5585, .5585); G = (98, 116, 142)
p.fill([(232, 1078), (322, 1078), (340, 1180), (352, 1275), (150, 1275), (190, 1180)], G, 2); p.fill([(236, 1090), (236, 1050), (246, 1026), (262, 1024), (274, 1042), (288, 1022), (306, 1026), (312, 1046), (326, 1040), (336, 1056), (330, 1092), (300, 1112), (262, 1112)], G, smooth=True)
p.ink([(236, 1086), (235, 1050), (246, 1026), (262, 1023), (273, 1042), (288, 1021), (306, 1026), (312, 1045), (326, 1040), (337, 1057), (330, 1092)], 5); p.ink([(274, 1042), (276, 1062)], 4); p.ink([(312, 1045), (311, 1064)], 4); p.ink([(330, 1092), (338, 1160), (350, 1225)], 5, taper=(0, .5))
p.ink([(236, 1080), (215, 1150), (163, 1262)], 5)
p.at(2750 - 758 * .5585, 1950 - 642 * .5585, .5585); p.clone([(1022, 825), (1050, 826), (1092, 850), (1104, 900), (1092, 950), (1064, 972), (1050, 930)], 62, 60, 2); p.fill([(996, 838), (1022, 828), (1046, 890), (1070, 965), (1050, 978), (1016, 950), (1000, 905)], (238, 122, 40), 1.5)
p.ink([(1022, 822), (1040, 868), (1060, 925), (1080, 985)], 6); p.image().save(f'{O}/snacks.png')
# the rabbit beside the giraffe has a whole arm
p = Paint(L('wild').convert('RGB'), 4000, 1450, .877); p.clone([(222, 240), (246, 236), (246, 306), (222, 306)], 34, 10, 3); p.ink([(262, 212), (272, 178), (281, 140), (283, 112)], 4, taper=(0, .6)); p.image().save(f'{O}/wild.png')
# back cover: no popcorn cut off at the edge
i = L('back').convert('RGBA'); p = Paint(i, 2325 - 456 * .658, 2425, .658)
for x, y, a, b in ((600, 88, 46, 34), (888, 131, 30, 24), (850, 213, 48, 38), (694, 270, 26, 20)): p.heal([(x + a * np.cos(t), y + b * np.sin(t)) for t in np.linspace(0, 6.28, 24)])
p.image().save(f'{O}/back.png')
# the small rabbit has no pool of light of its own: it sits in the child's
a = np.asarray(L('t-friend').convert('RGBA')).copy(); n, q, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 235).astype(np.uint8)); m = (q == 1 + st[1:, 4].argmax()).astype(np.uint8); body = a.copy(); body[..., 3] = np.minimum(a[..., 3], cv2.dilate(m, np.ones((3, 3))) * 255)
s = Image.new('L', (499, 579), 0); ImageDraw.Draw(s).ellipse((48, 488, 425, 532), fill=170); s = s.filter(ImageFilter.GaussianBlur(9)); g = Image.new('RGBA', (499, 579), (8, 18, 38, 0)); g.putalpha(s); g.alpha_composite(Image.fromarray(body)); g.save(f'{O}/t-friend.png')
# one floor of light under the thing that went wrong and the child; it stands at 79.5
U = 26.25; g = Image.new('RGB', (2625, 2625), (15, 32, 62)); e = Image.new('L', g.size, 0); ImageDraw.Draw(e).ellipse([v * U for v in (6, 69.5, 96, 89)], fill=66); g.paste((160, 190, 220), (0, 0), e.filter(ImageFilter.GaussianBlur(U * 1.6)))
for x, w in ((25, 27), (71, 31)): e = Image.new('L', g.size, 0); ImageDraw.Draw(e).ellipse([v * U for v in (x - w / 2, 77.6, x + w / 2, 81.2)], fill=170); g.paste((8, 18, 38), (0, 0), e.filter(ImageFilter.GaussianBlur(U * .6)))
a = np.asarray(g).astype(np.float32); a += np.random.default_rng(1).normal(0, 1.1, a.shape[:2])[..., None]; Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{O}/g-miss.png')
# too close: a night with 48 x 32 round holes in it (6 to 94, 42 to 95)
yy, xx = np.mgrid[0:2625, 0:2625] / U; cx, cy = 88 / 48, 53 / 32; d = np.hypot((xx - 6) % cx - cx / 2, (yy - 42) % cy - cy / 2); al = np.where((xx > 6) & (xx < 94) & (yy > 42) & (yy < 95), np.clip((d - .74) * U + .5, 0, 1), 1)
f = np.zeros((2625, 2625, 4), np.uint8); f[..., :3] = (20, 41, 76); f[..., 3] = al * 255; Image.fromarray(f).save(f'{O}/dots-fr.png')
if len(sys.argv) > 3:
    s = Image.open(sys.argv[3]); a = np.asarray(s).copy(); n = a[600, 1500].copy(); a[222:262, 678:2624] = n; Image.fromarray(a).save(f'{O}/screen.png')
