#!/usr/bin/env python3
"""Download web fonts from a CSS API (Google Fonts, Fontshare) for local specimens and self-hosting.

  python3 -I fetch_fonts.py <outdir> <name> "<css url>"
  e.g. python3 -I fetch_fonts.py fonts kalnia "https://fonts.googleapis.com/css2?family=Kalnia:wdth,wght@100..125,100..700&display=swap"
       python3 -I fetch_fonts.py fonts hanken "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,100..900;1,100..900&display=swap"

Writes <outdir>/<name>.css with url()s rewritten to the downloaded files, so an HTML specimen can
@import it. Google only serves WOFF2 to a browser-like User-Agent, so this sends a generic Chrome UA.

Licensing: Google Fonts are OFL or Apache (fine to self-host and commit with the license text).
Fontshare fonts are under the ITF Free Font License, which forbids redistributing the files through
a public repository: use them for specimens only, never commit them to a public repo.
"""
import hashlib, os, re, subprocess, sys

out, name, url = sys.argv[1], sys.argv[2], sys.argv[3]
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"
os.makedirs(out, exist_ok=True)
css = subprocess.run(["curl", "-sS", "-m", "30", "-A", UA, url], capture_output=True, text=True).stdout
if "@font-face" not in css:
    sys.exit(f"no @font-face in response: {css[:200]!r}")
count = 0
for _, u in re.findall(r"url\(([\"']?)([^)\"']+)\1\)", css):
    full = u if u.startswith("http") else ("https:" + u if u.startswith("//") else u)
    ext = os.path.splitext(full.split("?")[0])[1] or ".woff2"
    fn = f"{name}-{hashlib.md5(full.encode()).hexdigest()[:8]}{ext}"
    path = os.path.join(out, fn)
    if not os.path.exists(path):
        subprocess.run(["curl", "-sS", "-m", "60", "-A", UA, "-o", path, full], check=False)
    css = css.replace(u, fn)
    count += 1
open(os.path.join(out, f"{name}.css"), "w").write(css)
print(name, count, "files ->", os.path.join(out, f"{name}.css"))
