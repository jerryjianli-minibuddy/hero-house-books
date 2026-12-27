"""The pictures of The Museum of {Kid}: finished scenes, one page or two pages wide. Where a photo hangs, the picture gets a hole with the photo behind it.

    python3 museum.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

The pictures dir holds the drawings as they were delivered (or enlarged with pictures-daily/tools/enlarge.py for print). The script prints the place of every hole in percent of its picture: that is `win` in assets/gifts.js."""
from pictures import *

for n, at in {'cheeks': 1, 'dome': 1, 'dome-one-shoe': 1, 'entrance': 1, 'row-of-cheeks': 1, 'stare': 1, 'honk': .5, 'heap': 1, 'sign': .5, 'curtain': 1}.items():
    if has(n): save(square(get(n), at), n)
save(wide(get('building')), 'building')
im = np.asarray(wide(get('evening-house'))); t = PX // 10; save(Image.fromarray(np.concatenate([np.pad(im[:PX // 8], ((t, 0), (0, 0), (0, 0)), 'symmetric')[:t], im[:-t]])), 'evening-house')  # more sky, for the words
for n in 'room-leaf room-three upside-down'.split():
    if has(n): 
        im = wide(fold(edge(get(n), .006), {'room-leaf': .4785, 'room-three': .4927}.get(n, .5))); save(im, n); m = hole(im); frame(im, m, n + '-fr')
        save(fill(im, m, (222, 229, 236)), {'upside-down': 'up'}.get(n, n) + '-bare')  # a room whose photo wasn't sent: the thing itself lies here

# room two is the other way around, photo on the left page
im = wide(edge(get('room-round'), .006).transpose(Image.FLIP_LEFT_RIGHT)); m = hole(im); save(im, 'room-two'); frame(im, m, 'room-two-fr'); save(fill(im, m, (222, 229, 236)), 'room-two-bare')

def pink(im):
    """on the cover drawing the pig came out gray: the same pink as on the pages"""
    w, h = im.size; x, y, x1, y1 = round(.345 * w), round(.835 * h), round(.465 * w), round(.955 * h); a = np.asarray(im).copy(); c = a[y:y1, x:x1].astype(np.float32)
    m = (c[..., 0] - c[..., 1] > 10) & (c[..., 0] - c[..., 2] < 60) & (c[..., 0] > 70); r = max(1, w // 1000); l, k = N.label(N.binary_opening(m, iterations=r)); n = N.sum(m, l, range(1, k + 1)); m = N.binary_closing(np.isin(l, 1 + np.where(n > n.max() * .004)[0]), iterations=3 * r)
    m[round((.94 - .835) / .12 * m.shape[0]):] = False  # the pale mirror image on the floor stays
    m = N.gaussian_filter(m.astype(np.float32), r)[..., None]; a[y:y1, x:x1] = (c * (1 - m) + (c * (1.25, 1.07, 1.07)).clip(0, 255) * m).astype('uint8'); return Image.fromarray(a)
im = cover(pink(get('cover')), .88, .039, .059, .04, .05); save(im, 'cover'); frame(im, box(hole(im, 238), im), 'cover-fr')

# the enormous frame of room four: words on a cream board in its left half, the photo in the right half, so that no face lies in the fold
im = wide(get('big-frame')); im, m = split(im, hole(im), (244, 233, 209), (150, 105, 40)); save(im, 'big-frame'); frame(im, m, 'big-frame-fr')

# the front door, wider than it was drawn, so that a whole child fits: only the empty opening grows, the wall beside it moves over
im = get('front-door'); w, h = im.size; x0, x1, more = round(w * .668), round(w * .764), round(w * .085)
c = Image.new('RGB', (w + more, h)); c.paste(im.crop((0, 0, x0, h)), (0, 0)); c.paste(im.crop((x0, 0, x1, h)).resize((x1 - x0 + more, h), Image.LANCZOS), (x0, 0)); c.paste(im.crop((x1, 0, w, h)), (x1 + more, 0))
im = wide(c.crop((round(more * .35), 0, round(more * .35) + w, h))); save(im, 'front-door'); frame(im, hole(im), 'front-door-fr')
plain({'cream': (246, 243, 236), 'red': (163, 52, 56), 'navy': (38, 51, 77)})
stickers({'ball': 'ball', 'whisk': 'whisk', 'hats': 'party-hats', 'wheel': 'wheel', 'goggles': 'goggles', 'book': 'thick-book', 'recorder': 'recorder', 'curtain': 'stage', 'tape': 'tape', 'leash': 'leash-bowl', 'rattle': 'rattle', 'suitcase': 'suitcase', 'tooth': 'tooth', 'tent': 'tent', 'brick': 'brick', 'bag': 'school-bag', 'hill': 'hill', 'empty': 'empty-cushion'}, 32)
