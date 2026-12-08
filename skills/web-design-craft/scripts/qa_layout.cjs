// Layout QA across widths, page states and color schemes: the checks that caught real bugs.
//
//   node qa_layout.cjs --url http://127.0.0.1:8765/rush/SP27/ \
//     --widths 320,360,390,414,640,768,1024,1280,1440 \
//     --states ",?date=2027-01-26T15:00,?date=2027-02-08" \
//     --contain ".night__card,.button" --shots qa/layout --out qa/layout.json
//
//   An app: routes as states, a signed-in user, both color schemes, wait for rendered content:
//   node qa_layout.cjs --url http://localhost:3000 --states "/,/dashboard,/settings" \
//     --storage qa/signed-in.json --schemes light,dark --wait main --widths 390,768,1280
//
// --states   each is appended to --url (a query like "?date=..."), or, when it starts with "/", is
//            a route resolved against --url's origin. An empty entry is --url itself.
// --storage  a Playwright storage-state JSON (cookies, localStorage) for a signed-in user.
// --schemes  light, dark or both (prefers-color-scheme), each a full pass.
// --wait     a selector that exists only once the app has rendered its content.
//
// For every width x state x scheme it reports:
//   REDIRECT    the page ended up somewhere else (usually sign-in): its checks describe that page
//   NOT-RENDERED  the --wait selector never became visible: pick one this view really has, or look
//   OVERFLOW-X  page scrolls sideways; PAST-EDGE: elements poking past either screen edge (clipped art)
//   PANEL-X     an app shell's panel that scrolls down on its own (half the screen tall or more) also
//               scrolls sideways (horizontal carousels pass)
//   SPILL       a descendant sticks out of a --contain element (text running out of a card, a label
//               out of a button). Fixed-ratio shapes are the usual cause.
//   SMALL-TARGETS  controls under 44 x 44 px on touch phones, or under 24 x 24 px elsewhere (WCAG
//               2.5.8). Inline links inside text are skipped; a checkbox counts its label.
//   BROKEN-IMG, HTTP-ERR (4xx/5xx), JS-ERR (console and page errors); fonts loaded are listed.
//   NO-PAGE     the page couldn't be loaded at all (server down, wrong URL): nothing was measured
// Widths under 700 run as a touch phone. --shots saves the first screen of each run.
// Numbers are not a substitute for looking: open the shots (and take steps shots) and judge them.
const fs = require('fs');
const path = require('path');
const { launch, parseArgs, newPage, open, redirected } = require('./_pw.cjs');

// Runs in the page: everything the report says about one width x state x scheme.
const check = ([contain, touch]) => {
  const vis = el => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0; };
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '');
  const scroller = el => { for (let a = el.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return a !== document.body && a !== document.documentElement; } return false; };
  const W = document.documentElement.clientWidth;
  // Anything poking past either screen edge (outside a scroll container) gets clipped or adds sideways scroll.
  const offenders = [...document.querySelectorAll('body *')].filter(el => { if (!vis(el) || scroller(el)) return false; const b = el.getBoundingClientRect(); return b.right > W + 1 || b.left < -1; })
    .map(el => { const b = el.getBoundingClientRect(); return [name(el), Math.round(Math.max(b.right - W, -b.left))]; }).sort((a, b) => b[1] - a[1]).slice(0, 5);
  // App shells: a big panel that scrolls down on its own (main content, a sidebar) should never
  // also scroll sideways. A horizontal carousel computes overflow-y: auto too, but it doesn't
  // scroll vertically and snaps on x, so it passes.
  const panels = [...document.querySelectorAll('body *')].filter(el => {
    const s = getComputedStyle(el);
    return /(auto|scroll)/.test(s.overflowY) && !String(s.scrollSnapType).startsWith('x') && el.clientHeight >= window.innerHeight * 0.5
      && el.scrollHeight > el.clientHeight + 1 && el.scrollWidth > el.clientWidth + 1;
  }).map(el => [name(el), el.scrollWidth - el.clientWidth]);
  const spill = [];
  if (contain) for (const box of document.querySelectorAll(contain)) {
    if (!vis(box)) continue;
    const B = box.getBoundingClientRect(); let worst = 0, who = '';
    for (const d of box.querySelectorAll('*')) {
      if (!vis(d) || d.closest('[aria-hidden="true"]')) continue;
      const R = d.getBoundingClientRect();
      const o = Math.max(R.bottom - B.bottom, B.top - R.top, R.right - B.right, B.left - R.left);
      if (o > worst) { worst = o; who = name(d); }
    }
    if (worst > 2) spill.push([name(box), who, Math.round(worst)]);
  }
  // Touch phones: 44 x 44 (Apple and Android guidance). Pointer screens: 24 x 24 (WCAG 2.5.8).
  const min = touch ? 44 : 24;
  const controls = 'a[href], button, summary, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], [role="option"]';
  const targets = [...document.querySelectorAll(controls)].filter(vis)
    .filter(el => getComputedStyle(el).display !== 'inline')
    .filter(el => { const b = el.getBoundingClientRect(); return b.width > 2 || b.height > 2; }) // visually hidden (sr-only)
    .map(el => {
      // A checkbox or radio is hit through its label too: measure the larger of the two.
      const label = (el.type === 'checkbox' || el.type === 'radio') && el.labels && el.labels[0];
      const box = el.getBoundingClientRect(); const lb = label ? label.getBoundingClientRect() : box;
      return [name(el), (el.getAttribute('aria-label') || (label && label.textContent) || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30), Math.round(Math.max(box.width, lb.width)), Math.round(Math.max(box.height, lb.height))];
    })
    .filter(t => t[2] < min || t[3] < min);
  return {
    overflowX: document.documentElement.scrollWidth > W + 1, offenders, panels, spill, targets,
    images: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc || i.src),
    fonts: [...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family))],
  };
};

