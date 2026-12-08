# Case study: Spring Rush 2027, Casino Royale

The output this skill is meant to reproduce in spirit. Use it as the quality bar and as a map of
decisions; build the next theme its own way.

## Contents
1. The ask
2. What the inputs said
3. The concept
4. Palette and type
5. The page, section by section
6. Assets and credits
7. Decisions worth copying
8. Follow-ups and what they taught
9. Final file tree
10. By the numbers

## 1. The ask

One message with a Pinterest export, the chapter's meeting deck and a link to the national
organization's FA27 rush page: build TEK at IU's rush page, theme Casino Royale; highest standard
for non-AI-looking UI; abstract like the example; real images and media, not code-drawn; use the
TEK repos' design guides and the popular design skill packs; REA references and inspect visually;
show only open rush events, closed rush after applications close; mock what's unknown; production
quality, ambitious, "don't play it safe"; it need not resemble the current site at all.

## 2. What the inputs said

- Deck: theme name, rush timeline (Jan 25 and 26 meet the chapter; Jan 28 case competition
  assigned; Feb 1 presentations; Feb 3 and 4 dinners, maybe Feb 5; Feb 6 applications due; then
  closed rush), slogans "The House Always Wins" and "The table's set. Your seat is waiting.",
  event names The Deal, Poker Night, Raise the Stakes, The Final Hand.
- Board: red and cream halftone, felt, screen-printed cards and chips, slot machines, vintage
  casino posters.
- Example (FA27): a physical, collage-like world built from real media, one bold idea per section,
  a separate phone layout for the week.
- Repos: TEK Profiles' springs, mask-rise and bans; Website-TEK's rules for pages, PRs, contacts.

## 3. The concept

