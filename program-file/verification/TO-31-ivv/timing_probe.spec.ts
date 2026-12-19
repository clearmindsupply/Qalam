// IV&V probe for TO-31 round 1 (not part of the deliverable). Run from a clean `git archive 112baac`
// copy with node_modules linked: copy to tests/e2e/ there, then
// CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/timing_probe.spec.ts --workers=1
// 1) wall time to build a word model for every course word; 2) the miss run at the largest lesson
// scope (342 words), measured as main-thread CPU (CDP ThreadTime) around recognizeMiss only.
import { expect, test } from '@playwright/test';
import { MODULES } from '../../src/course';
import type { WriteExercise } from '../../src/exercises/types';
import { splitWords } from '../../src/writing/sentence';
import { open } from './helpers';

/* eslint-disable @typescript-eslint/no-explicit-any */
test('ivv probe', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  await open(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
  const cpu = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'ThreadTime')!.value * 1000;
  const words = await page.evaluate(() => (window as any).__qalam.scopeFor([]).course as string[]);
  const per: number[] = [];
  for (let i = 0; i < words.length; i += 50) {
    const part = words.slice(i, i + 50);
    per.push(
      ...(await page.evaluate((part) => {
        const q = (window as any).__qalam;
        const L = q.layoutLine(1100, 480, 'باب', q.arabic);
        return part.map((t: string) => {
          const t0 = performance.now();
          q.wordModels([t], L, q.arabic);
          return performance.now() - t0;
        });
      }, part)),
    );
  }
  const s = [...per].sort((a, b) => a - b);
  const qq = (p: number) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  console.log(`models: ${per.length} words, wall per build median ${qq(0.5).toFixed(1)}, p90 ${qq(0.9).toFixed(1)}, max ${s.at(-1)!.toFixed(1)} ms`);
  let big: { texts: string[]; n: number } = { texts: [], n: 0 };
  for (const m of MODULES)
    for (const l of m.lessons)
      for (const exs of Object.values(l.parts))
        for (const ex of exs ?? [])
          if (ex.kind === 'write') {
            const w = ex as WriteExercise;
            const texts = [w.text, ...(w.answers ?? []).map((a) => a.text)];
            const n = await page.evaluate((texts) => (window as any).__qalam.scopeFor(texts).lesson.length, texts);
            if (n > big.n) big = { texts, n };
          }
  const excl = [...new Set(big.texts.map((t) => splitWords(t)[0]))];
  const res = [];
  for (let seed = 1; seed <= 10; seed++) {
    const w = await page.evaluate(
      ({ texts, seed }) => {
        const q = (window as any).__qalam;
        const scope = q.scopeFor(texts);
        const w = scope.lesson[(seed * 37) % scope.lesson.length];
        // Timing only: pad-scale skeleton ink with a small wobble (not R-72 synthetic ink; naming is not judged here).
        (window as any).__probeStrokes = q.skeletonStrokes(w, 1100, 480).parts.map((p: { x: number; y: number }[], i: number) => ({
          id: i + 1,
          kind: 'pen',
          points: p.map((pt, j) => ({ x: pt.x + Math.sin(j + seed) * 2, y: pt.y, p: 0.5, t: j * 4 })),
        }));
        (window as any).__probeScope = scope;
        return w as string;
      },
      { texts: big.texts, seed },
    );
    const c0 = await cpu();
    const r = await page.evaluate(
      async ({ texts, excl }) => {
        const q = (window as any).__qalam;
        const L = q.layoutLine(1100, 480, 'باب', q.arabic);
        const out = await q.recognizeMiss({ strokes: (window as any).__probeStrokes, targets: texts, exclude: excl, layout: L, mode: 'recall', passScore: 60, scope: (window as any).__probeScope }).result;
        return { size: (window as any).__probeScope.lesson.length, word: out.word, calls: out.calls, built: out.built, wall: out.wallMs, maxStep: out.maxStepMs, steps: out.steps };
      },
      { texts: big.texts, excl },
    );
    res.push({ w, ...r, cpu: (await cpu()) - c0 });
  }
  console.table(res.map((r) => ({ ...r, wall: Math.round(r.wall), maxStep: Math.round(r.maxStep), cpu: Math.round(r.cpu) })));
  console.log(`big item: ${big.texts.join(' | ')}`);
  expect(res.length).toBe(10);
});
