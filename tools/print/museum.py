"""The pictures of The Museum of {Kid}: finished scenes, one page or two pages wide. Where a photo hangs, the picture gets a hole with the photo behind it.

    python3 museum.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]

The pictures dir holds the drawings as they were delivered (or enlarged with pictures-daily/tools/enlarge.py for print). The script prints the place of every hole in percent of its picture: that is `win` in assets/gifts.js."""
from pictures import *

for n, at in {'cheeks': 1, 'dome': 1, 'dome-one-shoe': 1, 'entrance': 1, 'row-of-cheeks': 1, 'stare': 1, 'honk': .5, 'heap': 1, 'sign': .5}.items():
    if has(n): save(square(get(n), at), n)
for n in 'building house curtain'.split():
    if has(n): save(wide(get(n)), n)
for n in 'room room-leaf room-three upside-down'.split():
    if has(n): 
        im = wide(get(n)); save(im, n); m = hole(im); frame(im, m, n + '-fr')
        save(fill(im, m, (222, 229, 236)), {'upside-down': 'up'}.get(n, n) + '-bare')  # a room whose photo wasn't sent: the thing itself lies here

# room two is the other way around, photo on the left page
im = wide(get('room-round' if has('room-round') else 'room').transpose(Image.FLIP_LEFT_RIGHT)); m = hole(im); save(im, 'room-two'); frame(im, m, 'room-two-fr'); save(fill(im, m, (222, 229, 236)), 'room-two-bare')

# until the cover is drawn: the right half of the first room
if not has('cover'):
    im = wide(get('room')); m = hole(im); b = (round(PX * .93), 0, round(PX * 1.93), PX); im, m = im.crop(b), m.crop(b); save(im, 'cover'); frame(im, m, 'cover-fr')

# the enormous frame of room four: words on a cream board in its left half, the photo in the right half, so that no face lies in the fold
im = wide(get('big-frame')); im, m = split(im, hole(im), (244, 233, 209), (150, 105, 40)); save(im, 'big-frame'); frame(im, m, 'big-frame-fr')

# the front door, wider than it was drawn, so that a whole child fits: only the empty opening grows, the wall beside it moves over
im = get('front-door'); w, h = im.size; x0, x1, more = round(w * .668), round(w * .764), round(w * .085)
c = Image.new('RGB', (w + more, h)); c.paste(im.crop((0, 0, x0, h)), (0, 0)); c.paste(im.crop((x0, 0, x1, h)).resize((x1 - x0 + more, h), Image.LANCZOS), (x0, 0)); c.paste(im.crop((x1, 0, w, h)), (x1 + more, 0))
im = wide(c.crop((round(more * .35), 0, round(more * .35) + w, h))); save(im, 'front-door'); frame(im, hole(im), 'front-door-fr')
plain({'cream': (246, 243, 236), 'red': (163, 52, 56), 'navy': (38, 51, 77)})
