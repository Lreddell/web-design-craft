# Build patterns

The architecture and code patterns from the shipped Casino Royale page (`rush/SP27/` in
Website-TEK: `index.html`, `rush.css`, `rush.js`, `assets/`, `calendar/`): a static page in plain
HTML, CSS and JavaScript. Reuse them; adapt the theme. The ideas carry into frameworks (tokens in
one place, states from a table with a preview switch, springs, reels that play only on screen, a
carousel that shows position); how to build them inside a framework app, and how to run and verify
one, is in [app-types.md](app-types.md) section 3.

## Contents
1. Architecture decision
2. File layout and URLs
3. The head
4. Markup first, script second
5. CSS structure
6. Date-driven states
7. Springs: physical interaction without a library
8. Signature interaction: the deal
9. Cards that turn over
10. Reels (looping video)
11. The lamp reveal
12. Titles that rise, the bar, scroll spy
13. The phone carousel with a date row
14. Wiring a themed page into an existing site
15. Interest form and application links

## 1. Architecture decision

Stay in the repo's stack unless it genuinely limits the product. Website-TEK is static HTML, CSS
and vanilla JS on Vercel with no build step; the example (FA27) is static too. Everything planned
(springs, drag, video, date states, halftone reveal) fit in about 900 lines of plain JS with zero
dependencies, so the page stayed static and the PR said why. GSAP or three.js were considered and
not needed; reach for a library only when the signature interaction truly requires it, and vendor
it locally.

## 2. File layout and URLs

```
rush/SP27/
  index.html  rush.css  rush.js
  assets/img/    cards, felt, paper, chips, halftone + photo, photochrom, OG image, suit art
  assets/video/  *.webm (AV1), *.mp4 (H.264), *-poster.webp
  assets/fonts/  *.woff2 + OFL-*.txt
  calendar/      one .ics per event + all events
```

- Folder named for the term like the national site (`/rush/FA27/` → `/rush/SP27/`).
- Root-relative URLs everywhere in the page and in JS (`/rush/SP27/assets/...`). Relative URLs
  broke at `/rush/SP27` without the trailing slash (Vercel serves it there): the stylesheet,
  fonts and images 404ed. A Playwright route that serves the HTML at the no-slash URL catches it.

## 3. The head

Title `Spring Rush 2027: Casino Royale | Tau Epsilon Kappa at Indiana University` (the site's
"X | Org" pattern), description, canonical, Open Graph and Twitter `summary_large_image` with a
1200x630 image, `theme-color` matching the bar, the site favicon, preloads for the two
first-screen fonts and the hero texture, then the stylesheet, then an inline
`document.documentElement.classList.add("js")` so CSS can tell a scripted page from a bare one.

## 4. Markup first, script second

All content lives in the HTML: every night with its times in `data-start`/`data-end` (ISO with
offset; a night with two dates uses `data-nights="start/end start/end"`), every link, every
caption. The page reads completely with JavaScript off. JS only adjusts: which state copy and
links show, statuses on cards, motion. Hooks are `data-*` attributes (`data-hero-primary`,
`data-bar-cta`, `data-finale`, `data-apply-url`, `data-interest-url`), never styling classes.

Inline SVG sprite at the top of `<body>` with `<symbol id="suit-spade">` etc.; skip link first.

## 5. CSS structure

Order: `@font-face` → `:root` tokens (colors, fonts, spring and ease tokens, `--gutter`,
`--measure`, `--bar-h`) → base and browser surfaces → shared surfaces (`.felt`, `.felt--ink`,
`.felt--deep`, `.paper` with `image-set()` textures) → components (buttons, text links, bar) → each
section in page order → responsive blocks (1100, 920, 820, 640, 380) → reduced-motion gating.

- Interactive transforms read CSS variables set by JS:
  `transform: translate(var(--dx), var(--dy)) rotate(calc(var(--a) + var(--dr))) translateY(calc(-170% - var(--lift))) scale(var(--s))`.
- Register animatable custom properties with `@property` (the lamp radius transitions).
- Before JS runs, a scripted page can park elements at their start position (cards in the shoe)
  so there is no flash; JS adds `.is-live` and takes over.

## 6. Date-driven states

