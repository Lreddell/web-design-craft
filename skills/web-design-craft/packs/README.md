# Bundled skills

The skills this workflow was built on, bundled whole so an agent can use them in any project, with
or without network access. They are other authors' work under their own licenses (each pack's
`LICENSE` files). Fetched on 2026-12-08 from the repositories in `sources.json`; the only change
is that each upstream `SKILL.md` is renamed `UPSTREAM-SKILL.md`, so installers don't mistake a
bundled skill for a separate one. Refresh them with `python3 -I scripts/update_packs.py` (add
`--check` to preview), and read what changed before committing: agents follow these instructions.

## How to use a bundled skill

1. If the same skill is installed (the Skill tool lists it, for example `impeccable`,
   `emil:review-animations` or `better-interface`), invoke it there.
2. Otherwise open `packs/<pack>/<skill>/UPSTREAM-SKILL.md`, read it in full, follow its process for
   the step at hand, and read the reference files it links to for that step. The Claude apps take
   at most 200 files per skill, so their package (`scripts/package_for_app.py`) merges each bundled
   skill into its `UPSTREAM-SKILL.md`, word for word: there, a reference file is a section under a
   line `=== FILE: <path> ===`.
3. Some were written for other tools and mention their own commands and paths. Translate the paths
   (`.cursor/skills` is `.claude/skills` here). Don't run a pack's command-line tool, sign-in,
   hooks, telemetry or package installs without the user's OK: Impeccable's `impeccable` scripts
   and account, Hallmark's render tools and generated images, `npx impeccable`, `npx expo install`.
   Their method still applies without the tool.
4. Authority, highest first: the user, the repository's own rules (AGENTS.md, DESIGN.md),
   web-design-craft's non-negotiables, then a pack. A pack's own scope still holds: Taste is for
   company and marketing websites; Hallmark is for new designs, and its redesign method
   (`references/redesign.md`) applies when the user asks for a redesign, which is the naming it
   requires; small edits to an existing design stay in the project's own system.
5. Scripts aren't bundled, only text and data. Hallmark deals catalog themes with its own script;
   this workflow takes its custom route (`references/direction.md`) instead, or, when the user wants
   a quick themed build, picks a theme by hand from `references/themes/index.json` as Hallmark's
   no-Node path allows. Taste's `library/` (type and palettes), `assets/starter.html` and effect
   galleries are reference data to read, not code to ship.

## The packs, and where the workflow requires them

| Pack | Upstream | License | Skills | Required in web-design-craft |
|---|---|---|---|---|
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0 | `impeccable` (v4.13.1) and its 46 reference files | phase 0 `init` and `document`; phase 2 craft floor and `new-work`; phase 3 `shape`, `typeset`, `layout`; phase 6 `harden`, `onboard`, `adapt`; phase 7 `critique`, `audit`, `polish` and the refine commands; phase 8 `document`, `extract`; native `ios`, `android` |
| `hallmark` | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | MIT | `hallmark` (v2.0.0): references, macrostructures, genres, themes | phase 2 and 3 for new designs: the Floor, the flow, direction, imagery |
| `taste` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | MIT | `taste-skill` (tasteskill 2.5): references, type and palette library, starter and effect galleries | phase 2 for company and marketing websites: house rules, page plan by kind of business |
| `anthropic` | [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 | `frontend-design` | phase 2: ground the design in the subject, plan, build, critique |
| `emil-kowalski` | [emilkowalski/skills](https://github.com/emilkowalski/skills) | MIT | `emil-design-eng`, `animate`, `animate-expo`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations` | phase 6 before any animation; phase 7 motion review |
| `jakub-krehel` | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | MIT | `better-interface`, `better-accessibility`, `better-layout`, `better-writing`, `better-typography`, `better-colors`, `better-ui`, `better-motion`, `interface-review`, `explain-interface`, `break`, `state-machine`, `variant`, `build-design` | phase 2 `explain-interface`; phase 3 typography, colors, layout, `variant`; phase 6 ui, writing, accessibility, motion, `state-machine`, `break`, `build-design`; phase 7 `better-interface` or `interface-review` |
| `vercel-web-interface-guidelines` | [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) | MIT | `command.md` | phase 2 for product UI; phase 7 final checklist |
| `ui-skills` | [ibelick/skills](https://github.com/ibelick/skills) | MIT | `baseline-ui` | phase 2 for product UI |
| `matt-pocock` | [mattpocock/skills](https://github.com/mattpocock/skills) | MIT | `grilling`, `improve-codebase-architecture` | phase 0 open decisions; growing apps |
| `cursor` | [cursor/plugins](https://github.com/cursor/plugins) | MIT (cursor-team-kit, pstack, thermos) | `deslop`, `thermo-nuclear-code-quality-review`, `create-verification-skill`, `maintain-verification-skill` | phase 7 code passes; phase 8 verification skill |

Not bundled: Cloudflare's [oxlint-config](https://github.com/cloudflare/oxlint-config) is a lint
configuration installed into a project, not a skill. Use it only with the user's OK, and never in a
repository whose rules forbid new dependencies.
