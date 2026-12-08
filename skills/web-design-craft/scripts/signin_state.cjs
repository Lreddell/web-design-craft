// Save a signed-in session as a Playwright storage-state file, for shoot.cjs, frames.cjs and
// qa_layout.cjs (--storage) to check pages as that user.
//
// By cookie (demo or test modes that sign in with a cookie):
//   node signin_state.cjs --url http://localhost:3000/ --out qa/riley.json --cookie tek-demo-session=demo-user-riley
// Through the sign-in form (values may be env:NAME so secrets stay out of the command line):
//   node signin_state.cjs --url http://localhost:3000/login --out qa/admin.json \
//     --fill 'input[name=email]=admin@example.test|input[name=password]=env:QA_PASSWORD' \
//     --submit 'button[type=submit]' --until '**/dashboard'
//
// Use test or demo accounts only, never a real person's. The file holds live session cookies:
// keep it in scratch or the evidence folder, never in the repository.
const fs = require('fs');
const path = require('path');
const { launch, parseArgs, open } = require('./_pw.cjs');

(async () => {
  const { flags } = parseArgs();
  if (!flags.url || !flags.out) {
    console.log("usage: node signin_state.cjs --url <url> --out <state.json> [--cookie name=value,name2=value2] [--fill 'sel=value|sel=env:NAME'] [--submit sel] [--until urlGlob]");
    process.exit(2);
  }
  const value = v => (v.startsWith('env:') ? process.env[v.slice(4)] ?? (() => { throw new Error(`environment variable ${v.slice(4)} is not set`); })() : v);
  const b = await launch();
  const context = await b.newContext();
  if (typeof flags.cookie === 'string') {
    const { hostname } = new URL(flags.url);
    await context.addCookies(flags.cookie.split(',').map(pair => {
      const i = pair.indexOf('=');
      return { name: pair.slice(0, i), value: value(pair.slice(i + 1)), domain: hostname, path: '/' };
    }));
  }
  const page = await context.newPage();
  await open(page, flags.url);
  if (typeof flags.fill === 'string') {
    for (const pair of flags.fill.split('|')) {
      // The selector ends at the first "=" outside [attribute] brackets: input[name=email]=value.
      let depth = 0, i = -1;
      for (let k = 0; k < pair.length && i < 0; k++) {
        if (pair[k] === '[') depth++;
        else if (pair[k] === ']') depth--;
        else if (pair[k] === '=' && depth === 0) i = k;
      }
      if (i < 0) throw new Error(`--fill needs selector=value, got ${pair}`);
      await page.fill(pair.slice(0, i), value(pair.slice(i + 1)));
    }
  }
  if (typeof flags.submit === 'string') await page.click(flags.submit);
  if (typeof flags.until === 'string') await page.waitForURL(flags.until, { timeout: 30000 });
  else await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  fs.mkdirSync(path.dirname(path.resolve(flags.out)), { recursive: true });
  await context.storageState({ path: flags.out });
  console.log(`saved ${flags.out}: signed in at ${page.url()} (${(await context.cookies()).length} cookies)`);
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
