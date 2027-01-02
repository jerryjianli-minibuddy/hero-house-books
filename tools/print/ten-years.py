"""It Took Ten Years to Make {Kid}: every picture of the book and the numbers for gifts.js.
python3 tools/print/ten-years.py <figures, cut by cutall.py> <sheets and rooms> <out> <pixels per page, 2625 for print> <font: Fredoka.ttf> [only]
The layout stands here (LAY): "pose x y e" = the middle of the head, the soles, how big the blank egg is, in hundredths of the page. Writes out/*.webp and out/lay.json (scenes, kidp)."""
import sys, json, os
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from scipy import ndimage as N
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kid import piece
FIG, SRC, OUT, PX, FONT = sys.argv[1:6]; PX = int(PX); ONLY = sys.argv[6].split(',') if len(sys.argv) > 6 else None; U = PX / 100; os.makedirs(OUT, exist_ok=True)
INK = (66, 32, 44)
def font(px, w=600):
    f = ImageFont.truetype(FONT, round(px)); f.set_variation_by_axes([w, 100] if f.get_variation_axes()[0]['name'] in (b'Weight', 'Weight') else [100, w]); return f
# the number sewn on each pajama top: the middle of the patch from the chin of the egg, in egg heights (x, y), and how large
PATCH = {'zero': ('0', -.68, .36, .28), 'one': ('1', .17, .36, .24), 'one-point': ('1', .17, .38, .24), 'one-moon': ('1', .16, .25, .19), 'two-bunny': ('2', .17, .84, .22), 'two-bear': ('2', .2, .84, .22), 'two-dog': ('2', .2, .84, .22), **{f'two-sit-{t}': ('2', .2, .32, .2) for t in ('bunny', 'bear', 'dog')},
 'three': ('3', 0, .42, .28), 'three-walk': ('3', 0, .42, .28), 'three-sit': ('3', 0, .42, .28), 'four': ('4', 0, .5, .28), 'four-sit': ('4', 0, .33, .22), 'four-pull': ('4', -.12, .42, .24), 'five': ('5', 0, .42, .28), 'five-sit': ('5', 0, .42, .28),
 'six': ('6', 0, .42, .28), 'six-sit': ('6', 0, .42, .28), 'seven': ('7', 0, .42, .28), 'seven-sit': ('7', .05, .42, .28), 'eight': ('8', .16, .31, .25), 'eight-sit': ('8', .2, .4, .27), 'zero-crawl': ('0', .62, .2, .2),
 'hips': ('9', .24, .48, .27), 'stand': ('9', .24, .48, .27), 'kneel': ('9', .24, .48, .27), 'arms': ('10', .24, .48, .29), 'hips10': ('9', .24, .48, .29)}
def sew(im, b, n, dx, dy, k):
    """a small cream patch with a stitched edge"""
    e = b[3] - b[1]; s = round(k * e); q = 4; c = Image.new('RGBA', (s * q + 40, s * q + 40)); d = ImageDraw.Draw(c); S = s * q; w = max(4, round(S * .045)); d.rounded_rectangle([20, 20, 20 + S, 20 + S], S * .2, fill=(255, 244, 218), outline=INK, width=w)
    i = 20 + S * .12; L = S * .76; m = 5
    for t in range(m):
        a, z = i + L * (t + .2) / m, i + L * (t + .8) / m
        for l in ([a, i, z, i], [a, i + L, z, i + L], [i, a, i, z], [i + L, a, i + L, z]): d.line(l, fill=(214, 120, 60), width=max(3, round(S * .03)))
    d.text((20 + S / 2, 20 + S / 2), n, font=font(S * (.66 if len(n) < 2 else .52), 700), fill=(66, 32, 44), anchor='mm'); c = c.rotate(-4 if int(n) % 2 else 4, Image.BICUBIC, expand=True).resize((round((s * q + 40) / q * 1.07), round((s * q + 40) / q * 1.07)), Image.LANCZOS)
    im.alpha_composite(c, (round((b[0] + b[2]) / 2 + dx * e - c.width / 2), round(b[3] + dy * e - c.height / 2)))
