#!/usr/bin/env python3
"""Make small self-hosted WOFF2 files: a Latin subset of a whole font for the page, or a tiny
static cut of a variable font for one word (the themed nav button used a 1 KB Kalnia "Rush").

  python3 -I subset_font.py <in.ttf|woff2> <out.woff2> [--text "Rush"] [--unicodes latin] \
      [--axes wdth=112,wght=700]

  --axes      pin variable axes to make a static instance (omit to keep the font variable)
  --text      keep only these characters (a logo word, a button label)
  --unicodes  'latin' keeps Basic Latin + Latin-1 + common punctuation (default when no --text)
Needs fontTools + brotli. If they're missing: pip install --target <scratch>/pylib fonttools brotli
and run with PYTHONPATH=<scratch>/pylib (python3 -I ignores PYTHONPATH, so this script also reads
the FONTTOOLS_PATH environment variable and adds it to sys.path).
Keep the license text (OFL.txt) next to any font you commit.
"""
import argparse, os, sys

if os.environ.get("FONTTOOLS_PATH"):
    sys.path.insert(0, os.environ["FONTTOOLS_PATH"])
try:
    from fontTools import subset
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
except ImportError:
    sys.exit("fontTools is missing: pip install fonttools brotli into the interpreter you run (or a virtual environment): python3 -I ignores user installs and PYTHONPATH, or set FONTTOOLS_PATH to a folder installed with pip install --target")

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("out")
ap.add_argument("--text", default=""); ap.add_argument("--unicodes", default="")
ap.add_argument("--axes", default="")
a = ap.parse_args()
font = TTFont(a.src)
if "fvar" in font:
    print("axes:", [(x.axisTag, x.minValue, x.defaultValue, x.maxValue) for x in font["fvar"].axes])
if a.axes:
    pins = {k: float(v) for k, v in (p.split("=") for p in a.axes.split(","))}
    font = instancer.instantiateVariableFont(font, pins)
opts = subset.Options()
opts.flavor = "woff2"
opts.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "lnum", "tnum", "onum", "pnum"]
opts.name_IDs = [0, 1, 2, 3, 4, 5, 6]          # keep copyright and license names
opts.notdef_outline = True
sub = subset.Subsetter(opts)
if a.text:
    sub.populate(text=a.text)
else:
    latin = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC, 0x2122, 0x2212, 0x00A0]
    sub.populate(unicodes=latin)
sub.subset(font)
font.flavor = "woff2"
font.save(a.out)
print(a.out, os.path.getsize(a.out), "bytes")
