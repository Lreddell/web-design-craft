#!/usr/bin/env python3
"""Sample the palette of reference images: each image's main colors with their share of the
picture, a merged palette across all of them, and a swatch sheet to look at.

  python3 -I palette_from_images.py <image or folder> [more ...] --out <dir> [--colors 6]

Writes <dir>/palette.json and <dir>/palette.png (one row per image, then the merged row). Use it to
read a moodboard's light and temperature; the tokens still come from the materials you choose,
checked for contrast.
"""
import argparse, glob, json, os, sys
try:
    import numpy as np
    from PIL import Image, ImageDraw
except ImportError as e:
    sys.exit(f"{e.name} is missing: pip install numpy pillow into the interpreter you run (or a "
             "virtual environment): python3 -I ignores user installs and PYTHONPATH")

ap = argparse.ArgumentParser()
ap.add_argument("inputs", nargs="+")
ap.add_argument("--out", required=True)
ap.add_argument("--colors", type=int, default=6)
args = ap.parse_args()

EXT = (".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".bmp", ".tif", ".tiff")
files = []
for item in args.inputs:
    if os.path.isdir(item):
        files += sorted(f for f in glob.glob(os.path.join(item, "*")) if f.lower().endswith(EXT))
    else:
        files.append(item)
if not files:
    sys.exit("no images found")


def kmeans(pixels, k, rounds=12, seed=7):
    """Plain k-means in Lab-ish space (RGB weighted for perception is enough for a mood read)."""
    rng = np.random.default_rng(seed)
    centers = pixels[rng.choice(len(pixels), size=min(k, len(pixels)), replace=False)]
    for _ in range(rounds):
        d = ((pixels[:, None, :] - centers[None, :, :]) ** 2 * np.array([0.3, 0.59, 0.11])).sum(-1)
        labels = d.argmin(1)
        new = np.array([pixels[labels == i].mean(0) if (labels == i).any() else centers[i] for i in range(len(centers))])
        if np.allclose(new, centers, atol=0.5):
            break
        centers = new
    shares = np.bincount(labels, minlength=len(centers)) / len(labels)
    order = shares.argsort()[::-1]
    return centers[order], shares[order]


def hexof(c):
    return "#%02x%02x%02x" % tuple(int(round(v)) for v in c)


rows, merged_pixels, report = [], [], {"images": [], "merged": []}
for f in files:
    try:
        img = Image.open(f).convert("RGB")
    except Exception as e:  # a format Pillow can't read (some AVIF builds): skip, say so
        print(f"skipped {f}: {e}")
        continue
    img.thumbnail((200, 200))
    px = np.asarray(img, dtype=float).reshape(-1, 3)
    centers, shares = kmeans(px, args.colors)
    colors = [{"hex": hexof(c), "share": round(float(s), 3)} for c, s in zip(centers, shares)]
    report["images"].append({"file": os.path.basename(f), "colors": colors})
    rows.append((os.path.basename(f), colors))
    merged_pixels.append(px[np.random.default_rng(1).choice(len(px), size=min(len(px), 4000), replace=False)])

if not rows:
    sys.exit("no readable images")
centers, shares = kmeans(np.concatenate(merged_pixels), args.colors + 2)
report["merged"] = [{"hex": hexof(c), "share": round(float(s), 3)} for c, s in zip(centers, shares)]
rows.append(("merged", report["merged"]))

os.makedirs(args.out, exist_ok=True)
with open(os.path.join(args.out, "palette.json"), "w") as handle:
    json.dump(report, handle, indent=1)
W, H, label = 900, 56, 220
sheet = Image.new("RGB", (W, H * len(rows)), "white")
draw = ImageDraw.Draw(sheet)
for r, (name, colors) in enumerate(rows):
    draw.text((8, r * H + 20), name[:30], fill=(20, 20, 20))
    x = label
    for c in colors:
        w = max(1, int((W - label) * c["share"]))
        draw.rectangle([x, r * H + 4, x + w, r * H + H - 4], fill=c["hex"])
        x += w
sheet.save(os.path.join(args.out, "palette.png"))
print(f"{len(rows) - 1} images; merged: " + " ".join(f"{c['hex']} {int(c['share'] * 100)}%" for c in report["merged"]))
print(f"wrote {args.out}/palette.json and palette.png")