def dims(n): f = {'hips10': 'hips'}.get(n, n); return f, json.load(open(f'{FIG}/{f}.json')), Image.open(f'{FIG}/{f}.png').size
def H(n, e): f, b, (w, h) = dims(n); return e * (h - 16) / (b[3] - b[1])
def at(n, x, y, e, tail=''): return f'kid-{n} {x:g} {y:g} {H(n, e):.1f}{tail}'
# ---- the pages. x runs from 0 to 200 across two pages
LAY = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ten-years.json')))
def poses():
    need = {}
    for sc in LAY.values():
        for t in sc:
            p = t.split(' ')
            if p[0].startswith('@'):
                for n in ([p[0][1:]] if '{' not in p[0] else [p[0][1:].replace('{Toy}', v) for v in ('bunny', 'bear', 'dog')]): need[n] = max(need.get(n, 0), H(n, float(p[3].split('!')[0])))
    return need
def crayon(w, h, parts, lw, col=(226, 98, 36), seed=7):
    """thick wax strokes: lines ([(x, y)...]) in parts of w, h"""
    q = Image.new('L', (w, h)); d = ImageDraw.Draw(q)
    for P in parts:
        P = [(x * w, y * h) for x, y in P]; d.line(P, fill=255, width=lw, joint='curve')
        for x, y in P: d.ellipse([x - lw / 2, y - lw / 2, x + lw / 2, y + lw / 2], fill=255)
    r = np.random.default_rng(seed); g = lambda s: N.zoom(r.random((int(h / s) + 2, int(w / s) + 2)).astype(np.float32), s, order=1)[:h, :w]; wob = (g(max(2, lw // 7)) - .5) * lw * .09; m = np.asarray(q).astype(np.float32) > 0; sd = N.distance_transform_edt(m) - N.distance_transform_edt(~m)
    a = np.clip(sd + wob + .5, 0, 1); wax = np.clip(.62 + .75 * g(max(2, lw // 24)) + .25 * g(max(2, lw // 9)) - .05, .35, 1); return Image.fromarray(np.dstack([np.full((h, w, 3), col, np.float32), a * wax * 255]).astype(np.uint8))
ring = lambda cx, cy, rx, ry: [(cx + rx * np.sin(t) * (1 + .02 * np.sin(3 * t)), cy - ry * np.cos(t)) for t in np.linspace(0, 6.35, 60)]
TEN = [[(.10, .26), (.30, .1), (.30, .9)], ring(.72, .5, .2, .4)]
def warp(im, text, quad, cross=False):
    """words in felt pen on the side of a box; quad in parts of the picture: top left, top right, bottom right, bottom left"""
    import cv2
    f = ImageFont.truetype(os.path.join(os.path.dirname(FONT), 'marker.ttf'), 200); t = Image.new('RGBA', (900, 460), (62, 34, 30, 0)); d = ImageDraw.Draw(t); d.text((450, 120), text[0], font=f, fill=(62, 34, 30, 235), anchor='mm'); d.text((450, 335), text[1], font=f, fill=(62, 34, 30, 235), anchor='mm')
    if cross: d.line([(30, 395), (300, 250), (600, 190), (880, 60)], fill=(214, 66, 40, 245), width=34, joint='curve'); d.line([(40, 80), (380, 210), (870, 400)], fill=(214, 66, 40, 245), width=34, joint='curve')
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [900, 0], [900, 460], [0, 460]]), np.float32([(x * im.width, y * im.height) for x, y in quad])); v = cv2.warpPerspective(np.asarray(t), M, im.size, flags=cv2.INTER_AREA, borderMode=cv2.BORDER_CONSTANT, borderValue=(62, 34, 30, 0)); im.alpha_composite(Image.fromarray(v))
BOXT = ('TOO', 'LITTLE')
# where skin may be at all, when clothes or toys have its color: boxes or outlines in hundredths of the layer, made with the drawing under a grid
ONLY_SKIN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ten-years-skin.json')))
FRONT = {'zero-crawl': 0}
def undot(im):
    """the dots on Three's pajamas are nearly the color of skin: cream"""
    a = np.asarray(im).astype(np.float32).copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]; w = np.clip((g - 122) / 45, 0, 1) * (r > 200) * np.clip((27 - (g - b)) / 6, 0, 1) * (r - g > 8); a[..., :3] += w[..., None] * (np.float32([255, 244, 236]) - np.float32([250, 210, 203])); k = w > .6; a[k, :3] = np.maximum(a[k, :3], np.float32([250, 238, 229])); return Image.fromarray(a.clip(0, 255).astype(np.uint8))
def sheet():
    """the sheet with the 10 and Zero's bite, as it hangs on the wall: without tape or wall, in the pixels of src/paper.png, with its box there"""
    a = np.asarray(src('paper')).astype(int); S = a.shape[0] / 1000; Y, X = np.mgrid[:a.shape[0], :a.shape[1]]; m = (a[..., 0] > 205) & (a[..., 2] > 165) & (a[..., 0] - a[..., 2] < 62) & (X < 860 * S) & (X > 140 * S) & (Y > 235 * S) & (Y < 750 * S)
    l, k = N.label(N.binary_opening(m, iterations=3)); m = N.binary_fill_holes(l == 1 + int(np.argmax(N.sum(m, l, range(1, k + 1))))); c = Image.fromarray((m * 255).astype(np.uint8)); d = ImageDraw.Draw(c)
    for P in ([(153, 251), (230, 251), (230, 330), (153, 330)], [(770, 251), (847, 252), (848, 330), (770, 330)], [(153, 660), (230, 660), (230, 738), (152, 738)]): d.polygon([(x * S, y * S) for x, y in P], fill=255)
    m = N.binary_opening(np.asarray(c) > 0, iterations=6); tape = m & ((a[..., 0] - a[..., 2] > 62) | (a.sum(2) < 560)); tape = N.binary_dilation(tape, iterations=8) & m; o = a.astype(np.float32)
    f = (m & ~tape).astype(np.float32)[::8, ::8]; w = N.gaussian_filter(f, 9) + 1e-4; soft = np.dstack([N.gaussian_filter(o[::8, ::8, i] * f, 9) / w for i in range(3)]); soft = cv2.resize(soft.astype(np.float32), (a.shape[1], a.shape[0])); o[tape] = soft[tape]
    sd = N.distance_transform_edt(m) - N.distance_transform_edt(~m); ink = np.clip(9 - np.abs(sd - 2), 0, 1)[..., None]; o = o * (1 - ink) + np.float32(INK) * ink; im = Image.fromarray(np.dstack([o, np.clip(sd + 7.5, 0, 1) * 255]).clip(0, 255).astype(np.uint8)); im.alpha_composite(crayon(1750, 1330, TEN, 210), (1260, 1330)); b = im.getbbox(); return im.crop(b), b
def hold(im, b):
    """she holds the big sheet of the wall in front of her: the top edge lies in her hands"""
    a = np.asarray(im).copy(); top = 896; e = b[3] - b[1]; Y, X = np.mgrid[:im.height, :im.width]; c = a.astype(int); skin = (c[..., 0] - c[..., 2] > 42) & (c[..., 0] > 170) & (c[..., 0] - c[..., 1] > 34)
    hand = np.zeros(skin.shape, bool)
    for x0, x1 in ((112, 246), (434, 566)): z = np.zeros(skin.shape, bool); z[846:986, x0:x1] = 1; h = N.binary_fill_holes(N.binary_closing(skin & z, iterations=6)); l, k = N.label(h); hand |= N.binary_dilation(l == 1 + int(np.argmax(N.sum(h, l, range(1, k + 1)))), iterations=8) & z
    cut = np.zeros(skin.shape, bool); cut[900:] = 1; yy = np.arange(im.height); cut &= (X < np.interp(yy, [896, 925, 943, 960, 974], [121, 125, 128, 135, 141])[:, None]) | (X > np.interp(yy, [896, 925, 943, 960, 974], [558, 554, 551, 544, 538])[:, None]); hand &= ~cut
    fist = Image.fromarray(np.dstack([a[..., :3], (N.gaussian_filter(hand.astype(np.float32), .8) * 255 * (a[..., 3] > 0)).astype(np.uint8)]))
    d = ImageDraw.Draw(fist); [d.line(list(zip(v, (896, 925, 943, 960, 974))), fill=(*INK, 255), width=7, joint='curve') for v in ((123, 127, 130, 137, 143), (556, 552, 549, 542, 536))]
    # the jacket behind the old small sheet, down to the new one
    q = 3; P = lambda l: [(x * q, y * q) for x, y in l]; blue = (59, 86, 131); f = Image.new('RGBA', (im.width * q, im.height * q), (*blue, 0)); d = ImageDraw.Draw(f); d.polygon(P([(128, 685), (330, 711), (552, 685), (528, 860), (540, 960), (140, 960), (152, 860)]), fill=blue)
    for l, w, col in (([(152, 684), (153, 760), (158, 860)], 6, None), ([(528, 684), (527, 760), (522, 860)], 6, None), ([(333, 706), (334, 800), (334, 960)], 10, None), ([(345, 712), (347, 800), (347, 960)], 8, (236, 240, 248))): d.line(P(l), fill=col or tuple(int(v) for v in np.median(a[700:706, 180:260, :3].reshape(-1, 3), 0)) if col else (34, 30, 52), width=w * q, joint='curve')
    f = f.resize(im.size, Image.LANCZOS); old = (c[..., 0] > 205) & (c[..., 2] > 160) & (Y > 690) & (Y < 1130) & (X > 126) & (X < 556); l, k = N.label(old); old = N.binary_fill_holes(l == 1 + int(np.argmax(N.sum(old, l, range(1, k + 1))))); old = N.binary_dilation(old, iterations=16) & (Y > 684); k = Image.fromarray((old * 255).astype(np.uint8)); r = Image.fromarray(a); f.putalpha(ImageChops.multiply(k, f.getchannel('A'))); r.alpha_composite(f)
    s, _ = sheet(); w = round(2.25 * e); s = s.resize((w, round(s.height * w / s.width)), Image.LANCZOS); pad = max(0, (w - im.width) // 2 + 30); o = Image.new('RGBA', (im.width + 2 * pad, im.height)); o.alpha_composite(r, (pad, 0)); o.alpha_composite(s, (pad + (b[0] + b[2]) // 2 - w // 2, top)); o.alpha_composite(fist, (pad, 0)); return o, [b[0] + pad, b[1], b[2] + pad, b[3]]
def front(q, b, clip, d=0):
    """small bodies under long hair: all of the body below the chin lies in front of the hair, the neck doesn't. The layer and where its skin is, for kidTop"""
    w, h = q.size; a = np.asarray(q).copy(); asp = w / h; x0, y0, x1, y1 = b[0] / asp / 100 * w, b[1] / 100 * h, b[2] / asp / 100 * w, b[3] / 100 * h; Y, X = np.mgrid[:h, :w]; e = y1 - y0; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    far = ((X - cx) / (.56 * (x1 - x0))) ** 2 + ((Y - cy) / ((.6 + d) * e)) ** 2; a[..., 3] = (a[..., 3] * np.clip((far - 1) * .5 * e / 2, 0, 1) * (Y > y1 - .3 * e)).astype(np.uint8); path = []
    for t in clip.split(';'):
        P = [[float(v) for v in c.replace('%', '').split()] for c in t.split(',')]; mx, my = np.mean([c[0] for c in P]) / 100 * w, np.mean([c[1] for c in P]) / 100 * h
        if abs(mx - cx) > .3 * (x1 - x0) or my > y1 + .3 * e: path.append('M' + 'L'.join(f'{c[0] * asp:.2f} {c[1]:.2f}' for c in P) + 'Z')
    return Image.fromarray(a), ''.join(path) or 'M0 0Z'
def one(a):
    n, h = a; f, b, _ = dims(n); im = Image.open(f'{FIG}/{f}.png').convert('RGBA')
    if n == 'paper': im, b = hold(im, b)
    if n[:5] == 'three': im = undot(im)
    if n == 'one-moon':  # the tape on the box isn't skin
        a = np.asarray(im).astype(np.float32).copy(); y, x = np.mgrid[:im.height, :im.width]; k = N.gaussian_filter(((x < .4 * im.width) & (x > .2 * im.width) & (y > .8 * im.height) & (a[..., 2] > 125)).astype(np.float32), 1.5)[..., None]; a[..., :3] = a[..., :3] * (1 - k) + np.float32([206, 156, 104]) * k; im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    if n == 'one-moon': warp(im, BOXT, [(.575, .775), (.845, .68), (.845, .835), (.575, .935)])
    if n in PATCH: sew(im, b, *PATCH[n])
    t = f'{OUT}/.{n}.png'; im.save(t, compress_level=1); q, m, up = piece(t, max(60, h * U), big=1.2, reach=.3 if n == 'seven' else -.1, fingers=True, only=ONLY_SKIN.get(n)); os.remove(t)
    if n == 'zero':  # no skin shows but the face: the basket as it looks without a head in it (basket.py), and the blanket, the near rim and the outside lie in front of the hair
        d = round(max(60, h * U) * .04); B = im.getbbox(); lay = lambda p: p.crop(B).resize((q.width - 2 * d, q.height - 2 * d), Image.LANCZOS); bare = Image.open(f'{FIG}/zero-bare.png'); sew(bare, b, *PATCH[n]); q = Image.new('RGBA', q.size, (0, 0, 0, 0)); q.paste(lay(bare), (d, d)); k = Image.new('L', q.size); k.paste(lay(Image.open(f'{FIG}/zero-front.png')), (d, d)); up = q.copy(); up.putalpha(ImageChops.multiply(q.getchannel('A'), k)); m['clip'] = '0% 0%,0% 0%,0% 0%'; m['kidTop'] = 'M0 0Z'
    if n in FRONT: up, m['kidTop'] = front(q, m['kid'], m['clip'], FRONT[n])
    q.save(f'{OUT}/kid-{n}.webp', quality=90, method=4)
    if up: up.save(f'{OUT}/kid-{n}-top.webp', quality=90, method=4)
    return n, m
def src(n): return Image.open(f'{SRC}/{n}.png').convert('RGB')
def save(im, n, q=86): im.save(f'{OUT}/{n}.webp', quality=q, method=4); return n
sq = lambda im: im.resize((PX, PX), Image.LANCZOS)
def wide(n, top): im = src(n); h = im.width // 2; return im.crop((0, top, im.width, top + h)).resize((2 * PX, PX), Image.LANCZOS)
def tall(im):  # more wall above the closet, for the words
    a, b = round(.115 * PX), round(.235 * PX); o = Image.new('RGB', im.size); o.paste(im.crop((0, 0, 2 * PX, a)).resize((2 * PX, b), Image.LANCZOS), (0, 0)); o.paste(im.crop((0, a, 2 * PX, PX)).resize((2 * PX, PX - b), Image.LANCZOS), (0, b)); return o
def pic(n):
    if n == 'bedroom': save(tall(wide('room', 250)), n)
    elif n == 'bedroom-open':
        a = np.asarray(tall(wide('roomopen3', 250))).astype(np.float32); y = np.arange(PX)[:, None, None] / PX; k = np.clip((.36 - y) / .2, 0, 1); k = (k * k * (3 - 2 * k)) * .8; save(Image.fromarray((a * (1 - k) + np.float32([42, 62, 88]) * k).astype(np.uint8)), n)  # a calm ground for the words above the closet
    elif n == 'rug-wide': save(wide('rugwide-nolamp', 290), n)
    elif n == 'floor-ten':  # one board without a seam behind the words; the lines between the boards run through, the words stand between them
        a = np.asarray(wide('ten', 185)).copy(); k = PX / 750; m = np.zeros(a.shape[:2], np.uint8)
        for x0, y0, x1, y1 in [(205, 376, 226, 452)]: m[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)] = 255
        s = Image.fromarray(a).resize((1500, 750), Image.LANCZOS); f = cv2.inpaint(np.asarray(s), np.asarray(Image.fromarray(m).resize((1500, 750))), 4, cv2.INPAINT_TELEA); f = np.asarray(Image.fromarray(f).resize((2 * PX, PX), Image.LANCZOS)); w = cv2.GaussianBlur(m, (0, 0), 1.2 * k)[..., None] / 255.; save(Image.fromarray((a * (1 - w) + f * w).astype(np.uint8)), n)
    elif n == 'cover': save(sq(src('closet')), n)
    elif n == 'front':  # the cover: the doors end a little higher, so that everybody has floor under their feet
        im = sq(src('closet')); o = Image.new('RGB', im.size); a = [0, .27, .88, 1]; z = [0, .285, .815, 1]
        for i in range(3): t, e = round(z[i] * PX), round(z[i + 1] * PX); o.paste(im.resize((PX, e - t), Image.LANCZOS, (0, a[i] * PX, PX, a[i + 1] * PX)), (0, t))
        save(o, n)
    elif n == 'rug': save(sq(src('rug-nolamp')), n)
    elif n == 'wall': save(sq(src('wall')), n)
    elif n == 'wall-wide': a = np.asarray(src('wall').resize((2 * PX, PX), Image.LANCZOS)).astype(np.float32); y = np.arange(PX)[:, None, None] / PX; k = np.clip((.62 - y) / .15, 0, 1) * .6; save(Image.fromarray((a * (1 - k) + np.float32([52, 70, 104]) * k).astype(np.uint8)), n)
    elif n == 'label': save(sq(src('label2')), n)
    elif n == 'closet': im = src('roomopen'); save(sq(im.crop((im.width - im.height - 120, 0, im.width - 120, im.height))), n)
    elif n == 'paper':  # the sheet, as large beside One and Zero as in the child's hands on the next page
        a = np.asarray(src('paper')).astype(np.float32); Z = a.shape[0]; S = Z / 1000; z = a[:round(790 * S)].copy(); g = np.asarray(Image.fromarray(z.astype(np.uint8)).resize((250, 198), Image.BOX)).astype(np.float32); h = np.zeros(g.shape[:2], bool); h[55:193, 30:222] = 1
        for i in range(3):
            v = g[..., i]; v[h] = np.interp(np.where(h)[1], [29, 222], [v[60:190, 28].mean(), v[60:190, 223].mean()])
            for _ in range(6000): t = (np.roll(v, 1, 0) + np.roll(v, -1, 0) + np.roll(v, 1, 1) + np.roll(v, -1, 1)) / 4; v[h] = t[h]
        k = cv2.GaussianBlur(cv2.resize(h.astype(np.float32), (Z, len(z))), (0, 0), 12)[..., None]; k = np.clip(k * 2, 0, 1); k[round(778 * S):] = 0; z = z * (1 - k) + cv2.resize(g, (Z, len(z)), interpolation=cv2.INTER_CUBIC) * k; a[:len(z)] = z; im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA'); s, b = sheet(); f = .56; w, h = round(s.width * f), round(s.height * f); s = s.resize((w, h), Image.LANCZOS); x, y = round(460 * S - (435 * S - b[0]) * f), round(665 * S - (650 * S - b[1]) * f)
        sh = Image.new('L', im.size); sh.paste(s.getchannel('A'), (x + 22, y + 26)); sh = sh.filter(ImageFilter.GaussianBlur(9)).point(lambda v: v * .38); im.paste((28, 36, 62), (0, 0), sh); im.alpha_composite(s, (x, y)); T = src('paper').convert('RGBA')
        for cx, cy, dx, dy in ((166, 264, 0, 0), (836, 263, 1, 0), (166, 726, 0, 1)):  # the tape, as large as it was
            t = T.crop((round((cx - 40) * S), round((cy - 40) * S), round((cx + 40) * S), round((cy + 40) * S))); k = Image.new('L', t.size); r = 1 if dx == 1 or dy == 1 else -1; u = ImageDraw.Draw(k); c = t.width / 2; L, W = 39 * S, 11.5 * S; q = .7071; A = [(-L, -W), (L, -W), (L, W), (-L, W)]; u.polygon([(c + (p * q - v * q * r), c + (p * q * r + v * q)) for p, v in A], fill=235); t.putalpha(k); t = t.resize((round(t.width * .8),) * 2, Image.LANCZOS); im.alpha_composite(t, (x + w * dx - t.width // 2 + round((14, -14)[dx] * S * .5), y + h * dy - t.height // 2 + round((14, -14)[dy] * S * .5)))
        save(sq(im.convert('RGB')), n)
    elif n == 'back': im = src('back').convert('RGBA'); im.alpha_composite(Image.open(f'{FIG}/boots.png').resize((470, 397), Image.LANCZOS), (1400, 3260)); save(sq(im.convert('RGB')), n)
    elif n == 'morning':
        im = src('morning2'); im = im.crop((0, 474, im.width, im.height)).resize(im.size, Image.LANCZOS); S = Image.new('L', im.size)
        for i, f in enumerate(['zero', 'one', 'two-bunny', 'three', 'four', 'five', 'six', 'seven', 'eight', 'stand']):  # ten shadows, small to tall, on the sunny wall
            p = Image.open(f'{FIG}/{f}.png').getchannel('A'); h = [440, 470, 560, 630, 700, 770, 840, 910, 980, 1050][i]; p = p.resize((round(p.width * h / p.height), h), Image.LANCZOS); x = [720, 925, 1135, 1345, 1565, 1785, 2010, 2235, 2960, 3190][i]; S.paste(255, (x - p.width // 2, 2955 - h), p)
        S = np.asarray(S.filter(ImageFilter.GaussianBlur(12))).astype(np.float32) / 255 * .46; a = np.asarray(im).astype(np.float32); S[2945:] = 0; im = Image.fromarray((a * (1 - S[..., None]) + np.float32([70, 92, 150]) * S[..., None]).astype(np.uint8)); save(sq(im), n)
    elif n == 'p-beach':  # she jumps here: her shadow lies on the sand
        a = np.asarray(sq(src(n))).astype(np.float32); y, x = np.mgrid[:PX, :PX] / PX; k = np.clip(1.15 - np.hypot((x - .5) / .17, (y - .945) / .03), 0, 1)[..., None] * .42; save(Image.fromarray((a * (1 - k) + np.float32([92, 62, 60]) * k).astype(np.uint8)), n)
    elif n[:2] == 'p-': save(sq(src(n)), n)
    elif n[:2] == 'g-': Image.new('RGB', (PX, PX), {'g-cream': (252, 242, 220), 'g-red': (249, 207, 197), 'g-blue': (193, 217, 240), 'g-orange': (252, 214, 166)}[n]).save(f'{OUT}/{n}.webp', quality=80)
    elif n == 'shade': w = round(44 * U); y, x = np.mgrid[:w // 4, :w]; d = np.hypot((x - w / 2) / (w / 2), (y - w / 8) / (w / 8)); save(Image.fromarray(np.dstack([np.full((w // 4, w, 3), (44, 22, 24)), np.clip(1 - d, 0, 1) ** 1.1 * 165]).astype(np.uint8)), n)
    elif n in ('t-box', 't-box-x', 't-box-o'): im = Image.open(f'{FIG}/box.png'); n == 't-box-o' or warp(im, BOXT, [(.54, .70), (.84, .585), (.84, .775), (.54, .905)], n != 't-box'); save(im.resize((round(43 * U), round(im.height * 43 * U / im.width)), Image.LANCZOS), n, 90)
    else: k = {'t-boots': ('boots', 30), 't-moon': ('moon', 24)}.get(n) or (n.split('-')[1], 34); im = Image.open(f'{FIG}/{k[0]}.png'); im = im.crop(im.getbbox()); save(im.resize((round(k[1] * U), round(im.height * k[1] * U / im.width)), Image.LANCZOS), n, 90)
    return n
PICS = 'front bedroom bedroom-open rug-wide floor-ten cover rug wall wall-wide label closet paper back morning p-pool p-camp p-kitchen p-park p-stage p-yard p-night p-goal p-library p-garage p-train p-hill p-beach g-cream g-red g-blue g-orange shade t-box t-box-x t-box-o t-boots t-moon toy-bunny toy-bear toy-dog'.split()
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex: list(ex.map(pic, [n for n in PICS if not ONLY or n in ONLY]))
    need = poses(); todo = [(n, h) for n, h in need.items() if not ONLY or n in ONLY]; old = json.load(open(f'{OUT}/kidp.json')) if os.path.exists(f'{OUT}/kidp.json') else {}
    with ProcessPoolExecutor(4) as ex:
        for n, m in ex.map(one, todo): old[n] = m
    json.dump(old, open(f'{OUT}/kidp.json', 'w')); print(len(old), 'poses')
    sc = {}
    for k, v in LAY.items():
        sc[k] = []
        for t in v:
            p = t.split(' ')
            if p[0][0] == '@': n = p[0][1:]; e, _, tail = p[3].partition('!'); sc[k].append(f"kid-{n} {p[1]} {p[2]} {H(n.replace('{Toy}', 'bunny'), float(e)):.1f}{' ' + p[4] if len(p) > 4 else ''}{'!' + tail if tail else ''}")
            else: sc[k].append(t)
    json.dump(sc, open(f'{OUT}/lay.json', 'w'), indent=1)
