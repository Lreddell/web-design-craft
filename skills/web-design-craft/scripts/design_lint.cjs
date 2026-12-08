// What reads as generated, and whether the design holds together as one system, on rendered pages.
// Run it on every page before calling a design done, and on the old site before a redesign.
//
//   node design_lint.cjs --url http://localhost:3000 --pages "/,/about,/pricing" \
//     [--widths 390,1440] [--schemes light,dark] [--storage state.json] [--wait main] \
//     [--design-md DESIGN.md] [--allow FONT-DEFAULT,GLASS] [--out lint.json]
//
// Tells (each is a finding; BAN ones fail the run with exit code 1):
//   BAN  GRADIENT-TEXT, PURPLE-BLUE (gradient), EYEBROW (small tracked or capitalized label over a
//        heading), SECTION-NUMBER (01 / 02 over headings), EMOJI (as icons in controls, headings,
//        list items), ICON-CARD-ROW (three or four same-size icon + heading cards), PLACEHOLDER
//        (lorem ipsum, John Doe, [Company Name], {{tokens}}), COPY-STOCK (stock lines), NO-ZOOM
//   WARN GLASS (backdrop blur outside dialogs), MIDDOT-META, ARROW-LINK, ITALIC-WORD and
//        COLOR-WORD (one styled word in a roman heading), STAT-STRIP, FONT-DEFAULT and
//        FONT-SATURATED (Hallmark's lists), TRANSITION-ALL, COPY-WORD (Taste's ban words),
//        TWO-FRAGMENT (more than one "X. Y." heading), EM-DASHES, EXCLAIM
// System (WARN): TYPE-SCALE (more than 10 text sizes), FAMILIES (more than 3), COLORS (more than
//   12 text colors), RADII (more than 6), SHADOWS (more than 6), NO-TOKENS (no color custom
//   properties on :root), OFF-TOKEN (over 15% of color uses match no token), and with --design-md:
//   NO-DESIGN-MD, DRIFT-FONT (a face DESIGN.md doesn't name), DRIFT-COLOR (a much-used color it
//   doesn't list), NO-COMPONENTS (it records no components: no Components, Buttons, Cards, Nav or
//   Forms section). A token at another opacity counts as the token.
// --allow waives ids that are deliberate (a brand's Inter, a glass nav): record the reason in
// DESIGN.md. Lists come from the bundled Hallmark fonts.md and Taste copy-tells.md; the judgment
// those skills ask for still needs eyes: this catches the countable part.
const fs = require('fs');
const { launch, parseArgs, newPage, open, redirected } = require('./_pw.cjs');

const BANNED_FONTS = ['inter', 'roboto', 'open sans', 'lato', 'poppins', 'source sans', 'source sans pro', 'source sans 3', 'nunito', 'montserrat', 'raleway', 'work sans', 'dm sans', 'plus jakarta sans', 'system-ui', '-apple-system', 'blinkmacsystemfont', 'arial', 'helvetica', 'helvetica neue', 'merriweather', 'lora', 'georgia', 'courier new'];
const SATURATED_FONTS = ['playfair display', 'cormorant garamond', 'dm serif display', 'fraunces', 'instrument serif', 'recoleta', 'space grotesk', 'hubot sans', 'bebas neue', 'unbounded', 'geist', 'instrument sans', 'mona sans'];
const COPY_WORDS = ['delve', 'tapestry', 'testament to', 'realm', 'embark', 'beacon', 'multifaceted', 'paradigm', 'myriad', 'plethora', 'meticulous', 'intricate', 'interplay', 'garner', 'elevate', 'unlock', 'unleash', 'empower', 'harness', 'supercharge', 'turbocharge', 'seamless', 'seamlessly', 'effortless', 'effortlessly', 'cutting-edge', 'revolutionary', 'transformative', 'holistic', 'next-level', 'next-generation', 'world-class', 'best-in-class', 'game-changer', 'game-changing', 'state-of-the-art', 'synergy', 'leverage', 'reimagine', 'robust', 'nestled', 'unparalleled', 'unrivalled'];
const STOCK_LINES = ["in today's fast-paced", 'unlock the power of', 'the future of', 'say goodbye to', "whether you're", 'join thousands of', 'trusted by teams', 'imagine a world where', 'ready to transform', 'look no further', 'one-stop shop', 'at your fingertips', 'in just a few clicks', "it's not just a", 'let that sink in'];
const BAN = new Set(['GRADIENT-TEXT', 'PURPLE-BLUE', 'EYEBROW', 'SECTION-NUMBER', 'EMOJI', 'ICON-CARD-ROW', 'PLACEHOLDER', 'COPY-STOCK', 'NO-ZOOM']);

