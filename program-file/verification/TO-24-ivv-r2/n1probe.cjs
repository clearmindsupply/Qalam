// IV&V r2 N-1: a key pasted after a workspace ID already in the field; can another local file read it?
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const [, , appDir, probeDir, prof] = process.argv;
const KEY = ('sk-ant-api03-IVVR2NONE' + 'Pq8'.repeat(40)).slice(0, 108);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  require('node:fs').rmSync(prof, { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext(prof, { executablePath: '/usr/bin/google-chrome', headless: true });
  await ctx.route(/^https?:/, (r) => r.abort());
  const p = await ctx.newPage();
  await p.goto(`file://${appDir}/index.html#/settings`);
  await p.waitForFunction(() => '__qalam' in window);
  const ws = p.getByPlaceholder('wrkspc_…');
  for (const [label, before] of [['short ID', 'wrkspc_01ab'], ['29-character ID', 'wrkspc_01IVVR2validWorkspace9']]) {
    await ws.fill(before);
    await ws.click();
    await p.keyboard.press('End');
    await p.keyboard.insertText(KEY);
    await sleep(2500);
    const probe = await ctx.newPage();
    await probe.goto(`file://${probeDir}/probe.html`);
    const read = await probe.evaluate(() => localStorage.getItem('qalam.claude.v1'));
    console.log(`${label} (${before.length + KEY.length} chars): alert ${await p.getByRole('alert').count()}; a probe in another folder reads the key ${read.includes(KEY)}`);
    await probe.close();
  }
  await ctx.close();
})();
