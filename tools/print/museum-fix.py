"""Small repairs of finished Museum pictures, after museum.py has made them (or on the files that are there):

    python3 museum-fix.py <folder with the finished pictures> [out dir]

back: Mr. Plunk is the one from the rest of the book. evening-house: his hand is a wing again. front-door: the bat has a clean smile. sign: no smudge beside the board's edge."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
D = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else D
get = lambda n: Image.open(f'{D}/{n}.webp')
def save(im, n): im.save(f'{OUT}/{n}.webp', quality=90, method=4)

# Mr. Plunk, cut out of the page with the glass dome
P = get('dome-one-shoe').convert('RGB'); w = P.width; s = w * .0005; X = lambda p: ((.55 * w + p[0] * s), (.42 * w + p[1] * s))
loose = [(330, 122), (430, 120), (530, 160), (600, 270), (630, 360), (710, 470), (788, 700), (785, 750), (735, 748), (725, 780), (768, 855), (700, 897), (642, 915), (634, 1005), (530, 1012), (478, 968), (525, 922), (458, 920), (452, 948), (350, 982), (280, 967), (283, 912), (362, 897), (305, 820), (290, 745), (240, 750), (220, 700), (224, 630), (285, 470), (270, 432), (236, 440), (230, 400), (228, 260), (285, 160)]
m = Image.new('L', P.size, 0); ImageDraw.Draw(m).polygon([X(p) for p in loose], fill=255); m = np.asarray(m) > 0; a = np.asarray(P).astype(np.float32).copy()
b = Image.new('L', P.size, 0); ImageDraw.Draw(b).polygon([X(p) for p in [(215, 730), (300, 636), (300, 680), (240, 735)]], fill=255); b = (np.asarray(b) > 0) & (a[..., 0] > a[..., 2] + 6); q = tuple(round(v) for v in X((272, 625))); tone = tuple(int(v) for v in np.median(a[q[1] - 3:q[1] + 4, q[0] - 3:q[0] + 4].reshape(-1, 3), 0))
pic = Image.fromarray(a.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(pic)  # the stick is gone, so the tip of the wing is drawn whole
d.polygon([X(v) for v in [(210, 745), (222, 634), (243, 634), (300, 634), (301, 690), (300, 745)]], fill=(253, 252, 246)); tip = [X(v) for v in [(230, 632), (228, 655), (229, 680), (233, 708), (240, 728), (249, 736), (259, 732), (271, 716), (284, 690), (296, 660), (299, 632)]]
d.polygon(tip, fill=(84, 99, 120)); d.polygon([X(v) for v in [(268, 628), (299, 628), (296, 660), (284, 690), (264, 716), (262, 680)]], fill=tone); d.line(tip, fill=(30, 32, 40), width=round(5 * s), joint='curve'); d.line([X((301, 625)), X((299, 660)), X((299, 700)), X((301, 748))], fill=(30, 32, 40), width=round(5 * s), joint='curve'); a = np.asarray(pic).astype(np.float32).copy()
light = a.min(2) > 150; lab, _ = N.label((light | ~m)); out = lab == lab[0, 0]; r = max(2, round(4 * s)); body = N.binary_opening(np.pad(~out, r), iterations=r)[r:-r, r:-r]; body = N.binary_fill_holes(body); lab, n = N.label(body); body = lab == 1 + int(np.argmax(N.sum(body, lab, range(1, n + 1))))
ys, xs = np.where(body); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); plunk = Image.fromarray(np.dstack([a.clip(0, 255).astype(np.uint8), (N.gaussian_filter(body.astype(np.float32), .5) * 255).astype(np.uint8)])).crop(box).transpose(Image.FLIP_LEFT_RIGHT)
im = get('back').convert('RGBA'); f = np.asarray(im).astype(np.float32).copy(); x0, x1, y0, y1 = (round(v * w) for v in (.122, .279, .6, 1)); t = np.linspace(0, 1, x1 - x0)[None, :, None]; e = round(.004 * w)
up = np.clip((np.arange(y0, y1) - y0) / (.08 * w), 0, 1)[:, None, None]; old = f[y0:y1, x0:x1, :3].copy(); f[y0:y1, x0:x1, :3] = f[y0:y1, x0 - e:x0, :3].mean(1, keepdims=True) * (1 - t) + f[y0:y1, x1:x1 + e, :3].mean(1, keepdims=True) * t + np.random.default_rng(2).normal(0, 1.2, (y1 - y0, x1 - x0, 1)); f[y0:y1, x0:x1, :3] = old * (1 - up) + f[y0:y1, x0:x1, :3] * up; im = Image.fromarray(f.clip(0, 255).astype(np.uint8))
H = round(.24 * w); plunk = plunk.resize((round(plunk.width * H / plunk.height), H), Image.LANCZOS); cx, foot = round(.2 * w), round(.922 * w)
big = Image.new('L', (2 * w, 2 * w), 0); d = ImageDraw.Draw(big); [d.line([(2 * w * p[0], 2 * w * p[1]) for p in l], fill=150, width=round(.0026 * w)) for l in ([(.120, .9441), (.168, .9017)], [(.2796, .9868), (.2716, 1)])]; im.paste(Image.new('RGBA', im.size, (120, 108, 96, 255)), (0, 0), big.resize(im.size, Image.LANCZOS))
sh = Image.new('L', im.size, 0); ImageDraw.Draw(sh).ellipse((cx - .075 * w, foot - .02 * w, cx + .07 * w, foot + .006 * w), fill=70); im.paste(Image.new('RGBA', im.size, (120, 120, 130, 255)), (0, 0), sh.filter(ImageFilter.GaussianBlur(.003 * w))); im.alpha_composite(plunk, (cx - plunk.width // 2, foot - H)); save(im, 'back')

# the wing
im = get('evening-house').convert('RGB'); W = im.width; S = 6; B = [round(v * W) for v in (.640, .280, .656, .300)]; c = im.crop(B); c = c.resize((c.width * S, c.height * S), Image.LANCZOS); T = lambda x, y: ((x * W - B[0]) * S, (y * W - B[1]) * S); d = ImageDraw.Draw(c); wall = im.getpixel((round(.6535 * W), round(.2895 * W))); d.ellipse((*T(.6452, .2850), *T(.6526, .2952)), fill=wall)
wing = [T(*v) for v in [(.6438, .28865), (.6462, .2882), (.6485, .2880), (.6503, .2884), (.6510, .2893), (.6503, .2903), (.6485, .2911), (.6462, .2917), (.6438, .2919)]]; arm = tuple(int(v) for v in np.median(np.asarray(im.crop((round(.6415 * W), round(.2895 * W), round(.6430 * W), round(.2905 * W)))).reshape(-1, 3), 0)); d.polygon(wing, fill=arm); d.line(wing, fill=(16, 20, 34), width=round(.0006 * W * S), joint='curve'); im.paste(c.resize((B[2] - B[0], B[3] - B[1]), Image.LANCZOS), B[:2]); save(im, 'evening-house')

# the bat's smile
im = get('front-door').convert('RGB'); W = im.width; u = .0001575 * W; S = 6; z = round(60 * u); cx, cy = round(.1201 * W), round(.5645 * W / 2); c = im.crop((cx - z, cy - z, cx + z, cy + z)).resize((2 * z * S, 2 * z * S), Image.LANCZOS); d = ImageDraw.Draw(c); T = lambda x, y: ((x * u + z) * S, (y * u + z) * S); around = np.asarray(im.crop((round(cx - 34 * u), round(cy - 24 * u), round(cx - 20 * u), round(cy - 6 * u)))).reshape(-1, 3); face = tuple(int(v) for v in np.median(around, 0))
d.ellipse((*T(-29, -19), *T(27, 23)), fill=face); d.pieslice((*T(-17, -22), *T(17, 16)), 0, 180, fill=(48, 24, 30)); d.pieslice((*T(-9, 2), *T(9, 20)), 180, 360, fill=(196, 92, 98))
d.line([T(-18, -3), T(18, -3)], fill=(40, 34, 40), width=round(2.4 * u * S))
for x in (-9, 9): d.polygon([T(x - 4, -3), T(x + 4, -3), T(x, 6)], fill=(250, 248, 242))
d.ellipse((*T(-5, -17), *T(5, -10)), fill=(86, 62, 66)); im.paste(c.resize((2 * z, 2 * z), Image.LANCZOS), (cx - z, cy - z)); save(im, 'front-door')

# the board
im = get('sign').convert('RGBA'); f = np.asarray(im).astype(np.float32).copy(); w = im.width; x0, x1, y0, y1 = (round(v * w) for v in (.0885, .135, .705, .825)); t = np.linspace(0, 1, y1 - y0)[:, None, None]; e = round(.006 * w); g = N.gaussian_filter1d(np.median(f[y0 - e:y0, x0:x1, :3], 0), .004 * w, axis=0, mode='nearest')[None] * (1 - t) + N.gaussian_filter1d(np.median(f[y1:y1 + e, x0:x1, :3], 0), .004 * w, axis=0, mode='nearest')[None] * t
k = np.clip((x1 - np.arange(x0, x1)) / (.012 * w), 0, 1)[None, :, None]; f[y0:y1, x0:x1, :3] = f[y0:y1, x0:x1, :3] * (1 - k) + g * k; save(Image.fromarray(f.clip(0, 255).astype(np.uint8)), 'sign')
