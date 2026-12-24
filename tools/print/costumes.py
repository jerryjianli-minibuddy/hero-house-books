#!/usr/bin/env python3
"""Cut the costumes for "Look what I made", a look of My First Art Book.

    python3 costumes.py <folder of drawings> <out folder> dino astronaut ...

A drawing is a square .png of a costume on one flat color, seen from the front, with a pure white face
opening and a pure white frame. The three are made transparent, and the figure is saved as <name>.webp.
It prints the HOLD lines for assets/artbook.js: page color, what the figure fills, and the two holes.
Needs numpy, scipy and Pillow.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as N


def cut(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.int16)
    h, w, _ = a.shape
    bg = np.median(np.concatenate([a[4:40].reshape(-1, 3), a[:, 4:40].reshape(-1, 3)]), 0)
    away = np.abs(a - bg).max(2)
    labels, _ = N.label(away < 24)  # the paper varies by 7 at most; a mane can be close to it
    edge = np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]])
    back = np.isin(labels, [v for v in np.unique(edge) if v])
    pockets, k = N.label((away < 12) & ~back)  # paper closed in between lines
    back |= np.isin(pockets, 1 + np.where(N.sum(pockets > 0, pockets, range(1, k + 1)) > 40)[0])
    white, k = N.label((a.min(2) > 226) & ((a.max(2) - a.min(2)) < 18) & ~back)
    sizes = N.sum(white > 0, white, range(1, k + 1))
    art, face = (int(i) + 1 for i in np.argsort(sizes)[::-1][:2])

    out, alpha = a.astype(float), np.full((h, w), 255.0)

    def clear(area, color):
        """The outline next to an area is black mixed with its color: turn the mix into transparency."""
        rim = N.binary_dilation(area, iterations=max(2, w // 340)) & ~area
        if color.mean() > 90:
            ink = 1 - np.clip(out.mean(2) / color.mean(), 0, 1)
        else:
            ink = np.clip(away / 60, 0, 1)
        alpha[area] = 0
        alpha[rim] = np.minimum(alpha[rim], ink[rim] * 255)
        q = np.clip(ink[rim], 0.15, 1)[:, None]
        out[rim] = np.clip((out[rim] - (1 - q) * color) / q, 0, 255)

    clear(back, bg)
    solid, k = N.label(alpha > 90)
    figure = solid == 1 + int(np.argmax(N.sum(alpha > 90, solid, range(1, k + 1))))
    alpha[~N.binary_dilation(figure, iterations=4)] = 0  # specks and paper grain
    boxes = []
    for i in (art, face):
        hole = white == i
        y, x = N.find_objects(hole.astype(int))[0]
        boxes.append([x.start / w, y.start / h, x.stop / w, y.stop / h])
        clear(N.binary_fill_holes(hole), np.array([255.0] * 3))
    ys, xs = np.where(alpha > 40)
    fills = [ys.min() / h, (ys.max() + 1) / h], [xs.min() / w, (xs.max() + 1) / w]
    return np.dstack([out, alpha]).astype(np.uint8), bg, fills, boxes


def main():
    src, dst, names = sys.argv[1], sys.argv[2], sys.argv[3:]
    os.makedirs(dst, exist_ok=True)
    short = lambda l: "[" + ",".join(("%.3f" % x).lstrip("0") for x in l) + "]"
    for n in names:
        im, bg, (y, x), (art, face) = cut(f"{src}/{n}.png")
        Image.fromarray(im).save(f"{dst}/{n}.webp", quality=84, alpha_quality=90, method=5)
        color = "#%02x%02x%02x" % tuple(int(v) for v in bg)
        print(f' {n}:{{c:"{color}",y:{short(y)},x:{short(x)},art:{short(art)},face:{short(face)}}},')


if __name__ == "__main__":
    main()
