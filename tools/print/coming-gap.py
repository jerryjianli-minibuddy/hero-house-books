"""{Kid} Is Coming This Way, the page "On hands and knees": the crawling baby of the cover in the room, the two mice in front.
    python3 coming-gap.py <pieces dir> <poses dir> <out dir> <page width in px>"""
import sys
import numpy as np
from PIL import Image
from kid import lay, lines
from collar import collar
P, K, OUT, PX = *sys.argv[1:4], int(sys.argv[4]); U = PX / 100
g = Image.open(f'{P}/gap-fr.png').convert('RGBA').resize((PX * 2, PX), Image.LANCZOS); r = Image.open(f'{K}/room-low.png').convert('RGBA'); r = r.crop((0, round(r.height * .09), round(r.width * .91), r.height)).resize((PX * 2, PX), Image.LANCZOS)
im, k, up = lay(r, f'{K}/crawl.png', 143 * U, 84 * U, 60 * U, big=1.1); im, _ = collar(im, k['kid'], (-28, 58)); im.alpha_composite(g); im.save(f'{OUT}/k-gap.webp', quality=88, method=4)
if up: up.save(f'{OUT}/k-gap-top.webp', quality=88, method=4)
print(lines({'k-gap': k}))
