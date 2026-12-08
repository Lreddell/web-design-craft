# TEK at IU context

Everything specific to Tau Epsilon Kappa at Indiana University's sites, learned while building
Spring Rush 2027. Re-read the repos' own files when you start (they change); this is the map.

## Contents
1. Repos and what lives where
2. Rules that bind every change
3. Branches, commits, PRs, previews
4. Website-TEK structure
5. Rush pages
6. Recruitment blocks and the interest form
7. Brand assets
8. TEK Profiles design system (for reference)
9. Privacy

## 1. Repos and what lives where

| Repo | What | Stack |
|---|---|---|
| tekatiu/Website-TEK | tekatiu.com: Home, About, Members, Activities, Connect, rush pages | static HTML/CSS/vanilla JS on Vercel, no build |
| tekatiu/Member-Portfolios | TEK Profiles (profiles.tekatiu.com): member portfolios, editor, admin | Next.js (a version with breaking changes: read its AGENTS.md first) |

The national organization's rush pages live at tauepsilonkappa.com/rush/<TERM>/ (FA27 was the
example to beat). The user may say to use the Profiles framework "if the architecture holds back a
better product"; for the rush page it didn't, so the page stayed static in Website-TEK.

Agent files in Website-TEK (kept off the live site by `.vercelignore`):
`.claude/skills/web-design-craft/` (this skill), `.claude/skills/verify-tekatiu/` (launch, check
and drive the site locally; use it to prove a UI change, driving only the features the change
touches, as `AGENTS.md` asks), and `rush/SP27/DESIGN.md` (the Casino
Royale system; a future rush page copies its structure, not its look).

Read before working: Website-TEK `AGENTS.md`, `DESIGN.md`, `README.md`, `CONTRIBUTING.md`,
`docs/` (README, decisions, operations), `.github/pull_request_template.md`. Member-Portfolios
`AGENTS.md`, `DESIGN.md`, `docs/README.md`, `docs/decisions.md`, `docs/design-research.md`,
`docs/redesign/PLAN.md` (it names the design skill packs), `docs/redesign/motion-polish-plan.md`.

## 2. Rules that bind every change

- Never commit to `main`; work on the session's task branch and open a reviewed PR. Merge and
  deploy only when the maintainer asks. Free plans only.
- Keep the static HTML/CSS/vanilla JS architecture; no new dependencies, CI or frameworks unless
  a migration is explicitly requested.
- Facts must be verified; the rush build was allowed to mock unknowns because the user said so.
  Every mock goes in the PR. Recheck seasonal and recruitment information before publishing.
- New pages update navigation on every page that has the primary nav, active states, metadata,
  `sitemap.xml` and the README page list.
- Public contact is the chapter's only: tekatiu@gmail.com, instagram.com/tekatiu, the chapter
  LinkedIn page. No personal emails or phone numbers.
- Branding: "Tau Epsilon Kappa at Indiana University"; never imply university sponsorship.
- American English. Semantic HTML, keyboard access, visible focus, reduced motion.
- `members.html` has a generated roster between `<!-- roster:start -->` and `<!-- roster:end -->`
  (synced from TEK Profiles daily): never edit inside it.
- `docs/` is not deployed (`.vercelignore`).

## 3. Branches, commits, PRs, previews

- Commit messages end with the attribution lines the session provides, and AGENTS.md requires a
  specific `Co-authored-by:` trailer as the very last line: copy it from AGENTS.md.
- No model names in commits, PRs or code.
- GitHub in these sessions: REST only through `gh api` (GraphQL and `gh pr` are refused). Create a
  draft PR with `gh api repos/tekatiu/Website-TEK/pulls -f head=<branch> -f base=main -F draft=true
  -f title=... -F body=@pr-body.md`, then subscribe to its activity. Update the body with
  `gh api -X PATCH repos/tekatiu/Website-TEK/pulls/<n> -F body=@pr-body.md`.
- PR template headings: "Summary and why", "Content source", "Quick check", and the checkbox "No
  secrets or personal chapter-contact information added". Fill them with: what and why, the
  architecture decision, every mock (times, places, dress codes, invented names, deadlines,
  placeholder URLs), every asset with source and license, every deliberate exception to DESIGN.md,
  how to preview states (`?date=`), and what was checked.
- Vercel builds a preview for every push (the bot edits one PR comment). Previews are
  login-protected; making a public share link is an outward-facing change, so ask first.

## 4. Website-TEK structure

