// Record what a site must keep through a redesign, then check the redesign against the record.
//
//   node site_record.cjs --url http://localhost:3000 --pages "/,/about,/pricing" --out before.json [--storage file]
//   node site_record.cjs --url http://localhost:3000 --pages "/,/about,/pricing" --compare before.json [--out after.json]
//
// Per page it records links (where they go), forms (action, method, every field's name and type),
// buttons, test hooks (data-testid, data-test, data-cy), inline handlers, headings, images (by alt
// text) and ids. --compare lists what the redesign lost:
//   FAIL  a link destination, a form, a field, a button, a test hook or an inline handler is gone
//   WARN  a heading, an image or an id is gone (often fine: say why in the PR), a page now redirects
// Exits 1 on any FAIL: restore it, or record in the PR why it's gone (the user retiring a page).
const fs = require('fs');
const { launch, parseArgs, newPage, open, redirected } = require('./_pw.cjs');

const record = () => {
  const norm = s => (s || '').trim().replace(/\s+/g, ' ');
  const here = location.origin;
  const href = a => { try { const u = new URL(a.getAttribute('href'), location.href); return u.origin === here ? (u.pathname.replace(/\/+$/, '') || '/') + u.search + u.hash : u.href; } catch (e) { return a.getAttribute('href'); } };
  return {
    links: [...new Set([...document.querySelectorAll('a[href]')].map(href).filter(h => h && !h.startsWith('javascript:')))],
    forms: [...document.querySelectorAll('form')].map(f => ({
      action: f.getAttribute('action') || '', method: (f.getAttribute('method') || 'get').toLowerCase(),
      fields: [...f.querySelectorAll('input, select, textarea')].filter(i => i.type !== 'hidden' || i.name).map(i => `${i.name || i.id || '(unnamed)'}:${i.type || i.tagName.toLowerCase()}`),
    })),
    buttons: [...new Set([...document.querySelectorAll('button, [role="button"], input[type="submit"]')].map(b => norm(b.getAttribute('aria-label') || b.textContent || b.value)).filter(Boolean))],
    hooks: [...new Set([...document.querySelectorAll('[data-testid], [data-test], [data-cy]')].map(e => e.getAttribute('data-testid') || e.getAttribute('data-test') || e.getAttribute('data-cy')))],
    handlers: [...new Set([...document.querySelectorAll('*')].flatMap(e => [...e.attributes].filter(a => /^on[a-z]+$/.test(a.name)).map(a => `${e.tagName.toLowerCase()}[${a.name}]`)))],
    headings: [...document.querySelectorAll('h1, h2, h3, h4')].map(h => norm(h.textContent).toLowerCase()).filter(Boolean),
    images: [...new Set([...document.querySelectorAll('img[alt]')].map(i => norm(i.alt).toLowerCase()).filter(Boolean))],
    ids: [...new Set([...document.querySelectorAll('[id]')].map(e => e.id))],
  };
};

(async () => {
  const { flags } = parseArgs();
  if (!flags.url || (!flags.out && !flags.compare)) {
    console.log('usage: node site_record.cjs --url <origin> --pages "/,/about" (--out before.json | --compare before.json [--out after.json]) [--storage file]');
    process.exit(2);
  }
  const pages = String(flags.pages || '/').split(',');
  const b = await launch();
  const result = {};
  for (const pg of pages) {
    const target = new URL(pg, flags.url).href;
    const p = await newPage(b, { width: 1440, storage: flags.storage });
    const loaded = await open(p, target).catch(e => ({ error: e.message.split('\n')[0] }));
    result[pg] = loaded.error ? { error: loaded.error } : { ...(await p.evaluate(record)), redirect: redirected(target, p.url()) };
    await p.context().close();
  }
  await b.close();
  if (typeof flags.out === 'string') fs.writeFileSync(flags.out, JSON.stringify(result, null, 1));
  if (typeof flags.compare !== 'string') {
    for (const [pg, r] of Object.entries(result)) console.log(`${pg.padEnd(20)} ${r.error ? 'NO-PAGE ' + r.error : `${r.links.length} links, ${r.forms.length} forms, ${r.buttons.length} buttons, ${r.hooks.length} test hooks, ${r.handlers.length} handlers, ${r.headings.length} headings, ${r.images.length} images, ${r.ids.length} ids`}`);
    console.log(`recorded ${Object.keys(result).length} pages${flags.out ? ' to ' + flags.out : ''}`);
    return;
  }
  const before = JSON.parse(fs.readFileSync(flags.compare, 'utf8'));
  let fails = 0;
  const gone = (a = [], b = []) => a.filter(x => !b.includes(x));
  for (const [pg, old] of Object.entries(before)) {
    const now = result[pg];
    if (old.error) continue;
    if (!now || now.error) { console.log(`${pg.padEnd(20)} FAIL page missing ${now ? now.error : '(not checked: pass it in --pages)'}`); fails++; continue; }
    const lines = [];
    const fail = (what, items) => { if (items.length) { fails += items.length; lines.push(`FAIL ${what}: ${items.slice(0, 6).join(' | ')}${items.length > 6 ? ` (+${items.length - 6})` : ''}`); } };
    const warn = (what, items) => { if (items.length) lines.push(`WARN ${what}: ${items.slice(0, 6).join(' | ')}${items.length > 6 ? ` (+${items.length - 6})` : ''}`); };
    fail('links gone', gone(old.links, now.links));
    const formKey = f => `${f.method} ${f.action}`;
    fail('forms gone', gone(old.forms.map(formKey), now.forms.map(formKey)));
    fail('fields gone', gone(old.forms.flatMap(f => f.fields), now.forms.flatMap(f => f.fields)));
    fail('buttons gone', gone(old.buttons, now.buttons));
    fail('test hooks gone', gone(old.hooks, now.hooks));
    fail('inline handlers gone', gone(old.handlers, now.handlers));
    warn('headings gone', gone(old.headings, now.headings));
    warn('images gone (by alt)', gone(old.images, now.images));
    warn('ids gone', gone(old.ids, now.ids));
    if (now.redirect && !old.redirect) lines.push(`WARN now redirects to ${now.redirect}`);
    console.log(`${pg.padEnd(20)} ${lines.length ? lines.join('\n' + ' '.repeat(21)) : 'everything kept'}`);
  }
  console.log(fails ? `${fails} item(s) lost: restore them, or record in the PR why each is gone` : 'nothing lost');
  process.exitCode = fails ? 1 : 0;
})();
