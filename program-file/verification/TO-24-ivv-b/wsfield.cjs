// Does a key pasted into the Workspace ID field get saved? Fake key; every request aborted.
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
(async () => {
  const ctx = await chromium.launchPersistentContext('/tmp/ivvb24/prof/wsfield', { executablePath: '/usr/bin/google-chrome', headless: true });
  await ctx.route(/^https?:/, (r) => r.abort());
  const p = await ctx.newPage();
  await p.goto('file:///tmp/ivvb24/install/Qalam.html#/settings');
  await p.waitForFunction(() => '__qalam' in window);
  const KEY = 'sk-ant-api03-IVVBWSFIELD' + 'a1B2c3D4e5F6g7H8i9J0k'.repeat(4) + 'AA';
  await p.getByPlaceholder('wrkspc_…').fill(KEY);
  console.log('saved in localStorage:', (await p.evaluate(() => localStorage.getItem('qalam.claude.v1'))).includes('IVVBWSFIELD'));
  await p.reload(); await p.waitForFunction(() => '__qalam' in window);
  console.log('after reload, field holds it:', (await p.getByPlaceholder('wrkspc_…').inputValue()) === KEY, 'length', KEY.length);
  await ctx.close();
})();
