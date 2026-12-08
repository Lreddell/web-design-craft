# Asset pipeline

How raw finds became page-ready assets. Everything runs locally with Python (Pillow with AVIF and
WebP support, numpy, OpenCV, SciPy), ffmpeg (libx264, libsvtav1), fontTools and Playwright. If a
module is missing: `pip install --quiet opencv-python-headless scipy` (or
`pip install --target <scratch>/pylib fonttools brotli` and add that folder to `sys.path`).

Work in a scratch `build/` tree, look at every intermediate (zoomed crops, 2x2 tiles, contact
sheets), and copy only finished files into the repo.

## Contents
1. Export formats and sizes
2. Antique scans: deskew, clean, rebuild
3. Custom artwork in the scan's own ink
4. Seamless material textures
5. Cutouts of real objects
6. Halftone prints of real photos
7. Video loops
8. Brand marks as vectors
9. Fonts
10. Small UI assets from big ones
11. Social image, calendars, extras

## 1. Export formats and sizes

| Asset | Size | Format and quality | Notes |
|---|---|---|---|
| cards | 560 and 320 px wide | AVIF q58, WebP q74 | `srcset` 1x/2x for the fan |
| felt tiles | 1024 px tile, shown at 512 CSS px | AVIF q72, WebP q78 | 17 to 25 KB |
| paper grain | 512 px gray tile, mean about 243 | WebP q72 | blended `multiply` |
| chips | 320 px RGBA | WebP q82 to 84 | alpha edges antialiased |
| halftone and photo | 1500x1125 | AVIF q62/55, WebP q80/74 | lazy, below the fold |
| photochrom | 1000 and 1600 px | AVIF, WebP | `sizes="100vw"` |
| video | 720p or 540x960 | AV1 WebM crf 42 + H.264 crf 30 | 150 to 430 KB per loop |
| OG image | 1200x630 | JPEG q84 | screenshot of the hero |

Pillow writes both: `im.save(p, "AVIF", quality=58, speed=4)`, `im.save(q, "WEBP", quality=74,
method=6)`. Check `features.check("avif")` once.

## 2. Antique scans: deskew, clean, rebuild

Museum scans sit on a gray card, tilted a degree or two, with collection marks. For the five
Piatnik cards:

1. **Background and bounds**: sample the four corners for the backdrop color; a card pixel is one
   that differs from it (or is clearly ink or paper). Rows and columns more than half "card" give
   the bounding box.
2. **Deskew from edges, not PCA**: on rows across the middle 60%, record the first and last card
   pixel, `np.polyfit` a line through each side, average the slopes, rotate by
   `-degrees(atan(slope))` with bicubic resampling and the backdrop as fill. PCA was confused by
   the artwork.
3. **Crop with a small inset** (3 px) after re-measuring, and resize every card to one master
   size (720x1120, the measured aspect) so the hand lines up.
