// UI QA pass: screenshots at 1440px and 375px, sideways scroll at 375, 768, 1024, 1440 and 1920px, axe-core
// accessibility checks (including 4.5:1 contrast) in light and dark mode,
// internal links and anchors, the phone bottom nav, form validation, and
// keyboard tab order. It lists failures and fixes nothing.
//
// One-time setup:  npm i -D playwright && npx playwright install chromium
// Run:             npm run dev   (in another terminal), then  npm run qa:ui
// Against a deployed preview:  BASE=https://your-preview.vercel.app npm run qa:ui
// Screenshots and failures.txt are written to frontend/qa-output/<label>/.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:5173';
const path = require('path');
const OUT = path.join(__dirname, '..', 'qa-output', process.argv[2] || 'latest');
fs.mkdirSync(OUT, { recursive: true });
const ROUTES = ['/', '/housing', '/money', '/repairs', '/benefits', '/resources', '/deadline', '/chat', '/about', '/privacy', '/terms', '/cookies', '/refunds', '/accessibility'];
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const fails = [];
const F = (area, msg) => fails.push(`[${area}] ${msg}`);

async function axe(page, label) {
  await page.addScriptTag({ content: axeSrc });
  const r = await page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } });
    return res.violations.map((v) => ({ id: v.id, n: v.nodes.length, ex: v.nodes.slice(0, 3).map((x) => x.target.join(' ') + ' :: ' + (x.failureSummary || '').split('\n').slice(1, 2).join('')) }));
  });
  r.forEach((v) => F('a11y ' + label, `${v.id} x${v.n}: ${v.ex.join(' | ')}`));
}

