"""The child with the towel comes out of the water (Dec 29): a swim shirt, swim shorts, bare arms, legs and feet, the towel round and even at the neck, and only the raised arm in front of long hair.
python3 tools/print/swim.py <kid-towel.webp, 1196 x 2268> <out dir>   prints clip and kidTop for gifts.js"""
import sys, cv2, numpy as np
from PIL import Image
from paint import Paint, curve
F, O = sys.argv[1:3]; im = Image.open(F).convert('RGBA'); H, W = im.height, im.width; INK = (24, 24, 66); p = Paint(im); a = p.a; first = a.copy(); lum = lambda v: v @ np.float32([.3, .59, .11]); clip = []
def cut(P, smooth=False, soft=0):  # nothing is left here
    m, b = p.mask(P, soft, smooth); r = a[b[1]:b[3], b[0]:b[2]]; r[..., 3] *= 1 - m
def bare(P, smooth=False):  # white cloth turns into skin: the lines stay, a gray shadow stays a shadow
    m, b = p.mask(P, 0, smooth); r = a[b[1]:b[3], b[0]:b[2]]; L = lum(r[..., :3]); d = np.clip((244 - L) / 200, 0, 1); d = np.where(d < .05, 0, d); g = m > .5; op = r[..., 3] > 250; blue = (r[..., 2] - r[..., 0] > 45) & (L > 80); g &= op & ~blue & (r[..., 0] - r[..., 2] < 60)
    r[..., 3] = np.where(g, d * 255, r[..., 3]); r[g] = np.c_[np.tile(np.float32(INK), (g.sum(), 1)), r[g][:, 3]]
def skin(P, smooth=False): Q = p.pts(curve(P, closed=True) if smooth else P); clip.append(cv2.approxPolyDP(np.float32(Q)[:, None], 2, True)[:, 0])
def wash(P, k, soft=8):  # a shadow on skin
    m, b = p.mask(P, soft, True); r = a[b[1]:b[3], b[0]:b[2]]; t = r[..., 3] < 200; add = m * k * 255 * t; r[..., :3] = np.where(t[..., None], np.float32(INK), r[..., :3]); r[..., 3] = np.maximum(r[..., 3], add)
def line(P, w=9.5, taper=(0, 0)): p.ink(P, w, INK, taper, alpha=True)
p.at(60, 330)
# the arms
L = [(82, 540), (165, 590), (168, 616), (222, 612), (222, 650), (222, 700), (160, 724), (90, 732), (62, 724), (38, 704), (27, 672), (36, 622), (59, 578)]
bare([(78, 534), (112, 556), (166, 588), (172, 604), (215, 596), (200, 640), (206, 680), (232, 712), (160, 742), (60, 742), (14, 700), (18, 620), (50, 560)]); skin(L)
R = [(738, 380), (782, 384), (802, 362), (826, 290), (852, 210), (866, 170), (925, 200), (940, 236), (930, 280), (905, 362), (872, 456), (838, 500), (780, 498), (690, 488), (715, 380)]
bare([(742, 372), (786, 378), (815, 290), (846, 196), (880, 180), (930, 200), (960, 240), (930, 300), (912, 362), (884, 460), (845, 512), (700, 500), (704, 470), (714, 430), (727, 380)]); skin(R)
m, b = p.mask([(866, 228), (890, 214), (925, 230), (950, 280), (954, 330), (930, 356), (890, 340), (860, 290)]); r = a[b[1]:b[3], b[0]:b[2]]; r[m > .5] = first[b[1]:b[3], b[0]:b[2]][m > .5]  # the goggles stay as they were
for P in ([(190, 618), (206, 622), (206, 686), (190, 676)], [(188, 652), (212, 656), (226, 680), (232, 690), (212, 698), (196, 697)], [(858, 208), (872, 198), (878, 216), (866, 222)], [(918, 206), (950, 222), (956, 262), (936, 262), (926, 236)]): cut(P)
m, b = p.mask([(170, 580), (240, 580), (240, 735), (170, 735)]); n, _ = p.mask(L); q = np.zeros((H, W), np.uint8); cv2.fillPoly(q, [np.int32(p.pts(L))], 1); h_ = np.zeros((H, W), np.uint8); h_[b[1]:b[3], b[0]:b[2]] = m > .5; h_ = (h_ > 0) & (q == 0) & (a[..., 3] < 200) & (lum(first[..., :3]) > 150) & (first[..., 3] > 250); a[h_] = first[h_]  # the towel around the wrist comes back
line([(186, 617), (205, 614), (216, 604)], 9); line([(196, 706), (212, 700), (226, 690)], 9); line([(852, 206), (861, 186), (862, 160)], 9); line([(938, 208), (939, 232), (936, 262)], 9)
wash([(214, 640), (205, 612), (190, 640), (196, 690), (212, 690)], .10)
# the towel at the neck
cut([(262, 262), (285, 262), (312, 268), (332, 284), (344, 300), (344, 190), (240, 190)]); cut([(451, 300), (464, 284), (486, 268), (508, 262), (530, 258), (560, 190), (451, 190)])
line([(258, 274), (285, 263), (312, 268), (332, 284), (342, 300)]); line([(453, 300), (464, 284), (486, 268), (510, 262), (536, 262)])
# the shorts, the bare legs and feet
p.at(60, 1180); B = np.float32(np.median(a[1700:1780, 330:350, :3].reshape(-1, 3), 0)); D = B * .8
S = [(214, 150), (330, 150), (330, 70), (400, 70), (582, 56), (592, 180), (606, 385), (468, 412), (426, 250), (398, 188), (372, 250), (330, 412), (190, 385), (204, 200)]
keep = a.copy(); cut([(0, 158), (330, 158), (330, 103), (460, 95), (596, 70), (820, 60), (820, 1088), (0, 1088)])
m, b = p.mask([(0, 158), (330, 158), (330, 103), (460, 95), (596, 70), (820, 60), (820, 200), (0, 200)]); r = a[b[1]:b[3], b[0]:b[2]]; k = keep[b[1]:b[3], b[0]:b[2]]; w = (k[..., 3] > 60) & ~((np.abs(k[..., :3] - B).max(2) < 70) & (k[..., 2] > k[..., 0] + 25)) & (lum(k[..., :3]) > 100); r[w] = k[w]  # towel and shirt stay
top = a.copy()
def leg(M):
    f = (lambda P: [(798 - x, y) for x, y in P]) if M else (lambda P: P)
    out = [(207, 360), (203, 440), (206, 500), (190, 560), (188, 620), (202, 710), (212, 790), (208, 830), (188, 862), (140, 892), (96, 916), (70, 940), (66, 964), (86, 982), (150, 990), (220, 984), (262, 978), (282, 960), (282, 925), (268, 880), (262, 830), (264, 780), (286, 690), (302, 610), (304, 550), (298, 505), (308, 440), (320, 360)]
    skin(f(out)); 
    wash(f([(292, 400), (326, 400), (300, 500), (304, 560), (300, 620), (268, 790), (268, 850), (284, 930), (276, 972), (262, 930), (246, 850), (246, 780), (276, 650), (280, 560), (276, 500)]), .17, 3); wash(f([(212, 392), (306, 410), (304, 436), (212, 422)]), .17, 3)
    line(f(out)); line(f([(222, 500), (236, 512), (256, 510)]), 7, (.6, .8)); line(f([(226, 806), (236, 812), (240, 824)]), 6, (.6, .8))
    for t in ([(100, 950), (98, 962), (102, 976)], [(126, 948), (124, 962), (128, 980)], [(152, 946), (150, 962), (154, 982)], [(178, 946), (177, 962), (180, 980)]): line(f(t), 7, (.7, 0))
