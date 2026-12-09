# Briefs and directions: the same bar from any input

A five-word prompt and a deck with a moodboard get the same quality. What changes is where the
missing pieces come from: from the user's material when they give it, from research when they
don't. A thin brief means more research, never a lower bar or a generic page. This file is how,
built on the bundled skills (Hallmark's ask, shape, custom direction and redesign method;
Impeccable's new-work flow; Taste's page plans; Jakub Krehel's `explain-interface` and `variant`)
and on what the Casino Royale build did.

## Contents
1. Read the request
2. A thin brief
3. Reference images, moods, styles and examples
4. A ground-up redesign
5. Go wide, then choose
6. Unique, not generated
7. Consistent from the first build
8. What every build delivers

## 1. Read the request

| The request | It's really asking for | Start with |
|---|---|---|
| A few words ("a site for my bakery") | a whole design, with the brief written by you | section 2, then 5 |
| A rich brief (deck, moodboard, example, facts) | the brief honored and pushed further than the references | SKILL.md phases 1 and 2, then 5 |
| Pictures, a mood, a style word, "like this site" | the qualities of the references, in a world of its own | section 3, then 5 |
| "Redesign it", "start over", "it looks generic" | a new system and composition; the content and wiring kept | section 4 |
| "Restyle", "new colors and type", "keep the layout" | a new system on the same layout | section 4, restyle depth |
| "Polish", "fix what looks generated" | only the tells and defects; nothing restructured | section 4, polish depth |
| A new page or screen in an existing product | its world inherited; new purpose, content and states | design-system-memory.md section 2; Impeccable `new-work` "extend" |

Impeccable's rule decides how much to invent: extend an existing surface without inventing a world;
a whole new surface inside an established world derives several structures from its content; a new
or replaced world gets the full direction round. A missing DESIGN.md never erases an identity the
code already has: record it instead of replacing it.

## 2. A thin brief

1. **Ask once, or not at all.** One message with at most three numbered questions, each with your
   recommended answer, and only questions whose answers change the work. Material first (Hallmark):
   what can the page show? Their photos, screenshots, real numbers, a quote with a name, a logo
   they own. Then the one action, and what must not change. Product questions only (Impeccable):
   never ask for colors or a "style". If the user says go ahead, or can't answer, infer and state
   the inferences in one line.
2. **Learn the subject** (Hallmark's custom direction): what only this client has. The name and
   what it means, the place and how it looks, what it does in one verb, its real numbers, its
   hours and rituals, what its world makes, prints or wears, the words its customers use. Find it:
   the client's own site and public pages when named, two or three of the best in its category,
   and the real world it belongs to (intake-and-research.md section 6: venues, artifacts, makers,
   history, archives).
3. **Take stock of the material** (Hallmark's shape): *real* (every concrete fact and image you
   have), *pictures* (what the page will show and where each comes from), *absent* (proof it won't
   have: no invented numbers, quotes, logos or people). Absent things stay absent; a picture only the
   client can supply (their team, their product, their room) is a clearly marked slot.
4. **Find the job and its anatomy**: what a visitor comes to do, and how the best sites of this kind
   are built around it (Hallmark's `anatomy.md`; Taste's "the kind of business decides
   everything" and its page plans by kind).
5. **Write the brief yourself** (intake-and-research.md section 8) and mark every inference. It goes
   in the PR and the report.
6. **Source real media** like any build (media-sourcing.md): museum and archive scans, licensed
   photographs and footage of the subject's world, real textures. A thin brief is not a reason for
   gradients and stock icons.
7. **Run the direction round** (section 5). Nothing about a short prompt shortens it.

## 3. Reference images, moods, styles and examples

1. Copy every image into its own scratch folder, make a contact sheet (`scripts/contact_sheet.py`),
   then open the strongest at full size.
2. Take each apart with `jakub-krehel/explain-interface` (`from-an-image.md` for pictures,
   `read-the-system.md` and `find-the-effect.md` for live sites). Label what you measure, derive and
   guess.
3. Sample the palette: `scripts/palette_from_images.py` gives each image's main colors with their
   share, and a merged palette with a swatch sheet. Use it as evidence of the mood's light and
   temperature, not as the final tokens.
4. Write a **mood spec** in a few lines: what to keep (material, light, density, temperature, type
   character, rhythm, how things move), what to transform, and what to avoid. Qualities, not
   copies: no logos, no exact layouts, no trademarked characters or film stills.
5. Map the qualities to decisions: the palette from the materials the images show, the type
   character to specimens you then render and compare, the composition to a structure, the motion
   feel to the motion grammar.
6. **"Make it like this site"**: take the site apart in a real browser (intake-and-research.md
   section 5), then learn its attitude and techniques and build a world of your own. The Casino
   Royale lesson from FA27: copy the attitude (abstract, physical, real media, one bold idea per
   section), never the look. Test: side by side, would a visitor think they're the same brand? Then
   it's too close.
7. Several references that disagree: name what each contributes in one line, and let the subject
   (section 2, step 2) settle the conflict.

## 4. A ground-up redesign

Hallmark's redesign method (its `redesign.md`), with Impeccable's rule for redesigns: keep the
product's truth, replace the visual world rather than polishing it. The old look is evidence of what
the subject is, not authority over what it becomes.

**Depth**, from the request's own words: **full** (the content and the wiring stay; the system and
the composition change), **restyle** (the layout stays; colors, type, radii, shadows, motion and
controls change), **polish** (only what a check names). The depths don't blend: a polish that finds
the concept wrong says so and recommends the full run. "From scratch" is a new build with the old
site as its material inventory.

**Before**
1. List the pages and routes. Screenshot each at phone and desktop (`scripts/shoot.cjs ... steps`).
2. Record what must survive: `node scripts/site_record.cjs --url <origin> --pages <list> --out
   before.json` (every link, form and field, heading, image, id and test hook per page).
3. Run `scripts/design_lint.cjs` on the old pages: what reads as generated, and how loose the
   system is.
4. Look at the screenshots before you weigh the numbers, then write the read in four lines: what
   the site is for (the audience, the one action), what works and stays (at least one thing), what
   reads as generated, what is broken.
5. Ask once (or go ahead): what must stay (the brand, a section, a page), what's wrong in the
   user's words and the feeling they want instead, anything new to show.

**What a redesign keeps**: every fact, name, price, date and quote; every link, form, field,
handler, route, id and test hook (edit markup inside the component that owns it); the brand when
there is one, read from the project's files (a framework default or a look the checks name, such
as purple to blue or Inter as display, is not a brand); the words, except lines a copy check names
(tightened from the facts already there, each change listed). Terms and consent text are never
reworded.

**The plan**, before anything is deleted: the depth, the pages, what's kept, and the files to edit,
create and delete. Delete nothing without the user seeing that list.

**Build**: the direction round (section 5) at full depth; tokens and base styles first, then the
shared components and the chrome, then the pages, the most visited first, each verified before the
next. More than one page: lock the system in DESIGN.md after the first, and every later page reads it.

**After**
1. `node scripts/site_record.cjs --url <origin> --pages <list> --compare before.json`: anything the
   site had and no longer has is listed. Restore it, or record why it's gone (the user retiring a
   page) in the PR.
