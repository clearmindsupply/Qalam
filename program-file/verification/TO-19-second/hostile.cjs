// IV&V second: hostile stored values against every loader, each on a fresh profile and fresh page loads. Network blocked.
const { chromium } = require('@playwright/test');
const APP = 'file:///tmp/ivv2/co/dist/index.html';
const ROUTES = ['', 'practice', 'review', 'run/practice', 'course/m1-l1', 'settings', 'free', 'pen'];
const deep = (n) => '{"x":' + '['.repeat(n) + ']'.repeat(n) + '}';
const huge = (n) => JSON.stringify('x'.repeat(n));
const GENERIC = {
  null: 'null', number: '5', string: '"str"', true: 'true', emptyArr: '[]', arr: '[1,2]', badJson: '{"a":', huge3M: huge(3_000_000),
  deep100k: deep(100000), deep5k: deep(5000), proto: '{"__proto__":{"polluted":1}}', ctor: '{"constructor":{"prototype":{"polluted":1}}}',
};
const SPECIFIC = {
  'qalam.course.v1': {
    toStringLesson: '{"toString":{"write":{"best":1,"total":1,"at":"2026-01-01T00:00:00Z"}}}',
    protoPart: '{"m1-l1":{"__proto__":{"best":1,"total":1,"at":"2026-01-01"}}}',
    totalZero: '{"m1-l1":{"write":{"best":3,"total":0,"at":"2026-01-01T00:00:00Z"}}}',
    bigNum: '{"m1-l1":{"write":{"best":1e308,"total":5,"at":"2026-01-01"}}}',
    weirdDate: '{"m1-l1":{"write":{"best":1,"total":5,"at":"0"}}}',
    many: JSON.stringify(Object.fromEntries(Array.from({ length: 50000 }, (_, i) => ['L' + i, { write: { best: 1, total: 1, at: '2026-01-01' } }]))),
    deepInPart: '{"m1-l1":{"write":' + deep(100000) + '}}',
  },
  'qalam.review.v1': {
    rtCrash: '{"write|x||ا":null}', toStringKey: '{"toString":{"step":1,"due":0,"misses":0}}', protoKey: '{"__proto__":{"step":1,"due":0,"misses":0}}',
    negDue: '{"build|بيت":{"step":1,"due":-1,"misses":0}}', farDue: '{"build|بيت":{"step":1,"due":1e300,"misses":0}}',
    many: JSON.stringify(Object.fromEntries(Array.from({ length: 50000 }, (_, i) => ['k' + i, { step: 1, due: 0, misses: 0 }]))),
  },
  'qalam.settings.v1': { proto: '{"__proto__":{"nibSize":99},"nibSize":20.5}', longVoice: JSON.stringify({ voiceURI: 'x'.repeat(1_000_000) }), ctrlVoice: JSON.stringify({ voiceURI: 'a\u0000b' }) },
  'qalam.claude.v1': {
    oldKey: JSON.stringify({ apiKey: 'sk-ant-api03-OLDBUILD', remember: true, model: 'claude-opus-5-5', effort: 'high', workspaceId: '' }),
    badWs: JSON.stringify({ workspaceId: 'a b\r\n', model: 'gpt', effort: 'max' }), protoKey: '{"__proto__":{"apiKey":"sk-ant-PROTO"}}',
    cutOff: '{"apiKey":"sk-ant-api03-CUTOFF', apiKeyObj: '{"apiKey":{"trim":1}}',
  },
  'qalam.writingProfile.v1': {
    rtCrash: '{"sessions":1,"patterns":null,"history":[]}', protoPattern: '{"patterns":{"__proto__":{"count":1,"last":"2026-01-01"}}}',
    htmlLabel: JSON.stringify({ patterns: { 'dots:ب': { count: 1, last: '2026-01-01', label: '<img src=x onerror=alert(1)>' } } }),
    pageText: JSON.stringify({ sessions: 1, patterns: {}, history: [{ at: '2026-01-01', issues: 2, transcription: 'باب', corrected: 'باب' }] }),
    manyPatterns: JSON.stringify({ patterns: Object.fromEntries(Array.from({ length: 100000 }, (_, i) => ['other' + i, { count: 1, last: '2026-01-01' }])) }),
    deepUnused: '{"sessions":1,"patterns":{},"history":[],"x":' + '['.repeat(100000) + ']'.repeat(100000) + '}',
  },
  'qalam.practice.v1': {
    longPrompt: JSON.stringify({ exercises: [{ kind: 'write', mode: 'copy', text: 'ب', prompt: 'x'.repeat(1000) }] }),
    manyItems: JSON.stringify({ exercises: Array.from({ length: 100000 }, () => ({ kind: 'write', mode: 'copy', text: 'ب', prompt: 'p' })) }),
    exObj: '{"exercises":{"length":5}}', badKind: JSON.stringify({ exercises: [{ kind: 'match', pairs: null }] }),
  },
  'qalam.path.open': { hugeId: JSON.stringify(['x'.repeat(1_000_000)]), nums: '[1,2,null]', manyIds: JSON.stringify(Array.from({ length: 100000 }, (_, i) => 'm' + i)) },
};
const KEYS = Object.keys(SPECIFIC);
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const results = [];
  const cases = [];
  for (const k of KEYS) { for (const [n, v] of Object.entries(GENERIC)) cases.push([k, n, v]); for (const [n, v] of Object.entries(SPECIFIC[k])) cases.push([k, n, v]); }
  for (const [k, name, value] of cases) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    await ctx.route(/^https?:/, (r) => r.abort());
    const seedPage = await ctx.newPage();
    await seedPage.goto('file:///tmp/ivv2/pages/Downloads/probe.html');
    let seeded = true;
    try { await seedPage.evaluate(([k, v]) => localStorage.setItem(k, v), [k, value]); } catch (e) { seeded = 'quota: ' + String(e).slice(0, 60); }
    await seedPage.close();
    const bad = [];
    for (const route of ROUTES) {
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)));
      await page.goto(`${APP}#/${route}`);
      let rendered = false;
      try { await page.waitForFunction(() => document.querySelector('#root') && document.querySelector('#root').children.length > 0 && '__qalam' in window, null, { timeout: 8000 }); rendered = true; } catch {}
      const textLen = await page.evaluate(() => (document.querySelector('#root')?.innerText || '').trim().length).catch(() => -1);
      if (!rendered || errors.length || textLen < 5) bad.push({ route, rendered, textLen, errors: errors.slice(0, 2) });
      await page.close();
    }
    const after = await (async () => { const p = await ctx.newPage(); await p.goto('file:///tmp/ivv2/pages/Downloads/probe.html'); const r = await p.evaluate((k) => { const v = localStorage.getItem(k); return { len: v === null ? null : v.length, head: v === null ? null : v.slice(0, 80), polluted: ({}).polluted }; }, k); await p.close(); return r; })();
    results.push({ key: k, case: name, seeded, broken: bad, after });
    require('fs').appendFileSync('/tmp/ivv2/hostile.log', `${bad.length ? 'BROKEN' : 'ok    '} ${k} ${name}${seeded === true ? '' : ' (' + seeded + ')'}${bad.length ? ' ' + JSON.stringify(bad).slice(0, 400) : ''}\n`);
    await ctx.close();
  }
  require('fs').writeFileSync('/tmp/ivv2/hostile-results.json', JSON.stringify(results, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