The page is a card table under a lamp at night. Crimson felt with a gold arc printed on it ("The
House Always Wins" between spade pips) and a royal flush in spades dealt from the shoe on load: a
real 1900 Viennese 10, J, Q, K and a TEK ace printed on the same antique stock. Chips you can flick.
The schedule is a deck of six cards on dark felt, one per night, each with its suit and corner
index; played nights lie face down. The croupier speaks French in a Didone italic: "Faites vos
jeux" while rush is open, "Rien ne va plus" once it closes. The chapter appears as a crimson
halftone print with a lamp that reveals the real photo.

## 4. Palette and type

- Felt #84101b, deep felt #3c0509, ink felt #251c1d, ink #14100e, paper #f3ecdb, card #f4f0d8,
  cream #f2eadb, gold print #d4ad5b, card ink #242d2b, suit red #b3121f.
- Kalnia (display, width axis at 112%, weight 600), Hanken Grotesk (text and UI), Bodoni Moda
  Italic (the croupier's voice). All OFL, self-hosted Latin subsets. Chosen from about 20 rendered
  specimens; Zodiak was a finalist but its license forbids a public repo.

## 5. The page, section by section

1. **Bar**: maze TEK mark (SVG mask), section links (The House, The Nights, The Stakes, House
   Rules) with scroll spy, and one state-aware button (interest form before rush, "Apply by Feb 6"
   during, hidden after). Transparent over the hero, opaque after scrolling.
2. **Hero, the table**: "Casino Royale" title, one sentence, actions (interest form; see the six
   nights), a countdown on a chip ("49 days until the first deal"), the dealt hand with spring
   physics (drag, fling, tap to turn, "Deal again"). On phones the table sits under the title.
3. **The House** (paper): who TEK is in plain words, a ledger (founded, at IU, open to), the
   halftone chapter print with a card back and a chip tucked around it, a lamp reveal and a "Show
   the photo" toggle.
4. **Faites vos jeux**: the full-bleed 1890s photochrom of the Monte Carlo gambling room with the
   croupier's call and its translation.
5. **The Nights** (ink felt): six playing cards with date index, suit, name, a subtitle in the
   voice face, When/Where/Wear, add-to-calendar; statuses by date; face-down played nights; a
   cardistry video beside the head on desktop; a carousel with a date row on phones.
6. **Raise the Stakes** (deep felt): the case competition with a chip-roll video and a short
   timeline.
7. **House Rules** (paper): the FAQ as `<details>`, phase-aware "How do I apply?".
8. **All In**: roulette footage behind "The table's set. Your seat is waiting.", the deadline, the
   way in (interest form, then the application), "Add the deadline to your calendar".
9. **Footer**: maze mark, links, credits in a `<details>`, copyright line.

## 6. Assets and credits

- Playing cards: Ferdinand Piatnik and Sons, Vienna, 1900, Cooper Hewitt, Smithsonian Design
  Museum, public domain (objects 18807575, 18807577, 18807579, 18807581, 18807555); the TEK ace and
  the card back are custom derivatives on the same stock; the paper grain comes from a blank card.
- Photochrom: "The new gambling room, Monte Carlo, Riviera", about 1890 to 1900, Library of
  Congress Photochrom Prints (LCCN 2001699313), no known restrictions.
- Chips: "3 individual poker chips", BrokenSphere, Wikimedia Commons, CC BY-SA 3.0, recolored.
- Felt: Pexels photo 6503577 (Pexels License), recolored into three felts.
- Footage: Mixkit 100402 (cardistry), 100374 (poker chip, elegant attire), 47512 (roulette POV),
  cut into loops.
- Chapter photo: supplied by the chapter, made into a halftone.
- Type: Kalnia, Bodoni Moda, Hanken Grotesk (OFL).

## 7. Decisions worth copying

- Static, zero dependencies, because nothing needed more; said so in the PR.
- Every unknown mocked was listed in the PR; the term was named Spring (not the user's "winter")
  with the reason given.
- A 2D "turn" instead of the banned 3D flip.
- Real artifacts over drawn ones, processed into one palette.
- State by date, previewable with `?date=`, with a visible preview note.
- QA in every phase and across the width matrix; screenshots sent with the report.

## 8. Follow-ups and what they taught

| Request | What shipped | Lesson |
|---|---|---|
| "make the rush button themed ... with an animation" | the nav "Rush" is a small cream card in Kalnia with spade pips over two card backs that fan out on hover/focus; 1 KB font subset; rebuilt 4 KB card back | themed exceptions stay small, removable, documented; rebuild tiny assets instead of shrinking |
| "the rush button on mobile ... should be to the left so you always see it" | the card sits in the phone header beside the menu button | key actions live outside the hamburger on phones |
| "this is the rush interest form, it should be on the site" | rush page CTAs, FAQ and finale; homepage and Connect buttons in the site's own pattern | reuse precedent from git history; tell the user what must be switched back by hand |
| "fix the cards for the 6 nights on mobile, make it make more sense" | a critique pass, then (after the user said "no make it a carousel") a carousel with a date row, opening on tonight, aligned to the gutter, cards growing to fit text | when the user picks the pattern, fix its real problems inside their choice |
| "use the best photo and replace the current group one" | compared three shots on eyes, size, framing; full-length 4:3 crop; finer halftone with CLAHE | pick with evidence and say why; retune processing for the new input |
| (found by the skill's own QA) | decorations poking past the screen at 641 to 920 px | test the in-between widths |

## 9. Final file tree

```
rush/SP27/
  index.html (about 450 lines)  rush.css (about 2,100)  rush.js (about 900)
  assets/img/   card-{10s,js,qs,ks,as,back}-{560,320}.{avif,webp}, chip-{red,ink,cream}.webp,
                felt-{crimson,ink}.{avif,webp}, paper-grain.webp, chapter-{halftone,photo}.{avif,webp},
                photochrom-salon-{1000,1600}.{avif,webp}, tek-maze.svg, og-casino-royale.jpg,
                nav-card-back.webp
  assets/video/ chip-roll, card-spring, roulette (.webm, .mp4, -poster.webp)
  assets/fonts/ kalnia-latin, hanken-grotesk-latin, bodoni-moda-italic-latin, kalnia-rush (.woff2) + OFL texts
  calendar/     the-deal, poker-night, raise-the-stakes, the-showdown, the-final-hand, all-in, tek-spring-rush-2027 (.ics)
site.css        RUSH LINK block (themed nav card)
```

## 10. By the numbers

How much work this bar took, counted from the session's transcript up to the request to turn it
into a skill (the page, the themed nav card, the interest form, the phone carousel and the new
chapter photo):

- 14 web searches, of the kinds in [intake-and-research.md](intake-and-research.md) section 6,
  and 57 outside hosts probed or used (references, museums and archives, stock media, fonts, the
  design skill repositories)
- 159 images and screenshots read by eye: moodboard pins, deck slides, candidate scans and
  photos, font specimens, contact sheets, motion frames, and the page at every width and state
- about 380 shell commands: fetching, processing assets, serving, and scripted checks in a real
  browser
- 13 tasks, one per phase and follow-up, kept current
- `design:design-critique` run on the phone layout of the nights, which found the carousel's
  missing position, its opening on a played card and its first card cut off at the edge
- the user's corrections, each of which became a rule: make the carousel work rather than swap it
  for a list, keep the Rush link outside the phone menu, use the best of three photos

A request of this size that ends after a handful of screenshots hasn't been looked at enough.
