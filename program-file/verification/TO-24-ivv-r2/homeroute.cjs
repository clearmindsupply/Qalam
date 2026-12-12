// IV&V r2: "each time it opens" holds on any route, not only Settings. Fake keys; network aborted.
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const [, , appDir, probeDir, prof] = process.argv;
const KEY = 'sk-ant-api03-IVVR2HOME' + 'Zz9'.repeat(30);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  require('node:fs').rmSync(prof, { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext(prof, { executablePath: '/usr/bin/google-chrome', headless: true });
  await ctx.route(/^https?:/, (r) => r.abort());
  const probe = await ctx.newPage();
  await probe.goto(`file://${probeDir}/probe.html`);
  await probe.evaluate((k) => {
    localStorage.setItem('qalam.claude.v1', JSON.stringify({ apiKey: k, remember: true, workspaceId: k, model: 'claude-opus-5-5', effort: 'high' }));
    localStorage.setItem('qalam.claude.key', k);
    sessionStorage.setItem('qalam.claude.key', k);
  }, KEY);
  await sleep(2000);
  let fails = 0;
  for (const route of ['', 'free', 'path']) {
    const p = await ctx.newPage();
    await p.goto(`file://${appDir}/index.html#/${route}`);
    await p.waitForFunction(() => '__qalam' in window);
    const v1 = await p.evaluate(() => localStorage.getItem('qalam.claude.v1'));
    console.log('  app keys:', await p.evaluate(() => Object.keys(localStorage).join(',')), '; probe keys:', await probe.evaluate(() => Object.keys(localStorage).join(',')), '; probe v1:', await probe.evaluate(() => localStorage.getItem('qalam.claude.v1')));
    // localStorage only: the probe's own sessionStorage belongs to the probe's tab, which Qalam cannot reach.
    const all = await probe.evaluate(() => Object.keys(localStorage).map((k) => `${k}=${localStorage.getItem(k)}`).join('\n'));
    const ok = v1 === '{"workspaceId":"","model":"claude-opus-5-5","effort":"high"}' && !all.includes('IVVR2HOME');
    console.log(`${ok ? 'PASS' : 'FAIL'}  opened at #/${route}: qalam.claude.v1 ${v1}; the probe's localStorage holds a key ${all.includes('IVVR2HOME')}`);
    if (!ok) fails++;
    await p.close();
    // seed again for the next route
    await probe.evaluate((k) => localStorage.setItem('qalam.claude.v1', JSON.stringify({ apiKey: k, workspaceId: k, model: 'claude-opus-5-5', effort: 'high' })), KEY);
    await sleep(2000);
  }
  await ctx.close();
  process.exit(fails ? 1 : 0);
})();
