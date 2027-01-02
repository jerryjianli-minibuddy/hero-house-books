"""The child in a drawing, ready for the family's own head. A drawing with a blank white egg for a head becomes a page picture without the egg, and with holes where the skin is: the page puts the color of the child's own skin behind it and the cut-out head on top (kidSkin and kidHead in assets/site.js).

    python3 kid.py <drawing without the child.png> <the same drawing with the child.png> <out.png> <x,y in the egg, in parts of the picture>

Both drawings must be the same apart from the child. Prints where the egg was, as kid:[left, top, right, bottom] in hundredths of the page, for gifts.js."""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as N

def kid(o, k, seed, skin=None):
    """o, k: the drawing without and with the child, uint8 RGB, same size. Returns RGBA and the egg's box in parts of the picture"""
    H, W = k.shape[:2]; u = H / 1408; f = k.astype(np.float32); r = lambda v: max(1, round(v * u))
    lab, _ = N.label((f.min(2) > 236) & (np.ptp(f, 2) < 16)); egg = N.binary_fill_holes(lab == lab[round(seed[1] * H), round(seed[0] * W)]) if lab[round(seed[1] * H), round(seed[0] * W)] else None
    if egg is None: raise SystemExit('no white egg at ' + str(seed))
    egg = N.binary_opening(egg, iterations=r(3)); ys, xs = np.where(egg); box = [xs.min(), ys.min(), xs.max() + 1, ys.max() + 1]
    # skin: flat light peach, only where the child is
    new = N.binary_dilation(np.abs(f - o).max(2) > 14, iterations=r(2)); lab, _ = N.label(new); new = lab == lab[(ys.min() + ys.max()) // 2, (xs.min() + xs.max()) // 2]
    peach = new & ~egg & (f[..., 0] > 215) & (f[..., 0] - f[..., 2] > 32) & (f[..., 0] - f[..., 2] < 125) & (f[..., 0] - f[..., 1] > 18) & (f[..., 0] - f[..., 1] < 75) & (f[..., 1] - f[..., 2] < 41)
    lab, n = N.label(N.binary_opening(peach, iterations=r(1))); size = N.sum(peach, lab, range(n + 1)); keep = np.isin(lab, [i for i in range(1, n + 1) if size[i] > 20 * u * u])
    tone = np.median(f[keep], 0) if keep.any() else np.array([250, 205, 175], np.float32)  # a baby in a blanket shows no skin
    keep &= np.abs(f - tone).max(2) < 60
    gb = f[..., 1] - f[..., 2]; keep &= (gb < tone[1] - tone[2] + 7) & (f[..., 0] - f[..., 1] > .62 * (tone[0] - tone[1]))  # wood, noodles and straw are yellower than skin: a spoon in the hand keeps its color
    # the shadow on the skin (at a cuff, under the chin) is redder and darker than the skin itself: it becomes a shadow on whatever color comes behind
    rg = f[..., 0] - f[..., 1]; shade = new & ~egg & ~keep & (f[..., 0] > 175) & (rg > 38) & (rg < 104) & (gb > 0) & (gb < tone[1] - tone[2] + 7) & (f.sum(2) < tone.sum() - 8); shade |= new & ~egg & ~keep & (f[..., 0] > 225) & (rg > 50) & (rg < 110) & (gb > 0) & (gb < tone[1] - tone[2] + 24); shade = N.binary_opening(shade, iterations=1); near_ = N.binary_dilation(keep, iterations=r(4)); m_ = (box[0] + box[2]) // 2; near_[box[3]:box[3] + r(70), m_ - r(70):m_ + r(70)] = True; shade = N.binary_propagation(near_ & shade, mask=shade) if keep.any() else shade & False; shade |= N.binary_closing(keep | shade, iterations=r(2)) & new & ~egg & ~keep & (f[..., 0] > 200) & (rg > 14) & (gb > 0) & (gb < tone[1] - tone[2] + 7)
    # everything between the skin and the ink lines around it is a mix of the two; the darkest it gets there is the ink
    ink = np.array([58, 30, 48], np.float32); d = ink - tone; near = N.binary_dilation(keep, iterations=r(4)); a = ((f - tone) @ d / (d @ d)).clip(0, 1)
    off = np.abs(f - (tone + a[..., None] * d)).max(2); yellow = gb > np.maximum(tone[1] - tone[2] + 8, .95 * rg + 6); mix = near & (off < 34) & ~yellow | keep; a = np.where(a < .05, 0, a)
    dark = ((tone.sum() - f.sum(2)) / (tone.sum() - ink.sum())).clip(0, 1); a = np.where(shade, dark, a); mix |= shade
    # a fingertip cut off from the rest of the hand by its lines is still skin
    lab, n = N.label(new & ~egg & ~mix & (f[..., 0] > 225) & (rg > 14) & (rg < 110) & (gb > 0) & (gb < tone[1] - tone[2] + 14)); size = N.sum(lab > 0, lab, range(n + 1)); by = N.binary_dilation(mix, iterations=r(9)); part = N.sum(by, lab, range(n + 1)) / np.maximum(1, size); tip = np.isin(lab, [i for i in range(1, n + 1) if size[i] < 900 * u * u and part[i] > .5]); a = np.where(tip, dark, a); mix |= tip
    # light specks left over between skin and line would shine on a dark hand
    lab, n = N.label(new & ~egg & ~mix & (f.sum(2) > 330)); size = N.sum(lab > 0, lab, range(n + 1)); by = N.binary_dilation(mix, iterations=r(2)); part = N.sum(by, lab, range(n + 1)) / np.maximum(1, size); speck = np.isin(lab, [i for i in range(1, n + 1) if size[i] < 90 * u * u and part[i] > .8]); a = np.where(speck, dark, a); mix |= speck
    out = np.dstack([f, np.full((H, W), 255, np.float32)]); out[mix, :3] = ink; out[mix, 3] = a[mix] * 255
    # the egg goes, with its line: what was behind it comes back
    ring = N.binary_dilation(egg, iterations=max(r(9), round(.045 * (box[3] - box[1])))); low = box[3] + r(10); round_ = N.gaussian_filter(ring.astype(np.float32), 5 * u); ring = round_ > .5; ring[low:] = False; soft = N.gaussian_filter(ring.astype(np.float32), .7 * u)[..., None]
    back = np.dstack([o.astype(np.float32), np.full((H, W), 255, np.float32)]); out = np.where(soft > .5, back, out)
    # where the egg covered a raised sleeve or a shoulder, its ink line went with it: it is drawn again along that edge, not at the collar
    gone_ = soft[..., 0] > .5; sd = (.5 - round_) * 12.5 * u; Y, X = np.mgrid[:H, :W]; side = ((np.abs(X - (box[0] + box[2]) / 2) / (box[2] - box[0]) - .17) / .07).clip(0, 1)
    body = N.binary_opening(new & ~egg & ~mix & ~gone_ & (f.sum(2) > 170), iterations=r(3)); pen = np.where(N.binary_dilation(body, iterations=r(6)) & (Y < low), (3 * u + .5 - np.abs(sd - .5 * u)).clip(0, 1), 0); lab, n = N.label(pen > .3); size = N.sum(lab > 0, lab, range(n + 1)); pen[np.isin(lab, [i for i in range(1, n + 1) if size[i] < 420 * u * u])] = 0; pen = (N.gaussian_filter(pen, .7 * u) * side)[..., None]; out[..., :3] = out[..., :3] * (1 - pen) + ink * pen; out[..., 3:] = np.maximum(out[..., 3:], pen * 255)
    # the neck goes on up, under the chin that will be there
    mid = (box[0] + box[2]) // 2; row = min(H - 1, low + r(1)); span = slice(mid - r(60), mid + r(60)); c = out[row, span]; hole = np.where(c[:, 3] < 128)[0]
    if len(hole):
        x0, x1 = span.start + hole[0] - r(5), span.start + hole[-1] + r(6); out[row - r(34):row, x0:x1] = out[row, x0:x1]
    return out.clip(0, 255).astype(np.uint8), [*(float(v) for v in (box[0] / W, box[1] / H, box[2] / W, box[3] / H))], tone

def hands(im, o, k, b, air=None, deep=.9, reach=-.1):
    """Hands that are up beside the head belong in front of big hair. im, b: what kid() gave. Returns the layer (only the arms, RGBA) and their shape as an SVG path in hundredths of the page, for kidTop in gifts.js: the skin color lies in that shape. None when no hand is up. air = where nothing is drawn at all: the inside of a strap that hangs from a hand stays open. deep = how far below the chin the layer may reach, in heads: less where the child stands behind a frame. reach = how far below the chin a hand may end and still lie in front of long hair: .3 for a spoon held up at the chest"""
    H, W = k.shape[:2]; u = H / 1408; x0, y0, x1, y1 = b[0] * W, b[1] * H, b[2] * W, b[3] * H; e = y1 - y0; r = lambda v: max(1, round(v * u))
    d = N.binary_opening(np.abs(k.astype(int) - o).max(2) > 14, iterations=r(1)); lab, _ = N.label(N.binary_dilation(d, iterations=r(2))); d = N.binary_fill_holes(d & (lab == lab[round((y0 + y1) / 2), round((x0 + x1) / 2)]))
    if air is not None: lab, n = N.label(d & air); size = N.sum(lab > 0, lab, range(n + 1)); inner = np.isin(lab, [i for i in range(1, n + 1) if size[i] > 120 * u * u and not (N.binary_dilation(lab == i, iterations=2) & ~d).any()]); d &= ~N.binary_dilation(inner, iterations=r(1))
    # the arm down to the shoulder, all of it outside the face: hair falls behind it, and ends at its line, never at a straight cut
    Y, X = np.mgrid[:H, :W]; g = .06 * e; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; w = x1 - x0; face = ((X - cx) / (.56 * w)) ** 2 + ((Y - cy) / (.57 * e)) ** 2 < 1
    m = d & ~face & (np.abs(X - cx) > .24 * w) & (Y < y1 + deep * e) & (Y > y0 - .3 * e)
    up = d & (Y < y1 + max(.34, reach + .3) * e) & ((X < x0 - g) | (X > x1 + g)) & (Y > y0 - .3 * e); hu, nu = N.label(up); lift = np.zeros_like(up)  # the hands themselves: only the side where one is up
    for i in range(1, nu + 1):
        c = hu == i
        if np.where(c)[0].min() <= y1 + reach * e and c.sum() >= 200 * u * u: lift |= c
    lab, n = N.label(m); keep = np.zeros_like(m); path = []
    import cv2
    for i in range(1, n + 1):
        c = lab == i; ys = np.where(c)[0]
        if not (c & lift).any(): continue
        keep |= c; t = N.binary_erosion(c, iterations=r(2)) & ~N.binary_dilation(d & ~c & ~face & (Y > y1), iterations=r(9)); t = t if t.any() else N.binary_erosion(c, iterations=r(2)); l, m2 = N.label(t); t = l == 1 + int(np.argmax(N.sum(t, l, range(1, m2 + 1)))); part, tree = cv2.findContours(t.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)  # a hole runs the other way round, so it stays open
        for v, w4 in zip(part, tree[0]):
            if w4[3] >= 0 and cv2.contourArea(v) < 100 * u * u: continue
            q = cv2.approxPolyDP(v, 1.5 * u, True)[:, 0]; path.append('M' + 'L'.join(f'{x / H * 100:.2f} {y / H * 100:.2f}' for x, y in q) + 'Z')
    if not path: return None
    top = im.copy(); top[..., 3] = (top[..., 3] * N.gaussian_filter(keep.astype(np.float32), .6 * u)).astype(np.uint8); return top, ''.join(path)

def close(im, k):
    """tiny holes far from every hand and foot aren't skin: a light wall behind an outline can look like it. They get the picture back"""
    lab, n = N.label(im[..., 3] < 250)
    if n < 2: return
    size = N.sum(lab > 0, lab, range(1, n + 1)); near = N.distance_transform_edt(~np.isin(lab, 1 + np.where(size > size.max() * .05)[0])) < im.shape[0] * .03
    for i, q in enumerate(N.find_objects(lab)):
        m = lab[q] == i + 1
        if size[i] <= size.max() * .05 and not (near[q] & m).any(): im[q][m] = np.concatenate([k[q][m], np.full((m.sum(), 1), 255)], 1)

def lay(page, pose, x, y, h, rim=0, flip=False, big=1.18, deep=.9, dx=0, reach=-.1):
    """a cut-out pose on a finished page (RGBA image): x = the middle of the egg, y = the soles, h = how tall, all in pixels. rim = a white sticker edge around the body only: the cut-out head brings its own paper edge.
    Returns the page with the holes, {kid, kidTop} for gifts.js and the layer with the raised hands, or None. big = how much larger than the egg the head is; dx = the head this much further right than the egg, in egg widths, where the drawn collar isn't under it"""
    c = Image.open(pose).convert('RGBA'); c = c.crop(c.getbbox()); PW, PH = page.size
    if flip: c = c.transpose(Image.FLIP_LEFT_RIGHT)
    H = round(h); c = c.resize((round(c.width * H / c.height), H), Image.LANCZOS); a = np.asarray(c).astype(int)
    lab, n = N.label((a[..., :3].min(2) > 236) & (np.ptp(a[..., :3], 2) < 14) & (a[..., 3] > 250)); egg = N.binary_fill_holes(lab == 1 + int(np.argmax(N.sum(lab > 0, lab, range(1, n + 1))))); ys, xs = np.where(egg)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; left, top = round(x - cx), round(y) - H; put = lambda im, v: im.alpha_composite(v, (max(0, left), max(0, top)), (max(0, -left), max(0, -top)))
    plain = page.convert('RGBA')
    if rim:
        full = Image.new('RGBA', page.size); put(full, c); shape = np.asarray(full)[..., 3] > 128; r = max(1, round(rim * 1.9)); e = Image.new('L', page.size); e.paste(Image.fromarray((N.binary_dilation(np.pad(egg, r), iterations=r) * 255).astype(np.uint8)), (left - r, top - r))
        d = N.distance_transform_edt(~(shape & ~(np.asarray(e) > 0))); gap, n_ = N.label(d > rim); size = N.sum(gap > 0, gap, range(n_ + 1)); d[np.isin(gap, [i for i in range(1, n_ + 1) if size[i] < 12 * rim * rim])] = 0  # no slits of the page inside the white edge
        plain.paste(Image.new('RGBA', page.size, '#ffffff'), (0, 0), Image.fromarray((np.clip(rim + .5 - d, 0, 1) * 255).astype(np.uint8)))
    withit = plain.copy(); put(withit, c); o, k = (np.asarray(v.convert('RGB')) for v in (plain, withit))
    im, b, t = kid(o, k, ((left + cx) / PW, (top + cy) / PH)); w = PW / PH; close(im, k); up = hands(im, o, k, b, deep=deep, reach=reach) if deep else None; b = [v + dx * (b[2] - b[0]) if i % 2 == 0 else v for i, v in enumerate(b)]; meta = dict(kid=[round(v * 100 * (w if i % 2 == 0 else 1), 2) for i, v in enumerate(b)] + [big])
    if up: meta['kidTop'] = up[1]
    return Image.fromarray(im), meta, up and Image.fromarray(up[0])

def every_finger(q, im, f, gone, b, only=None):
    """test each figure on flat brown: every finger and toe must turn brown, nothing in the clothes may. q, im: the layer and what kid() gave, f: the figure as drawn. A finger behind its own ink line joins the hand beside it. only = where skin may be at all, boxes (x0, y0, x1, y1) or outlines in hundredths of the layer, for clothes, toys and wood in the color of skin; the neck always counts"""
    h, w = gone.shape; Y, X = np.mgrid[:h, :w]; c = f[..., :3]; r = lambda v: max(1, round(v * h / 1408)); x0, y0, x1, y1 = b[0] * w, b[1] * h, b[2] * w, b[3] * h; e = y1 - y0
    head = (X > x0 - .12 * (x1 - x0)) & (X < x1 + .12 * (x1 - x0)) & (Y < y1 + .06 * e); neck = (np.abs(X - (x0 + x1) / 2) < .34 * (x1 - x0)) & (Y < y1 + .5 * e); ok = np.ones((h, w), bool)
    sure = np.zeros((h, w), bool)
    if only:
        neck = (np.abs(X - (x0 + x1) / 2) < .21 * (x1 - x0)) & (Y < y1 + .1 * e); ok = neck.copy(); head = ((X - (x0 + x1) / 2) / (.53 * (x1 - x0))) ** 2 + ((Y - (y0 + y1) / 2) / (.53 * e)) ** 2 < 1
        from PIL import ImageDraw
        m = Image.new('L', (w, h)); d = ImageDraw.Draw(m)
        if isinstance(only, dict):  # {"neck": [...], "skin": [...]}: the neck has its own outline
            if 'neck' in only: ok[:] = False
            all_skin = only.get('all', []); only = only.get('neck', []) + only['skin'] + all_skin  # "all": skin whatever its light: the lit fingertip, a hand in the beam
            n = Image.new('L', (w, h)); [ImageDraw.Draw(n).polygon([(x * w / 100, y * h / 100) for x, y in a], fill=255) for a in all_skin]; sure = np.asarray(n) > 0
        for a in only: d.polygon([(x * w / 100, y * h / 100) for x, y in (a if isinstance(a[0], (list, tuple)) else [(a[0], a[1]), (a[2], a[1]), (a[2], a[3]), (a[0], a[3])])], fill=255)
        ok |= np.asarray(m) > 0
        pale = (c.sum(2) > 330) & (f[..., 3] > 250); lab, n = N.label(ok & pale & ~neck & ~head); out = N.binary_dilation(~ok & pale, iterations=2); size = N.sum(lab > 0, lab, range(n + 1)); hit = N.sum(out, lab, range(n + 1))
        ok &= ~np.isin(lab, [i for i in range(1, n + 1) if size[i] < .0015 * h * h and hit[i] > .04 * size[i]])  # the outline cut a corner off something beside the hand: that corner isn't skin
        back = ~ok & ~head & ~gone; q[back] = f[back].astype(np.uint8); im[back, 3] = 255
    skin = (im[..., 3] < 235) & ~gone; tone = np.median(c[skin & (f[..., 3] > 250) & (c[..., 0] > 215)], 0) if (skin & (f[..., 3] > 250) & (c[..., 0] > 215)).any() else None
    if tone is None: return q, im
    ink = np.array([58, 30, 48], np.float32); sure = sure & (f[..., 3] > 250) & ~skin; rg, gb = c[..., 0] - c[..., 1], c[..., 1] - c[..., 2]; left = ok & ~head & ~skin & (f[..., 3] > 250) & (c[..., 0] > 172) & (rg > 12) & (rg < 92) & (gb > -4) & (gb < 50) & (gb < rg * 1.15 + 6)
    left = N.binary_opening(left, iterations=1); more = np.zeros((h, w), bool)
    for _ in range(3):  # from finger to finger
        lab, n = N.label(left & ~more); by = N.binary_dilation(skin | more, iterations=r(10)); size = N.sum(lab > 0, lab, range(n + 1)); hit = N.sum(by, lab, range(n + 1)); more |= np.isin(lab, [i for i in range(1, n + 1) if hit[i] > 0 and size[i] < .012 * h * h])
    near = N.binary_dilation(more, iterations=r(4)) & ~skin & (f[..., 3] > 250) & ok & ~head; near &= (rg < 110) & (gb < 50) & (gb > -30) | more; dark = ((tone.sum() - c.sum(2)) / (tone.sum() - ink.sum())).clip(0, 1); dark = np.where(dark < .05, 0, dark)
    near |= sure & ((rg > 12) & (gb < 62) | (c.sum(2) < 300)); q[near, :3] = ink; q[near, 3] = (dark[near] * 255).astype(np.uint8); im[near, 3] = q[near, 3]; return q, im

def piece(pose, H, big=1.18, flip=False, recolor=None, reach=-.1, only=None, fingers=False):
    """a pose as a loose layer, H pixels tall, for books whose pages are put together from layers: `on:["kid-wave 45 65 30"]` = the middle of the egg, the soles, how tall. Returns the picture, its numbers for gifts.js ({asp, kid, clip, kidTop}) and the layer with the raised hands, or None.
    clip = where the skin is, as CSS polygons with ; in between: the color lies only there, the rest of the box stays see-through"""
    import cv2
    c = Image.open(pose).convert('RGBA'); c = c.crop(c.getbbox())
    if recolor: c = recolor(c)
    if flip: c = c.transpose(Image.FLIP_LEFT_RIGHT)
    c = c.resize((round(c.width * H / c.height), round(H)), Image.LANCZOS); m = round(H * .04); page = Image.new('RGBA', (c.width + 2 * m, c.height + 2 * m), (150, 205, 175, 255)); w, h = page.size; full = Image.new('RGBA', page.size); full.alpha_composite(c, (m, m))
    a = np.asarray(c).astype(int); lab, n = N.label((a[..., :3].min(2) > 236) & (np.ptp(a[..., :3], 2) < 14) & (a[..., 3] > 250)); egg = lab == 1 + int(np.argmax(N.sum(lab > 0, lab, range(1, n + 1)))); ys, xs = np.where(egg); seed = ((xs.min() + xs.max()) / 2 + m, (ys.min() + ys.max()) / 2 + m)
    withit = page.copy(); withit.alpha_composite(full); o, k = (np.asarray(v.convert('RGB')) for v in (page, withit)); im, b, _ = kid(o, k, (seed[0] / w, seed[1] / h)); f = np.asarray(full).astype(np.float32)
    gone = (np.abs(im[..., :3].astype(int) - o).max(2) < 3) & (im[..., 3] == 255); same = (np.abs(im[..., :3].astype(int) - k).max(2) < 2) & (im[..., 3] == 255); q = im.astype(np.float32).copy(); q[same, :3] = f[same, :3]; neck = ~same & ~gone & (f[..., 3] < 250) & (np.arange(h)[:, None] < b[3] * h + .05 * H); q[..., 3] *= np.where(gone, 0, np.where(neck, 1, f[..., 3] / 255)); q = q.astype(np.uint8)
    if only or fingers: q, im = every_finger(q, im, f, gone, b, only)
    skin = N.binary_opening((im[..., 3] < 235) & ~gone, iterations=1); skin = N.binary_dilation(skin, iterations=max(1, round(H / 400))); poly = []  # a little into the line around each finger, so that thin fingers join and none is left out
    for t in cv2.findContours(skin.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
        if cv2.contourArea(t) > H * H / 50000: poly.append(cv2.approxPolyDP(t, H / 900, True)[:, 0] + .5)
    poly = poly or [np.zeros((3, 2))]
    if fingers:  # a see-through dot outside the skin would show the room behind: it stays as drawn
        lit = np.zeros((h, w), np.uint8); cv2.fillPoly(lit, [np.round(t).astype(np.int32) for t in poly], 1); dot = (lit == 0) & ~gone & (im[..., 3] < 255) & (f[..., 3] > 250) & (np.arange(h)[:, None] > b[3] * h + .03 * H); q[dot] = f[dot].astype(np.uint8)
    asp = w / h; meta = dict(asp=round(asp, 4), kid=[round(100 * b[0] * asp, 2), round(100 * b[1], 2), round(100 * b[2] * asp, 2), round(100 * b[3], 2), big], foot=round(100 * m / h, 2), clip=';'.join(','.join(f'{100 * x / w:.1f}% {100 * y / h:.1f}%' for x, y in t) for t in poly))
    up = hands(q, o, k, b, np.asarray(full)[..., 3] < 8, reach=reach)
    if up: meta['kidTop'] = up[1]
    return Image.fromarray(q), meta, up and Image.fromarray(up[0])

def shirt(im, color):
    """the big child's green T-shirt in another color: every step of its shading stays"""
    a = np.asarray(im.convert('RGBA')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; k = np.clip((g - np.maximum(r, b) - 6) / 30, 0, 1); base = np.median(a[(g - np.maximum(r, b) > 45) & (a[..., 3] > 250)][:, :3], 0)
    v = a[..., :3].sum(-1) / base.sum(); c = np.array(color, np.float32); t = np.where(v[..., None] <= 1, c * v[..., None], c + (255 - c) * np.clip(v[..., None] - 1, 0, 1)); a[..., :3] = a[..., :3] * (1 - k[..., None]) + t * k[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def lines(kids, name='kids'):
    """for gifts.js: kids:{picture: {kid, kidTop}}, and the back cover apart"""
    one = lambda v: '{' + ', '.join(f'{k}:' + (json.dumps(x) if k in ('kidTop', 'clip') else f'{x:g}' if isinstance(x, (int, float)) else '[' + ','.join(f'{y:g}' for y in x) + ']') for k, x in v.items()) + '}'
    return name + ':{' + ', '.join(f'"{k}":{one(v)}' for k, v in kids.items() if k != 'back') + '},' + (f'\nback {{img:"back", {one(kids["back"])[1:]}' if 'back' in kids else '')

if __name__ == '__main__':
    A, B, O, S = sys.argv[1:5]; k = Image.open(B).convert('RGB'); o = Image.open(A).convert('RGB').resize(k.size, Image.LANCZOS)
    im, b, t = kid(np.asarray(o), np.asarray(k), tuple(map(float, S.split(',')))); Image.fromarray(im).save(O); print('kid:', [round(v * 100, 2) for v in b], 'skin', t.round())
