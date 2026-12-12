const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const URL = 'file:///home/claude/qalam/program-file/baseline/img/TO-20/prototype.html?shot=1#seals';
const G = [['ا و ي',32],['ب ت ث',21],['ج ح خ',25],['د ذ ر ز',26],[['س ش','ص ض'],24],[['ط ظ','ع غ'],28],[['ف ق','ك ل'],28],['م ن ه',26],['أ ب ت',24],
 ['كلمات',28],['جمل',32],['فقرة',32],['درس',32],['ممتاز',32],['الحروف',20],['محادثة',22],['الجزء ١',22],['الجزء ٢',22],['الجزء ٣',22],['اكتب',32]];
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
  await p.goto(URL); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const out = await p.evaluate((G) => {
    const host = document.createElement('div'); document.body.appendChild(host);
    return G.map(([ar, fs]) => {
      host.innerHTML = seal('ink', { ar, fs }, 120);
      const texts = [...host.querySelectorAll('text')];
      const boxes = texts.map(t => t.getBBox());
      const w = Math.max(...boxes.map(bx => bx.width));
      const top = Math.min(...boxes.map(bx => bx.y)), bot = Math.max(...boxes.map(bx => bx.y + bx.height));
      // farthest glyph extent from the seal centre (60,58), using bbox corners
      let rmax = 0; for (const bx of boxes) for (const [x, y] of [[bx.x, bx.y], [bx.x + bx.width, bx.y], [bx.x, bx.y + bx.height], [bx.x + bx.width, bx.y + bx.height]]) rmax = Math.max(rmax, Math.hypot(x - 60, y - 58));
      return { ar: Array.isArray(ar) ? ar.join(' / ') : ar, fs, width: +w.toFixed(1), top: +top.toFixed(1), bottom: +bot.toFixed(1), cornerR: +rmax.toFixed(1) };
    });
  }, G);
  console.table(out);
  await b.close();
})();
