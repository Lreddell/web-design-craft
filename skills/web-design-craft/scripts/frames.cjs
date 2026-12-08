// Capture a motion sequence (load animations, scroll scenes, an opening menu or dialog) as frames.
//   node frames.cjs <url> <prefix> [width=1440] [height=900] [count=8] [gapMs=200] [scrollStep=0] [startWaitMs=0]
//       [--click <selector>] [--hover <selector>] [--scheme light|dark] [--storage state.json] [--touch]
// Writes prefix-00.png ... ; stitch them with contact_sheet.py and read the sheet.
// --click / --hover trigger the motion after startWaitMs, then frames start (a dialog opening,
// a menu, a drawer, a press). Without them it records the page's own load and scroll motion.
// WebGL pages need the swiftshader flags below in a headless sandbox.
const { launch, parseArgs, newPage } = require('./_pw.cjs');

(async () => {
  const { flags, positional } = parseArgs();
  const [url, prefix, w = '1440', h = '900', n = '8', gap = '200', scrollStep = '0', startWait = '0'] = positional;
  if (!url || !prefix) {
    console.log('usage: node frames.cjs <url> <prefix> [width] [height] [count] [gapMs] [scrollStep] [startWaitMs] [--click sel] [--hover sel]');
    process.exit(2);
  }
  const b = await launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await newPage(b, { width: +w, height: +h, scheme: flags.scheme || 'light', storage: flags.storage, touch: flags.touch ? true : undefined });
  p.on('pageerror', e => console.log('pageerror', e.message));
  // domcontentloaded, not load: load animations start early and would be missed.
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(e => console.log(e.message));
  await p.waitForTimeout(+startWait);
  if (flags.hover) await p.hover(flags.hover);
  if (flags.click) await p.click(flags.click);
  for (let i = 0; i < +n; i++) {
    if (+scrollStep) await p.mouse.wheel(0, +scrollStep);
    await p.waitForTimeout(+gap);
    await p.screenshot({ path: `${prefix}-${String(i).padStart(2, '0')}.png` });
  }
  await b.close();
  console.log('frames written', n);
})();
