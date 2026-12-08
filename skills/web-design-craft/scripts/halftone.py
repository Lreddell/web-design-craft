#!/usr/bin/env python3
"""Make a real photo into a duotone halftone print (crimson ink on cream paper by default), plus
the matching cropped photo, at the same size, for a "lamp" reveal or a show-the-photo toggle.

  python3 -I halftone.py <photo> <out-dir> --box X0,Y0,X1,Y1 --size 1500x1125 \
      [--pitch 6.2] [--clahe 2.2] [--ink 158,22,34] [--paper 242,234,219] [--grain paper-grain.webp]

  --box     crop in source pixels; match the frame's aspect ratio (4:3 here). Keep people head to toe
            and leave room for decorations that overlap the frame.
  --pitch   screen pitch in px at output size. 7.5 suits a dozen people; a 50-person group needs
            about 6.2 plus --clahe so faces separate from dark suits.
  --clahe   local contrast before screening (0 turns it off). Check every face, including darker
            skin tones, at 100%: the print must not turn anyone into a blob.
Writes chapter-photo.{avif,webp} and chapter-halftone.{avif,webp} (rename to taste) and previews.
"""
import argparse, math, os, sys
try:
    import numpy as np
    import cv2
    from PIL import Image, ImageEnhance, ImageOps
except ImportError as e:
    sys.exit(f"{e.name} is missing: pip install numpy opencv-python-headless pillow into the interpreter you run (or a virtual environment): python3 -I ignores user installs and PYTHONPATH")

ap = argparse.ArgumentParser()
ap.add_argument("photo"); ap.add_argument("out")
ap.add_argument("--box", required=True); ap.add_argument("--size", default="1500x1125")
ap.add_argument("--pitch", type=float, default=7.5); ap.add_argument("--clahe", type=float, default=0)
ap.add_argument("--ink", default="158,22,34"); ap.add_argument("--paper", default="242,234,219")
ap.add_argument("--grain", default=""); ap.add_argument("--name", default="chapter")
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
W, H = (int(v) for v in a.size.split("x"))
src = ImageOps.exif_transpose(Image.open(a.photo)).convert("RGB")
ph = src.crop(tuple(int(v) for v in a.box.split(","))).resize((W, H), Image.LANCZOS)
photo = ImageEnhance.Contrast(ph).enhance(1.04)
photo.save(f"{a.out}/{a.name}-photo.webp", "WEBP", quality=74, method=6)
photo.save(f"{a.out}/{a.name}-photo.avif", "AVIF", quality=55, speed=4)

L = np.asarray(ph.convert("L"))
if a.clahe:
    L = cv2.createCLAHE(clipLimit=a.clahe, tileGridSize=(12, 9)).apply(L)
g = cv2.GaussianBlur(L.astype(np.float32) / 255, (0, 0), 0.8)
g = np.clip((g - 0.08) / 0.84, 0, 1)                       # levels
dark = np.clip(((1 - g) - 0.2) / 0.72, 0, 1) ** 1.6        # keep highlights clean, midtones open
SS = 3; ang = math.radians(45); ca, sa = math.cos(ang), math.sin(ang)
canvas = np.zeros((H * SS, W * SS), np.uint8)
p = a.pitch; n = int(math.hypot(W, H) / p) + 4
for i in range(-n, n):
    for j in range(-n, n):
        u, v = i * p, j * p
        x = u * ca - v * sa + W / 2; y = u * sa + v * ca + H / 2
        if -p < x < W + p and -p < y < H + p:
            r = p * 0.72 * math.sqrt(dark[int(min(max(y, 0), H - 1)), int(min(max(x, 0), W - 1))])
            if r > 0.25:
                cv2.circle(canvas, (int(x * SS), int(y * SS)), int(r * SS), 255, -1, lineType=cv2.LINE_AA)
cover = cv2.resize(canvas, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
tile = np.ones((H, W), np.float32)
if a.grain:
    gr = np.asarray(Image.open(a.grain).convert("L").resize((512, 512))).astype(np.float32) / 244
    tile = np.tile(gr, (H // 512 + 1, W // 512 + 1))[:H, :W]
paper = np.array([float(c) for c in a.paper.split(",")], np.float32)
ink = np.array([float(c) for c in a.ink.split(",")], np.float32)
rgb = paper * tile[..., None] * (1 - cover[..., None]) + ink * tile[..., None] * cover[..., None]
out = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
out.save(f"{a.out}/{a.name}-halftone.webp", "WEBP", quality=80, method=6)
out.save(f"{a.out}/{a.name}-halftone.avif", "AVIF", quality=62, speed=4)
out.resize((W * 2 // 3, H * 2 // 3)).save(f"{a.out}/preview-halftone.png")
out.crop((W // 4, H // 4, W // 4 + W // 2, H // 4 + H // 3)).save(f"{a.out}/preview-halftone-100pct.png")
for f in sorted(os.listdir(a.out)):
    if f.startswith(a.name):
        print(f, os.path.getsize(f"{a.out}/{f}") // 1024, "KB")
