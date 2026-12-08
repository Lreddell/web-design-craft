#!/usr/bin/env python3
"""Lay images out in a labeled grid so you can review many candidates in one look.

  python3 -I contact_sheet.py <folder> <out.jpg> [cols=5] [cell=360]

Use it on moodboard exports, search previews, video thumbnails, font renders and QA shots, then
open the sheet with the Read tool. Looking beats guessing from file names.
"""
import glob, os, sys
try:
    from PIL import Image, ImageDraw, ImageOps
except ImportError:
    sys.exit("Pillow is missing: pip install pillow into the interpreter you run (or a virtual environment): python3 -I ignores user installs and PYTHONPATH")

src, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
cell = int(sys.argv[4]) if len(sys.argv) > 4 else 360
files = sorted(f for f in glob.glob(os.path.join(src, "*")) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".avif")))
if not files:
    sys.exit(f"no images in {src}")
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cell, rows * (cell + 18)), (30, 30, 30))
draw = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    try:
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    except Exception as e:
        print("skip", f, e)
        continue
    im.thumbnail((cell - 8, cell - 8))
    x, y = (i % cols) * cell, (i // cols) * (cell + 18)
    sheet.paste(im, (x + (cell - im.width) // 2, y + (cell - im.height) // 2))
    draw.text((x + 4, y + cell + 2), os.path.basename(f)[:44], fill=(220, 220, 220))
sheet.save(out, quality=88)
print(out, sheet.size, len(files), "images")
