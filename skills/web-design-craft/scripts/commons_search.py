#!/usr/bin/env python3
"""Search Wikimedia Commons for images and download them at a size Commons allows.

  search: python3 -I commons_search.py search "Playing Card CH spades" 40 refs/c_cards
          -> refs/c_cards/index.json (title, size, license, artist, urls) + 00.jpg, 01.jpg ... previews
  fetch:  python3 -I commons_search.py fetch refs/c_cards/index.json 14 1280 raw/cards/KS.jpg
          -> the file at 1280 px wide (falls back to 960) + KS.jpg.json provenance

Why this exists: the Commons API rate-limits hard (429 "too many requests"), originals on
upload.wikimedia.org often 429, and thumbnails only come in standard widths (asking for 2048 or
2560 returns HTTP 400 "Use thumbnail sizes listed on https://w.wiki/GHai"). This helper paces,
retries with backoff, and only asks for standard widths.

Privacy: the User-Agent is deliberately generic. Never put the user's, client's or project's name,
email or org in a header, URL or payload sent to an outside service.
"""
import json, os, re, subprocess, sys, time, urllib.parse

UA = "asset-fetch/1.0"
API = "https://commons.wikimedia.org/w/api.php"
STANDARD_WIDTHS = (320, 400, 640, 960, 1280, 1920)


def curl(url, out=None, timeout=60):
    cmd = ["curl", "-sS", "-L", "-m", str(timeout), "-A", UA, "-w", "%{http_code}"]
    if out:
        cmd += ["-o", out]
    r = subprocess.run(cmd + [url], capture_output=True, text=True)
    if out:
        return r.stdout.strip(), None
    body, code = r.stdout[:-3], r.stdout[-3:]
    return code, body


def search(query, n, outdir):
    params = {
        "action": "query", "format": "json", "generator": "search", "gsrsearch": query,
        "gsrnamespace": "6", "gsrlimit": str(n), "prop": "imageinfo",
        "iiprop": "url|size|extmetadata|mime", "iiurlwidth": "400",
    }
    url = API + "?" + urllib.parse.urlencode(params)
    data = {}
    for attempt in range(6):
        code, body = curl(url, timeout=40)
        try:
            data = json.loads(body)
            break
        except Exception:
            print(f"retry {attempt}: HTTP {code} {body[:100]!r}", file=sys.stderr)
            time.sleep(8 * (attempt + 1))
    pages = sorted(data.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    rows = []
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        md = ii.get("extmetadata", {})
        strip = lambda k: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", str(md.get(k, {}).get("value", "")))).strip()
        rows.append({
            "title": p.get("title"), "w": ii.get("width"), "h": ii.get("height"),
            "license": strip("LicenseShortName"), "artist": strip("Artist")[:200],
            "credit": strip("Credit")[:200], "url": (ii.get("url") or "").split("?")[0],
            "thumb": (ii.get("thumburl") or "").split("?")[0],
            "page": ii.get("descriptionurl", ""),
        })
    os.makedirs(outdir, exist_ok=True)
    json.dump(rows, open(os.path.join(outdir, "index.json"), "w"), indent=1)
    for i, r in enumerate(rows):
        print(f"[{i}] {r['w']}x{r['h']} | {r['license']} | {r['title']}")
        if r["thumb"]:
            curl(r["thumb"], out=os.path.join(outdir, f"{i:02d}.jpg"))
            time.sleep(0.8)


def thumb_url(row, width):
    # .../commons/thumb/a/ab/Name.jpg/400px-Name.jpg  ->  same at another standard width
    t = row["thumb"]
    if "/thumb/" in t:
        base, fn = t.rsplit("/", 1)
        return f"{base}/{width}px-{fn.split('px-', 1)[1]}"
    h = row["url"].split("/wikipedia/commons/")[1]
    a, b, name = h.split("/", 2)
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{a}/{b}/{name}/{width}px-{name}"


def fetch(index_path, i, width, out):
    row = json.load(open(index_path))[i]
    widths = [w for w in STANDARD_WIDTHS if w <= width][::-1] or [width]
    for w in widths:
        if row["w"] and w >= row["w"]:
            continue
        for attempt in range(4):
            code, _ = curl(thumb_url(row, w), out=out, timeout=90)
            print(f"{w}px -> HTTP {code}")
            if code == "200":
                json.dump({**row, "downloaded_width": w}, open(out + ".json", "w"), indent=1)
                return
            time.sleep(6 * (attempt + 1))
    print("failed; Commons may be rate limiting. Wait a minute and retry.", file=sys.stderr)
    sys.exit(1)


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "search":
        search(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 20, sys.argv[4] if len(sys.argv) > 4 else "commons_results")
    elif len(sys.argv) == 6 and sys.argv[1] == "fetch":
        fetch(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5])
    else:
        print(__doc__)
        sys.exit(2)
