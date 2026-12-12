// IV&V TO-28 r2: TargetShape of course words as expectationFor sees them, at the pad layout and near the flow line's F 104.
import { chromium } from '@playwright/test';
import { open } from '/home/claude/wt/TO-28/tests/e2e/helpers';
import { boundaryPolicy, expectationFor } from '/home/claude/wt/TO-28/tests/spike/proto/boundary';

const words = ['آسف', 'آخرون', 'الآن', 'آلاف', 'آدم', 'أفهم', 'أنا', 'نعم', 'ما', 'سلام', 'كتاب', 'مساء', 'سؤال', 'جائع', 'شيئا', 'دار', 'ورد', 'زار', 'بيت'];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  await open(page);
  const out = await page.evaluate((ws) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const q = (window as any).__qalam;
    const at = (t: string, w: number, h: number) => {
      const L = q.layoutLine(w, h, t, q.arabic);
      const ref = q.getRefInfo(t, L, q.arabic);
      return {
        fontSize: L.fontSize,
        widthEm: (ref.mainBox.x1 - ref.mainBox.x0) / L.fontSize,
        dotCount: ref.dotCount,
        mains: ref.main.map((c: { box: unknown }) => c.box),
        dotBoxes: ref.dots.map((c: { box: unknown }) => c.box),
      };
    };
    return ws.map((t: string) => ({ t, pad: at(t, 1100, 480), line: at(t, 1144, 250) }));
  }, words);
  const p = boundaryPolicy();
  for (const o of out) {
    for (const k of ['pad', 'line'] as const) {
      const s = o[k];
      const e = expectationFor([s], p);
      const sizes = s.mains.map((b: { x0: number; x1: number; y0: number; y1: number }) => `${((b.x1 - b.x0) / s.fontSize).toFixed(2)}x${((b.y1 - b.y0) / s.fontSize).toFixed(2)}`);
      console.log(o.t, k, 'F', Math.round(s.fontSize), 'dotCount', s.dotCount, 'mains(em)', sizes.join(' '), '-> marks', e.marks, 'parts', e.parts, 'minWidth', e.minWidthEm.toFixed(2));
    }
  }
  await browser.close();
})();