```js
const TZ = "America/Indiana/Indianapolis";
const OPEN_START = Date.parse("2027-01-25T00:00:00-05:00");
const DEADLINE  = Date.parse("2027-02-06T23:59:59-05:00");
const params = new URLSearchParams(location.search);
const preview = params.get("date");                       // ?date=2027-01-26T15:00 (read as Eastern)
let now = Date.now();
if (preview !== null) { const t = parsePreview(preview); if (!Number.isNaN(t)) now = t; }
const phase = now < OPEN_START ? "pre" : now <= DEADLINE ? "open" : "closed";
document.documentElement.dataset.rush = phase;
```

- Day math in the organization's timezone with `Intl.DateTimeFormat(...).formatToParts()` →
  a day index, so "tonight" and "tomorrow" are right for an Indiana visitor at 11 PM.
- Each item gets a state (played, live, tonight, upcoming) and a status line ("Opening night",
  "Tonight at 8:00 PM", "Happening now", "Tomorrow", "Next up", "Due tonight at 11:59 PM",
  "Played", "Closed").
- Phase drives copy and links: pre shows the interest form and the countdown to the first night;
  open shows the application (or the interest form until its URL exists) and days or hours left;
  closed hides open-rush links, rewrites the lede and the finale, and swaps the croupier's call.
- `?date=` previews any moment and shows a visible "Previewing this page as of ..." note so a
  preview screenshot is never mistaken for the live state. QA every phase through it.
- Rebuild rich text with nodes, not `innerHTML`:
  `el.replaceChildren("Start with the ", linkNode, " so we can keep you posted.")`.

## 7. Springs: physical interaction without a library

```js
class Channel {                                   // one animated number
  constructor(value, epsilon) { this.x = value; this.v = 0; this.epsilon = epsilon; this.held = false; this.to(value); }
  to(target, stiffness = 170, damping = 0.88) { this.target = target; this.k = stiffness; this.c = 2 * damping * Math.sqrt(stiffness); }
  step(dt) { if (this.held) return; const a = -this.k * (this.x - this.target) - this.c * this.v; this.v += a * dt; this.x += this.v * dt; }
  get settled() { return !this.held && Math.abs(this.x - this.target) < this.epsilon && Math.abs(this.v) < this.epsilon * 10; }
  rest() { this.x = this.target; this.v = 0; }
}
const moving = new Set(); let frame = 0, last = 0;
function wake(body) { moving.add(body); if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }
function tick(time) {
  const dt = Math.min(Math.max((time - last) / 1000, 0), 1 / 20); last = time;
  const steps = Math.max(1, Math.ceil(dt * 240)), h = dt / steps;     // semi-implicit Euler at 240 Hz
  for (const body of moving) {
    for (let i = 0; i < steps; i++) for (const c of body.channels) c.step(h);
    if (body.channels.every(c => c.settled)) { body.channels.forEach(c => c.rest()); moving.delete(body); }
    body.render();                                                      // writes CSS variables
  }
  frame = moving.size ? requestAnimationFrame(tick) : 0;               // sleeps when nothing moves
}
```

Damping ratio 0.86 or more keeps overshoot under about 1%. Drag: pointer capture, track recent
velocity, `held = true` while dragging; on release give the channel the velocity and a target. A
press under 450 ms without movement is a tap (turn the card). Flicked chips project momentum
(`target = x + v * 0.18`, clamped to the table) and spin a little.

## 8. Signature interaction: the deal

Cards start face down at a "shoe" off the top-right, fly to their fan positions one after another
(85 ms stagger, stiffness 150, damping 0.9), then turn face up in sequence (95 ms stagger,
stiffness 320, damping 0.92). "Deal again" turns them down, gathers them, fans them out and turns
them up, then puts focus back on its button. Hover lift only on fine pointers. Under reduced
motion the hand is simply there, face up. The fan geometry is computed (pivot, radius, angles
±24/±12/0 degrees, ±20/±10 on phones) and the printed arc band on the felt is an SVG whose paths
were computed in Python, not eyeballed.

## 9. Cards that turn over

Played nights lie face down with a label button on the back: date, name, "Played. Turn it over"
(on desktop) so they stay readable. The turn animates `--turn` (scaleX) from 1 through 0 and back,
swapping faces at the midpoint; afterwards the card's status reads "Played" and focus moves to its
heading (`tabindex="-1"`). This replaced a 3D flip the design doc banned.

## 10. Reels (looping video)

An IntersectionObserver (threshold 0.2) plays a reel when visible and pauses it when not. Each reel
has a toggle button ("Pause"/"Play", `aria-label="Pause the roulette wheel video"`). Under reduced
motion or `navigator.connection.saveData` reels start paused with the poster showing.

