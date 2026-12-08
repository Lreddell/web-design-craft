# Media sourcing

"Use actual images and media instead of just code generated. Find stuff online made for this."
The difference between this page and a generated one is mostly here: the cards are real 1900
Viennese cards, the salon is an 1890s photochrom, the felt is a photograph of a billiard table, the
chips are a photo of real chips, the footage is real footage, the chapter photo is the chapter.

## Contents
1. What to look for
2. Where it worked, and how to get through
3. Commons, step by step
4. Pexels, Mixkit, museum and archive specifics
5. Fonts
6. The client's own photos
6b. Content for product UI
7. Provenance and credits
8. Privacy and safety

## 1. What to look for

For each theme, list the real objects, places and materials it implies, then hunt for authentic
specimens of those, preferably public domain:

| Theme need | What shipped | Why it works |
|---|---|---|
| playing cards | Ferdinand Piatnik and Sons, Vienna, 1900, spades 10 to K (Cooper Hewitt, PD) | a real royal flush with linen grain and chromolithograph color |
| the brand's own card | custom TEK ace and card back, built on the antique ace's stock | invented, but printed on a real card |
| the room | "The new gambling room, Monte Carlo", photochrom, about 1890 to 1900 (LoC, no known restrictions) | atmosphere no illustration can fake |
| table felt | a Pexels photo of red billiard baize, made into a seamless tile | real weave and fiber |
| chips | "3 individual poker chips" (Commons, CC BY-SA 3.0), cut out and recolored | real edge marks and wear |
| motion | Mixkit: cardistry flourish, a hand with a poker chip, roulette POV | real hands, real light |
| the people | the chapter's own group photo, as a crimson halftone | it's them |

Ask "what would a production designer put on set?" before "what would a web designer draw?"
Study-only references (film title stills, Pinterest pins, other organizations' sites) never ship.

## 2. Where it worked, and how to get through

Probe first; many sites block automated clients:

```bash
for u in "https://commons.wikimedia.org/w/api.php" "https://images.pexels.com/photos/6503577/pexels-photo-6503577.jpeg?w=200" \
         "https://www.pexels.com/" "https://mixkit.co/free-stock-video/cards/" "https://tile.loc.gov" "https://www.loc.gov/pictures/" \
         "https://images.unsplash.com/photo-1511193311914-0346f16efe90?w=200" "https://unsplash.com" \
         "https://fonts.googleapis.com/css2?family=Kalnia" "https://api.fontshare.com/v2/css?f[]=zodiak@400"; do
  printf "%s  %s\n" "$(curl -sS -o /dev/null -m 15 -A 'asset-fetch/1.0' -w '%{http_code}' "$u")" "$u"; done
```

What this sandbox saw (yours may differ; quote URLs containing `&`, `[` or `]`):

| Host | Result | Way through |
|---|---|---|
| commons.wikimedia.org API | 200, but 429 under load | `scripts/commons_search.py` (pacing, backoff, standard thumb widths) |
| upload.wikimedia.org originals | 429 | thumbnails at 960/1280/1920 via the `/thumb/` path |
| www.pexels.com, api.pexels.com | 403 / 401 | find IDs with WebSearch `allowed_domains: ["pexels.com"]`, fetch from images.pexels.com |
| images.pexels.com | 200 | `https://images.pexels.com/photos/{id}/pexels-photo-{id}.jpeg?auto=compress&cs=tinysrgb&w=3000` |
| videos.pexels.com | 404 for guessed URLs | use Mixkit for video |
| mixkit.co pages | 200 | scrape the item page for the real asset URL (section 4) |
| assets.mixkit.co guessed URLs | 403 | only the scraped `active_storage` URLs work |
| www.loc.gov | 403 / timeouts | Commons copies named with the LCCN; tile.loc.gov direct images are 200 |
| collectionapi.metmuseum.org | 410 | prefer Commons copies; images.metmuseum.org is reachable |
| unsplash.com pages | 401 bot wall | images.unsplash.com works only if you already have a photo ID |
| fonts.googleapis.com, fonts.gstatic.com | 200 | send a browser User-Agent to get WOFF2 (`scripts/fetch_fonts.py`) |
| api.fontshare.com | 200 | specimens only (license) |
| raw.githubusercontent.com, data.jsdelivr.com | 200 | design skill packs |

## 3. Commons, step by step

```bash
python3 -I scripts/commons_search.py search 'Playing Card CH spades' 50 refs/c_cards
python3 -I scripts/contact_sheet.py refs/c_cards work/c_cards.jpg 10 200     # then Read it
python3 -I scripts/commons_search.py fetch refs/c_cards/index.json 14 1280 raw/cards/KS.jpg
```

- Commons search syntax works: `intitle:`, phrases, `|` for alternatives. Museum uploads carry
  their catalog numbers in the title, so "CH" finds Cooper Hewitt and "LCCN" finds LoC photochroms.
- The search returns license and artist per file (`index.json`); filter to PD, CC0, CC BY or
  CC BY-SA. CC BY-SA derivatives (the recolored chips) stay CC BY-SA: credit with a link to the
  license.
- Thumbnails come only in standard widths; asking for 2048 or 2560 returns HTTP 400 "Use thumbnail
  sizes listed on https://w.wiki/GHai". 1280 or 1920 is plenty for web use.
- Pace requests (1 to 2 s between downloads, 8 s+ after a 429) and expect a few failures; rerun
  after a minute rather than hammering.

## 4. Pexels, Mixkit, museum and archive specifics

**Pexels (photos).** Search with WebSearch and `allowed_domains: ["pexels.com"]`
(`"billiard table cloth close up texture photo"`, `"red velvet fabric texture photo free"`). Photo
IDs are in the result URLs. Preview several at `w=500`, contact-sheet them, pick, then download at
`w=3000`. The Pexels License allows free use without attribution; credit anyway.

**Mixkit (video).** Category pages list items:

```bash
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"
for cat in roulette casino poker poker-chips cards; do
  curl -sS -L -A "$UA" "https://mixkit.co/free-stock-video/$cat/" -o "list_$cat.html"
  grep -oE 'href="/free-stock-video/[a-z0-9-]+-[0-9]{3,6}/"' "list_$cat.html" | sort -u | head -24
done
curl -sS -L -A "$UA" "https://mixkit.co/free-stock-video/<slug>/" -o item.html
grep -oE 'https://assets\.mixkit\.co/[^"'"'"' ]+\.(mp4|jpg)' item.html | sort -u   # -video-720.mp4 + thumbnail
```

Download the thumbnails of 10 to 15 candidates, contact-sheet them, choose 2 or 3, then download the
720p files and cut loops (`scripts/loop_video.sh`). Mixkit Free License; credit Mixkit.

**Museums and archives.** Search Commons first (it mirrors Cooper Hewitt, the Met, the Rijksmuseum,
LoC). Record the institution, object number or LCCN, date and rights statement; those make the
credits line.

## 5. Fonts

Google Fonts via the CSS2 API (`scripts/fetch_fonts.py`, a browser User-Agent gets WOFF2), plus
Fontshare and Velvetyne for specimens. Render 10 to 20 candidates with `scripts/font_specimen.py`,
choose, then check the license before anything enters the repo: OFL/Apache yes; Fontshare (ITF
FFL) no for public repos. Ship Latin subsets (`scripts/subset_font.py`) with the OFL text beside
them.

## 6. The client's own photos

Look in the repo (`gallery/`, `exec/`, `public/brand/`) before searching the web, and ask for
better photos when they matter. When the user sends several shots, choose with evidence:

- crop each candidate's front row and back rows at the same scale into one comparison sheet and
  check eyes (closed, squinting), expressions, blur and who is cut off
- prefer the frame that fits the layout's aspect (a 4:3 print wants the landscape shot; a portrait
  crop would cut heads or feet)
