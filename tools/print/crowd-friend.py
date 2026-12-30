# the small rabbit beside the child in And the Crowd Goes Wild (page 13), with the piece that makes the child's pool of light wide enough for both
# python3 crowd-friend.py <friend-2-cut.png> <stadium-dark.webp, print size> <out.png>; prints the tag for `Pal` in site.js
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
U = 26.25; X, Y, W, H = 142, 62, 21, 24; B = lambda v: round(v * U); box = (B(X), B(Y), B(X) + B(W), B(Y) + B(H))
page = Image.open(sys.argv[2]).convert('RGB').crop(box); a = np.asarray(page).astype(int)
def pool(shapes):
    e = Image.new('L', page.size, 0); d = ImageDraw.Draw(e)
    for x, y, w, h in shapes: d.ellipse([(x - w / 2 - X) * U, (y - h / 2 - Y) * U, (x + w / 2 - X) * U, (y + h / 2 - Y) * U], fill=128)
    return e
soft = lambda e: np.asarray(e.filter(ImageFilter.GaussianBlur(U * .8))).astype(np.float32) / 255
was = (139, 80.5, 30, 8); old = soft(pool([was])); wide = pool([was, (149.6, 79.6, 19.5, 7.6)])
# not onto the fence and the seats
ImageDraw.Draw(wide).polygon([((x - X) * U, (y - Y) * U) for x, y in ((151.5, 83.6), (155.3, 81), (159.5, 79), (163, 76), (163, 90), (151.5, 90))], fill=0)
new = np.maximum(soft(wide), old); add = (new - old) / (1 - old)
# not onto the child: its trousers, shoes and sleeves
sat = a.max(2) - a.min(2); kid = ((a[..., 2] > 110) & (sat > 62)) | (a.min(2) > 205) | ((a[..., 0] > 150) & (sat > 90)); kid[:, B(150.6 - X):] = False
kid = np.asarray(Image.fromarray((kid * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.5))) / 255; add *= 1 - kid
o = Image.new('RGBA', page.size, (226, 238, 246, 0)); o.putalpha(Image.fromarray((add * 255).round().astype(np.uint8)))
r = Image.open(sys.argv[1]).convert('RGBA'); r = r.crop(r.getbbox()); h = B(16); r = r.resize((round(r.width * h / r.height), h), Image.LANCZOS); t = np.asarray(r).astype(np.float32); t[..., :3] *= (.78, .84, .95); r = Image.fromarray(t.clip(0, 255).astype(np.uint8))
x, y = B(146.6 - X), B(81.2 - Y) - h; s = Image.new('L', o.size, 0); ImageDraw.Draw(s).ellipse((x + 10, B(79.6 - Y), x + r.width + 6, B(81.9 - Y)), fill=135); g = Image.new('RGBA', o.size, (10, 22, 44, 0)); g.putalpha(s.filter(ImageFilter.GaussianBlur(U * .45))); o.alpha_composite(g); o.alpha_composite(r, (x, y))
o.save(sys.argv[3]); page.paste(o, (0, 0), o); page.save('/tmp/z/pal.png'); print(f't-friend {X} {Y + H} {W} {H}', o.size, 'rabbit ends at', 146.6 + r.width / U)