leg(0); leg(1)
p.fill(S, B, .8, grain=1.2, alpha=True); p.fill([(330, 90), (584, 66), (588, 98), (330, 126)], D, 3); p.fill([(212, 160), (330, 160), (330, 182), (212, 186)], D, 3); p.fill([(344, 340), (372, 250), (398, 196), (398, 230), (366, 300), (344, 408), (318, 408)], D, 2); p.fill([(454, 340), (426, 250), (398, 196), (398, 230), (420, 300), (440, 380)], D, 2)
for M in (0, 1):
    f = (lambda P: [(798 - x, y) for x, y in P]) if M else (lambda P: P); p.fill(f([(206, 200), (226, 200), (214, 388), (192, 385)]), (250, 250, 248), .8, grain=0); line(f([(212, 158), (204, 260), (190, 386), (260, 402), (331, 412), (372, 250), (398, 186)])); line(f([(196, 368), (262, 385), (334, 394)]), 6)
line([(582, 66), (588, 120), (593, 200)]); line([(398, 100), (398, 186)], 6, (0, .5))
q = (top[..., 3] > 200) & (np.arange(H)[:, None] < 1385); a[q] = top[q]  # towel and shirt lie on top
out = p.image(); out.save(f'{O}/kid-towel.png')
# in front of hair: only the raised arm, from the sleeve on
p.at(60, 330); m, b = p.mask([(742, 352), (740, 384), (732, 430), (716, 482), (712, 520), (1130, 560), (1130, 10), (800, 10), (800, 340)]); t = np.zeros((H, W), np.float32); t[b[1]:b[3], b[0]:b[2]] = m; u = a.copy(); u[..., 3] *= t; Image.fromarray(u.clip(0, 255).astype(np.uint8)).save(f'{O}/kid-towel-top.png')
import re, subprocess
g = open('assets/gifts.js').read(); old = re.search(r'"?towel"?:\{asp:0\.5274[^}]*?clip:"([^"]*)"', g).group(1).split(';'); hand = [q for q in old if float(q.split('%')[0]) > 60 or 30 < float(q.split(',')[0].split('%')[1]) < 45 or float(q.split(',')[0].split('%')[1]) < 25][:4]
new = [','.join(f'{100 * x / W:.1f}% {100 * y / H:.1f}%' for x, y in q) for q in clip]; print('CLIP', ';'.join(hand + new))
z = np.zeros((H, W), np.uint8); cv2.fillPoly(z, [np.int32(p.pts(R))], 1)
for q in hand:
    v = np.float32([[float(n) for n in s.replace('%', '').split()] for s in q.split(',')]) * (W / 100, H / 100)
    if v[:, 0].min() > 700: cv2.fillPoly(z, [np.int32(v)], 1)
z = cv2.erode(cv2.morphologyEx(z, cv2.MORPH_CLOSE, np.ones((9, 9))), np.ones((3, 3))); print('TOP', ''.join('M' + 'L'.join(f'{x / H * 100:.2f} {y / H * 100:.2f}' for x, y in cv2.approxPolyDP(c, 2, True)[:, 0]) + 'Z' for c in cv2.findContours(z, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0] if cv2.contourArea(c) > 300))
