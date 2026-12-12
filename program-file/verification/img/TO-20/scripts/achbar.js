const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const URL = 'file:///home/claude/qalam/program-file/baseline/img/TO-20/prototype.html?shot=1#seals';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(URL); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const out = await p.evaluate(() => {
    const m = (txt, font) => { const s = document.createElement('span'); s.style.font = font; s.style.whiteSpace = 'nowrap'; s.textContent = txt; document.body.appendChild(s); const w = s.getBoundingClientRect().width; s.remove(); return Math.round(w); };
    return { achievements_h1_26: m('Achievements', "800 26px 'Qalam Rounded'"), finish_quiet: m('Finish', "700 16px 'Segoe UI', system-ui"), keepxp: m('+84', "900 20px 'Qalam Rounded'"), combo: m('5 in a row', "800 15px 'Qalam Rounded'"), combo99: m('99 in a row', "800 15px 'Qalam Rounded'") };
  });
  console.log(JSON.stringify(out));
  await b.close();
})();
