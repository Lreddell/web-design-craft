#!/usr/bin/env python3
"""Turn a photo of a real material (felt, baize, linen, card stock, paper) into a seamless,
recolorable texture tile. This is how the Casino Royale felt was made from a Pexels billiard-table
photo and the paper grain from a blank 1900 card.

  python3 -I seamless_tile.py <photo> <out-prefix> --crop X,Y --size 1024 --sigma 9 --gain 3.2 \
      --color 132,16,27 [--gray 244]

  --crop X,Y   top-left of the square to take (pick an evenly lit, defocus-free patch)
  --size       tile size in px (1024 for felt displayed at ~512 CSS px; 512 for paper)
  --sigma      high-pass radius. Small (7 to 9) keeps the weave and drops lighting blotches; a large
               value (45) keeps blotches that repeat visibly when tiled.
  --gain       how strongly the detail modulates the base color (felt 3.2, paper 1.25)
  --color      R,G,B of the surface (the page token); or --gray N for a multiply-blend grain tile
Writes <out-prefix>.avif and .webp plus <out-prefix>-tiled-preview.png (2x2) to check seams.
"""
import argparse, os, sys
try:
    import numpy as np
    import cv2
    from PIL import Image
except ImportError as e:
    sys.exit(f"{e.name} is missing: pip install numpy opencv-python-headless pillow into the interpreter you run (or a virtual environment): python3 -I ignores user installs and PYTHONPATH")

ap = argparse.ArgumentParser()
ap.add_argument("photo"); ap.add_argument("out")
ap.add_argument("--crop", default="0,0"); ap.add_argument("--size", type=int, default=1024)
ap.add_argument("--sigma", type=float, default=9); ap.add_argument("--gain", type=float, default=3.2)
ap.add_argument("--color", default=""); ap.add_argument("--gray", type=int, default=0)
a = ap.parse_args()

im = np.asarray(Image.open(a.photo).convert("RGB")).astype(np.float32)
L = im.mean(axis=2) + 1
detail = L / cv2.GaussianBlur(L, (0, 0), a.sigma)          # 1.0 = average, weave above/below
x, y = (int(v) for v in a.crop.split(","))
s = a.size
T = detail[y:y + s, x:x + s]
if T.shape != (s, s):
    raise SystemExit(f"crop {a.crop}+{s} falls outside the {im.shape[1]}x{im.shape[0]} photo")
# Blend with a half-shifted copy using smoothstep weights so the edges wrap without a seam.
T2 = np.roll(np.roll(T, s // 2, 0), s // 2, 1)
yy, xx = np.mgrid[0:s, 0:s]
d = np.minimum(np.minimum(xx, s - 1 - xx), np.minimum(yy, s - 1 - yy)).astype(np.float32)
w = np.clip(d / (s * 0.22), 0, 1); w = w * w * (3 - 2 * w)
B = T * w + T2 * (1 - w)
B = 1 + (B - 1) / np.sqrt(w ** 2 + (1 - w) ** 2)             # restore variance lost in the blend
B = 1 + (B - 1) * a.gain
if a.gray:
    rgb = np.clip(a.gray * B, 0, 255)[..., None].repeat(3, 2)
else:
    base = np.array([float(v) for v in a.color.split(",")], np.float32)
    rgb = np.clip(base[None, None, :] * B[..., None], 0, 255)
tile = Image.fromarray(rgb.astype(np.uint8))
tile.save(a.out + ".avif", "AVIF", quality=72, speed=4)
tile.save(a.out + ".webp", "WEBP", quality=78, method=6)
prev = Image.new("RGB", (2 * s, 2 * s))
for i in range(2):
    for j in range(2):
        prev.paste(tile, (i * s, j * s))
prev.resize((s, s)).save(a.out + "-tiled-preview.png")
print(a.out, "avif", os.path.getsize(a.out + ".avif") // 1024, "KB, webp", os.path.getsize(a.out + ".webp") // 1024, "KB, mean", round(float(rgb.mean()), 1))
