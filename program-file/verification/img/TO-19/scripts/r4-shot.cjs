// IV&V TO-19 round 4: screenshot of the Settings key note in the HEAD build (no key entered).
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--host-resolver-rules=MAP * ~NOTFOUND'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
  await p.goto('file:///home/claude/wt/TO-19/dist/index.html#/settings');
  await p.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  const f = p.locator('label.field', { hasText: 'API key' });
  await f.scrollIntoViewIfNeeded();
  await f.screenshot({ path: process.argv[2] });
  await b.close();
})();
