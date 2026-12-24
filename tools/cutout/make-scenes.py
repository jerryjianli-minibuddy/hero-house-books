#!/usr/bin/env python3
"""The empty paper scenes that a customer's own pet stands in (All About Our Pet), made from the book's own pictures.

  pip install opencv-python-headless numpy
  python3 tools/cutout/make-scenes.py            (from the repo root)

Reads the finished pictures, takes our paper dog out of them and writes world-*.webp next to them.
Run again if draw-box, draw-hello or the little house is redrawn. A scene drawn empty from the start is better: then put it in place of these.
"""
import cv2, numpy as np
from pathlib import Path

B = Path(__file__).resolve().parents[2] / "assets/books"
OUT = B / "our-pet"
read = lambda p: cv2.imread(str(B / f"{p}.webp"))
def save(name, a, q=90): cv2.imwrite(str(OUT / f"{name}.webp"), a, [cv2.IMWRITE_WEBP_QUALITY, q])
def soft(m, s): return cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)[..., None]
def area(shape, *polys):
    m = np.zeros(shape[:2], np.uint8)
    for p in polys: cv2.fillPoly(m, [np.array(p)], 1)
    return m
def below(a, need):
    """plain paper under a picture: its own last rows, mirrored as often as it takes"""
    while need > 0:
        n = min(need, 50); a = np.vstack([a, a[-n:][::-1]]); need -= n
    return a

def door():
    g = read("our-pet/draw-hello"); y0, y1, x0, x1 = 165, 805, 425, 738
    m = np.zeros(g.shape[:2], np.uint8); m[y0:y1, x0:x1] = 1; m[250:306, 470:518] = 0  # one heart stays
    paper = below(g[y0:225, x0:x1], y1 - 225); lay = g.copy(); lay[y0:y1, x0:x1] = paper
    w = soft(m, 4); save("world-door", (g * (1 - w) + lay * w).astype(np.uint8))

def box(down=110):
    """down: the picture sits this much lower on the cover, so the title has room"""
    g = read("our-pet/draw-box"); H, W = g.shape[:2]
    m = area(g.shape, [(283,365),(365,340),(430,362),(440,400),(480,388),(515,385),(550,330),(600,298),(672,312),(690,398),(612,452),(560,452),(500,478),(476,493),(362,468),(300,460),(283,400)], [(216,421),(476,346),(735,413),(476,497)])
    lip = [(218,421),(476,496),(497,481),(548,452),(640,432),(690,427),(735,412)]
    front = area(g.shape, lip + [(W,412),(W,H),(0,H),(0,421)]); m[front > 0] = 0
    flaps = area(g.shape, [(155,325),(413,255),(476,345),(216,420)], [(480,345),(541,254),(797,318),(735,412)]) * (1 - area(g.shape, [(216,421),(476,346),(735,413),(476,497)]))
    xx = np.mgrid[:H, :W][1]; grain = cv2.GaussianBlur(np.random.default_rng(2).normal(0, 9, (H, W)).astype(np.float32), (0, 0), 1)[..., None]
    dark, lite = g[385:398, 452:470].reshape(-1, 3).mean(0), g[418:430, 250:275].reshape(-1, 3).mean(0)
    t = np.clip(np.abs(xx - 476) / 230., 0, 1)[..., None]; inside = dark * (1 - t) + lite * t + grain
    shift = lambda dx, dy: np.roll(np.roll(g, dx, 1), dy, 0)
    side = np.where((xx < 478)[..., None], np.where((xx < 338)[..., None], shift(62, -6), shift(130, -20)), 0).astype(np.float32)
    # the right flap is lit evenly: its own color, getting a little lighter to the right, and paper grain
    near, far = g[318:335, 700:720].reshape(-1, 3).mean(0), g[330:350, 750:765].reshape(-1, 3).mean(0); r = np.clip((xx - 690) / 70., -1.5, 1)[..., None]
    side = np.where((xx < 478)[..., None], side, near * (1 - r) + far * r + grain * .8)
    w = np.where((flaps[..., None] > 0) & (xx > 478)[..., None], soft(m, 5), soft(m, 1.2)); q = g * (1 - w) + np.where(flaps[..., None] > 0, side, inside) * w
    tip = area(g.shape, [(284,440),(326,453),(326,468),(284,466)]); w = soft(tip, 1.2); q = q * (1 - w) + np.roll(np.roll(q, 48, 1), 14, 0) * w
    q = np.clip(q, 0, 255).astype(np.uint8)
    top = below(q[:60][::-1], down - 60)[::-1]; q = np.vstack([top, q])[:H]
    # the cover's paper is one flat color at its edges, the same as the back cover (#f4eddb), so the front runs around the board without a seam
    yy, xx = np.mgrid[:H, :W]; near = np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, H - 1 - yy))
    e = np.clip((near - 4) / 60., 0, 1); e = (e * e * (3 - 2 * e))[..., None]; e = np.where((np.abs(q.astype(int) - np.array([219,237,244])).max(2) > 45)[..., None], np.clip((near - 4) / 14., 0, 1)[..., None], e)
    q = np.clip(q * e + np.array([219,237,244]) * (1 - e), 0, 255).astype(np.uint8)
    save("world-box", q)
    a = np.zeros(g.shape[:2], np.float32); a[down:] = area(g.shape, lip + [(W,412),(W,H),(0,H),(0,421)])[:H - down]
    # only the box itself goes in front, so a wide pet isn't cut off by empty paper beside it
    a *= area(g.shape, [(140, 400 + down), (810, 390 + down), (810, H), (140, H)])
    save("world-box-front", np.dstack([q, (soft(a, .8)[..., 0] * 255).astype(np.uint8)]), 92)

def house(k=.86, up=50):
    g = read("big-sibling/draw-house-red"); H, W = g.shape[:2]
    s = cv2.resize(g, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)[up:]; s = s[:-6]
    s = below(s, H - s.shape[0]); p = W - s.shape[1]; s = cv2.copyMakeBorder(s, 0, 0, p // 2, p - p // 2, cv2.BORDER_REFLECT)
    save("world-house", s)

door(); box(); house()
