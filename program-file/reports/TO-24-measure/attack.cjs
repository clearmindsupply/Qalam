// TO-24: can another HTML file read the key from this version? Fake key only; network aborted except a mocked API.
// Based on verification/TO-19-second/attack1.cjs. Usage: node attack.cjs <new|old>
const { chromium } = require('@playwright/test');
const build = process.argv[2] || 'new';
const APP = `file:///tmp/to24m/app-${build}/index.html`;
const PROBE = 'file:///tmp/to24m/pages/Downloads/probe.html';
const HOSTILE = 'file:///tmp/to24m/pages/Downloads/hostile.html';
const KEY = 'sk-ant-api03-TO24-ATTACK-' + 'x'.repeat(60);
const has = (v) => JSON.stringify(v || '').includes(KEY);
const out = { build };
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const reqs = [];
  await ctx.route(/^https?:/, async (route) => {
    const r = route.request();
    reqs.push({ url: r.url(), keyInHeaders: Object.entries(r.headers()).filter(([, v]) => has(v)).map(([k]) => k), keyInBody: has(r.postData()), keyInUrl: has(r.url()) });
    if (r.url() === 'https://api.anthropic.com/v1/messages')
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' }) });
    return route.abort();
  });
  const loaded = (p) => p.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  const field = (p) => p.getByPlaceholder('sk-ant-api…');

  // 1. A probe in its own tab, open before Qalam; then a probe opened later.
  const probe = await ctx.newPage(); await probe.goto(PROBE);
  const qa = await ctx.newPage(); await qa.goto(APP + '#/settings'); await loaded(qa);
  await field(qa).fill(KEY);
  await qa.getByRole('button', { name: 'Test connection' }).click();
  await qa.getByRole('status').filter({ hasText: 'Connected' }).waitFor();
  out.qalamWebStorageHasKey = has(await qa.evaluate(() => [{ ...localStorage }, { ...sessionStorage }]));
  out.probeTabReadsKey = has(await probe.evaluate(() => window.report()));
  out.probeTabEventsWithKey = (await probe.evaluate(() => window.seen)).filter((s) => has(s.v)).length;
  const probe2 = await ctx.newPage(); await probe2.goto(PROBE);
  out.probeOpenedLaterReadsKey = has(await probe2.evaluate(() => window.report()));
  out.debugHookHasKey = await qa.evaluate((k) => { const seen = new WeakSet(); const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 3 || seen.has(o)) return false; seen.add(o); return Object.values(o).some((v) => v === k || walk(v, d + 1)); }; return walk(window.__qalam, 0); }, KEY);

  // 2. A file opened in the Qalam tab itself after the key was typed, then back to Qalam.
  await qa.goto(PROBE);
  out.sameTabProbeReadsKey = has(await qa.evaluate(() => window.report()));
  await qa.goBack(); await loaded(qa);
  out.backToQalamFieldEmpty = (await field(qa).inputValue()) === '';

  // 3. A hostile file frames Qalam, and the key is typed into the frame.
  const fr = await ctx.newPage();
  await fr.goto(HOSTILE + '#' + encodeURIComponent(APP + '#/settings'));
  const frame = fr.frameLocator('#q');
  await field(frame).fill(KEY);
  await frame.getByRole('button', { name: 'Test connection' }).click();
  await frame.getByRole('status').filter({ hasText: 'Connected' }).waitFor();
  const rf = await fr.evaluate(() => window.report());
  // Type again after the hook attempt and check again, in case a hook got in.
  await field(frame).fill(''); await field(frame).fill(KEY);
  await frame.getByRole('button', { name: 'Test connection' }).click();
  await frame.getByRole('status').filter({ hasText: 'Connected' }).waitFor();
  const rf2 = await fr.evaluate(() => window.report());
  out.framed = { readsKey: has(rf) || has(rf2), doc: rf.doc.slice(0, 60), inputs: rf.inputs.slice(0, 60), fetchHook: rf.fetchHook, qalamHook: rf.qalamHook, postMessage: rf.postMessage, msgs: rf2.msgs.slice(0, 80) };

  // 4. A hostile file opens Qalam with window.open; the key is typed there; the opener tries to read it,
  //    then navigates that window away, which ends the page and the key with it.
  const op = await ctx.newPage();
  await op.goto(HOSTILE + '?mode=open#' + encodeURIComponent(APP + '#/settings'));
  const [qw] = await Promise.all([ctx.waitForEvent('page'), op.evaluate(() => window.openQalam())]);
  await loaded(qw);
  await field(qw).fill(KEY);
  const ro = await op.evaluate(() => window.report());
  out.opened = { readsKey: has(ro), doc: ro.doc.slice(0, 60), inputs: ro.inputs.slice(0, 60), fetchHook: ro.fetchHook, qalamHook: ro.qalamHook };
  await op.evaluate((u) => { window.open(u, 'qalam'); }, PROBE); await qw.waitForURL(PROBE);
  out.opened.afterNavigateAwayReadsKey = has(await qw.evaluate(() => window.report()));

  out.requests = reqs;
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
