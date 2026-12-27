"""Cut-out things four times as large, for print: the paint runs on under the clear part first, so that no light rim shows on a dark page.

    python3 stickers-big.py <stickers dir> <out dir> <path of pictures-daily/tools/enlarge.py>"""
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as N

S, OUT, TOOL = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
for f in sorted(os.listdir(S)):
    if not f.endswith('.png') or os.path.exists(f'{OUT}/{f}'): continue
    im = Image.open(f'{S}/{f}').convert('RGBA'); a = np.asarray(im); k = a[..., 3]
    i = N.distance_transform_edt(k < 250, return_distances=False, return_indices=True); rgb = a[..., :3][tuple(i)]
    with tempfile.TemporaryDirectory() as t:
        Image.fromarray(rgb).save(f'{t}/a.png'); subprocess.run([sys.executable, TOOL, f'{t}/a.png', f'{t}/b.png', str(im.width * 4), '--model', 'realesr-animevideov3-x4'], check=True, stdout=subprocess.DEVNULL)
        b = Image.open(f'{t}/b.png').convert('RGB')
    r = b.convert('RGBA'); r.putalpha(Image.fromarray(k).resize(b.size, Image.LANCZOS)); r.save(f'{OUT}/{f}'); print(f, r.size, flush=True)
