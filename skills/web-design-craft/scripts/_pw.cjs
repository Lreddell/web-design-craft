// Shared by this skill's Node scripts, so they run on any machine and against any web app.
//
// Finding Playwright: a global install or NODE_PATH first, then the project in the current folder
// (playwright, @playwright/test, then playwright-core), so running a script from a project that
// already has Playwright just works. Launching: $CHROMIUM_PATH if set, Playwright's own Chromium,
// installed Chrome, then a sandbox's /opt/pw-browsers/chromium.
//
// Opening pages: a context per look (width, phone emulation under 700 px, light or dark, a
// signed-in session from a Playwright storage-state file, reduced motion), and a load that waits
// the way a person does and reports where the page really ended up, so a redirect to a sign-in
// page can't pass as the page you asked for.
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');

function loadPlaywright() {
  const fromProject = createRequire(path.join(process.cwd(), 'package.json'));
  const tries = [
    () => require('playwright'),
    () => fromProject('playwright'),
    () => fromProject('@playwright/test'),
    () => fromProject('playwright-core'),
  ];
  for (const attempt of tries) {
    try {
      return attempt();
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
    }
  }
  console.error([
    'Playwright not found. Run this from a project that has playwright or playwright-core installed,',
    'or set it up once in a folder of its own and run the scripts from there:',
    '  mkdir -p ~/.cache/pw-runner && cd ~/.cache/pw-runner && npm init -y && npm i playwright && npx playwright install chromium',
  ].join('\n'));
  process.exit(2);
}

const pw = loadPlaywright();
const SANDBOX_CHROMIUM = '/opt/pw-browsers/chromium';

async function launch(options = {}) {
  const attempts = [];
  if (process.env.CHROMIUM_PATH) attempts.push({ ...options, executablePath: process.env.CHROMIUM_PATH });
  attempts.push(options, { ...options, channel: 'chrome' });
  if (fs.existsSync(SANDBOX_CHROMIUM)) attempts.push({ ...options, executablePath: SANDBOX_CHROMIUM });
  let firstError;
  for (const attempt of attempts) {
    try {
      return await pw.chromium.launch(attempt);
    } catch (error) {
      firstError = firstError || error;
    }
  }
  console.error('Could not launch Chromium: run `npx playwright install chromium`, install Chrome, or set CHROMIUM_PATH.');
  throw firstError;
}

// --flag value pairs anywhere on the command line; everything else stays positional.
// A flag followed by another flag (or nothing) is true.
function parseArgs(argv = process.argv.slice(2)) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) {
      positional.push(argv[i]);
      continue;
    }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) flags[argv[i].slice(2)] = true;
    else {
      flags[argv[i].slice(2)] = next;
      i++;
    }
  }
  return { flags, positional };
}

// A context per look. Under 700 px it emulates a touch phone (no hover, coarse pointer).
// storage: a Playwright storage-state JSON (cookies and localStorage of a signed-in user).
async function newPage(browser, { width = 1440, height, scale = 1, scheme = 'light', storage, touch, reducedMotion = 'no-preference' } = {}) {
  const phone = touch === undefined ? width < 700 : Boolean(touch);
  const context = await browser.newContext({
    viewport: { width, height: height || (phone ? 844 : 900) },
    deviceScaleFactor: scale,
    isMobile: phone,
    hasTouch: phone,
    colorScheme: scheme,
    reducedMotion,
    storageState: storage || undefined,
  });
  const page = await context.newPage();
  page.phone = phone;
  return page;
}

// Load, then let the network go quiet (capped: dev servers and live apps can hold requests open),
// then fonts, then an optional selector that proves the app rendered its content. `rendered` is
// false when that selector never became visible (report it; don't treat it as a page error).
async function open(page, url, { waitFor, timeout = 60000 } = {}) {
  const response = await page.goto(url, { waitUntil: 'load', timeout });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  const rendered = waitFor ? await page.waitForSelector(waitFor, { timeout: 15000 }).then(() => true, () => false) : true;
  await page.evaluate(() => document.fonts && document.fonts.ready);
  return { status: response ? response.status() : null, finalUrl: page.url(), rendered };
}

// The page's path differs from the one asked for (a redirect, usually to sign in).
function redirected(asked, finalUrl) {
  const a = new URL(asked);
  const b = new URL(finalUrl);
  const clean = p => p.replace(/\/+$/, '') || '/';
  return a.origin !== b.origin || clean(a.pathname) !== clean(b.pathname) ? b.pathname + b.search : '';
}

// Where the content scrolls: the page itself, or (in an app shell) the largest inner scroller.
// Returns null for the page, or a CSS-path-ish name and the scrollable height.
const findScroller = () => {
  const doc = document.scrollingElement || document.documentElement;
  if (doc.scrollHeight > window.innerHeight + 2) return null;
  let best = null;
  for (const el of document.querySelectorAll('body *')) {
    const style = getComputedStyle(el);
    if (!/(auto|scroll)/.test(style.overflowY) || el.clientHeight < 200) continue;
    const extra = el.scrollHeight - el.clientHeight;
    if (extra > 2 && (!best || extra > best.extra)) best = { el, extra };
  }
  if (!best) return null;
  best.el.setAttribute('data-qa-scroller', '');
  const el = best.el;
  return { name: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : ''), height: el.scrollHeight, view: el.clientHeight };
};

module.exports = { pw, chromium: pw.chromium, devices: pw.devices, launch, parseArgs, newPage, open, redirected, findScroller };
