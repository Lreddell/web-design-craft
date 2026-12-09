# Design system: <site, app or theme name>

<!-- Record what the code does, with exact values. Omit sections that don't apply. For a themed
     section of a larger site, say what it inherits and what it deliberately leaves. For an app,
     the code is the source of truth: name the file each token and component comes from. -->

## Overview

- **North star:** <one named metaphor, e.g. "A lamp-lit card table at night"; for a product, its
  personality in a line, e.g. "A calm workbench: dense, quiet, fast">
- **Mood:** <three or four adjectives>
- **Anti-references:** <what it must never look like>
- **Inherits from the brand or site:** <logo, core colors, type, focus ring, accessibility and contact rules, nav>
- **Leaves on purpose:** <the site's palette, type, etc., and why>
- **Token source:** <e.g. `app/globals.css` (:root and .dark), `tailwind.config.ts`, `theme.ts`, asset catalog>

## Colors

| Token | Light | Dark | Name | Job |
|---|---|---|---|---|
| `--<primitive>` | #hex | #hex | <descriptive name> | <where and why> |
| `--<role-token>` | var(--x) | var(--y) | <role> | <text on surface, rules, muted text, focus, danger> |

Named rules: <e.g. "Gold is print, never a fill"; "One filled button per view">

## Typography

| Role | Family (file, license) | Size | Weight / stretch | Line-height | Use |
|---|---|---|---|---|---|
| display | | | | | |
| body | | | | | |
| UI / label | | | | | |
| voice | | | | | |

Named rules: <e.g. "All titles at font-stretch 112%"; "Tabular figures in every table">

## Layout

- Container `--measure`, gutters `--gutter`, section rhythm `--section-pad` (pages); app shell
  regions, sidebar width, density (pages and apps)
- Breakpoints and what changes at each
- Phone reordering (CSS order only); how navigation collapses on phones
- Shared alignment and dimensions across the shell, controls and reading columns
- Space reserved for hover controls and pending states; behavior while panels resize

## Elevation and depth

| Name | Value (light / dark) | Use |
|---|---|---|

## Shapes

- Radii, card proportions, borders, recurring forms

## Components

### <Signature component>
- Structure, states, interaction, reduced-motion behavior

### Buttons / links / nav / cards / inputs
- Shape, colors, padding, hover/focus/pressed, disabled, loading; the shared component's file

## Patterns (apps)

- Forms: labels, validation timing, error placement, submit states
- Tables and lists: alignment, density, sorting and filters, the phone layout
- Feedback: inline status, toasts, undo, confirmation wording
- Dialogs, menus and other overlays: the component used, focus return
- Draft, selection and scroll continuity across navigation; loading and refresh behavior
- Streaming or late-content behavior and large-list rendering, where the task needs them
- Existing gallery or preview entry point, fixture data and the first reviewed user flow

## Motion

| Token | Value | Use |
|---|---|---|

- Signature interaction:
- Never animates:
- Reduced motion:

## Imagery and media

- Sources and licenses (see credits), treatments (halftone, recolor, tiles), formats and sizes;
  for apps, the one icon library and its stroke, illustrations and avatars

## States

- Date or data states, what each shows, how to preview (`?date=`, a demo mode, a seed)
- For each screen: loading, empty, failing, full; what each role sees

## Themes

- Light and dark (or brand variants): the switch (`prefers-color-scheme`, a class, a setting) and
  any rule that differs between them

## Do's and don'ts

- **Do** <exact rule>
- **Don't** <exact rule>

## Review evidence

- Reference revision or screenshots and the qualities applied
- For a new visual system, candidate captures and the visual reasons for the choice
- Reviewed viewports, states and themes; capture paths and the matching implementation revision
- Significant findings, component or token corrections, and captures after the corrections
- User-flow checks and results; remaining visual or behavior gaps and unverified checks