(async () => {
  const { flags } = parseArgs();
  const url = flags.url;
  if (!url) {
    console.log('usage: node qa_layout.cjs --url <url> [--widths ...] [--states ...] [--schemes light,dark] [--storage state.json] [--wait sel] [--contain sel,sel] [--shots dir] [--out file]');
    process.exit(2);
  }
  const widths = String(flags.widths || '320,390,768,1280,1440').split(',').map(Number);
  const states = String(flags.states === undefined ? '' : flags.states).split(',');
  const schemes = String(flags.schemes || 'light').split(',');
  const contain = typeof flags.contain === 'string' ? flags.contain : '';
  const shots = typeof flags.shots === 'string' ? flags.shots : '';
  const out = typeof flags.out === 'string' ? flags.out : '';
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const b = await launch();
  const report = [];
  for (const scheme of schemes) for (const w of widths) for (const st of states) {
    const target = st.startsWith('/') ? new URL(st, url).href : url + st;
    const p = await newPage(b, { width: w, scheme, storage: flags.storage });
    const errors = [], http = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text() + (m.location().url ? ` (${m.location().url})` : '')); });
    p.on('response', r => { if (r.status() >= 400) http.push(r.status() + ' ' + r.url()); });
    const loaded = await open(p, target, { waitFor: flags.wait }).catch(e => { errors.push('goto ' + e.message.split('\n')[0]); return null; });
    if (!loaded) {
      // Nothing to measure: the server is down, the URL is wrong, or the page never loaded.
      report.push({ width: w, state: st || '(none)', scheme, url: target, noPage: true, errors });
      console.log(String(w).padEnd(5), (st || '(none)').padEnd(28), schemes.length > 1 ? scheme.padEnd(6) : '', `NO-PAGE ${errors[errors.length - 1] || ''}`);
      await p.context().close();
      continue;
    }
    const measure = async () => {
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); });
      await p.waitForTimeout(500);
      return p.evaluate(check, [contain, p.phone]);
    };
    // An app that navigates while we measure (a redirect from script) gets one more try.
    const r = await measure().catch(async e => {
      if (!/context was destroyed|navigat/i.test(e.message)) throw e;
      await p.waitForLoadState('load').catch(() => {});
      return measure();
    });
    // Read the URL now, not at load: apps often redirect from script after the page has loaded.
    const redirect = redirected(target, p.url());
    const notRendered = loaded.rendered ? '' : flags.wait;
    const row = { width: w, state: st || '(none)', scheme, url: target, redirect, notRendered, ...r, http, errors };
    report.push(row);
    const flagsOut = [redirect && `REDIRECT->${redirect}`, notRendered && `NOT-RENDERED(${notRendered})`, r.overflowX && 'OVERFLOW-X', r.offenders.length && `PAST-EDGE x${r.offenders.length}`, r.panels.length && `PANEL-X x${r.panels.length}`, r.spill.length && `SPILL x${r.spill.length}`, r.targets.length && `SMALL-TARGETS x${r.targets.length}`, r.images.length && 'BROKEN-IMG', http.length && 'HTTP-ERR', errors.length && 'JS-ERR'].filter(Boolean);
    console.log(String(w).padEnd(5), (st || '(none)').padEnd(28), schemes.length > 1 ? scheme.padEnd(6) : '', flagsOut.length ? flagsOut.join(' ') : 'ok');
    if (shots) await p.screenshot({ path: path.join(shots, `w${w}${st ? '-' + st.replace(/[^a-z0-9]+/gi, '_') : ''}${schemes.length > 1 ? '-' + scheme : ''}.png`) });
    await p.context().close();
  }
  await b.close();
  if (out) fs.writeFileSync(out, JSON.stringify(report, null, 1));
})();