- Pages: `index.html`, `about.html`, `members.html`, `activities.html`, `connect.html`, `404.html`
  (no primary nav). Each has an inline `<style>`, then `site.css` (shared, loaded after, so it
  wins ties), then `site.js` (mobile menu).
- Every page's inline CSS starts with `* { margin:0; padding:0; box-sizing:border-box;
  font-family:'Inter', sans-serif; }`: a themed child element needs its own `font-family`.
- Nav markup: `<nav aria-label="Primary">` with `.nav-logo`, the `.nav-toggle` button, and
  `<div class="nav-links" id="primary-navigation">` holding Home, About, Members, Activities, Rush,
  Connect (`.connect-btn`). Indentation differs per file; match it.
- At 820 px and below the links become a dropdown menu (44 px rows). The themed Rush card also
  sits in the header beside the menu button at those widths (`.nav-rush--bar`), and the in-menu
  copy (`.nav-rush--menu`) is hidden there.
- The site's DESIGN.md: navy and Inter, restrained hover (no jump, glow or big transforms), no
  one-off pills. Themed exceptions (the Rush card) are requested by the user and documented.

## 5. Rush pages

- One folder per term: `/rush/SP27/` (Spring 2027, Casino Royale). The user called it "winter";
  late January to early February is IU's spring semester, so the page says Spring Rush 2027 and
  the PR notes the naming. Ask or note when a term name is ambiguous.
- Rush has two halves. **Open rush** (public events, then the application deadline) is all the
  page shows. **Closed rush** (deliberations, interviews, bids, bid day) is by invitation and never
  listed; after the deadline the page switches to its closed state by date, automatically.
- Sources for the schedule: the chapter deck's rush timeline slide. Anything else (times, rooms,
  dress codes, FAQ answers, invented event names) is mock and listed as such.
- Calendar files per night plus one for all nights (`/rush/SP27/calendar/`), times in Eastern.
- `?date=YYYY-MM-DD` or `?date=YYYY-MM-DDTHH:MM` previews any moment (read as Eastern).
- For the next term: copy the folder, update the root-relative prefix, the dates in the JS
  constants and the markup, the calendar files, the theme; or start a new world with this skill.

## 6. Recruitment blocks and the interest form

- Homepage: a "Recruitment" section with `.recruitment-status`. Connect: `.join-right`.
- Open state (as the maintainer last left it when a form was open): homepage
  "Interested in TEK? Fill out our interest form to receive <term> rush updates." plus a
  `.site-cta.site-cta--primary` "Fill Out Interest Form" button; Connect "Interested in TEK?" plus
  the same button. Same tab, no helper lines (the maintainer removed them once).
- Closed state: "The interest form is now officially closed for the current rush cycle." / "Follow
  TEK IU for future recruitment updates." (homepage) and "Interest Form Closed" (Connect).
- These are static: when a form closes, someone flips them back by hand. Tell the user.
- The rush page keeps the form URL in `data-interest-url` (plus the pre-rush static links) and the
  application URL in `data-apply-url`; the closed phase removes both.

## 7. Brand assets

- `btn-nav.png` / Member-Portfolios `public/brand/tek-wordmark.png`: the maze "TEK" wordmark
  (232x89 at 1x); the rush page rebuilt it as `assets/img/tek-maze.svg` and uses it as a CSS mask.
- `logo.jpg`, `btn2.jpg` (favicon), `gallery/` chapter photos, `exec/` headshots,
  `accomplishments/`.
- Group photos: the rush page's print uses the chapter's latest full group photo (supplied by the
  user); the Activities gallery still holds older ones.

## 8. TEK Profiles design system (for reference)

Member-Portfolios `DESIGN.md`: warm-gray canvas, white cards, near-black ink controls, Geist for
UI, Archivo Expanded for display; one shape per control morphing between states on springs;
everything animates (nothing appears, disappears or moves without motion), on `linear()` spring
tokens (values in [design-rules.md](design-rules.md) section 6); mask-rise titles; press 0.97;
banned: transition-all, fade-up cascades, bouncy easing, particles, glows, gradients on controls,
3D flips; 44 px touch targets; inputs 16 px on phones. Its `docs/redesign/PLAN.md` lists the
outside design skills it was built from.

## 9. Privacy

- Requests to outside services carry a generic User-Agent; never the chapter's, user's or
  project's name or contact.
- User-supplied material can include personal data (a personal Gmail in a pasted Google Form, a
  board owner's name, internal SharePoint links in the deck): never publish, commit or send it.
