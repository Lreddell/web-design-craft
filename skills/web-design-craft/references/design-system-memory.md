# Design system memory: consistency across sites and over time

How to make the next page look like it belongs, and how to keep an existing site from drifting.
This draws on Impeccable's `init`, `document` and `extract` flows (pbakaus/impeccable), the
create- and maintain-verification-skill pair (cursor/plugins, pstack), the better-interface pack
(jakubkrehel/skills), the deslop and thermo-nuclear review skills (cursor/plugins), and Matt
Pocock's grilling and improve-codebase-architecture skills (mattpocock/skills).

The skills named above are bundled whole in [../packs/](../packs/README.md): Impeccable's
`init`, `document` and `extract`, and Cursor's `create-verification-skill` and
`maintain-verification-skill` are the ones to follow when you write these files.

Two documents carry a project's memory, and one skill carries its verification:

| File | Holds | Who writes it |
|---|---|---|
| `PRODUCT.md` (or the repo's AGENTS/README) | product truth: users, purpose, constraints, brand commitments | you, from the repo and a short interview |
| `DESIGN.md` | the visual system: tokens, type, layout, depth, shapes, components, motion, do's and don'ts | you, after the first build or by scanning an existing site |
| `.claude/skills/verify-<site>/` | how to launch, check, drive and prove the site works | you, once per project; refreshed as features change |

## Contents
1. New site or new theme: seed, build, then record
2. Existing site: scan before you change anything
3. What a DESIGN.md contains
4. Themed sections inside a site
5. Tokens that stay consistent
6. Extract only what repeats
7. A verification skill per project
8. Reviews that keep quality from drifting
9. Extrapolating to the next project

## 1. New site or new theme: seed, build, then record

- Write `PRODUCT.md` first if nothing in the repo states product truth (TEK's AGENTS.md and README
  already do): platform, stack, users, purpose, positioning, operating context, capabilities and
  constraints, brand commitments, evidence on hand (photos, numbers you can use), principles,
  accessibility.
- Seed a short `DESIGN.md` from the art direction (phase 3): the world as a one-line creative
  north star, palette, type trio, motion grammar, signature component, bans.
- Build. Provisional choices harden as you build: measured title stretch, final colors, real
  durations.
- When the first build ships, rewrite `DESIGN.md` from the code, so it records what exists, not
  what was planned. This is the file the next request, the next agent and the next theme read
  first.

## 2. Existing site: scan before you change anything

- Read the site's `DESIGN.md`. If there is none, or it has drifted, scan the code: CSS custom
  properties (`--color-*`, `--font-*`, `--space-*`, `--radius-*`, `--shadow-*`, `--ease-*`), the
  global stylesheet, repeated component styles, and computed styles of key elements in a browser
  (body, h1, links, buttons, cards). Record what's there, including inconsistencies.
- In a framework app the tokens live in code; find the source of truth before writing anything
  down: Tailwind's theme (`tailwind.config.*`, or `@theme` in the CSS for Tailwind 4), a CSS-in-JS
  or component-library theme (`createTheme`, `extendTheme`, a `theme.ts`), token files (JSON for
  Style Dictionary or Figma variables), a shared components folder (`components/ui`), and per
  theme overrides (`.dark`, `[data-theme]`, `prefers-color-scheme`). Native apps keep them in asset
  catalogs (iOS colors), `colors.xml` and the Compose theme (Android), or a Flutter `ThemeData`.
  The code stays the source of truth; `DESIGN.md` records the intent, the roles and the rules, and
  names the file each token comes from.
- Then count the drift: the same role in two values, literal colors and sizes in components,
  one-off components that duplicate a shared one. Those are the findings to fix in the project's
  idiom, one root cause at a time.
- Never silently overwrite an existing `DESIGN.md`. Show what changed and ask whether to refresh,
  overwrite or merge.
- Write every change in the project's own idiom (its tokens, notation and patterns). A deliberate
  convention (no shadows, navy and Inter, pill buttons) is a preference to keep, not a finding.
  The same detail done two different ways is a finding.
- Reuse git history as precedent: the interest form button was restored exactly as the maintainer
  last shipped it.

## 3. What a DESIGN.md contains

Impeccable's canonical order, plus the parts a themed web page needs. Omit sections that don't
apply rather than inventing rules. A template is in `assets/design-md-template.md`.

1. **Overview**: the creative north star (one named metaphor: "A lamp-lit card table"), mood, the
   anti-references.
2. **Colors**: each color with a descriptive name, value and job (primitives by hue, semantic
   tokens by role).
3. **Typography**: families with files and licenses; roles (display, headline, title, body, label,
   voice) with size, weight, stretch and line-height; named rules.
4. **Layout**: container, gutters, grid, breakpoints, section rhythm, how phones reorder.
5. **Elevation and depth**: shadow vocabulary with exact values and when to use each.
6. **Shapes**: radii, card proportions, borders, recurring forms.
7. **Components**: buttons, links, nav, cards, the signature component, each with states.
8. **Motion**: tokens with values, the signature interaction, what never animates, reduced motion.
9. **Imagery and media**: sources, treatments (halftone, recolor, felt tile), credits rule.
10. **States**: any date or data-driven states and how to preview them; for an app, how each
    screen looks loading, empty, failing and full, and the roles that see different things.
11. **Themes**: light and dark (or brand variants) as the same role tokens with different values,
    and where the switch lives (`prefers-color-scheme`, a class, a setting).
12. **Patterns** (apps): forms, tables, navigation, feedback (inline, toast, undo), dialogs, with
    the shared component that implements each.
13. **Do's and don'ts**: concrete, with exact values where established.

Name the code file each token and component comes from, so the document and the code can be
checked against each other.

## 4. Themed sections inside a site

A themed page (a rush page) keeps its own `DESIGN.md` next to its code (`rush/SP27/DESIGN.md`)
and lists what it inherits from the site (focus color, accessibility rules, contact rules) and
what it deliberately leaves (the site's palette and type). Keep it out of the deploy if the repo
excludes docs (`.vercelignore`). The next theme copies the document's structure and the process,
never its look.

## 5. Tokens that stay consistent

From the better-colors and better-typography skills, applied:

- Primitives named by hue or material (`--felt`, `--gold`), semantics named by role
  (`--text-on-paper`, `--muted-on-paper`, `--rule-on-paper`). A component uses the role token.
- One color, one meaning; one filled (primary) action per view.
- A literal color or font in a component where a token exists is a finding.
- Measure rendered contrast, including text over alpha colors and images.
- A small type scale with semantic names; unitless line-heights; letter-spacing in `em`; body in
  `rem`.
- Motion as tokens too (`--ease-out`, `--spring-snap`): every transition uses one of them.

## 6. Extract only what repeats

Impeccable's `extract` rule: promote a pattern to a shared component or token only when it repeats
three or more times with the same intent. Premature abstraction is worse than duplication. When you
do extract, migrate every use and delete the old versions.

## 7. A verification skill per project

The create-verification-skill idea: a project-local skill that any agent, mid-task and cold, can
follow to prove the site still works. Write it once per maintained project
(`.claude/skills/verify-<site>/`; template in `assets/verify-skill-template.md`):

- **Launch**: the exact command, and how to tell it's ready (usable, not just answering). A dev
  server that starts other processes runs in its own process group so cleanup can stop all of it;
  apps also need seed data and a test or demo identity per role.
- **Doctor**: one read-only check that the instance is the right one and healthy.
- **Drive**: real selectors and URLs from this repo (data attributes, routes), not examples.
- **Evidence**: what to capture (screenshots per width and state, JSON check output) and where it
  goes; evidence survives cleanup.
- **Cleanup**: stop what you started, by PID, never by process name.
- **Helpers**: executable scripts, invoked as shown.
- **Feature map**: one file per user-facing feature (what it is, how to reach it, how to drive it,
  what end state proves it works, gotchas).

Prove it by running it once end to end. Refresh it when features change, and fix drift in the map
(the maintain-verification-skill loop) rather than weakening a check to make it pass.

Worked example: Website-TEK's `.claude/skills/verify-tekatiu/` (serve.sh, doctor.sh, drive.cjs,
stop.sh and a feature map). What building it taught:

- **Write each drive as a visitor's path with rules**: open the page at a preview date, tap the
  date row, turn a card over, open a member's profile and close it with Escape. Record what a
  visitor sees as JSON, then fail on named rules ("form link visible after the deadline"), one
  readable line per broken rule.
- **Prove the checker can fail.** Run a copy of the drive with one expectation deliberately wrong:
  it must print FAIL with reasons and exit 1. The first such test there found a drive that crashed
  (an element that never appeared hung for 30 s) instead of reporting; now a missing element fails
  in 8 s and a drive that throws is reported as a failure, not skipped.
- **Separate the site's errors from other hosts'.** A sandbox blocks some hosts and an API may
  refuse a localhost origin (TEK Profiles' CORS does), so errors from the site fail the drive and
  errors from other hosts are recorded as `external` for a person to judge.
- **Know where the local stand-in differs from production.** Python's static server redirects
  `/rush/SP27` to the slash URL where Vercel serves it in place; the doctor follows redirects, and
  the skill lists what only a preview deployment can show.
- **Evidence lives outside the repo** (`$VERIFY_DIR`, default `${TMPDIR:-/tmp}/verify-<site>`),
  survives cleanup, and is never committed.

## 8. Reviews that keep quality from drifting

- **Interface review of a change** (better-interface and interface-review): review in domain order
  (accessibility, layout, writing, typography, color, polish, motion). Label each finding
  introduced, regression or pre-existing. Rank by user impact. One root cause is one finding, with
  every location. At most 15 findings. Back each with `file:line` and a rendered check, or mark it
  "not verified". The escalation triggers are always high: no accessible name, no visible focus,
  pointer-only, ignoring reduced motion, clipped at 320 px or 200% zoom, failing contrast,
  color-only state, unrecoverable errors.
- **Cheaper fix first**: delete, then use the platform, then reuse a project token, then correct
  the value, and add something new only last.
- **Code cleanup on the diff** (deslop): unneeded comments, abnormal defensive checks, casts that
  dodge types, deep nesting that early returns would flatten, anything inconsistent with the
  surrounding file. Keep behavior unchanged.
- **Strict maintainability review in a fresh context** (thermo-nuclear): look for the "code judo"
  restructure that deletes complexity. Flag scattered special-case conditionals (put phase logic in
  one table), files pushed past about 1,000 lines without reason, thin wrappers, and logic in the
  wrong layer. Prefer direct, boring code. In Claude Code the built-in `simplify` and `code-review`
  skills run these passes.
- **Linters and detectors**: use the project's configured linters. Third-party CLIs run through
  `npx` (Impeccable's 62-rule `npx impeccable detect <dir|url> --json`, Oxlint with Cloudflare's
  config) download and execute outside code: ask the user before running them, and never add one
  to a repo whose rules forbid new dependencies.
- **Architecture** (improve-codebase-architecture): for growing apps (TEK Profiles, not a static
  microsite), a periodic report on tangled or over-split modules, aimed at testability and how
  easily an agent can navigate the code.

## 9. Extrapolating to the next project

- Run the same process; deal a new world. Don't reuse the last theme's look; Hallmark's warning is
  that consecutive builds converge unless you deliberately choose again.
- A family of products (a public site, a member app, event pages for one organization) shares a
  brand layer: name, logo, core colors, type, voice, contact and accessibility rules. Record it
  once (the main site's `DESIGN.md`, or a shared tokens file), and have each product's `DESIGN.md`
  say what it inherits and what it deliberately changes. Themed event pages may leave the look;
  products people use every day should feel like the same family.
- Pick the track for the new application first ([app-types.md](app-types.md)): a brand page, a
  product UI and a native app weigh the same rules differently.
- Start from the last project's `DESIGN.md` structure, verification skill and QA matrix, and from
  this skill's scripts.
- Ask one round of questions only for real decisions, each with your recommended answer so "yes"
  accepts it (the grilling pattern). Facts you can look up are yours to find.
- After shipping, record what changed in `DESIGN.md`, the case study for that build, and any new
  bug pattern in the QA playbook.
