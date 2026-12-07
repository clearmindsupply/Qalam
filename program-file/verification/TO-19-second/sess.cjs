const { chromium } = require('@playwright/test');
const APP = 'file:///tmp/ivv2/co/dist/index.html';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [k, v] of [['qalam.claude.key', 'sk-ant-' + 'x'.repeat(300)], ['qalam.claude.key', 'sk-ant-a\nb'], ['qalam.claude.key', 'sk-ant-PLANTED-BY-PAGE'], ['qalam.path.focus', 'x'.repeat(1000000)], ['qalam.path.focus', '__proto__:constructor'], ['qalam.path.focus', ':']]) {
    const ctx = await b.newContext(); await ctx.route(/^https?:/, (r) => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 100)));
    await p.goto(`${APP}#/`); await p.waitForFunction(() => '__qalam' in window);
    // A page in the same tab plants the value, then the tab comes back to Qalam: by navigation (planted key) or by reload.
    await p.goto('file:///tmp/ivv2/pages/Downloads/probe.html');
    await p.evaluate(([k, v]) => sessionStorage.setItem(k, v), [k, v]);
    await p.goto(`${APP}#/`); await p.waitForFunction(() => '__qalam' in window);
    const afterNav = await p.evaluate(() => sessionStorage.getItem('qalam.claude.key'));
    await p.evaluate(([k, v]) => sessionStorage.setItem(k, v), [k, v]);
    await p.reload(); await p.waitForFunction(() => '__qalam' in window); await p.waitForTimeout(500);
    await p.goto(`${APP}#/settings`).catch(() => {}); await p.waitForTimeout(300);
    const field = await p.getByPlaceholder('sk-ant-api…').inputValue().catch(() => 'n/a');
    const txt = await p.evaluate(() => (document.querySelector('#root')?.innerText || '').length);
    console.log(k, JSON.stringify(v.slice(0, 24)), '| key after navigate:', afterNav === null ? 'none' : afterNav.slice(0, 20), '| field after reload:', JSON.stringify(field.slice(0, 24)), '| rootText', txt, '| errors', JSON.stringify(errs));
    await ctx.close();
  }
  await b.close();
})();