## 11. The lamp reveal

The photo sits on top of the halftone, masked to a circle that follows the pointer:

```css
.print__photo { mask-image: radial-gradient(circle var(--lamp) at var(--mx) var(--my), #000 72%, transparent 100%); }
@property --lamp { syntax: "<length>"; inherits: true; initial-value: 0px; }
@media (prefers-reduced-motion: no-preference) { .print__frame { transition: --lamp 440ms var(--ease-glide); } }
.print.is-shown .print__photo { mask-image: none; }
```

On `pointerenter` (fine pointers only) set `--mx/--my` and `--lamp` to 20% of the frame width; on
`pointerleave` set it to 0. A visible "Show the photo" button toggles `.is-shown` for touch and
keyboard users.

## 12. Titles that rise, the bar, scroll spy

- Rise: only titles below about 90% of the first viewport get `.is-armed`; an IntersectionObserver
  adds `.is-in`. Titles already on screen never animate (no load cascade).
- The bar is transparent over the hero and solid (opaque, not 97%: text behind showed through)
  after `scrollY > 24`.
- Scroll spy with `rootMargin: "-40% 0px -55% 0px"` sets `aria-current="true"` on the nav link of
  the section in view.

## 13. The phone carousel with a date row

When the user wanted the six nights as a carousel on phones:

```css
@media (max-width: 640px) {
  .nights .deck {                 /* .nights .deck outranks the list reset that zeroes padding */
    display: flex; gap: 1.6rem; width: auto; max-width: none;
    margin-inline: calc(-1 * var(--gutter)); padding: 1.25rem var(--gutter) 1.5rem;
    overflow-x: auto; overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory; scroll-padding-inline: var(--gutter); scrollbar-width: none;
  }
  .deck > li { flex: 0 0 min(80vw, 21rem); scroll-snap-align: start; }   /* next card peeks */
  .pager { display: grid; }
}
.deck > li { position: relative; display: grid; }
.deck > li::after { content: ""; grid-area: 1 / 1; padding-top: 140%; }   /* at least 5:7 ... */
.night { grid-area: 1 / 1; }                                               /* ... and grows with text */
```

JS builds the date row (`div.pager[role=group][aria-label="Jump to a night"]` of buttons with the
card's month and day, full-date `aria-label`s, `is-played` and `is-key` classes), scrolls the deck
on click (`scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" })`), marks the nearest card
on scroll with `aria-current`, and on load during open rush scrolls instantly to tonight's or the
next night. Slide offsets are differences of `offsetLeft` from the first slide, so they don't
depend on the offset parent. Cards 820 px and narrower drop their second corner index so the text
column widens. Never put text in a box with a fixed aspect ratio and `min-height: 100%`: that
combination stopped the cards from growing and text spilled out at three widths.

## 14. Wiring a themed page into an existing site

- Add the link to the primary nav on every page that has one (TEK: index, about, members,
  activities, connect; match each file's indentation; never touch generated blocks like the
  members roster), add the sitemap entry, add the README page row.
- A themed nav link (the Rush card): markup with decorative spans, a CSS block in the shared
  stylesheet headed by a comment saying how to remove it, a 1 KB one-word font subset, a rebuilt
  mini card back. Hover/focus fans the two backs out (transform only, 0.3 s), reduced motion makes
  it instant.
- Things that must always be reachable on phones go in the header next to the menu button, not in
  the menu: duplicate the link (`.nav-rush--bar` in the header, `.nav-rush--menu` in the list) and
  show one per breakpoint; `display: none` keeps the hidden one out of the accessibility tree.

## 15. Interest form and application links

- One source of truth per link: `data-interest-url` and `data-apply-url` on the finale section;
  the pre-rush static links point at the interest form directly for no-JS visitors.
- Open rush: application once its URL is set, otherwise the interest form, otherwise Instagram.
  Closed: no form or application links at all; the FAQ answer explains closed rush instead.
- Follow the site's precedent for site-wide placement (TEK: same-tab `.site-cta--primary`
  "Fill Out Interest Form" on the homepage Recruitment card and the Connect page, minimal copy, as
  in the git history when the form was last open). Those blocks are static: they must be switched
  back by hand when the form closes, so say so in the PR and to the user.
- Don't embed Google Forms in a themed page (sign-in prompts, styling clash); link to it.