(async () => {
  const b = await chromium.launch();
  const links = new Map();
  for (const [w, h, tag] of [[1440, 900, 'd'], [375, 812, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    for (const r of ROUTES) {
      await p.goto(BASE + r, { waitUntil: 'networkidle' });
      await p.waitForTimeout(400);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth);
      if (sw) F('layout ' + tag, `${r} scrolls sideways`);
      await p.screenshot({ path: `${OUT}/${tag}${r.replace(/\//g, '_') || '_'}.png`, fullPage: true });
      if (tag === 'd' || r === '/' || r === '/housing') await axe(p, `${tag} ${r}`);
      const ls = await p.$$eval('a[href]', (as) => as.map((a) => [a.getAttribute('href'), (a.textContent || '').trim().slice(0, 40), a.getAttribute('aria-label')]));
      ls.forEach(([href, text, al]) => { if (!links.has(href)) links.set(href, { from: r, text }); if (!text && !al) F('links', `${r}: link with no text ${href}`); });
    }
    await p.close();
  }
  // sideways scroll at the in-between widths (tablet, small laptop, wide screen)
  for (const w of [768, 1024, 1920]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    for (const r of ROUTES) {
      await p.goto(BASE + r, { waitUntil: 'networkidle' });
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) F('layout ' + w, `${r} scrolls sideways`);
    }
    await p.close();
  }
  // dark mode axe
  const dk = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await dk.goto(BASE + '/', { waitUntil: 'networkidle' });
  await dk.click('.contrast-btn');
  for (const r of ['/', '/housing', '/resources']) {
    await dk.evaluate((u) => { history.pushState({}, '', u); dispatchEvent(new PopStateEvent('popstate')); }, r);
    await dk.waitForTimeout(500);
    await axe(dk, 'dark ' + r);
  }
  // internal links + anchors
  for (const [href, { from, text }] of links) {
    if (href.startsWith('#')) {
      const pg = await b.newPage(); await pg.goto(BASE + from, { waitUntil: 'networkidle' });
      const ok = await pg.$(href.length > 1 ? href : 'body'); if (!ok) F('links', `${from}: anchor ${href} (${text}) has no target`); await pg.close();
    } else if (href.startsWith('/')) {
      const path = href.split('#')[0];
      if (!ROUTES.includes(path)) F('links', `${from}: ${href} (${text}) is not a route`);
    } else if (href.startsWith('tel:')) {
      if (!/^tel:\+?\d{3,15}$/.test(href)) F('links', `${from}: bad tel ${href}`);
    } else if (href.startsWith('mailto:')) {
      if (!/^mailto:[^@\s]+@[^@\s]+\.\w+$/.test(href)) F('links', `${from}: bad mailto ${href}`);
    } else if (!/^https?:\/\//.test(href)) F('links', `${from}: odd href ${href} (${text})`);
  }
  fs.writeFileSync(`${OUT}/external.txt`, [...links.keys()].filter((h) => /^https?:/.test(h)).join('\n'));

  // mobile bottom nav
  const m = await b.newPage({ viewport: { width: 375, height: 812 } });
  await m.goto(BASE + '/', { waitUntil: 'networkidle' });
  if (!(await m.isVisible('.moving-nav'))) F('mobile nav', 'bottom nav hidden at 375px');
  const items = await m.$$eval('.moving-nav a', (as) => as.map((a) => a.getAttribute('href')));
  for (const href of items) {
    await m.click(`.moving-nav a[href="${href}"]`); await m.waitForTimeout(300);
    if (new URL(m.url()).pathname !== href) F('mobile nav', `${href} did not navigate`);
  }
  const labelsClip = await m.$$eval('.moving-nav-label', (ls) => ls.filter((l) => l.scrollWidth > l.clientWidth + 1).map((l) => l.textContent));
  if (labelsClip.length) F('mobile nav', 'labels clipped: ' + labelsClip.join(', '));
  // header CTA hidden at 375 and brand reachable
  if (await m.isVisible('.nav-cta')) F('mobile nav', 'header Ask button shows at 375px');

  // forms: deadline
  const d = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await d.goto(BASE + '/deadline', { waitUntil: 'networkidle' });
  const btn = 'button.btn-block';
  const emptyDisabled = await d.$eval(btn, (x) => x.disabled);
  if (!emptyDisabled) { await d.click(btn); if (await d.$('.deadline-result')) F('form deadline', 'empty form produced a result'); }
  const inputs = await d.$$('.deadline-field input');
  await inputs[0].fill('2026-12-01'); await inputs[1].fill('-5');
  if (!(await d.$eval(btn, (x) => x.disabled))) { await d.click(btn); await d.waitForTimeout(200); const res = await d.$('.deadline-result'); if (res) F('form deadline', 'negative days accepted: ' + (await res.textContent())); if (!(await d.$('.field-error'))) F('form deadline', 'no error message for invalid days'); }
  await inputs[1].fill('30'); await d.click(btn); await d.waitForTimeout(200);
  const valid = await d.$('.deadline-result'); if (!valid) F('form deadline', 'valid input produced no result'); else console.log('deadline valid ->', (await valid.textContent()).trim());

  // forms: chat consent + triage zip
  const c = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await c.goto(BASE + '/chat', { waitUntil: 'networkidle' });
  if (!(await c.$eval('.consent-continue', (x) => x.disabled))) F('form consent', 'Continue enabled before agreeing');
  await c.check('#consent-check'); await c.click('.consent-continue'); await c.waitForTimeout(300);
  if (!(await c.$('.triage-panel'))) F('form consent', 'consent did not advance');
  // empty question can't be sent
  for (let i = 0; i < 6; i++) { const s = await c.$('.triage-skip'); if (!s) break; await s.click(); await c.waitForTimeout(150); }
  if (await c.$('.send-btn')) { if (!(await c.$eval('.send-btn', (x) => x.disabled))) F('form chat', 'send enabled with empty input'); }
  else F('form chat', 'composer not reachable after skipping triage');

  // findhelp zip only digits
  const z = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await z.goto(BASE + '/resources', { waitUntil: 'networkidle' });
  await z.fill('#findhelp-zip-input', 'ab12-34567');
  const zv = await z.inputValue('#findhelp-zip-input'); if (zv !== '12345') F('form zip', `zip filter gave "${zv}"`);

  // keyboard tab order + visible focus on home
  const k = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await k.goto(BASE + '/', { waitUntil: 'networkidle' });
  const order = [];
  for (let i = 0; i < 24; i++) {
    await k.keyboard.press('Tab');
    const info = await k.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
      return { t: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 28), outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0, y: Math.round(r.top + scrollY), vis: r.width > 0 && r.height > 0 }; });
    order.push(info.t);
    if (!info.outline) F('keyboard', `no visible focus ring on "${info.t}"`);
    if (!info.vis) F('keyboard', `focus on invisible element "${info.t}"`);
  }
  console.log('TAB ORDER:', order.join(' > '));
  if (!/skip/i.test(order[0])) F('keyboard', `first Tab lands on "${order[0]}", not the skip link`);
  await k.click('a[href="/housing"].topic-tile'); await k.waitForTimeout(400);
  if ((await k.evaluate(() => document.activeElement && document.activeElement.id)) !== 'main') F('keyboard', 'focus not moved to main after route change');
  await k.goto(BASE + '/', { waitUntil: 'networkidle' });
  // escape closes speech settings popover?
  await k.click('.speech-settings-btn'); await k.waitForTimeout(150);
  if (await k.$('.speech-pop')) { await k.keyboard.press('Escape'); await k.waitForTimeout(150); if (await k.$('.speech-pop')) F('keyboard', 'Escape does not close speech settings popover'); }

  await b.close();
  fs.writeFileSync(`${OUT}/failures.txt`, fails.join('\n'));
  process.exitCode = fails.length ? 1 : 0;
  console.log(`\n${fails.length} failures`); console.log(fails.join('\n'));
})();
