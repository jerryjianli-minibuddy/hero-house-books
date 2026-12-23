#!/usr/bin/env python3
"""Small copies of the book covers for the home page (assets/covers/<book>--<picture>.webp, 720 px wide).

The home page shows every cover at thumbnail size. The full pictures made it over 5 MB on a phone.
Run after adding a book or changing its cover, from the repo root:  python3 tools/covers/make-small.py
Only covers that are new or changed are written. If one is missing, the page falls back to the full picture.
"""
import re, sys
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[2]
out = root / "assets/covers"; out.mkdir(exist_ok=True)
text = (root / "index.html").read_text() + (root / "assets/motion.js").read_text()
wanted = set(re.findall(r'(?:assets/books/|B\+")([\w-]+/[\w-]+)\.webp', text))
# the sibling cards are drawn from the first page of each story, for a family of three
wanted |= {str(p.relative_to(root / "assets/books").with_suffix("")) for p in root.glob("assets/books/*/cover-3.webp")}
force, made, missing = "--all" in sys.argv, 0, []
for name in sorted(wanted):
    src, dst = root / f"assets/books/{name}.webp", out / f"{name.replace('/', '--')}.webp"
    if not src.exists(): missing.append(name); continue
    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime and not force: continue
    im = Image.open(src).convert("RGB")
    if im.width > 720: im = im.resize((720, round(im.height * 720 / im.width)), Image.LANCZOS)
    im.save(dst, quality=76, method=6); made += 1
print(f"{made} written, {len(wanted) - len(missing)} covers, {sum(p.stat().st_size for p in out.glob('*.webp')) // 1024} KB in all")
if missing: print("no picture yet:", ", ".join(missing))
