# QA playbook

"Use visual inspections to determine quality." Every claim about this page was checked in a real
browser, by script and by eye. This is the loop, the checks, and the bugs it caught.

## Contents
1. Run it the way people get it
2. Playwright notes
3. The matrix
4. Scripted checks
5. Looking (the part scripts can't do)
6. Critique pass
7. Review passes: interface, motion, code, linters
8. The project's verification skill
9. Bugs this loop caught (and their fixes)
10. Before you report

## 1. Run it the way people get it

A static site: serve the repo root, so root-relative paths resolve like production.

```bash
cd <repo root>
set -m                                    # job control: the next background job gets its own process group
python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &
echo $! > <scratch>/server.pid            # its PID is the group's id
...                                       # run checks
kill -- -"$(cat <scratch>/server.pid)"    # stop the whole group; never pkill by name
```

Keep `set -m` its own statement: in `set -m && server &` the whole chain goes to the background
and the server's children survive the kill (tested).

A framework app: its dev server while you iterate, its production build (`build`, then `start`)
before you call it done. Start either in its own process group (`set -m`, as above) and stop the
group: `npm run dev` is a chain of processes (TEK Profiles: npm, sh, node, `next dev`,
`next-server`), and stopping npm alone left the server answering on its port. Wait for a 200,
not a fixed sleep (the first request compiles), and read the log: a dev server may print notices
or exit once to show one. Details per kind of application: [app-types.md](app-types.md).

To test a URL without its trailing slash, serve the HTML at that path with a Playwright route
(`page.route(/\/rush\/SP27(\?.*)?$/, r => r.fulfill({ body: html, contentType: 'text/html' }))`) and
watch for 4xx responses. To compare against an older version, check it out in a temporary worktree
(`git worktree add --detach <scratch>/old <sha>`), serve it on another port, and remove it after.

## 2. Playwright notes

- The scripts load Playwright through `scripts/_pw.cjs`: a global install or `NODE_PATH` first,
  then the project in the current folder (`playwright`, `@playwright/test`, `playwright-core`). So
  run them from the project's root when it has Playwright; otherwise they print a one-time setup.
  Chromium: `$CHROMIUM_PATH`, Playwright's own, installed Chrome, then `/opt/pw-browsers/chromium`.
- From a `.cjs` file use `require`; an ESM `import` of a global Playwright failed with
  ERR_MODULE_NOT_FOUND.
- WebGL in headless Chrome: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
- Phones: `devices['iPhone 13']` (390x844, touch, DPR 3), or a context with `isMobile: true,
  hasTouch: true` at 320/360 widths (the scripts do this under 700 px). `reducedMotion: 'reduce'`
  and `colorScheme: 'dark'` emulate the OS settings.
- Screenshots a person will see: `deviceScaleFactor: 2`. Your own checks: 1.
- Element screenshots of tall sections stitch in the fixed header and skip link; judge layouts from
  viewport screenshots scrolled into place instead.
- Wait for the load event, then the network to go quiet (capped at 10 s: live apps hold requests
  open), then fonts (`document.fonts.ready`), then a selector that proves the app rendered, then a
  beat for springs. Read the URL after that: apps redirect from script after loading.
- Signed-in pages: save a session with `scripts/signin_state.cjs` and pass it as `--storage`
  (section 4). Same-origin iframes: `page.frameLocator(...)`.
- Full Chrome asks for `/favicon.ico` and headless shells don't: a 404 there is real, if minor.

## 3. The matrix

| Axis | Values |
|---|---|
| widths | 320, 360, 375, 390, 414, 430, 600, 640, 641, 700, 768, 820, 821, 920, 1024, 1100, 1101, 1280, 1440, 1920 |
| first screen | 1280x800 and 1440x900: headline, sentence and action visible (brand pages); the main task visible (apps) |
| states | everything that changes what's shown: date phases (`?date=`), data (empty, one, typical, overfull, failing), roles and signed out, permissions, feature flags, first use |
| schemes | light and dark, when the product has both |
| input | mouse hover, touch tap, keyboard Tab order and Enter, drag and fling |
| motion | default, reduced motion, Save-Data |
| routes | every route the change touches, with and without trailing slash where pasted links matter; the pages that link in |

Widths around every breakpoint (n and n+1) are where layouts break: the decoration bug below lived
only between 641 and 920.

## 4. Scripted checks

`scripts/qa_layout.cjs` runs the matrix and flags what broke before. A page with date states:

```bash
node scripts/qa_layout.cjs --url http://127.0.0.1:8765/rush/SP27/ \
  --widths 320,360,390,414,640,641,700,768,820,920,1024,1101,1280,1440 \
  --states ",?date=2027-01-26T15:00,?date=2027-02-02T12:00,?date=2027-02-08" \
  --contain ".night__card,.button" --shots qa/layout --out qa/layout.json
```

An app: sign in once per role, then routes as states, both schemes, and a readiness selector that
every view has:

```bash
node scripts/signin_state.cjs --url http://localhost:3000/ --out <scratch>/member.json \
  --cookie demo-session=demo-user-1           # or --fill '...=env:QA_PASSWORD' --submit ... --until ...
node scripts/qa_layout.cjs --url http://localhost:3000 --states "/,/dashboard,/settings" \
  --storage <scratch>/member.json --schemes light,dark --wait "[data-ready]" \
  --widths 390,768,1280 --shots qa/app --out qa/app.json
```

Session files hold live cookies: keep them in scratch, never in the repository.

- REDIRECT: the page ended up elsewhere (usually sign-in), so its checks describe that page.
  Expected when signed out, a failure when signed in.
- NOT-RENDERED: the `--wait` selector never showed. Pick one every view has (TEK Profiles' editor
  hides `<main>` on phones), or look at the shot.
- OVERFLOW-X: the page scrolls sideways. PAST-EDGE: something pokes past a screen edge (clipped
  art). PANEL-X: an app shell's scrolling panel also scrolls sideways.
- SPILL: text or a child sticks out of a `--contain` box.
- SMALL-TARGETS: under 44 x 44 px on touch phones, under 24 x 24 px elsewhere (WCAG 2.5.8);
  visually hidden inputs are skipped and a checkbox counts its label. Plus broken images, HTTP
  errors, console errors (with the failing URL) and loaded fonts.
- Validate the checker against a known-bad version once. It flagged the rush page's old spills at
  390, 700 and 1101 and its old sideways scroll at 700; on a test app it caught a dark-mode-only
  overflow, a sideways-scrolling panel and a page it had been silently redirected away from.

Write small one-off scripts for page-specific facts and print them as JSON: which links are visible
per phase (the interest form appeared in 4 places before rush, 0 after), status text per card,
which carousel card is in view, `aria-current` on the date row, focus after an action, the
reduced-motion state (videos paused, rises disarmed), tab order with focus outline styles. For an
app, the same idea per flow: what each role sees, what a save changes, what an error leaves behind.
Once a project has these, they belong in its verification skill (section 8).

## 5. Looking

Read the actual screenshots after a visual change. Confirm the image tool made them available
to the reviewer, then inspect the first screen at desktop and phone or the app's narrow window,
each section with `shoot.cjs ... steps`, the states, and zoomed crops of details
(corners of cards, the countdown chip, focus rings, halftone faces at 100%). Capture motion with
`frames.cjs` and lay the frames out with `contact_sheet.py`. Look for: collisions (title into the
card fan, chip covering a button, credit text showing through a 97% opaque bar), crowding
(a "49" countdown that read as "'49" against the chip's rim marks), awkward wraps (a "When" line
breaking mid-date), and anything that looks like a template.

Compare with the reference at an equivalent viewport and content density. Explain what draws
the eye, how clearly the main action reads, how type and spacing support it, and which details
carry the intended character. On a product, also inspect shared controls together and drive the
main flow. Watch hover controls, pending actions, tab switches, loading content and panel resizing
for shifts or lost state. The detailed product checks are in app-types.md section 3.

Use viewport captures and detail crops when a tall full-page image shrinks text beyond judgment.
If image inspection is unavailable, report that visual quality is unverified and continue the
available source and behavior checks. Record the actual fixtures, scripted responses or DOM
alterations used for captures so their scope is clear.

## 6. Critique pass

Before calling a layout done, run `design:design-critique` on the screenshots (first impression,
usability, hierarchy, consistency, accessibility, prioritized fixes) and act on it. Its job is to
find the confusing parts a builder stops seeing, as with the phone carousel that showed one card
with no count, opened on a played card, and was cut off at the left edge.

Keep a short correction record in the existing task or review artifacts. Each significant finding
names the capture and state, the observed problem and its effect on the user, the component or
token changed, and the resulting capture after the fix. Start with the largest hierarchy,
composition, task-clarity or consistency problems. Recompare after each meaningful change and
repeat until the important gaps are resolved or a concrete limitation prevents verification.

A completion review covers visual acceptance against the brief and references, functional
behavior, and automated check results, each supported by evidence. Return a major visual gap to
the design or implementation step that owns it. Keep the system record current when a reviewed
decision changes, then check the affected screens again.

## 7. Review passes: interface, motion, code, linters

Each pass follows its bundled skill in [../packs/](../packs/README.md). For a new or replaced
visual system, SKILL.md phase 7 requires the applicable passes below. A targeted fix uses the
passes covering its changed UI and behavior, plus the project's mandatory checks. These include
`jakub-krehel/better-interface` (or `interface-review` for a diff),
Impeccable's `critique`, `audit` and `polish`, `emil-kowalski/review-animations`, Vercel's
`web-interface-guidelines`, `cursor/deslop` and `cursor/thermo-nuclear-code-quality-review`. The
summary below is what those passes check; read the skill itself when you run the pass.

Run these after the page works, ideally in a fresh context (a subagent or a new session) so the
reviewer isn't anchored to the build:

1. **Interface review** (better-interface pattern): one ranked report across accessibility,
   layout, writing, typography, color, polish and motion, in that order. Every finding gets
   `file:line`, the current code, a rendered check (or "not verified"), and for a change review a
   label: introduced, regression or pre-existing. Escalation triggers are always high:
   - a control with no accessible name, or no visible focus
   - something reachable by pointer but not keyboard
   - motion ignoring reduced motion
   - content clipped at 320 px or 200% zoom
   - failing contrast, or color-only state
   - an error with no way to recover

   Propose the cheapest fix that works: delete, use the platform, reuse a token, correct the
   value, and only then add. One root cause is one finding. Fifteen findings at most.
2. **Motion review** (Emil's ten standards): justified motion, frequency-appropriate, ease-out
   or strong custom curves, sub-300ms UI, origin-correct, interruptible, transform and opacity
   only, reduced motion honored, asymmetric enter and exit, cohesive. Block on `ease-in` UI,
   `scale(0)`, animation on keyboard actions.
3. **Code cleanup on the diff** (deslop): remove narrating comments, abnormal defensive checks,
   type-dodging casts, needless nesting, anything inconsistent with the file. Then a strict
   structure review (thermo-nuclear): find the restructure that deletes complexity, keep
   phase-specific logic in one table rather than scattered `if`s, question any file pushed past
   about 1,000 lines (the rush stylesheet is about 2,100: fine for one themed page with a
   contents comment and section banners, but split it by layer if it keeps growing). In Claude
   Code, the built-in `simplify` and `code-review` skills run these passes.
4. **Linters and detectors**: run what the project already configures. Outside CLIs through
   `npx` (Impeccable's 62-rule `npx impeccable detect <dir|url> --json`, Oxlint with
   `@cloudflare/oxlint-config`) download and execute third-party code: ask the user first (in this
   build an automated safety check blocked an unrequested `npx` run), and don't add them to a repo
   whose rules forbid new dependencies (Website-TEK).

## 8. The project's verification skill

For any site you'll maintain, keep a project-local verification skill (see
[design-system-memory.md](design-system-memory.md) section 7 and `assets/verify-skill-template.md`).
Use it at the end of every change: launch, doctor, drive the features the change touched, capture
evidence, clean up. Update its feature map when a feature is added or changed. In Website-TEK it is
`.claude/skills/verify-tekatiu/`.

## 9. Bugs this loop caught (and their fixes)

| Symptom | Cause | Fix |
|---|---|---|
| "Royale" ran into the card fan | width axis at 125% | measured title widths per stretch value in the browser; 112% and a 46/54 grid |
| section titles overflowed or collided | same | all titles at 112%; Stakes title moved full width above its grid |
| finale title in five lines | narrow parent | parent at `--measure`, title `max-width: 17ch` |
| deco card covered the caption; chip covered "Show the photo" | px offsets | positions in `cqw` of the figure |
| z-index -1 art vanished | no stacking context | `isolation: isolate` on the figure |
| countdown "49" read as "'49" | number too large for the chip | larger chip, smaller number |
| hero copy not selectable | `pointer-events: none` on the copy | removed; the table gets its own z-index |
| deal never visible on phones | table below the fold | CSS `order` with `display: contents` puts the table under the title |
| bar button not right-aligned on phones | a margin rule overrode `auto` | `.bar__nav + .button--bar { margin-inline-start: auto }` at 920 |
| footer credit showed through the bar | bar at 97% opacity | opaque bar color |
| CSS, fonts, images 404 at `/rush/SP27` | relative URLs | root-relative URLs; route-simulated check |
| text spilled out of night cards (phones, 641 to 800, 1101 to 1250) | fixed 5:7 ratio + `min-height: 100%` | spacer `::after` for the minimum ratio; cards grow and match per row |
| first carousel card flush to the screen edge | `ol[role=list] { padding: 0 }` beat `.deck` | `.nights .deck` selector |
| carousel opened on yesterday's face-down card | always started at item 1 | scroll to tonight's or the next night on load |
| decorations 4 to 30 px past the screen edges at 641 to 920 | `-5cqw` offsets wider than the gutter | offsets inside the gutters in one-column layouts; `overflow-x: clip` on `html` too |
| washed-out pink mini card back | downscaled fine lattice | rebuilt from ink coverage |
| Zodiak in the repo | Fontshare license forbids public repos | Bodoni Moda Italic (OFL) |

## 10. Before you report

- Every state, the widths above, both schemes where they exist, each role, reduced motion,
  keyboard: no errors, no spill, no sideways scroll, nothing past an edge, targets fine.
- Stop what you started (the server's process group) and delete session files.
- Send the user 2x screenshots of what changed (the parts they asked about, on the device they
  mentioned), then a short report: what changed, what you verified, what's mocked, what they must
  do by hand later (switch the interest form blocks back when it closes, set the application URL).
