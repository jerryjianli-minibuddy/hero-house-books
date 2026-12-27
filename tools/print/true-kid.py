"""The pictures of {Kid}: Based on a True Kid: finished scenes, one page or two pages wide, the three movies as wide pictures on a dark page, and the movie screen with a hole for the photo.

    python3 true-kid.py <pictures dir> <out dir> [page width in px, 1100 for the site, 2625 for print]"""
from pictures import *
DARK = (24, 38, 46)

for n, at in {'desk': .6, 'mirror': 1, 'make-up-chair': .5, 'wig-off': 1, 'one-card': .5, 'popcorn': .5}.items(): save(square(get(n), at), n)
for n in 'studio lunch rocket theater screen-dark'.split(): save(wide(get(n)), n)
# the movies: black above and below, like on a real screen
for i in (1, 2, 3):
    p = Image.new('RGB', (PX, PX), DARK); p.paste(wide(get(f'movie-{i}')).resize((PX, PX // 2), Image.LANCZOS), (0, round(PX * .15))); save(p, f'movie-{i}')
im = wide(get('screen')); im, m = split(im, hole(im), DARK, DARK, True); save(im, 'screen'); frame(im, m, 'screen-fr')
# until the cover is drawn
if has('cover'): im = square(get('cover')); save(im, 'cover'); frame(im, hole(im), 'cover-fr')
plain({'cream': (247, 239, 221), 'teal': (39, 112, 118), 'dark': DARK, 'card': (255, 255, 255)})
