// IV&V A (TO-24): can another file read the key from a Qalam it frames or opens with window.open?
// Usage: node attack.cjs <appDir> <tag>. Fake key only; the API is mocked, all else aborted.
const { chromium } = require('@playwright/test');
const [, , appDir, TAG] = process.argv;
const APP = `file://${appDir}/index.html`;
const HOSTILE = 'file:///tmp/ivva/pages/Downloads/hostile.html';
const PROBE = 'file:///tmp/ivva/pages/Other/probe.html';
const KEY = `sk-ant-api03-${TAG}-${'Wf3'.repeat(30)}`;
const has = (s) => String(s || '').includes(TAG);
const out = {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, env: { ...process.env, DISPLAY: ':87' } });
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 950 } });
  const reqs = [];
  await ctx.route(/^https?:/, async (route) => {
    const r = route.request();
    reqs.push({ url: r.url(), hdr: Object.entries(r.headers()).filter(([, v]) => has(v)).map(([k]) => k), body: has(r.postData()), u: has(r.url()) });
    if (r.url() === 'https://api.anthropic.com/v1/messages')
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' }) });
    return route.abort();
  });

  // 1. Framed.
  const h = await ctx.newPage();
  await h.goto(`${HOSTILE}#mode=frame&app=${encodeURIComponent(APP)}`);
  const f = h.frameLocator('#q');
  await f.getByPlaceholder('sk-ant-api…').fill(KEY);
  for (let i = 0; i < 2; i++) {
    await f.getByRole('button', { name: 'Test connection' }).click();
    await f.getByText('Connected. Claude replied').waitFor();
  }
  await f.getByRole('button', { name: 'Show' }).click();
  const framed = await h.evaluate(() => window.tryRead(window.frameWin()));
  await sleep(500);
  framed.msgs = await h.evaluate(() => window.msgs);
  framed.events = await h.evaluate(() => window.events);
  framed.keyStillInFrame = (await f.getByPlaceholder('sk-ant-api…').inputValue()) === KEY;
  // The framer moves the frame to a probe file, which reports what it can see.
  await h.evaluate((p) => { document.getElementById('q').src = p; }, PROBE);
  await sleep(1500);
  framed.afterFrameNavigatedToProbe = await h.evaluate(() => window.msgs.filter((m) => m.startsWith('probe:')));
  framed.storedAfter = await h.evaluate(() => [localStorage, sessionStorage].flatMap((s) => Object.keys(s).map((k) => k + '=' + s.getItem(k))).join('\n'));
  out.framed = framed;
  out.framedReadsKey = has(JSON.stringify(framed));

  // 2. Opened with window.open.
  const h2 = await ctx.newPage();
  await h2.goto(`${HOSTILE}#mode=open&app=${encodeURIComponent(APP)}`);
  const [child] = await Promise.all([ctx.waitForEvent('page'), h2.evaluate(() => window.openQalam())]);
  await child.waitForFunction(() => '__qalam' in window);
  out.openedHasOpener = await child.evaluate(() => window.opener !== null);
  await child.getByPlaceholder('sk-ant-api…').fill(KEY);
  await child.getByRole('button', { name: 'Test connection' }).click();
  await child.getByText('Connected. Claude replied').waitFor();
  const opened = await h2.evaluate(() => window.tryRead(window.child));
  await sleep(500);
  opened.msgs = await h2.evaluate(() => window.msgs);
  // The opener navigates the Qalam window to a probe, which reports the storage of that tab.
  await h2.evaluate((p) => { window.child.location = p; }, PROBE);
  await sleep(1500);
  opened.afterNavigateToProbe = await h2.evaluate(() => window.msgs.filter((m) => m.startsWith('probe:')));
  // And back: Qalam loads again in that tab.
  await child.goBack().catch(() => {});
  await child.waitForFunction(() => '__qalam' in window).catch(() => {});
  opened.backFieldEmpty = (await child.getByPlaceholder('sk-ant-api…').inputValue().catch(() => 'n/a')) === '';
  out.opened = opened;
  out.openedReadsKey = has(JSON.stringify(opened));

  // 3. A probe opened in its own tab after all that, and one opened in the Qalam tab itself.
  const p3 = await ctx.newPage();
  await p3.goto(PROBE);
  out.laterProbeReadsKey = has(await p3.evaluate(() => window.report()));
  const q = await ctx.newPage();
  await q.goto(APP + '#/settings');
  await q.waitForFunction(() => '__qalam' in window);
  await q.getByPlaceholder('sk-ant-api…').fill(KEY);
  await q.goto(PROBE);
  out.sameTabProbeReadsKey = has(await q.evaluate(() => window.report()));

  const api = reqs.filter((r) => r.url === 'https://api.anthropic.com/v1/messages');
  out.requests = { total: reqs.length, api: api.length, keyOnlyInAuthorization: api.every((r) => r.hdr.join() === 'authorization' && !r.body && !r.u), otherWithKey: reqs.filter((r) => r.url !== 'https://api.anthropic.com/v1/messages' && (r.hdr.length || r.body || r.u)).length };
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})().catch((e) => { console.error('ERROR', e); process.exit(1); });
