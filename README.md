# web-design-craft

An agent skill for designing, building and verifying interfaces that look made by a studio, not
generated, and for keeping them consistent as they grow: brand and landing pages, themed event
microsites, portfolios, and product UI in web apps (dashboards, editors, settings, admin,
onboarding), with guidance for native mobile, desktop and game UI.

It was first worked out on a themed recruitment page (a lamp-lit card table built from scans of
real 1900 playing cards, with states that follow the event calendar), then tested on a Next.js
product app signed in per role and on a client-rendered test app with bugs planted to catch.

## Install

Claude Code, as a plugin:

```
/plugin marketplace add Lreddell/web-design-craft
/plugin install web-design-craft@lreddell
```

With the [skills CLI](https://skills.sh), for Claude Code and the other agents it supports:

```bash
npx skills add Lreddell/web-design-craft
```

By hand: copy `skills/web-design-craft` into `~/.claude/skills/` to use it in every project, or
into a project's `.claude/skills/`.

Claude apps: build the `.skill` file and add it as a custom skill. The apps accept at most 200
files per skill, so the script merges each bundled skill into one file, word for word (a plain zip of
the folder is about 280 files and is refused):

```bash
python3 -I skills/web-design-craft/scripts/package_for_app.py --out .
```

## What it does

- **Holds the same bar from any input**: a five-word prompt gets research, a written brief and a
  round of three rendered directions; mood images and example sites are studied (palette sampled,
  each one taken apart) and never copied; a ground-up redesign records the old site first, keeps its
  content and wiring, and proves nothing was lost.
- **Picks the track first**: a brand or themed page, product UI, a native, desktop or game
  interface, or an existing app to keep consistent. Each weighs the same rules differently.
- **Runs one process**: read the repo's rules, write a brief, study references in a real browser,
  commit to a direction, source real content and media, build in the project's own stack, verify
  by script and by eye, and record the system.
- **Chooses from rendered evidence**: a new visual system gets candidate captures before the
  direction decision. Review the hierarchy, main action and character against the brief and
  references, apply significant findings, and capture the corrected result.
- **Builds product quality into behavior**: reuse shared controls, review them together, complete
  one main flow before extending it across screens, and check stable controls, drafts, selection,
  reading position and realistic data volume. One visual owner integrates the system.
- **Requires the skills it's built on**: Impeccable, Hallmark, Taste, frontend-design, Emil
  Kowalski's motion skills, Jakub Krehel's interface skills, Vercel's guidelines, Matt Pocock's
  grilling and Cursor's code and verification skills are bundled, and each phase names the ones it
  must use. Load them for the active track and phase, and record what each found or changed.
- **Holds a quality bar with exact values**: type chosen from rendered specimens, color roles in
  light and dark, layout, spring motion with easing and durations, accessibility, copy, and for
  product UI every state, forms, tables and navigation.
- **Keeps projects consistent**: every build leaves a tokens file, shared components and a
  `DESIGN.md` that names them, and a verification skill per maintained project that launches it,
  drives it like a user and saves proof.
- **Checks for slop**: `design_lint.cjs` fails a page with generated tells (gradient text, purple to
  blue, eyebrows, section numbers, emoji icons, rows of identical icon cards, stock or placeholder
  copy) and warns on default fonts, a loose type scale, off-token colors and drift from DESIGN.md.

## What's inside

| Path | What |
|---|---|
| `skills/web-design-craft/SKILL.md` | the workflow, the quality bar, the non-negotiables, and what to read next |
| `skills/web-design-craft/references/` | app types, intake and research, design rules, media sourcing, the asset pipeline, build patterns, the QA playbook, design-system memory, the case study, and the context of the project it was built on |
| `skills/web-design-craft/scripts/` | Playwright checks (a layout matrix across widths, states, roles and color schemes; a slop and consistency lint; a redesign record and comparison; screenshots; motion frames; signed-in sessions) and asset tools (palettes from reference images, Wikimedia Commons search, contact sheets, font specimens and subsets, seamless textures, halftones, video loops, calendar files) |
| `skills/web-design-craft/assets/` | templates for a `DESIGN.md` and for a project's verification skill |
| `skills/web-design-craft/packs/` | the 33 skills it's built on, bundled whole with their licenses, and a script to refresh them |
| `evals/` | test cases for `claude plugin eval` |

The Node scripts find Playwright wherever it's installed, globally or in the project you run them
from. The Python scripts say which package is missing and how to install it.

## Tests

`evals/` holds nine cases: a ten-word brief for a small business, a portfolio from mood images, a
ground-up redesign of a generic AI-looking site, a Next.js dashboard, a consistency pass on an
existing app, a native iOS screen, a landing page that mustn't look generated, and two on the
recruitment site it was built on (those two expect that site's repository in the working folder). Running them starts real
agent sessions, so it uses your plan's usage:

```bash
claude plugin eval .
```

## Sources

Built on other people's skills. Every skill below except Cloudflare's oxlint-config is bundled
whole in [`skills/web-design-craft/packs/`](skills/web-design-craft/packs/README.md), unchanged
apart from renaming each `SKILL.md` to `UPSTREAM-SKILL.md`, with its license. The workflow requires
each one at a set step (the packs index lists which), so an agent uses the originals, not only the
summary. What each contributed, and where it lives here:

| Skill | What this skill took from it | Where |
|---|---|---|
| [Impeccable](https://github.com/pbakaus/impeccable) | Its baseline quality rules and banned patterns. A PRODUCT.md and DESIGN.md per project, recorded from an existing site's code or set up before a new one is built, and never overwritten silently. A shared component only once a pattern repeats three times. Its `npx impeccable detect` checker, run only with the user's OK. | [design-rules](skills/web-design-craft/references/design-rules.md) §1–2, [design-system-memory](skills/web-design-craft/references/design-system-memory.md) §1–6, [qa-playbook](skills/web-design-craft/references/qa-playbook.md) §7 |
| [Better interface skills](https://github.com/jakubkrehel/skills) (Jakub Krehel) | Reviews in a fixed order, accessibility first and motion last. Serious problems always ranked high, the cheapest fix first, at most 15 findings, each with file and line. The table of exact values for polish. From explain-interface: labeling each claim measured, derived or guessed when taking apart someone else's site. | [design-rules](skills/web-design-craft/references/design-rules.md) §12, [qa-playbook](skills/web-design-craft/references/qa-playbook.md) §7, [design-system-memory](skills/web-design-craft/references/design-system-memory.md) §8, [intake-and-research](skills/web-design-craft/references/intake-and-research.md) §5 |
| [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | Easing curves and durations, the press scale, his ten standards for reviewing animation, and the order to fix motion in. | [design-rules](skills/web-design-craft/references/design-rules.md) §6 and §12, [qa-playbook](skills/web-design-craft/references/qa-playbook.md) §7 |
| [deslop](https://github.com/cursor/plugins/tree/main/cursor-team-kit/skills/deslop) (Cursor) | A cleanup pass on every change before it's done. | [qa-playbook](skills/web-design-craft/references/qa-playbook.md) §7, [design-system-memory](skills/web-design-craft/references/design-system-memory.md) §8, [SKILL.md](skills/web-design-craft/SKILL.md) phase 7 |
| [thermo-nuclear code quality review](https://github.com/cursor/plugins/tree/main/thermos/skills/thermo-nuclear-code-quality-review) (Cursor) | A strict structure review in a fresh session: find the restructure that deletes complexity, no special cases scattered through the code, and a question for any file past about 1,000 lines. | [qa-playbook](skills/web-design-craft/references/qa-playbook.md) §7, [design-system-memory](skills/web-design-craft/references/design-system-memory.md) §8 |
| [create-verification-skill](https://github.com/cursor/plugins/tree/main/pstack/skills/create-verification-skill) and [maintain-verification-skill](https://github.com/cursor/plugins/tree/main/pstack/skills/maintain-verification-skill) (Cursor) | A verification skill per project: launch it, check it's healthy, use it like a person would, save proof, clean up, and keep a map of its features. Prove it once, including that its checks can fail, and keep it current. | [design-system-memory](skills/web-design-craft/references/design-system-memory.md) §7, [the verify-skill template](skills/web-design-craft/assets/verify-skill-template.md) |
| [grill-me, now grilling](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling) (Matt Pocock) | One round of up to three numbered questions, each with a recommended answer. Facts are the agent's to look up; decisions are the user's. | [SKILL.md](skills/web-design-craft/SKILL.md) phase 0, [intake-and-research](skills/web-design-craft/references/intake-and-research.md) §1, [design-system-memory](skills/web-design-craft/references/design-system-memory.md) §9 |
| [improve-codebase-architecture](https://github.com/mattpocock/skills/tree/main/skills/engineering/improve-codebase-architecture) (Matt Pocock) | A periodic architecture review for growing apps, not static sites. | [design-system-memory](skills/web-design-craft/references/design-system-memory.md) §8 |
| [oxlint-config](https://github.com/cloudflare/oxlint-config) (Cloudflare) | Use the project's own linters. Oxlint with Cloudflare's config only with the user's OK, and never added as a dependency where a repo forbids new ones. | [qa-playbook](skills/web-design-craft/references/qa-playbook.md) §7, [design-system-memory](skills/web-design-craft/references/design-system-memory.md) §8 |
| [Hallmark](https://github.com/Nutlope/hallmark), [Taste](https://github.com/Leonxlnx/taste-skill), [Vercel's Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines), [ui-skills](https://github.com/ibelick/ui-skills), Anthropic's [frontend-design](https://github.com/anthropics/skills) | The rulebook the design rules distill, as named in their introduction: Hallmark's floor of patterns that read as generated and its warning that consecutive builds converge, Taste's house rules (no carousels by default), and the interface baselines of the other three. | [design-rules](skills/web-design-craft/references/design-rules.md) §1–2, [design-system-memory](skills/web-design-craft/references/design-system-memory.md) §9 |
| Anthropic's [skill-creator](https://github.com/anthropics/skills) | The skill's structure, validation, packaging and test cases. | the whole repository |

[intake-and-research](skills/web-design-craft/references/intake-and-research.md) section 7 has the commands to fetch the latest version of each, and the order to use them in.

## License

This skill's own files are [MIT](LICENSE). The bundled skills in `packs/` keep their own licenses
(MIT or Apache-2.0), included in each pack's folder.