2. The project's own checks: tests, typecheck, build.
3. `design_lint.cjs` again: no BAN findings; the system tighter than before.
4. Before and after screenshots side by side, and the honest question: what did the old site do
   better? Fix what's a defect; take what needs a new composition back to the plan.
5. DESIGN.md written from the new code; the verification skill updated.

## 5. Go wide, then choose

1. **Write down the page you'd make anyway, and its obvious twist** (Hallmark): usually a split hero
   with the head on the left and a picture on the right, three numbered steps, label and value rows
   between hairlines, a closing band with a form, a dark footer under a huge wordmark, small grey
   labels, a pale ground with one careful accent. Two of those in a plan means the plan is the
   template: start again from the subject.
2. **Three directions as far apart as you can make them**, two lines each: the idea (one thought the
   whole thing grows from, true of this client and no other), how it's built, how it looks. Inside
   an established world, derive five to seven structures from the content instead (Impeccable) and
   keep the best three.
3. **Render the first screen of each** at 1280x800 and 390x844 (`jakub-krehel/variant`, or three
   quick HTML comps) with real copy and real pictures, screenshot them, and compare them side by side.
   For a desktop app use its supported narrow window. Keep the candidate capture paths in the task
   record. Inspect viewport captures and legible details at equivalent content density.
