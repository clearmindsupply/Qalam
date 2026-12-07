// IV&V second: where can the key be read from, in one non-persistent profile. Fake key only; network aborted except a mocked API.
const { chromium } = require('@playwright/test');
const APP = 'file:///tmp/ivv2/co/dist/index.html';
const PROBE = 'file:///tmp/ivv2/pages/Downloads/probe.html';
const FRAMER = 'file:///tmp/ivv2/pages/Downloads/frame.html';
const KEY = 'sk-ant-api03-IVV2-FAKE-' + 'x'.repeat(60);
const out = {};
const has = (s) => (s || '').includes(KEY);
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const reqs = [];
  await ctx.route(/^https?:/, async (route) => {
    const r = route.request();
    const hdrs = r.headers();
    reqs.push({ url: r.url(), method: r.method(), keyInHeaders: Object.entries(hdrs).filter(([, v]) => has(v)).map(([k]) => k), keyInBody: has(r.postData() || ''), keyInUrl: has(r.url()) });
    if (r.url() === 'https://api.anthropic.com/v1/messages')
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' }) });
    return route.abort();
  });
  const loaded = (p) => p.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  const navType = (p) => p.evaluate(() => performance.getEntriesByType('navigation')[0]?.type);

  // 1. Probe in its own tab, open before Qalam.
  const probe = await ctx.newPage();
  await probe.goto(PROBE);
  const qa = await ctx.newPage();
  await qa.goto(APP + '#/settings'); await loaded(qa);
  out.firstOpenNavType = await navType(qa);
  const field = qa.getByPlaceholder('sk-ant-api…');
  await field.fill(KEY);
  await qa.getByRole('button', { name: 'Test connection' }).click();
  await qa.getByRole('status').filter({ hasText: 'Connected' }).waitFor();
  out.qalamSession = await qa.evaluate(() => Object.keys(sessionStorage));
  out.qalamLocalHasKey = has(await qa.evaluate(() => JSON.stringify({ ...localStorage })));
  const rep = await probe.evaluate(() => window.report());
  out.probeTab_local_hasKey = has(rep.local); out.probeTab_session_hasKey = has(rep.session);
  const seen = await probe.evaluate(() => window.seen);
  out.probeTab_storageEvents = seen.length; out.probeTab_eventsWithKey = seen.filter((s) => has(s.v)).length;
  out.probeTab_eventKeys = [...new Set(seen.map((s) => s.key))];
  // A probe opened later in a new tab.
  const probe2 = await ctx.newPage(); await probe2.goto(PROBE);
  const rep2 = await probe2.evaluate(() => window.report());
  out.probeNewTabLater_hasKey = has(rep2.local) || has(rep2.session);
  // window.__qalam does not expose the key
  out.debugHookHasKey = await qa.evaluate((k) => { try { return JSON.stringify(Object.keys(window.__qalam)).includes(k); } catch { return 'err'; } }, KEY);
  // DOM attribute check (informational)
  out.keyInDomAttr = await qa.evaluate((k) => document.documentElement.outerHTML.includes(k), KEY);

  // 2. Link in Settings opens a new tab (rel=noreferrer): does that tab get a copy of the session storage?
  const [pop] = await Promise.all([ctx.waitForEvent('page'), qa.getByRole('link', { name: 'platform.claude.com/settings/keys' }).click()]);
  await pop.waitForLoadState().catch(() => {});
  await pop.goto(PROBE);
  const rp = await pop.evaluate(() => window.report());
  out.linkTabThenProbe_hasKey = has(rp.session) || has(rp.local);
  await pop.close();

  // 3. Reload keeps it.
  await qa.reload(); await loaded(qa);
  out.reloadNavType = await navType(qa); out.reloadFieldHasKey = (await field.inputValue()) === KEY;

  // 4. A hash change is same-document: key stays (no load).
  await qa.evaluate(() => { location.hash = '#/'; }); await qa.waitForTimeout(300);
  await qa.evaluate(() => { location.hash = '#/settings'; }); await qa.waitForTimeout(500);
  out.hashNavFieldHasKey = (await field.inputValue()) === KEY;

  // 5. A file opened in the Qalam tab itself while the key is there (documented residual).
  await qa.goto(PROBE);
  const rs = await qa.evaluate(() => window.report());
  out.sameTabProbe_hasKey = has(rs.session);
  // Back to Qalam: back_forward deletes it.
  await qa.goBack(); await loaded(qa);
  out.backNavType = await navType(qa);
  out.backPersisted = await qa.evaluate(() => performance.getEntriesByType('navigation')[0]?.type);
  out.backFieldEmpty = (await field.inputValue()) === '';
  out.backSessionKey = await qa.evaluate(() => sessionStorage.getItem('qalam.claude.key'));
  // Forward to the probe and back again: still nothing.
  await qa.goForward(); const rf = await qa.evaluate(() => window.report()); out.forwardProbe_hasKey = has(rf.session);
  await qa.goBack(); await loaded(qa);

  // 6. Same tab, key typed, then cleared, then a file in the tab: nothing.
  await field.fill(KEY); await field.fill('');
  await qa.goto(PROBE); const rc = await qa.evaluate(() => window.report()); out.afterClearSameTabProbe_hasKey = has(rc.session);

  // 7. Qalam inside a hostile page's iframe (reverse case; informational).
  const fr = await ctx.newPage();
  await fr.goto(FRAMER + '#' + APP + '#/settings');
  const frame = fr.frames().find((f) => f.url().startsWith('file:///tmp/ivv2/co')) || null;
  if (frame) {
    await frame.waitForFunction(() => '__qalam' in window).catch(() => {});
    try { await frame.getByPlaceholder('sk-ant-api…').fill(KEY); const r7 = await fr.evaluate(() => window.report()); out.framedQalam_parentReadsKey = has(r7.session); }
    catch (e) { out.framedQalam_err = String(e).slice(0, 200); }
  } else out.framedQalam = 'frame not found: ' + fr.frames().map((f) => f.url()).join(',');

  out.requests = reqs;
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
