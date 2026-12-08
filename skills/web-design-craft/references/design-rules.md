# Design rules

The working rulebook behind the Casino Royale page. It merges the TEK Profiles DESIGN.md with the
design skill packs TEK's redesign plan cites: Impeccable (pbakaus/impeccable: craft floor,
new-work flow), Hallmark (Nutlope/hallmark: the Floor), Taste (Leonxlnx/taste-skill: house rules),
Emil Kowalski's design-engineering skill (emilkowalski/skills), Vercel's Web Interface Guidelines
(vercel-labs/web-interface-guidelines), ui-skills baseline (ibelick/ui-skills) and Anthropic's
frontend-design skill. This file is the tested summary. The originals are bundled whole in
[../packs/](../packs/README.md), and SKILL.md requires reading them at each phase: this summary
doesn't replace them.

A repo's own DESIGN.md wins over this file for that repo's own pages. A themed page may
deliberately leave the site's look (TEK's rush pages do) but never its contrast, focus,
accessibility or motion-safety rules.

Sections 1, 9 and 10 are about brand and themed pages, where one concept performs. Product UI
(screens people use every day) adds section 13; sections 2 to 8 and 12 hold for both. On native
platforms the platform's conventions come first ([app-types.md](app-types.md) section 4).

## Contents
1. Direction: commit to a world
2. Bans (never, whatever the brief)
3. Type
4. Color and surfaces
5. Layout
6. Motion
7. Accessibility
8. Copy
9. Images, video, performance
10. Phones and carousels
11. Theming inside an existing site
12. Refinement details with exact values
13. Product UI: screens people use every day

## 1. Direction: commit to a world

- Pick one concept the whole page performs, and make it physical. Casino Royale became a lamp-lit
  table: crimson felt with a printed gold arc ("The House Always Wins"), a dealt royal flush of
  real 1900 cards with a custom TEK ace, chips you can flick, each night of rush a playing card,
  the deadline the ace, a croupier's "Faites vos jeux" that turns to "Rien ne va plus" when rush
  closes. A theme that's only a color scheme on a template is the failure mode.
- Abstract, not literal: the theme as material and ritual, not clip art. No film stills, logos,
  trademarked characters or celebrity likenesses (no Bond, no 007).
- One idea per screen, about 80 words per screen; each section is one or two screens tall. The
  hero is the headline, one sentence and its actions.
- One authored signature moment (the deal), plus quiet supporting interactions. Not a scatter of
  effects, not one identical entrance on every section.
- When torn between refined and committed, commit. "Don't play it safe" is the default for themed
  work; restraint lives in the mechanics, not the idea.
- The memory test: if someone left after one screen, what would they describe an hour later? If
  the honest answer is a mood, the concept hasn't committed yet.

## 2. Bans

These read as generated. Don't ship them:

- an eyebrow or kicker label above a heading; labels in tracked capitals or small caps (labels,
  captions, table heads, tags and nav are the body face, a step smaller, sentence case)
- middle-dot-joined meta strings, arrows glued to link text, decorative status dots
- one italic word inside a roman heading; gradient text; purple-to-blue gradients
- section numbers (01 / 02 / 03) unless the sequence itself is information
- a card inside a card; same-size icon-plus-heading cards as the page structure; the hero-metric
  template (big number, small label, supporting stats)
- glass and blur as decoration; a colored bar down one side of a box; hard offset shadows outside
  a genuinely neobrutalist world
- emoji or Unicode glyphs as icons (draw SVG, one stroke and weight)
- invented metrics, testimonials, logo walls or case-study counts; fake people
- a system display face (Impact, Arial Black, the platform sans) as the display voice
- geometric masks faking a photographic cutout (derive an alpha matte from the real image)
- `transition: all`; animating width, height, top or left; page-load fade-up cascades; bouncy or
  back easing; overshoot above about 1%; particles and glows; holds over a second; `scale(0)`
  entrances
