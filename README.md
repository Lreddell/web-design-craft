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

Claude apps: zip the skill folder and add the zip as a custom skill.

```bash
cd skills && zip -r ../web-design-craft.skill web-design-craft -x '*/__pycache__/*'
```

While this repository is private, installing from it uses your own GitHub access.

## What it does

- **Picks the track first**: a brand or themed page, product UI, a native, desktop or game
  interface, or an existing app to keep consistent. Each weighs the same rules differently.
- **Runs one process**: read the repo's rules, write a brief, study references in a real browser,
  commit to a direction, source real content and media, build in the project's own stack, verify
  by script and by eye, and record the system.
- **Holds a quality bar with exact values**: type chosen from rendered specimens, color roles in
  light and dark, layout, spring motion with easing and durations, accessibility, copy, and for
  product UI every state, forms, tables and navigation.
- **Keeps projects consistent**: a `DESIGN.md` per site or app with each token traced to the file
  it lives in, and a verification skill per project that launches it, drives it like a user and
  saves proof.

## What's inside

| Path | What |
|---|---|
| `skills/web-design-craft/SKILL.md` | the workflow, the quality bar, the non-negotiables, and what to read next |
| `skills/web-design-craft/references/` | app types, intake and research, design rules, media sourcing, the asset pipeline, build patterns, the QA playbook, design-system memory, the case study, and the context of the project it was built on |
| `skills/web-design-craft/scripts/` | Playwright checks (a layout matrix across widths, states, roles and color schemes; screenshots; motion frames; signed-in sessions) and asset tools (Wikimedia Commons search, contact sheets, font specimens and subsets, seamless textures, halftones, video loops, calendar files) |
| `skills/web-design-craft/assets/` | templates for a `DESIGN.md` and for a project's verification skill |
| `evals/` | test cases for `claude plugin eval` |

The Node scripts find Playwright wherever it's installed, globally or in the project you run them
from. The Python scripts say which package is missing and how to install it.

## Tests

`evals/` holds six cases: a Next.js dashboard, a consistency pass on an existing app, a native iOS
screen, a landing page that mustn't look generated, and two on the recruitment site it was built
on (those two expect that site's repository in the working folder). Running them starts real
agent sessions, so it uses your plan's usage:

```bash
claude plugin eval .
```

## Credits

Distilled from, and checked against, other people's work. The originals are worth reading:
[Impeccable](https://github.com/pbakaus/impeccable),
[Hallmark](https://github.com/Nutlope/hallmark),
[Taste](https://github.com/Leonxlnx/taste-skill),
[Emil Kowalski's skills](https://github.com/emilkowalski/skills),
[Jakub Krehel's interface skills](https://github.com/jakubkrehel/skills),
[Vercel's Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines),
[ui-skills](https://github.com/ibelick/ui-skills),
[Matt Pocock's skills](https://github.com/mattpocock/skills),
Cursor's verification and code-review skills ([cursor/plugins](https://github.com/cursor/plugins)),
and Anthropic's [frontend-design and skill-creator](https://github.com/anthropics/skills).

## License

[MIT](LICENSE)
