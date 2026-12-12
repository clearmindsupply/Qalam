// IV&V TO-19: routes the seat's e2e did not visit, over hostile storage. No network.
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const APP = process.argv[2] || 'file:///home/claude/wt/TO-19/dist/index.html';
const good = { kind: 'write', mode: 'copy', text: 'بيت', prompt: 'Copy this word from your writing.', say: 'بَيْت' };
const CASES = {
  redteam_review: { 'qalam.review.v1': JSON.stringify({ 'write|x||ا': null }) },
  redteam_profile: { 'qalam.writingProfile.v1': JSON.stringify({ sessions: 1, patterns: null, history: [] }) },
  redteam_claude: { 'qalam.claude.v1': JSON.stringify({ apiKey: 5, workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' }) },
  mixed_practice: { 'qalam.practice.v1': JSON.stringify({ id: 'x', title: 7, exercises: [good, { kind: 'write', mode: 'copy', text: '<img src=x onerror=alert(1)>', prompt: 'p' }, { ...good, prompt: null }] }) },
  proto: { 'qalam.course.v1': '{"__proto__":{"written":{"best":1,"total":2,"at":"2026-12-01T10:00:00Z"}},"m1-l1":{"written":{"best":"x"}}}',
           'qalam.review.v1': '{"__proto__":{"step":1,"due":0,"misses":0},"constructor":{"step":1,"due":0,"misses":0}}' },
  big_numbers: { 'qalam.review.v1': JSON.stringify({ 'build|بيت': { step: 1e308, due: 1e400, misses: -1 } }), 'qalam.settings.v1': '{"nibSize":1e400,"passScore":-0}' },
};
const ROUTES = ['', 'practice', 'review', 'review/2', 'run/practice', 'drill/copy', 'drill/words/all/1', 'course/m1-l1', 'course/m1-l1/written', 'settings', 'free', 'pen'];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true });
  const results = {};
  for (const [name, values] of Object.entries(CASES)) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    await ctx.addInitScript((v) => { for (const [k, s] of Object.entries(v)) localStorage.setItem(k, s); }, values);
    for (const r of ROUTES) {
      const p = await ctx.newPage();
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(`${APP}#/${r}`);
      try { await p.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded', null, { timeout: 20000 }); } catch { errs.push('no __qalam'); }
      await p.waitForTimeout(300);
      const rootKids = await p.evaluate(() => document.getElementById('root')?.childElementCount ?? -1);
      const txt = (await p.evaluate(() => document.body.innerText)).length;
      if (errs.length || rootKids < 1 || txt < 20) results[`${name} #/${r}`] = { errs, rootKids, txt };
      if (name === 'mixed_practice' && r === 'run/practice') results['mixed_practice run/practice heading'] = (await p.evaluate(() => document.body.innerText)).slice(0, 80);
      if (name === 'redteam_review' && r === '') await p.screenshot({ path: '/tmp/ivv19/shot-home-hostile.png' });
      await p.close();
    }
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(results, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