4. **Choose from the captures.** For each, identify the first thing the eye sees, whether the
   visitor can understand and start the main task, and what makes the composition specific to
   this subject. Explain the winner and its tradeoffs using visible evidence against the brief
   and references. Consider feasibility alongside visual impact. Rework candidates with a major
   hierarchy, task-clarity or reference-quality gap before committing to the system. When the user
   is around, show the three with your recommendation first (with the question tool, as options
   with previews) and let them pick; otherwise record the evidence and choose.
5. **Let the idea run the whole thing**, top to bottom: an idea that stops at the hero is a template
   with a good hero. Then commit the direction (SKILL.md phase 3) and seed DESIGN.md from it.

## 6. Unique, not generated

- **The memory test**: someone leaves after one screen; what do they describe an hour later? A mood
  means the idea hasn't committed.
- **The competitor test** (Hallmark): put the nearest competitor's name on the page. If it still
  works, keep going: the idea isn't this client's yet.
- **Spent looks, refused on sight** (Hallmark's custom direction): cream paper with a high-contrast
  serif and a clay accent; near-black with one neon accent; a pale ground with one timid accent;
  purple into blue; a hue picked for the category (blue for software, green for health); the faces
  everyone reaches for first; a centered head over three cards; hero, features, call to action,
  footer; a subject painted on as paper grain, stamps or dials instead of known; eyebrows, tracked
  capitals, one colored word in a heading, middle-dot strings.
- **Don't converge across builds**: before choosing, read the DESIGN.md of the user's other projects
  you can see and the last builds made with this skill; don't repeat their display face, palette
  posture or structure unless it's the same brand family on purpose.
- **Copy is half the design**: the client's own nouns, a fact in every heading, nothing a competitor
  could use unchanged (Taste's copy tells; Hallmark's words). Read the headings alone: they should
  tell this client's story.
- **Check it**: `scripts/design_lint.cjs` must report no BAN findings; read its warnings, fix them or
  record the reason in DESIGN.md. Then the phase 7 reviews, which judge what a script can't.

## 7. Consistent from the first build

Every build, not just sites someone will maintain, leaves a system behind:

- **Tokens in one source**: colors as roles (light and dark when both ship), a type scale with
  roles and hierarchy suited to the task's density, a spacing scale, radii, shadows and motion.
  CSS custom properties, mapped into Tailwind's or the component library's theme in an app.
  Components use role tokens, never literal values.
- **Shared components** for everything that repeats: buttons, links, nav, cards, inputs, the
  signature component. One version of each, with its states (hover, focus, pressed, disabled,
  loading, error). No page-specific copies of the same component; extract at the third repeat.
- **DESIGN.md**, written from the code at the end (Impeccable's `document`; template in
  `assets/design-md-template.md`): the north star, every token with its value and job, the type
  roles, the components with their files and states, motion, imagery, states, do's and don'ts, and
  the file each token comes from. More than one page: lock the system after the first, and record a
  page that genuinely needs something else as a variant, not a local override.
- **One visual owner** keeps shared decisions coherent across screens. When the task already
  involves delegates, scope their work around the same component sources and use bounded review
  questions. Resolve findings in the shared implementation and capture the affected screens again.
- **Checked**: `design_lint.cjs --design-md DESIGN.md` on every page reports no drift (a font or a
  much-used color the record doesn't name) and a type scale and palette within its limits, or the
  reason in DESIGN.md. The check found two literal colors on the Casino Royale page that its
  DESIGN.md had never recorded; they're tokens now.

## 8. What every build delivers

- the brief, with the inferences marked
- the direction, for a new or replaced system: the idea, candidate captures and the observed
  reasons for the choice
- the pages or screens, verified (SKILL.md phase 7) with no BAN findings from `design_lint.cjs`
- the tokens file, the shared components, and DESIGN.md naming both
- for a redesign: the before record and the comparison, with every dropped item explained
- for a site or app someone will maintain: its verification skill
- the report: what changed, what was verified, what's mocked or a stand-in, which required skills
  were used and what each found, the reviewed captures and corrections, and any remaining gaps
  or work the user must do by hand
