const { chromium } = require('@playwright/test');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await b.newContext({ viewport: { width: 1100, height: 900 } });
  await ctx.route(/^https?:/, (r) => r.abort());
  const p = await ctx.newPage();
  await p.goto('file:///tmp/ivva/app-new/index.html#/settings');
  await p.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  await p.getByPlaceholder('sk-ant-api…').fill('sk-ant-api03-FAKE-screenshot-only');
  const sec = p.locator('section', { has: p.getByRole('heading', { name: 'Claude (free write)' }) });
  await sec.scrollIntoViewIfNeeded();
  await sec.screenshot({ path: '/home/claude/qalam/program-file/verification/img/TO-24-ivv-a/settings-claude.png' });
  console.log(await sec.innerText());
  console.log('remember text present:', (await p.getByText('Remember', { exact: false }).count()));
  await b.close();
})();
