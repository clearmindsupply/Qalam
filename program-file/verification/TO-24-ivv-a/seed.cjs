// IV&V A (TO-24) part A: every stored shape earlier builds used, planted by another file in the same tab,
// then this version opened in that tab. Is each key gone, and do the options survive?
// Usage: node seed.cjs <appDir>
const { chromium } = require('@playwright/test');
const [, , appDir] = process.argv;
const APP = `file://${appDir}/index.html`;
const PROBE = 'file:///tmp/ivva/pages/Other/probe.html';
const K = 'sk-ant-api03-IVVASEED-' + 'Pp9'.repeat(30);
const OPTS = { workspaceId: 'wrkspc_ivva', model: 'claude-opus-5-5', effort: 'high' };
const v1 = (o) => JSON.stringify(o);
const CASES = [
  ['L qalam.claude.key (planted)', { 'qalam.claude.key': K }, {}],
  ['S qalam.claude.key (0.1.0, builds 1-2 remember off; build 3)', {}, { 'qalam.claude.key': K }],
  ['L v1 {apiKey, remember:true} (0.1.0, builds 1-2 default)', { 'qalam.claude.v1': v1({ apiKey: K, ...OPTS, remember: true }) }, {}],
  ['L v1 {apiKey:"", remember:false} + S key (0.1.0, builds 1-2 remember off)', { 'qalam.claude.v1': v1({ apiKey: '', ...OPTS, remember: false }) }, { 'qalam.claude.key': K }],
  ['L v1 options + S key (build 3)', { 'qalam.claude.v1': v1(OPTS) }, { 'qalam.claude.key': K }],
  ['L v1 {apiKey, remember:false} + L key + S key (every place at once)', { 'qalam.claude.v1': v1({ apiKey: K, ...OPTS, remember: false }), 'qalam.claude.key': K }, { 'qalam.claude.key': K }],
  ['L v1 {apiKey} without remember', { 'qalam.claude.v1': v1({ apiKey: K, ...OPTS }) }, {}],
  ['L v1 cut-off JSON holding the key', { 'qalam.claude.v1': `{"apiKey":"${K}","model":"claude-opus-5-5","remember":tr` }, {}],
  ['S v1 {apiKey, remember} (no build wrote this; planted)', {}, { 'qalam.claude.v1': v1({ apiKey: K, ...OPTS, remember: true }) }],
];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const results = [];
  for (const [name, local, session] of CASES) {
    const ctx = await browser.newContext();
    await ctx.route(/^https?:/, (r) => r.abort());
    const page = await ctx.newPage();
    await page.goto(PROBE);
    await page.evaluate(([l, s]) => { for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v); for (const [k, v] of Object.entries(s)) sessionStorage.setItem(k, v); }, [local, session]);
    const seeded = await page.evaluate(() => window.report());
    await page.goto(APP + '#/settings');
    await page.waitForFunction(() => '__qalam' in window);
    const after = await page.evaluate(() => ({
      local: Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])),
      session: Object.fromEntries(Object.keys(sessionStorage).map((k) => [k, sessionStorage.getItem(k)])),
    }));
    const field = await page.getByPlaceholder('sk-ant-api…').inputValue();
    const model = await page.locator('select').first().inputValue().catch(() => 'n/a');
    // A probe in a new tab, and one in the same tab, see nothing either.
    const p2 = await ctx.newPage(); await p2.goto(PROBE); const otherTab = await p2.evaluate(() => window.report());
    await page.goto(PROBE); const sameTab = await page.evaluate(() => window.report());
    const all = JSON.stringify(after) + otherTab + sameTab;
    const want = name.startsWith('S v1') ? null : OPTS;
    results.push({
      case: name,
      seededHasKey: seeded.includes('IVVASEED'),
      keyGone: !all.includes('IVVASEED'),
      rememberGone: !JSON.stringify(after.local).includes('remember'),
      fieldEmpty: field === '',
      v1After: after.local['qalam.claude.v1'] ?? null,
      optionsKept: want === null ? 'n/a' : after.local['qalam.claude.v1'] === JSON.stringify(want) || (name.includes('cut-off') && after.local['qalam.claude.v1'] === JSON.stringify({ workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' })),
      modelShown: model,
      sessionAfter: after.session,
    });
    await ctx.close();
  }
  for (const r of results) console.log(JSON.stringify(r));
  await browser.close();
})().catch((e) => { console.error('ERROR', e); process.exit(1); });
