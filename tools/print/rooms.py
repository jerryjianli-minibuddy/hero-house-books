"""What stands behind the drawn child in a photo or on a screen: plain rooms and places, 84 by 68 hundredths of a page. The page shows a part of them in its own window.

    from rooms import rooms
    rooms(save, PX, 'park pool stage')"""
import numpy as np
from PIL import Image, ImageDraw
INK = (52, 34, 20)
def room(px, wall, floor, more=None, line=68):
    U = px / 100; s = 2; w, h = round(84 * U), round(68 * U); im = Image.new('RGB', (w * s, h * s), wall); d = ImageDraw.Draw(im); u = h * s / 100; d.rectangle((0, line * u, w * s, h * s), fill=floor); d.line((0, line * u, w * s, line * u), fill=INK, width=round(.7 * u))
    if more: more(d, u, w * s / u)
    return im.resize((w, h), Image.LANCZOS)
def park(d, u, W):
    for x, r in ((8, 13), (24, 16), (42, 11), (W - 12, 15), (W - 30, 12)): d.ellipse([v * u for v in (x - r, 66 - r * 1.1, x + r, 66 + r)], fill=(126, 172, 98), outline=INK, width=round(.7 * u))
    d.rectangle((0, 66 * u, W * u, 100 * u), fill=(160, 204, 116)); d.line((0, 66 * u, W * u, 66 * u), fill=INK, width=round(.7 * u))
def pool(d, u, W):
    d.rectangle((0, 58 * u, W * u, 74 * u), fill=(120, 196, 224)); d.line((0, 58 * u, W * u, 58 * u), fill=INK, width=round(.7 * u)); d.line((0, 74 * u, W * u, 74 * u), fill=INK, width=round(.7 * u))
    for x in range(4, int(W), 15): d.arc([v * u for v in (x, 63, x + 8, 68)], 200, 340, fill=(222, 242, 250), width=round(.8 * u))
def board(d, u, W):
    """the pool with the high board: the tower at the left, clear of the child in the middle"""
    pool(d, u, W); w = round(.7 * u); steel = (176, 188, 196)
    for x in (16, 26): d.rectangle((x * u, 27 * u, (x + 2.4) * u, 74 * u), fill=steel, outline=INK, width=w)
    for y in range(34, 73, 7): d.rectangle((18.4 * u, y * u, 26 * u, (y + 1.6) * u), fill=steel, outline=INK, width=round(.5 * u))
    d.line((15 * u, 13 * u, 15 * u, 24 * u), fill=INK, width=w); d.line((15 * u, 13 * u, 28 * u, 13 * u), fill=INK, width=w); d.line((28 * u, 13 * u, 28 * u, 24 * u), fill=INK, width=w); d.rectangle((13 * u, 23.6 * u, 37 * u, 27 * u), fill=(222, 92, 58), outline=INK, width=w)
def curtain(d, u, W):
    for x in range(0, int(W) + 9, 9): d.line((x * u, 0, x * u, 70 * u), fill=(130, 36, 44), width=round(.7 * u))
    d.rectangle((0, 70 * u, W * u, 100 * u), fill=(214, 164, 104)); d.line((0, 70 * u, W * u, 70 * u), fill=INK, width=round(.7 * u))
def tiles(d, u, W):
    for y in range(8, 68, 12): d.line((0, y * u, W * u, y * u), fill=(196, 222, 212), width=round(.6 * u))
    for x in range(6, int(W), 12): d.line((x * u, 0, x * u, 67.5 * u), fill=(196, 222, 212), width=round(.6 * u))
def road(d, u, W):
    d.polygon([v * u for v in (0, 66, 18, 44, 38, 60, 60, 36, 84, 58, 104, 46, W, 60, W, 68, 0, 68)], fill=(158, 178, 210)); d.line([v * u for v in (0, 66, 18, 44, 38, 60, 60, 36, 84, 58, 104, 46, W, 60)], fill=INK, width=round(.7 * u)); d.rectangle((0, 68 * u, W * u, 100 * u), fill=(226, 204, 160)); d.line((0, 68 * u, W * u, 68 * u), fill=INK, width=round(.7 * u))
def burst(d, u, W):
    """rays from the middle, for a child who is being cheered at"""
    cx, cy, n = W / 2, 62, 18; d.rectangle((0, 0, W * u, 100 * u), fill=(255, 205, 92))
    for i in range(n): d.polygon([(cx * u, cy * u)] + [((cx + 160 * np.cos(t)) * u, (cy + 160 * np.sin(t)) * u) for t in (2 * np.pi * i / n, 2 * np.pi * (i + .5) / n)], fill=(255, 224, 140))
PLACES = {'room': ((190, 220, 206), (216, 178, 134)), 'park': ((196, 226, 242), (160, 204, 116), park), 'pool': ((232, 242, 244), (226, 214, 190), pool), 'board': ((232, 242, 244), (226, 214, 190), board), 'stage': ((176, 56, 62), (214, 164, 104), curtain), 'kitchen': ((222, 238, 230), (216, 178, 134), tiles), 'road': ((204, 230, 244), (226, 204, 160), road), 'burst': ((255, 205, 92), (255, 205, 92), burst)}
def camp(px, tent):
    """the mountains with a tent (the drawing of one, a file) left of the middle"""
    im = room(px, *PLACES['road']); t = Image.open(tent).convert('RGBA'); t = t.crop(t.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()); w = round(im.width * .5); t = t.resize((w, round(t.height * w / t.width)), Image.LANCZOS)
    im.paste(t, (round(im.width * .045), round(im.height * .84) - t.height), t); return im
def rooms(save, px, names, tent=None):
    for n in names.split(): save(camp(px, tent) if n == 'camp' else room(px, *PLACES[n]), 'in-' + n)
