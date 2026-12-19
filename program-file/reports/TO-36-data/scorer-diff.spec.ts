// TO-36 evidence probe for Q-13 (not part of the app). Copy to tests/e2e/zz-scorer-diff.spec.ts and run
//   SCORER_DIST=/path/to/index.html SCORER_OUT=/tmp/out.jsonl CHROME_PATH=/usr/bin/google-chrome \
//   npx playwright test tests/e2e/zz-scorer-diff.spec.ts --workers=1
// against the dist before and after a scorer change, then compare the two output files byte for byte.
// Each line is one case and the scorer's whole result: score, precision, recall, hints, look-alike,
// dot check, missed points and the fitted transform.
import { test } from '@playwright/test';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { MODULES } from '../../src/course';
import { splitWords } from '../../src/writing/sentence';

const APP = pathToFileURL(process.env.SCORER_DIST ?? 'dist/index.html').href;
const OUT = process.env.SCORER_OUT ?? '/tmp/scorer-diff.jsonl';

interface Case {
  drawn: string;
  target: string;
  mode: 'trace' | 'copy' | 'recall';
  W?: number;
  H?: number;
  scale?: number;
  dx?: number;
  dy?: number;
  sx?: number;
  sy?: number;
  warp?: number;
  jitter?: number;
  reverse?: boolean;
  dropDots?: boolean;
  scribble?: boolean;
  bodyLast?: boolean;
}

const LETTERS = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];
const VARIANTS: Partial<Case>[] = [{}, { warp: 10, jitter: 4 }, { reverse: true }, { dropDots: true }, { scale: 0.55, dx: 60, dy: 40, jitter: 4 }, { bodyLast: true }];

function cases(): Case[] {
  const out: Case[] = [];
  // tests/e2e/scorer.spec.ts, case for case.
  const spec: Case[] = [
    { drawn: 'ب', target: 'ب', mode: 'trace' },
    { drawn: 'ب', target: 'ب', mode: 'trace', warp: 10, jitter: 4 },
    { drawn: 'ب', target: 'ب', mode: 'copy', scale: 0.55, dx: 60, dy: 40, jitter: 4 },
    { drawn: 'ب', target: 'ب', mode: 'copy', sx: 1.4, jitter: 4 },
    { drawn: 'ت', target: 'ت', mode: 'copy' },
    { drawn: 'ث', target: 'ث', mode: 'copy' },
    { drawn: 'ج', target: 'ج', mode: 'copy', warp: 10, sx: 0.8, jitter: 4 },
    { drawn: 'ا', target: 'ا', mode: 'copy', jitter: 4 },
    { drawn: 'س', target: 'س', mode: 'copy', warp: 10, jitter: 4 },
    { drawn: 'باب', target: 'باب', mode: 'copy', jitter: 4 },
    { drawn: 'بيت', target: 'بيت', mode: 'copy', warp: 10, jitter: 4 },
    { drawn: 'ب', target: 'ت', mode: 'recall' },
    { drawn: 'ت', target: 'ث', mode: 'recall' },
    { drawn: 'ح', target: 'خ', mode: 'copy' },
    { drawn: 'ب', target: 'ب', mode: 'recall', dropDots: true },
    { drawn: 'باب', target: 'بيت', mode: 'copy' },
    { drawn: 'ب', target: 'ا', mode: 'copy' },
    { drawn: 'ج', target: 'ب', mode: 'recall' },
    { drawn: 'ب', target: 'ب', mode: 'recall', scribble: true },
    { drawn: 'ب', target: 'ب', mode: 'recall', reverse: true },
  ];
  out.push(...spec);
  // Every letter in every mode with each variant.
  for (const l of LETTERS) for (const mode of ['trace', 'copy', 'recall'] as const) for (const v of VARIANTS) out.push({ drawn: l, target: l, mode, ...v });
  // Each letter written as every other letter (look-alikes and plain wrong letters).
  for (const a of LETTERS) for (const b of LETTERS) if (a !== b) out.push({ drawn: a, target: b, mode: 'recall' });
  // Every word the course asks for, copied with a wobble, and every third one written from memory with the dots dropped.
  const words = new Set<string>();
  for (const m of MODULES)
    for (const l of m.lessons)
      for (const exs of Object.values(l.parts))
        for (const ex of exs) if (ex.kind === 'write') for (const t of [ex.text, ...(ex.answers ?? []).map((x) => x.text)]) for (const w of splitWords(t)) words.add(w);
  [...words].forEach((w, i) => {
    out.push({ drawn: w, target: w, mode: 'copy', W: 1100, H: 480, warp: 6, jitter: 3 });
    if (i % 3 === 0) out.push({ drawn: w, target: w, mode: 'recall', W: 1100, H: 480, dropDots: true, jitter: 3 });
  });
  return out;
}

const ALL = cases();
const CHUNK = 150;

for (let k = 0; k < ALL.length; k += CHUNK) {
  const chunk = ALL.slice(k, k + CHUNK);
  test(`scorer results ${k} to ${k + chunk.length - 1} of ${ALL.length}`, async ({ page }) => {
    test.setTimeout(600_000);
    await page.goto(APP);
    await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
    const res = await page.evaluate((cs) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const q = (window as any).__qalam;
      return cs.map((c) => {
        const W = c.W ?? 900,
          H = c.H ?? 420;
        let seed = 42;
        const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
        const src = q.skeletonStrokes(c.drawn, W, H);
        const L = q.layoutLine(W, H, c.target, q.arabic);
        let parts: { x: number; y: number }[][] = src.parts;
        if (c.reverse) parts = parts.map((p) => p.slice().reverse());
        if (c.dropDots) parts = parts.filter((p) => p.length > 25);
        if (c.bodyLast) parts = [...parts.filter((p) => p.length <= 25), ...parts.filter((p) => p.length > 25)];
        const f = (x: number, y: number) => {
          let X = W / 2 + (x - W / 2) * (c.sx ?? 1),
            Y = H / 2 + (y - H / 2) * (c.sy ?? 1);
          X += (c.warp ?? 0) * Math.sin(y / 23);
          Y += (c.warp ?? 0) * Math.sin(x / 31);
          const j = c.jitter ?? 0;
          return [X * (c.scale ?? 1) + (c.dx ?? 0) + (rnd() - 0.5) * j, Y * (c.scale ?? 1) + (c.dy ?? 0) + (rnd() - 0.5) * j];
        };
        let strokes = parts.map((pp, i) => ({
          id: i + 1,
          kind: 'pen',
          points: pp
            .filter((_, j) => j % 2 === 0)
            .map((p, j) => {
              const [x, y] = f(p.x, p.y);
              return { x, y, p: 0.5, t: j };
            }),
        }));
        if (c.scribble)
          strokes = [
            {
              id: 1,
              kind: 'pen',
              points: Array.from({ length: 60 }, (_, i) => ({ x: 300 + Math.sin(i * 0.7) * 120 + i * 3, y: 200 + Math.cos(i * 1.3) * 80, p: 0.5, t: i })),
            },
          ];
        const r = q.scoreWriting({ strokes, text: c.target, layout: L, script: q.arabic, mode: c.mode, names: q.names, passScore: 60 });
        return JSON.stringify({ c, r });
      });
    }, chunk);
    appendFileSync(OUT, res.join('\n') + '\n');
  });
}
