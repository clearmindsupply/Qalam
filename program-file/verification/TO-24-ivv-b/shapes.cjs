// Real old builds write their own shapes through their own UI; this version must drop the key and keep the options.
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const OLD = { b2: 'file:///tmp/ivvb24/b2/index.html', b3: 'file:///tmp/ivvb24/ctl/index.html' };
const NEW = 'file:///tmp/ivvb24/install/Qalam.html';
const KEY = 'sk-ant-api03-IVVBSHAPE' + 'Zq8Xw3Vt6Ur1Ys4Pn7Mk0Lj2'.repeat(3) + 'AA';
const dump = (p) => p.evaluate(() => ({ local: Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])), session: Object.fromEntries(Object.keys(sessionStorage).map((k) => [k, sessionStorage.getItem(k)])) }));
const has = (d) => JSON.stringify(d).includes('IVVBSHAPE');
(async () => {
  for (const [name, old, rememberOff] of [['build 1/2, remember on', OLD.b2, false], ['build 1/2, remember off', OLD.b2, true], ['build 3 candidate', OLD.b3, false]]) {
    const ctx = await chromium.launchPersistentContext('/tmp/ivvb24/prof/shapes-' + name.replace(/\W+/g, '_'), { executablePath: '/usr/bin/google-chrome', headless: true });
    await ctx.route(/^https?:/, (r) => r.abort());
    const p = await ctx.newPage();
    await p.goto(old + '#/settings');
    await p.waitForSelector('input[placeholder^="sk-ant"]');
    if (rememberOff) await p.getByLabel(/Remember the key/).uncheck();
    await p.getByPlaceholder('sk-ant-api…').fill(KEY);
    await p.getByPlaceholder('wrkspc_…').fill('wrkspc_01IVVBtest');
    await p.locator('select').first().selectOption('claude-opus-5-5');
    await p.getByRole('radio', { name: 'Thorough' }).click();
    const before = await dump(p);
    // The update: the same tab now opens this version (from another folder; file:// storage is shared).
    await p.goto(NEW + '#/settings');
    await p.waitForFunction(() => '__qalam' in window);
    const after = await dump(p);
    const ui = { key: await p.getByPlaceholder('sk-ant-api…').inputValue(), ws: await p.getByPlaceholder('wrkspc_…').inputValue(), model: await p.locator('select').first().inputValue(), depth: await p.getByRole('radio', { checked: true }).first().textContent() };
    console.log(name, '| old build stored key:', has(before), JSON.stringify(before.local['qalam.claude.v1']), 'session key:', !!before.session['qalam.claude.key']);
    console.log(name, '| this version: key anywhere:', has(after), 'v1 =', after.local['qalam.claude.v1'], 'session keys:', JSON.stringify(Object.keys(after.session)), 'local qalam.claude.key:', after.local['qalam.claude.key'] ?? null, '| UI', JSON.stringify(ui));
    await ctx.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