// Runs in the page.
const check = ({ banned, saturated, words, stock }) => {
  const vis = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0 && r.width > 0 && r.height > 0; };
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '');
  const text = el => (el.innerText || '').trim().replace(/\s+/g, ' ');
  const family = s => s.fontFamily.split(',')[0].replace(/["']/g, '').trim();
  const tells = [];
  const add = (id, el, detail) => tells.push({ id, el: el ? name(el) : '', detail: detail ? String(detail).slice(0, 100) : '' });
  const all = [...document.querySelectorAll('body *')].filter(vis);
  const headings = [...document.querySelectorAll('h1, h2, h3')].filter(vis);

  // Color helpers: rgb() and oklch() as computed styles print them.
  const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return { h: 0, s: 0 }; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; const l = (mx + mn) / 2; return { h, s: d / (1 - Math.abs(2 * l - 1)) }; };
  const hues = str => [
    ...[...str.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g)].map(m => { const x = hsl([+m[1], +m[2], +m[3]]); return { blue: x.s > 0.35 && x.h >= 195 && x.h < 255, purple: x.s > 0.35 && x.h >= 255 && x.h <= 320 }; }),
    ...[...str.matchAll(/oklch\(([\d.]+%?)\s+([\d.]+)\s+([\d.]+)/g)].map(m => ({ blue: +m[2] > 0.08 && +m[3] >= 225 && +m[3] < 275, purple: +m[2] > 0.08 && +m[3] >= 275 && +m[3] <= 330 })),
  ];

  for (const el of all) {
    const s = getComputedStyle(el);
    if ((s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text') && /gradient/.test(s.backgroundImage) && text(el)) add('GRADIENT-TEXT', el, text(el));
    if (/gradient/.test(s.backgroundImage)) { const h = hues(s.backgroundImage); if (h.some(x => x.blue) && h.some(x => x.purple)) add('PURPLE-BLUE', el); }
    const blur = s.backdropFilter || s.webkitBackdropFilter || '';
    if (/blur/.test(blur) && !el.closest('dialog, [role="dialog"], [aria-modal="true"]')) add('GLASS', el, blur);
  }

  // Labels and numbers over headings.
  for (const h of headings) {
    const size = parseFloat(getComputedStyle(h).fontSize);
    let prev = h.previousElementSibling;
    if (!prev && h.parentElement && h.parentElement.firstElementChild === h) prev = h.parentElement.previousElementSibling;
    if (!prev || !vis(prev)) continue;
    const t = text(prev), s = getComputedStyle(prev);
    if (!t || t.length > 48 || prev.matches('h1, h2, h3, p:has(br)')) continue;
    if (/^(0\d|\d{1,2}[./)]|[IVX]{1,4}[.)])\s*([—–\-/].*)?$/.test(t)) { add('SECTION-NUMBER', prev, t); continue; }
    const caps = s.textTransform === 'uppercase' || (t === t.toUpperCase() && /[A-Z]{3}/.test(t));
    const tracked = parseFloat(s.letterSpacing) / parseFloat(s.fontSize) >= 0.06;
    if (parseFloat(s.fontSize) <= Math.max(15, size * 0.5) && (caps || tracked)) add('EYEBROW', prev, t);
  }

  // One styled word inside a roman heading.
  for (const h of headings) {
    const hs = getComputedStyle(h);
    if (hs.fontStyle === 'italic' || text(h).split(' ').length < 3) continue;
    for (const part of h.querySelectorAll('em, i, span, strong, mark')) {
      const ps = getComputedStyle(part), words = text(part).split(' ').length;
      if (words > 2 || !text(part)) continue;
      if (ps.fontStyle === 'italic') add('ITALIC-WORD', h, text(h));
      else if (ps.color !== hs.color && !part.closest('a')) add('COLOR-WORD', h, text(h));
    }
  }

  const emoji = /\p{Emoji_Presentation}|\p{Extended_Pictographic}️/u;
  for (const el of document.querySelectorAll('button, a, h1, h2, h3, h4, li, summary, [role="button"]')) if (vis(el) && emoji.test(el.textContent)) add('EMOJI', el, text(el));
  for (const el of all) if (!el.children.length && /\s·\s/.test(el.textContent) && (/\s·\s.*\s·\s/.test(el.textContent) || parseFloat(getComputedStyle(el).fontSize) <= 14)) add('MIDDOT-META', el, text(el));
  for (const el of document.querySelectorAll('a, button')) if (vis(el) && /(→|->|↗|⟶|»)\s*$/.test(text(el))) add('ARROW-LINK', el, text(el));

  // Rows of same-size cards: icon + heading, or a big number over a small label.
  for (const el of all) {
    const kids = [...el.children].filter(vis);
    if (kids.length !== 3 && kids.length !== 4) continue;
    const b = kids.map(k => k.getBoundingClientRect());
    if (b[0].width < 120 || !b.every(x => Math.abs(x.top - b[0].top) < 4 && Math.abs(x.width - b[0].width) < 4 && Math.abs(x.height - b[0].height) < 12)) continue;
    if (kids.every(k => { const icon = k.querySelector('svg, img'); return icon && icon.getBoundingClientRect().width <= 72 && k.querySelector('h2, h3, h4, strong'); })) add('ICON-CARD-ROW', el, `${kids.length} same-size icon + heading cards`);
    else if (kids.every(k => text(k).length < 60 && [...k.querySelectorAll('*')].some(x => !x.children.length && /^[\d.,+%$€£kKmMx×/:\s-]{1,10}$/.test(text(x)) && parseFloat(getComputedStyle(x).fontSize) >= 28))) add('STAT-STRIP', el, `${kids.length} figures over labels`);
  }

  // Fonts by role: the first family each role asks for.
  const fams = els => [...new Set(els.map(e => family(getComputedStyle(e))))];
  for (const f of fams(headings.slice(0, 8))) { const k = f.toLowerCase(); if (banned.includes(k)) add('FONT-DEFAULT', null, `display: ${f}`); else if (saturated.includes(k)) add('FONT-SATURATED', null, `display: ${f}`); }
  for (const f of fams([...document.querySelectorAll('p, li')].filter(vis).slice(0, 40))) { const k = f.toLowerCase(); if (banned.includes(k)) add('FONT-DEFAULT', null, `body: ${f}`); else if (saturated.includes(k)) add('FONT-SATURATED', null, `body: ${f}`); }

  let tAll = 0;
  for (const el of all) { const s = getComputedStyle(el); if (s.transitionProperty.split(',').some(p => p.trim() === 'all') && s.transitionDuration.split(',').some(d => parseFloat(d) > 0)) tAll++; }
  if (tAll) add('TRANSITION-ALL', null, `${tAll} elements`);
  const vp = (document.querySelector('meta[name="viewport"]') || {}).content || '';
  if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0+)?(\s*[,;]|\s*$)/i.test(vp)) add('NO-ZOOM', null, vp);

  // Copy.
  const prose = [...document.querySelectorAll('h1, h2, h3, h4, p, li, a, button, figcaption, blockquote, td')].filter(vis).map(text).join('\n');
  const lower = prose.toLowerCase();
  const found = words.filter(w => new RegExp(`(^|[^a-z-])${w.replace(/[-]/g, '\\-')}($|[^a-z-])`, 'i').test(lower));
  if (found.length) add('COPY-WORD', null, found.join(', '));
  const stocks = stock.filter(l => lower.includes(l));
  if (stocks.length) add('COPY-STOCK', null, stocks.join(' | '));
  const residue = [/lorem ipsum/i, /\bjohn doe\b|\bjane doe\b/i, /\[(company|product|your) name\]/i, /\{\{[^}]+\}\}/, /\bacme (inc|corp|co)\b/i, /\bexample@(email|example)\.com\b/i, /(^|\n)#{1,3} \S/, /\*\*[^*]+\*\*/].filter(r => r.test(prose));
  if (residue.length) add('PLACEHOLDER', null, residue.map(String).join(' '));
  const twoFragment = headings.map(text).filter(t => /^[A-Z][^.!?]{1,40}\.\s+[A-Z][^.!?]{1,40}\.$/.test(t));
  if (twoFragment.length > 1) add('TWO-FRAGMENT', null, twoFragment.slice(0, 3).join(' | '));
  const dashes = (prose.match(/—/g) || []).length;
  if (dashes > 4) add('EM-DASHES', null, `${dashes} em dashes`);
  const exclaim = [...document.querySelectorAll('p')].filter(vis).filter(p => /!\s*$/.test(text(p)) || /!\s+[A-Z]/.test(text(p))).length;
  if (exclaim) add('EXCLAIM', null, `${exclaim} paragraphs`);

  // The system: distinct values in use.
  const texty = all.filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
  const count = arr => { const m = new Map(); arr.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const stats = {
    families: count(texty.map(e => family(getComputedStyle(e)))),
    sizes: count(texty.map(e => Math.round(parseFloat(getComputedStyle(e).fontSize)))),
    textColors: count(texty.map(e => getComputedStyle(e).color)),
    backgrounds: count(all.map(e => getComputedStyle(e).backgroundColor).filter(c => !/^rgba\(0, 0, 0, 0\)$|^transparent$/.test(c))),
    radii: count(all.map(e => getComputedStyle(e).borderRadius).filter(r => !/^0px( 0px)*$/.test(r))),
    shadows: count(all.map(e => getComputedStyle(e).boxShadow).filter(s => s !== 'none')),
  };

  // Tokens: color custom properties on :root, resolved to the colors they compute to.
  const tokens = new Set();
  const wrap = document.createElement('div'); wrap.style.color = 'rgb(1, 2, 3)';
  const probe = document.createElement('span'); wrap.appendChild(probe); document.body.appendChild(wrap);
  const names = new Set();
  for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch (e) { continue; } for (const r of rules) { if (r.style && r.selectorText && /(^|,)\s*(:root|html)(\[[^\]]+\]|\.[\w-]+)?\s*(,|$)/.test(r.selectorText)) for (const p of r.style) if (p.startsWith('--')) names.add(p); } }
  for (const n of names) { probe.style.color = `var(${n})`; const c = getComputedStyle(probe).color; if (c !== 'rgb(1, 2, 3)') tokens.add(c); }
  wrap.remove();
  // A token at another opacity (cream at 80% on felt) is still the token.
  const rgbKey = c => (c.match(/\d+(\.\d+)?/g) || []).slice(0, 3).join(',');
  const tokenRgb = new Set([...tokens].map(rgbKey));
  const uses = [...stats.textColors, ...stats.backgrounds];
  const total = uses.reduce((a, [, n]) => a + n, 0);
  const off = uses.filter(([c]) => !tokens.has(c) && !tokenRgb.has(rgbKey(c)));
  const offShare = total ? off.reduce((a, [, n]) => a + n, 0) / total : 0;
  return { tells, stats, tokenCount: tokens.size, offShare, offTop: off.slice(0, 6) };
};

const hexToRgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const rgbOf = s => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 10;

(async () => {
  const { flags } = parseArgs();
  if (!flags.url) {
    console.log('usage: node design_lint.cjs --url <url> [--pages "/,/about"] [--widths 390,1440] [--schemes light,dark] [--storage file] [--wait sel] [--design-md DESIGN.md] [--allow ID,ID] [--out file]');
    process.exit(2);
  }
  const pages = String(flags.pages || '').split(',');
  const widths = String(flags.widths || '390,1440').split(',').map(Number);
  const schemes = String(flags.schemes || 'light').split(',');
  const allow = new Set(String(flags.allow || '').split(',').filter(Boolean));
  let design = null;
  if (typeof flags['design-md'] === 'string') {
    design = fs.existsSync(flags['design-md']) ? fs.readFileSync(flags['design-md'], 'utf8') : '';
  }
  const designColors = design ? (design.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || []).map(hexToRgb) : [];
  const b = await launch();
  const report = [];
  let bans = 0;
  for (const scheme of schemes) for (const w of widths) for (const pg of pages) {
    const target = pg.startsWith('/') ? new URL(pg, flags.url).href : flags.url + pg;
    const p = await newPage(b, { width: w, scheme, storage: flags.storage });
    const loaded = await open(p, target, { waitFor: flags.wait }).catch(e => ({ error: e.message.split('\n')[0] }));
    if (loaded.error) { console.log(`${pg || '/'} ${w} ${scheme}  NO-PAGE ${loaded.error}`); report.push({ page: pg, width: w, scheme, error: loaded.error }); await p.context().close(); continue; }
    const r = await p.evaluate(check, { banned: BANNED_FONTS, saturated: SATURATED_FONTS, words: COPY_WORDS, stock: STOCK_LINES });
    const moved = redirected(target, p.url());
    const sys = [];
    if (r.stats.sizes.length > 10) sys.push({ id: 'TYPE-SCALE', detail: `${r.stats.sizes.length} text sizes: ${r.stats.sizes.slice(0, 12).map(([v]) => v).join(', ')}` });
    if (r.stats.families.length > 3) sys.push({ id: 'FAMILIES', detail: r.stats.families.map(([v]) => v).join(', ') });
    if (r.stats.textColors.length > 12) sys.push({ id: 'COLORS', detail: `${r.stats.textColors.length} text colors` });
    if (r.stats.radii.length > 6) sys.push({ id: 'RADII', detail: `${r.stats.radii.length} radii` });
    if (r.stats.shadows.length > 6) sys.push({ id: 'SHADOWS', detail: `${r.stats.shadows.length} shadows` });
    if (!r.tokenCount) sys.push({ id: 'NO-TOKENS', detail: 'no color custom properties on :root' });
    else if (r.offShare > 0.15) sys.push({ id: 'OFF-TOKEN', detail: `${Math.round(r.offShare * 100)}% of color uses match no token: ${r.offTop.map(([c]) => c).join(' ')}` });
    if (design !== null) {
      if (!design) sys.push({ id: 'NO-DESIGN-MD', detail: flags['design-md'] });
      else {
        const lowerDesign = design.toLowerCase();
        for (const [f] of r.stats.families) if (!lowerDesign.includes(f.toLowerCase())) sys.push({ id: 'DRIFT-FONT', detail: f });
        for (const [c, n] of [...r.stats.textColors, ...r.stats.backgrounds].slice(0, 10)) if (n >= 3 && designColors.length && !designColors.some(d => near(d, rgbOf(c)))) sys.push({ id: 'DRIFT-COLOR', detail: `${c} used ${n} times` });
        if (!/^#+.*(component|button|card|nav|form|input|control)/im.test(design)) sys.push({ id: 'NO-COMPONENTS', detail: 'DESIGN.md records no components (no Components, Buttons, Cards, Nav or Forms section)' });
      }
    }
    const tells = r.tells.filter(t => !allow.has(t.id));
    const findings = [...tells, ...sys.filter(s => !allow.has(s.id))];
    const ids = [...new Set(findings.map(f => f.id))].map(id => `${BAN.has(id) ? 'BAN ' : ''}${id}${findings.filter(f => f.id === id).length > 1 ? ' x' + findings.filter(f => f.id === id).length : ''}`);
    bans += findings.filter(f => BAN.has(f.id)).length;
    const summary = `sizes ${r.stats.sizes.length}, families ${r.stats.families.length}, text colors ${r.stats.textColors.length}, radii ${r.stats.radii.length}, shadows ${r.stats.shadows.length}, tokens ${r.tokenCount}`;
    console.log(`${(pg || '/').padEnd(18)} ${String(w).padEnd(5)} ${schemes.length > 1 ? scheme.padEnd(6) : ''}${moved ? `REDIRECT->${moved} ` : ''}${ids.length ? ids.join(', ') : 'clean'}  [${summary}]`);
    report.push({ page: pg, width: w, scheme, url: target, redirect: moved, findings, stats: r.stats, tokenCount: r.tokenCount, offShare: r.offShare });
    await p.context().close();
  }
  await b.close();
  if (typeof flags.out === 'string') fs.writeFileSync(flags.out, JSON.stringify(report, null, 1));
  console.log(bans ? `${bans} BAN finding(s): fix them, or waive a deliberate one with --allow and its reason in DESIGN.md` : 'no BAN findings');
  process.exitCode = bans ? 1 : 0;
})();
