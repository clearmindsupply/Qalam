const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const URL = 'file:///home/claude/qalam/program-file/baseline/img/TO-20/prototype.html?shot=1#seals';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(URL); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const out = await p.evaluate(() => {
    const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:0;display:inline-flex;gap:8px'; document.body.appendChild(host);
    const pill = (inner) => `<button class="stat-pill" style="position:relative">${inner}</button>`;
    const sealMini = '<svg viewBox="0 0 24 24"></svg>';
    const cases = {
      typical: [ICON.drop(true) + '12', ICON.ring(.66) + '40 of 60', 'Level 4', sealMini + '9'],
      worst: [ICON.drop(true) + '365', ICON.ring(1) + '120 of 120', 'Level 22', sealMini + '24'],
      typical_runner_compact: [ICON.drop(true) + '12', ICON.ring(.66)],
    };
    const r = {};
    for (const [k, v] of Object.entries(cases)) { host.innerHTML = v.map(pill).join(''); r[k] = { total: Math.round(host.getBoundingClientRect().width), each: [...host.children].map(e => Math.round(e.getBoundingClientRect().width)) }; }
    return r;
  });
  console.log(JSON.stringify(out));
  await b.close();
})();
