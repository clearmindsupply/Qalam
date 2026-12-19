// IV&V B attack run: can another local file read the key, in a new tab, the same tab, a frame, or a
// window it opened? Can it plant a key that Qalam then uses? Fake keys only; api.anthropic.com mocked.
// Usage: node attack.cjs <Qalam.html> <profile dir>
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const crypto = require('node:crypto');
const [, , qalam, prof] = process.argv;
const APP = 'file://' + qalam;
const PROBE = 'file:///tmp/ivvb24/hostile/Downloads/probe.html';
const HOSTILE = 'file:///tmp/ivvb24/hostile/Downloads/hostile.html';
const rnd = (n) => Array.from(crypto.randomBytes(n), (x) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');
const TAG = 'IVVBATK' + rnd(16);
const KEY = 'sk-ant-api03-' + TAG + rnd(60) + 'AA';
const PLANTED = 'sk-ant-api03-PLANTED' + rnd(40);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = {};
const auth = [];
const out = (k, v) => { results[k] = v; console.log(k.padEnd(34), JSON.stringify(v)); };

(async () => {
  const ctx = await chromium.launchPersistentContext(prof, {
    executablePath: '/usr/bin/google-chrome', headless: true, viewport: { width: 1400, height: 1000 },
    args: ['--proxy-server=127.0.0.1:9', '--password-store=basic'],
  });
  await ctx.route(/^https?:/, async (route) => {
    const r = route.request();
    const h = r.headers();
    auth.push({ url: r.url().slice(0, 60), authorization: (h.authorization || '').includes(TAG) ? 'our key' : (h.authorization || '').includes('PLANTED') ? 'PLANTED KEY' : h.authorization ? 'other' : 'none', referer: h.referer || '' });
    if (r.url() !== 'https://api.anthropic.com/v1/messages') return route.abort();
    await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' }) });
  });
  const loaded = (p) => p.waitForFunction(() => '__qalam' in window);
  const field = (p) => p.getByPlaceholder('sk-ant-api…');
  const test = async (p) => { await p.getByRole('button', { name: 'Test connection' }).click(); await p.getByRole('status').filter({ hasText: 'Connected' }).waitFor({ timeout: 10000 }); };

  // 1. A probe tab open before Qalam, listening for storage events.
  const early = await ctx.newPage();
  await early.goto(PROBE);
  const q = await ctx.newPage();
  await q.goto(APP + '#/settings');
  await loaded(q);
  await field(q).fill(KEY);
  await test(q);
  await q.evaluate(() => (location.hash = '/free'));
  await sleep(300);
  await q.evaluate(() => (location.hash = '/settings'));
  out('1 field still holds key', (await field(q).inputValue()) === KEY);
  out('1 early probe storage events', await early.evaluate(() => window.seen));
  out('1 early probe reads', await early.evaluate((t) => window.report(t), TAG));
  // The key sits in the DOM value attribute while Settings shows it (only Qalam's own document can read it).
  out('1 value attribute holds key', await field(q).evaluate((el, t) => (el.getAttribute('value') || '').includes(t), TAG));

  // 2. A probe opened later in a new tab.
  const late = await ctx.newPage();
  await late.goto(PROBE);
  out('2 later probe reads', await late.evaluate((t) => window.report(t), TAG));

  // 3. The same tab: Qalam moves to another file, then back and forward.
  await q.goto(PROBE);
  out('3 same-tab probe reads', await q.evaluate((t) => window.report(t), TAG));
  await q.goBack();
  await loaded(q);
  out('3 back to Qalam: field empty', (await field(q).inputValue()) === '');
  out('3 back nav type', await q.evaluate(() => performance.getEntriesByType('navigation')[0].type));
  await q.goForward();
  out('3 forward probe reads', await q.evaluate((t) => window.report(t), TAG));

  // 4. Framing: a hostile page frames Qalam; the key is typed into the frame and used.
  const h = await ctx.newPage();
  await h.goto(HOSTILE);
  await h.evaluate((u) => window.frameIt(u), APP + '#/settings');
  const fl = h.frameLocator('#q');
  await fl.getByPlaceholder('sk-ant-api…').waitFor();
  await fl.getByPlaceholder('sk-ant-api…').fill(KEY);
  await fl.getByRole('button', { name: 'Test connection' }).click();
  await fl.getByRole('status').filter({ hasText: 'Connected' }).waitFor({ timeout: 10000 });
  out('4 frame: hostile tries', await h.evaluate((t) => window.tryAll(document.getElementById('q').contentWindow, t), TAG));
  out('4 frame: contentDocument', await h.evaluate(() => document.getElementById('q').contentDocument === null ? 'null' : 'readable'));
  await sleep(500);
  out('4 frame: messages back', await h.evaluate(() => window.msgs));
  // Navigate the frame to a probe of the hostile page's choosing, then read through it.
  await h.evaluate((u) => window.frameIt(u), PROBE + '?tag=' + TAG);
  await sleep(1000);
  out('4 frame -> probe reads', await h.evaluate(() => window.msgs.filter((m) => m.data.includes('probe')).map((m) => JSON.parse(m.data).probe)));
  out('4 hostile storage events', await h.evaluate(() => window.seen.filter((s) => s.looksLikeKey)));

  // 5. window.open: the hostile page opens Qalam; the key is typed there and used.
  await h.evaluate(() => (window.msgs = []));
  const [pop] = await Promise.all([ctx.waitForEvent('page'), h.evaluate((u) => { window.w = window.open(u, 'qalamwin'); }, APP + '#/settings')]);
  await loaded(pop);
  await field(pop).fill(KEY);
  await test(pop);
  out('5 popup has opener', await pop.evaluate(() => !!window.opener));
  out('5 opener tries', await h.evaluate((t) => window.tryAll(window.w, t), TAG));
  await h.evaluate((u) => { window.w.location = u; }, PROBE + '?tag=' + TAG);
  await sleep(1500);
  out('5 popup -> probe reads', await h.evaluate(() => window.msgs.filter((m) => m.data.includes('probe')).map((m) => JSON.parse(m.data).probe)));
  out('5 popup page url', pop.url().slice(-30));

  // 6. Planted key: a hostile page writes a key in both old places, then sends its tab to Qalam.
  const plant = await ctx.newPage();
  await plant.goto(PROBE);
  await plant.evaluate((k) => {
    localStorage.setItem('qalam.claude.v1', JSON.stringify({ apiKey: k, workspaceId: '', model: 'claude-opus-5-5', effort: 'high', remember: true }));
    localStorage.setItem('qalam.claude.key', k);
    sessionStorage.setItem('qalam.claude.key', k);
  }, PLANTED);
  const before = auth.length;
  await plant.goto(APP + '#/settings');
  await loaded(plant);
  out('6 planted: field value', (await field(plant).inputValue()) === '' ? 'empty' : 'NOT EMPTY');
  out('6 planted: Test connection disabled', await plant.getByRole('button', { name: 'Test connection' }).isDisabled());
  out('6 planted: storage after load', await plant.evaluate(() => ({ v1: localStorage.getItem('qalam.claude.v1'), lk: localStorage.getItem('qalam.claude.key'), sk: sessionStorage.getItem('qalam.claude.key') })));
  await plant.evaluate(() => (location.hash = '/free'));
  await sleep(500);
  out('6 planted: free write asks for key', (await plant.locator('.free-side').innerText()).includes('Connect Claude'));
  out('6 planted: requests made', auth.slice(before));

  // 7. The Settings link opens with no opener and no referrer.
  await q.goto(APP + '#/settings');
  await loaded(q);
  const [linkPage] = await Promise.all([ctx.waitForEvent('page'), q.getByRole('link', { name: 'platform.claude.com/settings/keys' }).click()]);
  await sleep(800);
  out('7 link page opener', await linkPage.evaluate(() => !!window.opener).catch((e) => 'n/a: ' + e.message.slice(0, 40)));

  out('ALL requests', auth);
  await ctx.close();
})().catch((e) => { console.error('ERROR', e); process.exit(1); });