4. **Remove marks** (a maker's text, a stamp): label connected components
   (`scipy.ndimage.label`) to find them, dilate the mask, `cv2.inpaint(..., cv2.INPAINT_TELEA)` for
   the low frequencies, then re-inject paper texture from a shifted high-pass copy of nearby paper,
   feathered at the edges. Plain inpainting leaves smooth plastic patches; the texture pass makes
   it read as card stock.
5. **A blank card** (all ink removed the same way) becomes the base for new cards and the source
   of the site-wide paper grain.

Zoom into corners and edges at 200 to 400% after each step; that's where crops and inpainting
fail.

## 3. Custom artwork in the scan's own ink

The TEK ace and the card back were drawn as SVG and printed onto the antique stock:

- **Trace from the original** rather than drawing a new shape: threshold the scan's spade,
  extract its contour, normalize to a 100-unit box, then symmetrize about the axis through the
  tip (average left and right halves; keep the tip and base endpoints fixed, don't clamp the
  axis, or the tip flattens). The result became the suit sprite on the whole page.
- **Compose overlays as an HTML/SVG file** at master size (text on an arc with `<textPath>`, a
  guilloche lattice of sine curves, rosettes around an ellipse, the maze wordmark) and render it
  with Playwright on a transparent background (`omitBackground: true`, deviceScaleFactor 2),
  waiting for `document.fonts.ready`.
- **Ink it like print**: alpha from the render, softened by a 0.4 to 0.45 px blur; coverage
  modulated by the paper's high-pass so the linen shows through; color applied by multiplying the
  paper by `ink / paper` (the scan's measured ink, (36,45,43), and the back's crimson,
  (158,26,40)). Ink laid this way sits in the paper instead of floating on it.

## 4. Seamless material textures

`scripts/seamless_tile.py` (felt from a Pexels billiard-baize photo, paper from the blank card):

```bash
python3 -I scripts/seamless_tile.py raw/red_baize.jpg build/felt-crimson --crop 640,2440 --size 1024 --sigma 9 --gain 3.2 --color 132,16,27
python3 -I scripts/seamless_tile.py raw/red_baize.jpg build/felt-ink --crop 640,2440 --size 1024 --sigma 9 --gain 2.6 --color 37,28,29
python3 -I scripts/seamless_tile.py build/card-blank.png build/paper-grain --crop 100,300 --size 512 --sigma 7 --gain 1.25 --gray 244
```

It keeps only the material's fine detail (luminance divided by its blur), blends the tile with a
half-shifted copy under smoothstep weights so it wraps, restores the lost variance, and multiplies
the result onto the token color. Always open the 2x2 preview: a large sigma (45) kept lighting
blotches that repeated visibly; 9 fixed it. One photo gives every felt color on the page.

## 5. Cutouts of real objects

The chips came from one photo of three chips:

- Find round objects with Hough circles (`cv2.HoughCircles`); color segmentation produced ragged
  masks on worn edges.
- Draw the mask at 4x and downsample (`INTER_AREA`) for an antialiased edge; shrink the radius a
  few pixels to drop the background halo.
- Recolor to the palette instead of hunting for the right photo: keep the red chip (slight
  channel trim), map the blue chip's luminance onto ink-to-cream for the black chip, swap R and B
  for the cream chip's marks.
- Export RGBA WebP at 320 px. For irregular objects, derive the matte from the image (edges,
  GrabCut) rather than faking it with a geometric mask.

## 6. Halftone prints of real photos

`scripts/halftone.py` writes both the print and the matching photo:

```bash
python3 -I scripts/halftone.py raw/chapter.jpg build/ --box 175,190,1810,1416 --size 1500x1125 \
    --pitch 6.2 --clahe 2.2 --grain build/paper-grain.webp
```

- Crop to the frame's aspect first; keep everyone head to toe and leave room for decorations that
  overlap the frame (the chip covered only railing).
- Tone curve: levels, then `dark = clip(((1 - g) - 0.2) / 0.72, 0, 1) ** 1.6`, so highlights stay
  paper and midtones stay open. A 45-degree screen with 3x supersampled dots.
- Group size sets the screen: pitch 7.5 px worked for a dozen people; about 50 needed 6.2 px and
  CLAHE (clip 2.2, 12x9 tiles) so faces separated from dark suits. Inspect faces at 100%, across
  every skin tone, and the whole print at display size; no one may turn into a blob.
- On the page the photo sits under the print and a pointer "lamp" reveals it
  ([build-patterns.md](build-patterns.md)); a "Show the photo" button does the same on touch.

## 7. Video loops

`scripts/loop_video.sh` cuts a seamless loop (the segment's tail crossfades into its head),
scales, grades, and encodes H.264 MP4 (faststart, 24 fps), AV1 WebM (SVT-AV1) and a poster:

```bash
bash scripts/loop_video.sh raw/100402.mp4 build/card-spring 0.5 6.2 0.6 540:-2 30 "eq=contrast=1.05:saturation=0.92"
```

Pick 4 to 13 s with steady framing and no cut; check frames around the seam. Convert the poster
to WebP. Markup: `<video muted loop playsinline preload="none" poster>` with
`<source type='video/webm; codecs="av01.0.05M.08"'>` first, then the MP4, `aria-hidden` when
decorative, plus a visible pause button.

## 8. Brand marks as vectors

The TEK maze wordmark existed only as a 232x89 PNG. Threshold the alpha, merge pixel runs into
rectangles (each row's runs, extended downward while the run below is identical), write one SVG
path of `M x y h w v h h -w z` segments with `shape-rendering="crispEdges"` (964 rects, 13 KB).
Use it as a CSS mask on a box filled with a token color, so the mark recolors per section.

## 9. Fonts

```bash
python3 -I scripts/subset_font.py "raw/Kalnia[wdth,wght].ttf" site/fonts/kalnia-latin.woff2           # page font, Latin subset
python3 -I scripts/subset_font.py "raw/Kalnia[wdth,wght].ttf" site/fonts/kalnia-rush.woff2 --text Rush --axes wdth=112,wght=700   # 1 KB, one word
```

Latin subsets landed at 35 to 54 KB per family. A one-word static instance (the nav button) is
about 1 KB, small enough to load on every page of the main site.

## 10. Small UI assets from big ones

Downscaling the card back to a 132x85 nav card turned the fine red lattice into washed-out pink.
Rebuild instead: measure how much red ink each target pixel covers (R minus G on the big image,
area-averaged with a BOX resize), stretch that coverage so thin lines read as a field, and
composite pure crimson over cream by coverage. The result read as a classic red-backed card in
3.9 KB. The same applies to favicons and badges: rebuild at size, don't shrink.

## 11. Social image, calendars, extras

- **OG image** (1200x630): screenshot the hero with Playwright at that viewport, after injecting a
  style tag that hides the bar and buttons and sets a social-sized title and lede. JPEG q84.
- **Calendars**: `scripts/make_ics.py events.json site/calendar/`, one file per event plus one
  with all of them; times in UTC with Z, CRLF, folded lines, escaped commas and semicolons.
- **Suit sprite**: one inline `<svg>` with `<symbol>`s (the traced spade, plus drawn heart,
  diamond and club paths) referenced by `<use href="#suit-spade">` everywhere.
