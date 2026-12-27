"""The pictures of And the Crowd Goes Wild for {Kid}: finished scenes, one page or two pages wide, and the giant screen with a hole for the photo.

    python3 crowd.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]"""
from pictures import *
DARK = (15, 32, 62)
def half(im, x):
    """one page out of a picture two pages wide, x = its left edge, 0 to 1 of a page"""
    return im.crop((round(PX * x), 0, round(PX * x) + PX, PX))

for n in 'booth booth-coats no-voice scoreboard'.split(): save(square(get(n)), n)
for n in 'stadium wild snacks silent-cheer stadium-dark'.split():
    if has(n): save(wide(get(n)), n)
for n, x in (('stadium-empty', .95), ('parking-lot', .9)): save(half(wide(get(n)), x), n)
im = wide(get('screen')); im, m = split(im, hole(im), DARK, DARK, True); save(im, 'screen'); frame(im, m, 'screen-fr')
# the same screen from closer by, for one page: its left edge is the dark strip beside the fold
a, b = half(im, .985), half(m, .985); save(fill(a, b, (232, 240, 250)), 'close'); frame(a, b, 'close-fr')
if has('cover'): im = square(get('cover')); save(im, 'cover'); frame(im, hole(im), 'cover-fr')
plain({'night': (20, 41, 76), 'dark': DARK})