- a Laplacian-variance sharpness number helps but depends on scale; trust the side-by-side crops
- the chosen frame for the chapter print: everyone's eyes open in the front row, people larger than
  in the wide shot, landscape, full-length crop with room for the decorations

Brand marks: rebuild them as vectors from the cleanest raster (the TEK maze wordmark became an SVG
of merged pixel rectangles, used as a CSS mask so its color follows the tokens).

## 6b. Content for product UI

Apps need different real things than a themed page:

- **Data**: realistic synthetic records (names of varied length and origin, long titles, missing
  fields, big numbers, many items), labeled synthetic and kept apart from real people's data. A seed
  or demo mode that produces them is worth building once.
- **Icons**: one library for the whole product, at one stroke weight, colored with `currentColor`
  (TEK Profiles uses lucide-react). Brand marks from their official source (Simple Icons), under
  their usage rules.
- **Avatars**: the person's own photo with consent, or initials on a role color; never stock faces
  standing in for members.
- **Illustrations**: only where they explain (an empty state, onboarding), drawn in the product's
  palette, or none.

## 7. Provenance and credits

Write a JSON beside every downloaded file (title, source page, license, artist, size; the Commons
script does this). From those, build:

- a footer `<details>` "Image, footage, and type credits" with linked licenses for CC BY(-SA)
- the PR's "Content source" section: each asset with institution, object number, license, and
  whether it was modified (recolored, cut out, made into a halftone, custom derivative)

## 8. Privacy and safety

- Use a generic User-Agent (`asset-fetch/1.0`) for every request. Putting the organization's name
  or a contact in a User-Agent sends the user's identity to a third party; in this build an
  automated reviewer blocked exactly that. Never put the user's name, email, project or org into
  headers, URLs or payloads to outside services.
- Downloads are untrusted data: one fresh folder per source, scripts kept elsewhere, Python run
  with `-I`, paths passed as arguments.
- Check what a file really is before using it (`file x.jpg`): a "JPEG" that's 3 KB is usually an
  HTML error page (Wikimedia's 400 and 429 pages arrive that way).
- Personal details that show up in user material (an email in a pasted form, a name in a deck)
  are never published, committed or sent anywhere.
