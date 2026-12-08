// Screenshot a page the way a person would see it, and report errors and redirects.
//   node shoot.cjs <url> <out.png> [width=1440] [height=900] [mode=full|steps|viewport] [waitMs=2500] [scale=1]
//       [--scheme light|dark] [--storage state.json] [--wait <selector>] [--touch] [--reduced]
// full:     scrolls through first (so lazy images, reveals and videos trigger), then a full-page shot
// steps:    one viewport-sized shot per screen: out-00.png, out-01.png ... (best for judging composition)
// viewport: just the first screen
// App shells that scroll inside a panel instead of the page: steps scrolls that panel (found
// automatically); full mode says so and shoots the first screen.
// --storage: a Playwright storage-state file for a signed-in user (see qa-playbook.md, "Apps").
// --wait:    a selector that only exists once the app has rendered its content.
// Under 700 px the page is opened as a touch phone. Use scale=2 for screenshots a person will look
// at, 1 for your own checks.
const { launch, parseArgs, newPage, open, redirected, findScroller } = require('./_pw.cjs');

(async () => {
  const { flags, positional } = parseArgs();
  const [url, out, w = '1440', h = '900', mode = 'full', waitMs = '2500', scale = '1'] = positional;
  if (!url || !out) {
    console.log('usage: node shoot.cjs <url> <out.png> [width] [height] [full|steps|viewport] [waitMs] [scale] [--scheme dark] [--storage state.json] [--wait sel]');
    process.exit(2);
  }
  const browser = await launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await newPage(browser, {
    width: +w, height: +h, scale: +scale, scheme: flags.scheme || 'light', storage: flags.storage,
    touch: flags.touch ? true : undefined, reducedMotion: flags.reduced ? 'reduce' : 'no-preference',
  });
  page.on('console', m => { if (m.type() === 'error') console.log('console error:', m.text(), m.location().url || ''); });
  page.on('pageerror', e => console.log('pageerror:', e.message));
  page.on('response', r => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url()); });
  const loaded = await open(page, url, { waitFor: flags.wait }).catch(e => { console.log('goto', e.message.split('\n')[0]); return null; });
  if (!loaded) { console.log('NO PAGE: nothing to capture (is the server running?)'); await browser.close(); process.exit(1); }
  const moved = loaded && redirected(url, loaded.finalUrl);
  if (moved) console.log(`REDIRECTED to ${moved}: this is not the page you asked for (sign in with --storage?)`);
  if (loaded && !loaded.rendered) console.log(`NOT RENDERED: ${flags.wait} never became visible`);
  await page.waitForTimeout(+waitMs);

  const inner = await page.evaluate(findScroller);
  const H = inner ? inner.height : await page.evaluate(() => document.documentElement.scrollHeight);
  const view = inner ? inner.view : +h;
  const scrollTo = y => page.evaluate(([y, inner]) => (inner ? document.querySelector('[data-qa-scroller]') : window).scrollTo(0, y), [y, Boolean(inner)]);
  if (inner) console.log(`scrolls inside ${inner.name} (${inner.height}px of content in ${inner.view}px)`);

  if (mode === 'full' && !inner) {
    for (let y = 0; y < H; y += Math.round(view * 0.6)) { await scrollTo(y); await page.waitForTimeout(300); }
    await page.waitForTimeout(1000);
    await scrollTo(0); await page.waitForTimeout(600);
    await page.screenshot({ path: out, fullPage: true });
  } else if (mode === 'steps') {
    let i = 0;
    for (let y = 0; y < H; y += view) {
      await scrollTo(y); await page.waitForTimeout(1200);
      await page.screenshot({ path: out.replace(/\.png$/, `-${String(i++).padStart(2, '0')}.png`) });
    }
  } else {
    if (mode === 'full') console.log('full-page capture can\'t include an inner panel\'s scroll: first screen only; use steps');
    await page.screenshot({ path: out });
  }
  console.log('done', out, 'page size', await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]));
  await browser.close();
})();