- `outline: none` without a visible `:focus-visible` replacement; `user-scalable=no`
- a modal for a task that needs neither interruption nor protected focus
- carousels and auto-rotating tabs as a default (Taste bans them). When the user asks for a
  carousel, build it so it makes sense (section 10).

## 3. Type

- Choose from rendered specimens of real copy on the real background, never from a font list
  (`scripts/fetch_fonts.py` + `scripts/font_specimen.py`). The Casino Royale shortlist ran about 20
  families; Kalnia (display), Hanken Grotesk (text) and Bodoni Moda Italic (the croupier's voice)
  won.
- Avoid the faces every generated page uses: Inter or DM Sans as display, Playfair Display,
  Fraunces, Cormorant, Lora, Crimson, Newsreader, Syne, Space Grotesk, Space Mono, IBM Plex,
  DM Serif, Outfit, Plus Jakarta Sans, Instrument Sans, Montserrat-as-luxury.
- Variable axes are a tool: Kalnia's width axis let every title run at `font-stretch: 112%`
  (125% was too wide for the column: measure with a script instead of guessing).
- Display sizes: section titles up to about 6.5rem; a hero title can go larger when it is the
  concept (`clamp(3.25rem, 8.3vw, 9.5rem)` on the table); line-height about 0.88 to 0.9 for
  display; tracking never tighter than -0.04em; `text-wrap: balance` on headings.
- Body: 65 to 75ch measure, 1.6 line-height, about 17px. Obvious scale and weight steps.
- Product UI text needs a workhorse: many weights, tabular figures, clear small sizes. The system
  UI stack is a sound choice for tools that should feel native, and the platform face is the
  default on iOS and Android. The avoid list above is about display voices.
- Self-host WOFF2 Latin subsets with their license text; `font-display: swap`; preload the one or
  two fonts the first screen needs. Licenses: OFL/Apache (Google Fonts) are fine to commit.
  Fontshare's ITF Free Font License forbids redistribution from a public repository: specimens
  only (Zodiak was rejected for this reason and swapped for Bodoni Moda).
- Mask-rise titles (TEK Profiles): the title's inner span starts at `translateY(100%)` with
  `clip-path: inset(0 0 100% 0)` and rises to `inset(-0.4em -0.2em -0.3em -0.2em)` (negative
  insets so tight display line-heights don't clip ascenders). Arm only titles below the fold.
- Small details: curly quotes, the real ellipsis, non-breaking spaces inside dates and times
  (`January&nbsp;25`, `11:59&nbsp;PM`), tabular numbers in timetables.

## 4. Color and surfaces

- Derive the palette from the materials: felt crimson #84101b, deep felt #3c0509, ink #14100e,
  card stock #f4f0d8, cream #f2eadb, gold print #d4ad5b, card ink #242d2b, suit red #b3121f.
- Every color and font goes through a token at `:root`; no literal values past the token block.
- Contrast: body text 4.5:1, large text 3:1. On colored surfaces tint secondary text from the
  surface's hue (cream at 80% on felt), never gray.
- Surfaces are textured with real photography: tile a seamless texture made from a photo of the
  material (felt from a billiard-table photo, paper grain from a blank antique card), served as
  `image-set()` AVIF/WebP at a 512px tile, with paper blended `multiply`.
- Theme the browser's own surfaces: `::selection`, `caret-color`, `scrollbar-color`, focus rings,
  `text-underline-offset`, `accent-color`, `color-scheme`, `<meta name="theme-color">`.
- Depth: shadows carry an offset and a soft blur; stack a hairline, a contact shadow and a long
  soft shadow for paper and cards.
- Light or dark comes from the scene (a card table at night is dark), not from the category.

## 5. Layout

- Cap the container (`--measure: 82rem`) and center it; gutters `clamp(1rem, 4vw, 3.5rem)`. At
  1920 the gutters grow, the grids don't. Equal left and right content edges.
- `overflow-x: clip` on both `html` and `body` (never `hidden`, never `100vw` widths): a
  decoration that pokes out must not create sideways scroll. Then still keep decorations inside
  the gutters (the QA script flags anything past either screen edge).
- Image-bearing tracks use `minmax(0, 1fr)`; display heads get `overflow-wrap: break-word;
  min-width: 0`.
- The hero's headline, one sentence and primary action are visible at 1280x800 without scrolling.
- Decorations attached to a figure (the card back and chip on the chapter print) are positioned
  in container units (`container-type: inline-size` on the figure, then `cqw`) so they scale with
  it; give the figure `isolation: isolate` so `z-index: -1` art sits behind the frame but above
  the section background.
- Never lock text inside a fixed-ratio box. To keep a playing-card proportion and still fit long
  text, give the grid item a spacer (`li::after { content:""; grid-area: 1/1; padding-top: 140% }`)
  and put the card in the same cell: the cell is at least 5:7 and grows with its content, and the
  row stretches every card to the tallest.
- Reorder for phones with CSS only (`display: contents` on a wrapper plus `order`), so reading
  and focus order stay the source order.

## 6. Motion

TEK Profiles' spring tokens (CSS `linear()` approximations of springs) were used as-is:

```css
--spring-press: 200ms linear(0, 0.052, 0.165, 0.298, 0.427, 0.543, 0.641, 0.722, 0.787, 0.838, 0.878, 0.908, 0.932, 0.949, 0.963, 0.972, 0.98, 0.985, 0.989, 0.992, 0.994, 0.996, 0.997, 0.998, 1);
--spring-snap: 230ms linear(0, 0.027, 0.093, 0.181, 0.278, 0.377, 0.471, 0.557, 0.634, 0.702, 0.76, 0.809, 0.85, 0.884, 0.911, 0.933, 0.95, 0.964, 0.974, 0.982, 0.988, 0.992, 0.996, 0.998, 1);
--spring-glide: 440ms linear(0, 0.048, 0.159, 0.295, 0.434, 0.561, 0.67, 0.761, 0.832, 0.887, 0.928, 0.957, 0.977, 0.99, 0.998, 1.003, 1.005, 1.006, 1.006, 1.006, 1.005, 1.004, 1.003, 1.002, 1);
--spring-morph: 520ms linear(0, 0.043, 0.144, 0.269, 0.397, 0.518, 0.624, 0.714, 0.788, 0.846, 0.891, 0.926, 0.951, 0.969, 0.982, 0.99, 0.996, 1, 1.002, 1.003, 1.003, 1.003, 1.003, 1.002, 1);
--spring-panel: 550ms linear(0, 0.037, 0.124, 0.233, 0.346, 0.455, 0.554, 0.64, 0.713, 0.774, 0.824, 0.864, 0.896, 0.921, 0.941, 0.956, 0.967, 0.976, 0.983, 0.988, 0.991, 0.994, 0.996, 0.997, 1);
```

Emil Kowalski's easing for everything else: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for
entering and UI feedback, `cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement, never
`ease-in` on UI. Durations: press 100 to 160ms, tooltips 125 to 200ms, dropdowns 150 to 250ms,
modals and drawers up to 500ms; UI motion stays under 300ms. Exits faster than entrances.

- Interactions that should feel physical (deal, drag, fling, spring back) run on a small spring
  integrator in JS (see [build-patterns.md](build-patterns.md)): damping ratio 0.86 or higher, so
  nothing overshoots more than about 1%, and the loop sleeps when everything settles.
- Press feedback `scale(0.97)`; hover effects only inside
  `@media (hover: hover) and (pointer: fine)`; a hovered element keeps still while a child moves,
  so it never slides out from under the pointer.
- Animate transform and opacity (and clip-path, mask, filter when smooth). Transitions, not
  keyframes, for anything rapidly retriggered (they're interruptible).
- 3D card flips were banned by the TEK design doc; a card "turns" with a 2D `scaleX` squash
  through 0, swapping faces at the midpoint, which reads as a flip without the 3D look.
- `prefers-reduced-motion: reduce` gives a still, complete page: no deal, videos paused, rises
  disarmed, state changes instant. Gate every motion rule inside
  `@media (prefers-reduced-motion: no-preference)` rather than undoing it afterwards.
- No animation on keyboard-triggered changes; gestures (drag, swipe, flick) always have a tap or
  keyboard alternative.

## 7. Accessibility

- Skip link, landmarks, one `h1`, ordered headings, `lang` on foreign phrases
  (`<h2 lang="fr">Faites vos jeux.</h2>`).
- Visible `:focus-visible` on everything interactive, appearing instantly, colored for its
  surface (gold on felt, crimson on paper).
- Targets at least 44px on touch (inline text links in a sentence are exempt), and at least 24px
  with a pointer (WCAG 2.5.8). `qa_layout.cjs` checks both.
- `<button>` for actions, `<a>` for navigation. Icon-only buttons get `aria-label`; decorative
  art `aria-hidden="true"`; the hero's dealt cards are one `role="img"` with a full description.
- State is never color alone: played nights say "Played", tonight's says "Tonight at 8:00 PM".
- Screen readers get full dates where the eye gets "Monday" (visually hidden ", January 25").
- After a state change caused by a control (turning a card over), move focus somewhere sensible
  (the card's heading with `tabindex="-1"`).
- Any video that moves for more than 5 seconds has a pause button (WCAG 2.2.2), is muted, plays
  only on screen, and starts paused under reduced motion or Save-Data.
- FAQs as native `<details>`/`<summary>`; `::details-content` with `interpolate-size` animates the
  height where supported.

## 8. Copy

- The product's own language and the user's own words (deck slogans, event names). Controls name
  their action ("Fill out the interest form", "Add the deadline to your calendar"); sentence case
  on the themed page; American English.
- Theme lines carry the voice; facts stay plain. "We're a professional technology fraternity. The
  cards are just for January." keeps a themed page honest.
- Dates and times through `Intl.DateTimeFormat` in the organization's timezone.
- Mark every mock in the PR; never present invented facts as confirmed.

## 9. Images, video, performance

- Real media, processed into the page's palette (see [media-sourcing.md](media-sourcing.md) and
  [asset-pipeline.md](asset-pipeline.md)).
- `<picture>` with AVIF then WebP; explicit `width`/`height`; `loading="lazy"` below the fold;
  `fetchpriority="high"` and a preload for what the first screen needs.
- Video: `muted loop playsinline preload="none"` with a poster, AV1 WebM first then H.264 MP4,
  played by an IntersectionObserver only while visible.
- Budget seen on the shipped page: about 1.3 MB first load on desktop, 1.2 MB on a phone, about
  0.5 MB of video as you scroll.
- Root-relative URLs for a page in a folder (`/rush/SP27/...`) so `/rush/SP27` without the
  trailing slash (as pasted into an Instagram bio) still loads its CSS, fonts and images.

## 10. Phones and carousels

- Test 320, 360, 375, 390, 414, 430, 600, 640 and the tablet band 641 to 920 (bugs hid there).
- The signature moment must happen where a phone can see it: on phones the dealt hand moved up
  under the title (CSS `order`), so the deal plays in the first screen.
- If a set of cards becomes a carousel (the user chose one over a vertical list):
  - align the first card to the page gutter, with the next card visibly peeking
  - show the whole set and the current position: a row of all the dates above the cards that
    marks the one in view (`aria-current`) and jumps to any card on tap or keyboard
  - open it on the item that matters now (tonight's or the next event during rush)
  - every card at least the base proportion and as tall as its content, all the same height
  - one corner index instead of two on narrow cards, so the text gets the width
- Played or expired items stay readable: a face-down card shows its date and name on a label and
  turns over with a tap.
- Something users must always reach (the themed Rush link) sits in the phone header next to the
  menu button, not inside the menu.

## 11. Theming inside an existing site

- A themed element inside a plain site (the Rush nav card) is a requested exception: keep it
  small, keep the site's focus ring and touch target, document it in the PR, and make it removable
  in one block with a comment saying how.
- Know the cascade before writing a rule: TEK's `site.css` loads after each page's inline
  `<style>`, so it wins ties; a universal `* { font-family: Inter }` rule means a themed child
  needs its own `font-family`; a list reset like `ol[role="list"] { padding: 0 }` (0,1,1) beats a
  bare `.deck` (0,1,0), so the carousel padding needed `.nights .deck`.
- Reuse the site's own patterns for site-level features (the interest form button reused
  `.site-cta--primary` and the layout from the last time the form was open in git history).

## 12. Refinement details with exact values

From the better-interface pack (jakubkrehel/skills) and Emil Kowalski's review standards: what
to check once the direction is set. A deliberate project convention outranks these. The same
thing done two ways within one project is always a finding.

| Area | Check | Fix |
|---|---|---|
| layout | `width: 100vw` | `width: 100%` (100vw includes the scrollbar and adds sideways scroll) |
| layout | `height: 100vh` on a full-height phone pane | `100dvh`, with bottom actions in stable chrome |
| layout | a fixed `height` on a box that holds text | `min-height` (text must be able to grow; see the cards in section 5) |
| layout | truncating or wrapping flex child without `min-width: 0` | add it; round icons and avatars get `flex-shrink: 0` |
| layout | a reusable component switching on `@media` | `@container` on its parent |
| layout | sticky header without scroll padding | `scroll-padding-top` equal to its height |
| layout | `env(safe-area-inset-*)` without `viewport-fit=cover` | add it to the viewport meta |
| type | `line-height` in px or rem | unitless |
| type | `letter-spacing` in px | the same value in `em` |
| type | weights 100 to 300 on text under 18px | 400 or heavier |
| type | `text-wrap: balance` on paragraphs | `pretty` on paragraphs, `balance` on headings |
| type | numbers that change or line up (countdowns, times, prices) | `font-variant-numeric: tabular-nums` |
| type | `...`, `--`, straight quotes, hyphen ranges | the ellipsis, em or en dash, curly quotes |
| type | a `font-weight` the loaded files don't include | load it or use a shipped weight (variable ranges in `@font-face`) |
| type | inputs under 16px on phones | 16px (iOS zooms otherwise) |
| type | `-webkit-font-smoothing` inside components | set it once on the root |
| color | a literal color in a component where a token exists | the role token |
| color | a semantic token named for a hue or component | name it for its role (`--text-on-paper`) |
| color | text on an alpha color or a photo | measure the rendered pair, or use a solid token |
| color | a status hue within 15 degrees of the accent | move it, or treat the destructive action distinctly |
| polish | nested rounded surfaces with even padding | outer radius = inner radius + padding (+ border) |
| polish | a border used only for depth | layered transparent shadows; keep borders for dividers, inputs and selected states; keep `border: 1px solid transparent` under shadow rings for forced colors |
| polish | content images without an edge | a 1px inset outline at `rgba(0,0,0,0.1)` (white at 0.1 on dark) |
| polish | geometric centering that looks off | nudge optically (a play triangle toward its point, 2px less padding on an icon's side) |
| polish | icons with hard-coded fills | `currentColor`, one library, stroke matched to the text weight beside it |
| polish | `:hover` outside `@media (hover: hover)` | wrap it, and set `-webkit-tap-highlight-color` where a control draws its own press |
| polish | a scrollable overlay without containment | `overscroll-behavior: contain` |
| writing | "click here", two identical "Learn more" links | name the destination |
| writing | "Oops", "Something went wrong", "successfully", routine "Please" | say what failed and the next step; cut the filler |
| writing | OK / Yes / No buttons; toggles labeled "Disable ..." | verb plus object; describe the ON state |
| writing | an `aria-label` that omits the visible text, or names the icon ("Trash") | start with the visible text; name the action ("Delete project") |
| motion | an animation on something seen 100+ times a day or triggered by keyboard | remove it |
| motion | enter durations | about 150ms small, 250ms menus, 350 to 450ms panels; exits shorter and smaller than enters |
| motion | a press | scale 0.96 to 0.97 (TEK uses 0.97) |
| motion | a group entering at once on a rare screen | stagger about 30 to 100ms, non-uniform |
| motion | state animations on first render | skip them; animate changes, not arrival |
| motion | "it looks cool" on a frequent element | delete it. When unsure, the strongest motion fix is often deletion |

Motion fixes in order of preference: delete, reduce, fix the easing, fix the origin, make it
interruptible, move it to transform and opacity, make enter and exit asymmetric, then polish.
Before calling motion done, slow it down (DevTools animation speed, or a long duration in a test)
and watch it frame by frame.

## 13. Product UI: screens people use every day

A brand page performs one idea; a product screen serves a job done many times. Sections 2 to 8
and 12 hold; these rules add what apps need. Where the product's own DESIGN.md decides otherwise,
it wins.

- **Every state is designed**, not just the full one: loading (a skeleton shaped like the content
  for waits over about 300 ms, nothing for shorter ones), empty (what goes here, why it's empty, the
  one action that fills it), partial, error (what failed and what to do, with the user's input
  kept), slow or offline, no permission, and success. First use is its own state.
- **Forms**: a visible label for every field (a placeholder is not a label), sensible defaults,
  the right `type`, `autocomplete` and `inputmode`. Validate when a field is left and on submit,
  not on every keystroke. Put errors next to their field, summarize them on submit and move focus
  to the summary, wire `aria-invalid` and `aria-describedby`, and never clear what was typed.
  Disable submit only while submitting, and show that it is.
- **Tables and lists**: text left, numbers right in tabular figures, headers that stay visible,
  sorting and filters that show they're on, row height chosen for the job (compact to scan,
  comfortable to read), truncation with the full value on hover and focus, and different messages
  for "nothing yet" and "nothing matches". On phones, a list of cards carrying the two or three
  fields that matter, not a squeezed table.
- **Navigation**: the current place is marked (`aria-current`) and things stay where they were on
  every screen. A desktop sidebar becomes a top bar with a menu or a bottom bar on phones. Every
  view and filter has a URL, and Back works.
- **Feedback**: confirm in place (a saved status beside the thing saved). Toasts are for
  background events and undo, never for errors that need action. Destructive actions are undoable
  (preferred) or confirmed by a button that names the object ("Delete 3 projects").
- **Optimistic updates** for fast, low-risk actions, rolled back with a visible error if they
  fail; a pending state for slow ones.
- **Hierarchy and density**: one primary action per view, quiet secondary actions, grouping by
  space before lines and boxes, forms and tables on one grid. Choose density for the job and keep
  it consistent across screens.
- **Light and dark** from role tokens, designed together: dark surfaces are near-black and get
  lighter as they rise (not an inverted light theme), shadows give way to tints and hairlines, and
  contrast is checked in both. Follow `prefers-color-scheme`, with an override if the product
  offers one. Check both with `qa_layout.cjs --schemes light,dark`.
- **Numbers, dates and names** through `Intl` in the user's locale and time zone (relative for
  recent events, absolute on hover), with plural rules. Design for the longest name and the empty
  field.
- **Keyboard**: everything reachable; Escape closes overlays and focus returns to what opened
  them; shortcuts for frequent actions on desktop products, shown in menus and tooltips. A command
  palette only when there are enough commands to need one.
- **Responsiveness is design**: respond to input within 100 ms (keep INP under 200 ms), show
  progress past a second, and reserve space so arriving data doesn't shift the layout.
- **Charts**: use the `dataviz` skill when it's installed. Label lines directly, start bars at
  zero, one color per meaning in both themes.
