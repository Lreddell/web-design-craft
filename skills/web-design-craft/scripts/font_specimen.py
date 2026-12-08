#!/usr/bin/env python3
"""Build an HTML specimen sheet so typefaces are chosen by eye, not by name.

  python3 -I font_specimen.py <fonts dir with *.css from fetch_fonts.py> <out.html> "<display text>" "<text sample>" \
      "Kalnia|font-stretch:112%;font-weight:600" "Bodoni Moda|font-style:italic;font-weight:500" ...

Each "Family|css" pair renders the display text large, a sentence, and a small UI line on the
page's intended background. Then screenshot it:
  node shoot.cjs "file://$PWD/<out.html>" specimen.png 1200 900 full 1500
and read the PNG. Judge in context: real headline copy, real background color, real sizes.
"""
import glob, html, os, sys

fonts_dir, out, display, text = sys.argv[1:5]
pairs = sys.argv[5:]
imports = "\n".join(f'@import url("{os.path.relpath(c, os.path.dirname(os.path.abspath(out)))}");'
                    for c in sorted(glob.glob(os.path.join(fonts_dir, "*.css"))))
rows = []
for p in pairs:
    fam, _, css = p.partition("|")
    rows.append(f"""<section><p class="lab">{html.escape(fam)} · {html.escape(css)}</p>
<h1 style="font-family:'{fam}';{css}">{html.escape(display)}</h1>
<p class="txt" style="font-family:'{fam}';{css}">{html.escape(text)}</p></section>""")
page = f"""<!doctype html><meta charset="utf-8"><style>{imports}
body{{margin:0;padding:40px;background:var(--bg,#14100e);color:var(--fg,#f2eadb);font-family:system-ui}}
section{{padding:22px 0;border-bottom:1px solid rgba(255,255,255,.15)}}
h1{{margin:0;font-size:96px;line-height:.95;font-weight:inherit}}
.txt{{font-size:22px;max-width:40em;margin:.6em 0 0;line-height:1.4}}
.lab{{font:12px/1.2 system-ui;opacity:.6;margin:0 0 8px}}</style>
{''.join(rows)}"""
open(out, "w").write(page)
print("wrote", out, len(pairs), "specimens")
