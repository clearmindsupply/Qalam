import { expect, test, type Page } from '@playwright/test';
import { cpus, loadavg } from 'node:os';
import { MODULES } from '../../src/course';
import type { WriteExercise } from '../../src/exercises/types';
import { splitWords } from '../../src/writing/sentence';
import { open } from './helpers';

/**
 * The recognizer behind "You wrote X" (TO-31, Charter A-3 AF-9), on synthetic ink in the built app.
 *
 * The ink is the TO-28 spike's medium level (tests/spike/page.ts): a word's skeleton taken from a
 * large drawing (208 px or more, ruling R-72), stretched, slanted, turned, wobbled, dots moved and
 * written as short strokes, then scaled onto the Surface pad's layout for that word.
 */

/** The pad's size on the Surface in landscape, as course-writing.spec and the spike use it. */
const PAD = { w: 1100, h: 480 };

/** The spike's medium level: a careful learner. Lengths in ems of the drawn word; warp and jitter in px at a 1700 px drawing. */
const MEDIUM = { aspect: 0.15, shear: 0.12, rot: 3, warp: 6, jitter: 3, drift: 0.05, dot: 0.12, dotStroke: 1 };

/** Install window.__ink.synth(word, seed): synthetic ink of a word at the medium level, on the pad. */
async function installInk(page: Page) {
  await page.evaluate(
    ({ P, PAD }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const q = (window as any).__qalam;
      type Q = { x: number; y: number };
      const sizes = [
        [2400, 840],
        [1700, 600],
        [3300, 1150],
        [4400, 1540],
        [5500, 1925],
      ];
      const dotsAt = (t: string, w: number, h: number) => q.getRefInfo(t, q.layoutLine(w, h, t, q.arabic), q.arabic).dotCount;
      const fsAt = (t: string, w: number, h: number) => q.layoutLine(w, h, t, q.arabic).fontSize;
      // Large letters, and every dot the pad's model has (course-writing.spec's rule).
      const sizeFor = (t: string) => {
        const want = dotsAt(t, PAD.w, PAD.h);
        return sizes.find(([w, h]) => fsAt(t, w, h) >= 260 && dotsAt(t, w, h) === want) ?? sizes.find(([w, h]) => dotsAt(t, w, h) === want);
      };
      const mkRnd = (seed: number) => {
        let s = seed % 2147483647 || 1;
        return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      };
      const synth = (t: string, seed: number) => {
        const size = sizeFor(t);
        if (!size) throw new Error(`no drawing size for ${t}`);
        const src = q.skeletonStrokes(t, size[0], size[1]) as {
          layout: { fontSize: number; baseline: number; centerX: number };
          parts: Q[][];
        };
        // R-72: never a skeleton taken under 208 px.
        if (src.layout.fontSize < 208) throw new Error(`skeleton of ${t} at ${src.layout.fontSize} px`);
        const rnd = mkRnd(seed);
        const U = (a: number) => (rnd() * 2 - 1) * a;
        const em = src.layout.fontSize;
        const k = size[0] / 1700;
        const body = src.parts.filter((p) => p.length > 2);
        const dots = src.parts.filter((p) => p.length <= 2);
        const all = body.flat();
        const cx = all.reduce((a, p) => a + p.x, 0) / Math.max(1, all.length);
        const cy = src.layout.baseline;
        const xs = all.map((p) => p.x);
        const wordW = Math.max(1, Math.max(...xs) - Math.min(...xs));
        const aspect = 1 + U(P.aspect),
          shear = U(P.shear),
          rot = (U(P.rot) * Math.PI) / 180,
          phase = rnd() * Math.PI * 2;
        const cos = Math.cos(rot),
          sin = Math.sin(rot);
        // Stretch, slant, a slight turn, and a slow drift of the baseline along the word.
        const geo = (x: number, y: number): [number, number] => {
          let X = (x - cx) * aspect,
            Y = y - cy;
          X += shear * -Y;
          Y += P.drift * em * Math.sin(phase + (2 * Math.PI * (x - cx)) / wordW);
          return [cx + X * cos - Y * sin, cy + X * sin + Y * cos];
        };
        // Hand wobble, in model pixels scaled with the drawing.
        const wob = (x: number, y: number): [number, number] => [
          x + k * (P.warp * Math.sin(y / (23 * k) + phase) + (rnd() - 0.5) * P.jitter),
          y + k * (P.warp * Math.sin(x / (31 * k) + phase) + (rnd() - 0.5) * P.jitter),
        ];
        // Scaled down onto the pad's own layout for the word, sampled every 2 px or so.
        const padL = q.layoutLine(PAD.w, PAD.h, t, q.arabic);
        const s = padL.fontSize / em;
        const toPad = (x: number, y: number): [number, number] => [
          padL.centerX + (x - src.layout.centerX) * s,
          padL.baseline + (y - cy) * s,
        ];
        let tms = 0;
        const strokes: { id: number; kind: string; points: { x: number; y: number; p: number; t: number }[] }[] = [];
        const push = (raw: [number, number][]) => {
          const pts = raw.map(([x, y]) => toPad(x, y));
          const kept: [number, number][] = [pts[0]];
          for (const p of pts.slice(1)) {
            const l = kept[kept.length - 1];
            if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 2) kept.push(p);
          }
          if (kept.length > 1 && kept[kept.length - 1] !== pts[pts.length - 1]) kept.push(pts[pts.length - 1]);
          strokes.push({ id: strokes.length + 1, kind: 'pen', points: kept.map(([x, y]) => ({ x, y, p: 0.5, t: (tms += 4) })) });
          tms += 150;
        };
        // Body first, then the dots, as people write.
        for (const pp of body) push(pp.filter((_, j) => j % 2 === 0).map((p) => wob(...geo(p.x, p.y))));
        for (const d of dots) {
          const [x, y] = geo(d[0].x + U(P.dot) * em, d[0].y + U(P.dot) * em);
          const r = 0.03 * em;
          if (P.dotStroke)
            push([
              [x + r, y - r * 0.3],
              [x, y],
              [x - r, y + r * 0.3],
            ]);
          else push([[x, y]]);
        }
        return strokes;
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).__ink = { synth };
    },
    { P: MEDIUM, PAD },
  );
}

/** One write item, and the first-word targets its ink is scored against and misses. */
interface Item {
  lesson: string;
  ex: WriteExercise;
  /** The item's texts: its text and every accepted answer */
  targets: string[];
  /** The first word of every accepted answer: the targets a first word is checked against */
  exclude: string[];
}

/** A write item (not trace) named by its lesson and Arabic text, and by one of its answers where the lesson has two items with that text. */
interface Pin {
  lesson: string;
  text: string;
  answer?: string;
}

function itemOf(p: Pin): Item {
  const l = MODULES.flatMap((m) => m.lessons).find((x) => x.id === p.lesson);
  const ex = Object.values(l?.parts ?? {})
    .flat()
    .find(
      (e): e is WriteExercise =>
        !!e &&
        e.kind === 'write' &&
        e.mode !== 'trace' &&
        e.text === p.text &&
        (p.answer === undefined || !!e.answers?.some((a) => a.text === p.answer)),
    );
  if (!ex) throw new Error(`${p.lesson}: no write item "${p.text}"`);
  const targets = [ex.text, ...(ex.answers ?? []).map((a) => a.text)];
  return { lesson: p.lesson, ex, targets, exclude: [...new Set(targets.map((t) => splitWords(t)[0]))] };
}

/**
 * The sample: one write item (not trace) from every 6th lesson across the course, the item a hash of
 * the lesson id picked when this test was measured (TO-31, TO-32). Each is named by its lesson and
 * Arabic text, so items added to or moved within a lesson do not change which item is sampled (TO-47).
 */
const SAMPLE: Pin[] = [
  { lesson: 'ab-u3', text: 'حبيب' },
  { lesson: 'ab-u9', text: 'جميلة' },
  { lesson: 'm1-l5', text: 'هذا' },
  { lesson: 'ak1-c6', text: 'هوايتي' },
  { lesson: 'ak1-c12', text: 'سأدرس العربية في القاهرة' },
  { lesson: 'ak2-l5', text: 'ضحكنا كثيرا', answer: 'نعم ضحكنا كثيرا' },
  { lesson: 'ak3-l1', text: 'أكثر' },
  { lesson: 'ak3-l7', text: 'استطلاع' },
];
const items = (): Item[] => SAMPLE.map(itemOf);

/**
 * Fixed examples, one item from each module, each with a word of its lesson scope written as a miss.
 * They are run on their own, not looked up among the sample's words, whose draw follows each scope's
 * size and order (TO-47). m1-l5's هذا had جدا until the TO-40A fixes (40A-06) took شكرا جدا out of
 * Alif Baa unit 10, the other lesson that teaches هذا, so جدا left the item's scope; باب stands in for
 * it, a word of m1-l5 of the same kind (three letters in two parts, a short word).
 */
const FIXED: (Pin & { ink: string })[] = [
  { lesson: 'ab-u3', text: 'حبيب', ink: 'حب' },
  { lesson: 'm1-l5', text: 'هذا', ink: 'باب' },
  { lesson: 'ak1-c12', text: 'سأدرس العربية في القاهرة', ink: 'مبروك' },
  { lesson: 'ak2-l5', text: 'ضحكنا كثيرا', answer: 'نعم ضحكنا كثيرا', ink: 'طويلة' },
  { lesson: 'ak3-l7', text: 'استطلاع', ink: 'المشاركة' },
];

/**
 * The medium ink of one word (the sample's seed for it), recognized as a miss on one item with the
 * item's own scope, as the sample does: whether the word is in that scope, its best score against the
 * item's first-word targets, and the word named.
 */
async function recognizeOne(page: Page, it: Item, ink: string) {
  return page.evaluate(
    async ({ it, ink, PAD }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const q = (window as any).__qalam;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const synth = (window as any).__ink.synth as (t: string, seed: number) => unknown[];
      const hash = (t: string) => [...t].reduce((a, c) => (a * 31 + c.codePointAt(0)!) % 2147483647, 7);
      const layout = q.layoutLine(PAD.w, PAD.h, 'باب', q.arabic);
      const strokes = synth(ink, hash(ink));
      const score = (t: string) =>
        q.scoreWriting({
          strokes,
          text: t,
          layout: q.layoutLine(PAD.w, PAD.h, t, q.arabic),
          script: q.arabic,
          mode: 'recall',
          passScore: 60,
        })?.score ?? 0;
      const scope = q.scopeFor(it.targets);
      const r = await q.recognizeMiss({ strokes, targets: it.targets, exclude: it.exclude, layout, mode: 'recall', passScore: 60 }).result;
      return {
        inScope: (scope.lesson as string[]).includes(ink) && !it.exclude.includes(ink),
        missScore: Math.max(...it.exclude.map(score)),
        named: r.word as string | null,
        best: `${r.best?.text} ${r.best?.score}, ${r.runnerUp?.text} ${r.runnerUp?.score}`,
      };
    },
    { it: { targets: it.targets, exclude: it.exclude }, ink, PAD },
  );
}

/** What one run on one ink gave. */
interface Row {
  lesson: string;
  /** The word whose ink was written */
  ink: string;
  /** Lesson scope size */
  size: number;
  named: string | null;
  best: string | null;
  bestScore: number;
  runnerUp: string | null;
  runnerUpScore: number;
  calls: number;
  wallMs: number;
  /** Main-thread CPU time of the run, ms */
  cpuMs: number;
  busyMs: number;
  maxStepMs: number;
  steps: number;
  built: number;
  /** The same ink with its word taken out of the scope */
  outNamed: string | null;
  outBest: string;
  /** The highest score the ink got against a missed target: below the pass score */
  missScore: number;
}

/**
 * The main thread's CPU time, ms (CDP Performance.getMetrics ThreadTime). A run's time is measured
 * as CPU time, so other seats' browser runs on this shared 2-CPU host do not count against it;
 * wall time is reported beside it.
 */
async function cpuClock(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
  return async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'ThreadTime')!.value * 1000;
}

/**
 * For each item: its lesson scope's models built in idle time (as the item opening would), then
 * three words of the scope (not its first-word targets), picked by a seeded shuffle, written as
 * medium ink. A word whose ink passes a target is skipped: it would not be a miss. Each ink is
 * then recognized once with the item's scope, and once with its own word taken out of the scope.
 */
/** What sample's page step hands back: the inks prepared in the page, and the idle model builds per lesson. */
interface Prepared {
  runs: { lesson: string; ink: string; size: number; missScore: number }[];
  builds: { lesson: string; words: number; built: number; ms: number }[];
}

async function sample(page: Page, list: Item[], perItem = 3) {
  const cpu = await cpuClock(page);
  const prepared = await page.evaluate<Prepared, { list: Item[]; perItem: number; PAD: typeof PAD }>(
    async ({ list, perItem, PAD }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const q = (window as any).__qalam;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const synth = (window as any).__ink.synth as (t: string, seed: number) => unknown[];
      const hash = (t: string) => [...t].reduce((a, c) => (a * 31 + c.codePointAt(0)!) % 2147483647, 7);
      const layout = q.layoutLine(PAD.w, PAD.h, 'باب', q.arabic);
      const score = (strokes: unknown[], t: string) =>
        q.scoreWriting({
          strokes,
          text: t,
          layout: q.layoutLine(PAD.w, PAD.h, t, q.arabic),
          script: q.arabic,
          mode: 'recall',
          passScore: 60,
        })?.score ?? 0;
      const runs: { lesson: string; ink: string; size: number; missScore: number; input: unknown; out: unknown }[] = [];
      const builds = [];
      for (const it of list) {
        const scope = q.scopeFor(it.targets);
        const t0 = performance.now();
        const built = await q.buildModelsIdle(scope.lesson, layout, q.arabic).done;
        builds.push({ lesson: it.lesson, words: scope.lesson.length, built, ms: performance.now() - t0 });
        let s = hash(it.lesson);
        const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
        rnd();
        rnd();
        const pool = scope.lesson.filter((w: string) => !it.exclude.includes(w));
        let picked = 0;
        while (picked < perItem && pool.length) {
          const w = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
          const strokes = synth(w, hash(w));
          const missScore = Math.max(...it.exclude.map((x: string) => score(strokes, x)));
          if (missScore >= 60) continue;
          picked++;
          const input = { strokes, targets: it.targets, exclude: it.exclude, layout, mode: 'recall', passScore: 60 };
          const out = { ...input, scope: { ...scope, lesson: scope.lesson.filter((x: string) => x !== w) } };
          runs.push({ lesson: it.lesson, ink: w, size: scope.lesson.length, missScore, input, out });
        }
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).__runs = runs;
      return { runs: runs.map(({ lesson, ink, size, missScore }) => ({ lesson, ink, size, missScore })), builds };
    },
    { list, perItem, PAD },
  );
  const rows: Row[] = [];
  for (let i = 0; i < prepared.runs.length; i++) {
    const c0 = await cpu();
    const r = await page.evaluate(async (i) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as any;
      const r = await w.__qalam.recognizeMiss(w.__runs[i].input).result;
      return { ...r, best: r.best, runnerUp: r.runnerUp };
    }, i);
    const cpuMs = (await cpu()) - c0;
    const out = await page.evaluate(async (i) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as any;
      const r = await w.__qalam.recognizeMiss(w.__runs[i].out).result;
      return { word: r.word as string | null, best: `${r.best?.text} ${r.best?.score}, ${r.runnerUp?.text} ${r.runnerUp?.score}` };
    }, i);
    rows.push({
      ...prepared.runs[i],
      named: r.word,
      best: r.best?.text ?? null,
      bestScore: r.best?.score ?? 0,
      runnerUp: r.runnerUp?.text ?? null,
      runnerUpScore: r.runnerUp?.score ?? 0,
      calls: r.calls,
      wallMs: r.wallMs,
      cpuMs,
      busyMs: r.busyMs,
      maxStepMs: r.maxStepMs,
      steps: r.steps,
      built: r.built,
      outNamed: out.word,
      outBest: out.best,
    });
  }
  return { rows, builds: prepared.builds };
}

const q = (xs: number[], p: number) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(p * xs.length))];
const ms = (xs: number[]) => `median ${q(xs, 0.5).toFixed(0)}, p90 ${q(xs, 0.9).toFixed(0)}, max ${Math.max(...xs).toFixed(0)}`;

test.describe('recognizer on synthetic ink (AF-9)', () => {
  test.describe.configure({ mode: 'serial' });
  let page: Page;
  let rows: Row[] = [];
  /** Every request the page makes: the recognizer is offline (A3.7) */
  const requests: string[] = [];
  const list = items();

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(5 * 60_000);
    page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    page.on('request', (r) => requests.push(r.url()));
    await open(page);
    await installInk(page);
    const before = await page.evaluate(() => JSON.stringify(localStorage));
    const s = await sample(page, list);
    rows = s.rows;
    // Never accepts: nothing the app keeps (progress, review, XP, settings) changed.
    expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(before);
    console.log(
      `Lesson scopes: ${s.builds.map((b) => `${b.lesson} ${b.words} words, ${b.built} models in ${b.ms.toFixed(0)} ms`).join('; ')}`,
    );
    console.table(
      rows.map((r) => ({
        lesson: r.lesson,
        ink: r.ink,
        named: r.named,
        best: `${r.best} ${r.bestScore}`,
        runnerUp: `${r.runnerUp} ${r.runnerUpScore}`,
        miss: r.missScore,
        out: r.outNamed,
        wall: Math.round(r.wallMs),
        maxStep: Math.round(r.maxStepMs),
      })),
    );
  });
  test.afterAll(() => page?.close());

  test('ink of a lesson word, scored as a miss against a different target, names that word and no other', async () => {
    expect(rows).toHaveLength(list.length * 3);
    for (const r of rows) {
      expect(r.missScore, `${r.ink} must miss the item's targets`).toBeLessThan(60);
      // Named only when confident, and then always the word written.
      if (r.named !== null) {
        expect(r.named, `${r.lesson}: ink of ${r.ink}`).toBe(r.ink);
        expect(r.bestScore).toBeGreaterThanOrEqual(95);
        expect(r.bestScore - r.runnerUpScore).toBeGreaterThanOrEqual(10);
      } else expect(r.bestScore < 95 || r.bestScore - r.runnerUpScore < 10, `${r.ink} not named though confident`).toBe(true);
      expect(r.calls).toBeLessThanOrEqual(3);
    }
    const named = rows.filter((r) => r.named).length;
    console.log(`Named ${named} of ${rows.length} (${((100 * named) / rows.length).toFixed(1)}%), every one right.`);
    // The spike's medium coverage at shortlist 3 was 88.2%; this sample of 24 is held to at least half.
    expect(named).toBeGreaterThanOrEqual(rows.length / 2);
    // Fixed examples, one item from each module (FIXED).
    for (const f of FIXED) {
      const at = `${f.lesson} "${f.text}": ink of ${f.ink}`;
      const r = await recognizeOne(page, itemOf(f), f.ink);
      expect(r.inScope, `${at} is a word of the item's lesson scope and not one of its targets`).toBe(true);
      expect(r.missScore, `${at} misses the item's targets`).toBeLessThan(60);
      expect(r.named, `${at} (${r.best})`).toBe(f.ink);
    }
  });

  test('ink of a word removed from the scope names nothing', () => {
    const wrong = rows.filter((r) => r.outNamed !== null);
    console.log(
      `Out of scope: ${wrong.length} of ${rows.length} named (${wrong.map((r) => `${r.ink} as ${r.outNamed}`).join(', ') || 'none'}).`,
    );
    expect(wrong).toEqual([]);
  });

  test('with exclude, the missed target is never named, even when its own ink is written', async () => {
    const res = await page.evaluate(
      async ({ list, PAD }) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const q = (window as any).__qalam;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const synth = (window as any).__ink.synth as (t: string, seed: number) => unknown[];
        const layout = q.layoutLine(PAD.w, PAD.h, 'باب', q.arabic);
        const hash = (t: string) => [...t].reduce((a, c) => (a * 31 + c.codePointAt(0)!) % 2147483647, 7);
        const out = [];
        for (const it of list) {
          // Ink of the item's first word, twice: the sample's seed, and a seed whose first draws squeeze
          // and slant the word to the edge of the medium level.
          const t = it.exclude[0];
          for (const seed of [hash(t), 99]) {
            const strokes = synth(t, seed);
            const own = q.scoreWriting({
              strokes,
              text: t,
              layout: q.layoutLine(PAD.w, PAD.h, t, q.arabic),
              script: q.arabic,
              mode: 'recall',
              passScore: 60,
            });
            const base = { strokes, targets: it.targets, layout, mode: 'recall', passScore: 60 };
            const kept = await q.recognizeMiss({ ...base, exclude: it.exclude }).result;
            const open = await q.recognizeMiss({ ...base, exclude: [] }).result;
            out.push({ t, seed, own: own?.score ?? 0, kept: kept.word, keptShortlist: kept.shortlist, open: open.word });
          }
        }
        return out;
      },
      { list, PAD },
    );
    console.table(res);
    for (const r of res) {
      expect(r.kept, `${r.t} is excluded`).not.toBe(r.t);
      expect(r.keptShortlist, `${r.t} is never even scored`).not.toContain(r.t);
    }
    // Without the exclusion the same inks are mostly named as themselves: the exclusion is what keeps them out.
    expect(res.filter((r) => r.open === r.t).length).toBeGreaterThanOrEqual(res.length / 2);
    // The ink of a word out of scope can still read as a word in scope (TO-28: 2.1% at medium). Reported, not hidden.
    const other = res.filter((r) => r.kept !== null);
    console.log(
      `Ink of an excluded target named as another word: ${other.length} of ${res.length}${other.map((r) => `, ${r.t} (seed ${r.seed}, ${r.own} against itself) as ${r.kept}`).join('')}.`,
    );
  });

  test('a run takes under 250 ms at lesson scope with a shortlist of 3, models built beforehand', () => {
    const cpuMs = rows.map((r) => r.cpuMs);
    const wall = rows.map((r) => r.wallMs);
    const step = rows.map((r) => r.maxStepMs);
    console.log(
      `Per run, ${rows.length} runs, lesson scopes of ${Math.min(...rows.map((r) => r.size))} to ${Math.max(...rows.map((r) => r.size))} words, load average ${loadavg()[0].toFixed(2)} on ${cpus().length} CPUs.`,
    );
    console.log(`CPU: ${ms(cpuMs)} ms. Wall: ${ms(wall)} ms. Longest step (wall): ${ms(step)} ms.`);
    for (const r of rows) {
      expect(r.built, 'models were built in idle time').toBe(0);
      expect(r.steps).toBe(r.calls + 1);
      expect(r.cpuMs, `${r.lesson} ${r.ink}`).toBeLessThan(250);
    }
  });

  test('the runner yields between scorer calls, cancels on pen down, and never accepts', async () => {
    const res = await page.evaluate(
      async ({ it, PAD }) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const q = (window as any).__qalam;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const synth = (window as any).__ink.synth as (t: string, seed: number) => unknown[];
        const layout = q.layoutLine(PAD.w, PAD.h, 'باب', q.arabic);
        const w = q.scopeFor(it.targets).lesson.find((x: string) => !it.exclude.includes(x));
        const input = { strokes: synth(w, 5), targets: it.targets, exclude: it.exclude, layout, mode: 'recall', passScore: 60 };
        // The real scorer and model cache, with each call logged against the macrotask it ran in.
        const log: string[] = [];
        let task = 0;
        const real = q.missDeps(input);
        const deps = {
          ...real,
          score: (s: unknown, t: string) => (log.push(`${task} ${t}`), real.score(s, t)),
          yieldNow: () =>
            new Promise<void>((ok) =>
              setTimeout(() => {
                task++;
                ok();
              }, 0),
            ),
        };
        // Another macrotask the page queues meanwhile (a pen event, a frame): it must get in between.
        const other: number[] = [];
        const probe = setInterval(() => other.push(task), 0);
        const r = await q.recognizeMiss(input, { deps }).result;
        clearInterval(probe);
        // Pen down after the first scorer call: the run stops and resolves to null.
        const log2: string[] = [];
        const deps2 = {
          ...real,
          score: (s: unknown, t: string) => {
            log2.push(t);
            if (log2.length === 1) setTimeout(() => run2.cancel(), 0);
            return real.score(s, t);
          },
        };
        const run2 = q.recognizeMiss(input, { deps: deps2 });
        const r2 = await run2.result;
        await new Promise((ok) => setTimeout(ok, 300));
        // recognize() itself, with an AbortController the pad would abort on pen down.
        const log3: string[] = [];
        const pen = new AbortController();
        const deps3 = {
          ...real,
          score: (s: unknown, t: string) => {
            log3.push(t);
            if (log3.length === 1) setTimeout(() => pen.abort(), 0);
            return real.score(s, t);
          },
        };
        const r3 = await q.recognize(input.strokes, q.scopeFor(it.targets), it.exclude, deps3, q.RECOGNIZE, pen.signal);
        return { w, log, other, keys: Object.keys(r).sort(), word: r.word, calls: r.calls, r2, log2, r3, log3 };
      },
      { it: list[3], PAD },
    );
    // One scorer call per macrotask.
    const tasks = res.log.map((l) => l.split(' ')[0]);
    expect(tasks).toHaveLength(3);
    expect(new Set(tasks).size).toBe(3);
    // Other work ran while the run was going.
    expect(res.other.some((t) => t > 0 && t < Number(tasks.at(-1)))).toBe(true);
    // Cancelled after the first call: no second call, no naming.
    expect(res.r2).toBeNull();
    expect(res.log2).toHaveLength(1);
    expect(res.r3).toBeNull();
    expect(res.log3).toHaveLength(1);
    // The result only names: no score is set, nothing is accepted.
    expect(res.keys).toEqual(
      ['best', 'built', 'busyMs', 'calls', 'margin', 'maxStepMs', 'runnerUp', 'scope', 'shortlist', 'steps', 'wallMs', 'word'].sort(),
    );
  });

  test('the explain row names the written word only when the recognizer is confident', async () => {
    // A course word and a letter the recognizer names, and an ink it is not sure of, each on an item
    // found by its lesson and Arabic text (TO-47).
    const cases = [
      { it: itemOf(FIXED[1]), ink: 'باب' },
      { it: itemOf({ lesson: 'ab-u3', text: 'حبيب' }), ink: 'ح' },
      { it: itemOf({ lesson: 'm1-l5', text: 'هذا' }), ink: 'ليلى' },
    ];
    const named: (string | null)[] = [];
    for (const c of cases) named.push((await recognizeOne(page, c.it, c.ink)).named);
    expect(named).toEqual(['باب', 'ح', null]);
    const [word] = cases;
    const res = await page.evaluate(
      ({ cases }) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const q = (window as any).__qalam;
        return cases.map(({ ex, target, wrote }) => {
          const result = { score: 30, precision: 0, recall: 0, refToInk: null, missed: [], hints: [], confusedWith: null, dots: null };
          // A sentence's first word is word 0; a single word item has none.
          const word = target === ex.text ? undefined : 0;
          return q.explainText(q.explain(ex, { kind: 'write', result, target: { text: target }, word, wrote }, q.arabic)) as string;
        });
      },
      {
        cases: cases
          .map((c, i) => ({ ex: c.it.ex, target: c.it.exclude[0], wrote: named[i] }))
          .concat(
            // Even if a caller passed the missed target itself, the row is not shown.
            [{ ex: word.it.ex, target: word.it.exclude[0], wrote: word.it.exclude[0] }],
          ),
      },
    );
    console.log(res.join('\n'));
    expect(res[0]).toMatch(/You wrote: \S+ \(bāb\), “door”\. Why:/);
    expect(res[1]).toContain('You wrote: ح (ḥāʾ). Why:');
    expect(res[2]).not.toContain('You wrote');
    expect(res[3]).not.toContain('You wrote');
    for (const t of res) expect(t).not.toMatch(/[—–!]/);
  });

  test('letters: ranking without the look-alike check names the same letters, in under 250 ms', async () => {
    test.setTimeout(3 * 60_000);
    const letters = [
      ...new Set(
        MODULES[0].lessons.flatMap((l) =>
          Object.values(l.parts)
            .flat()
            .filter((e): e is WriteExercise => !!e && e.kind === 'write' && [...e.text].length === 1)
            .map((e) => e.text),
        ),
      ),
    ];
    await page.evaluate(
      async ({ letters, PAD }) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const w = window as any;
        const q = w.__qalam;
        const synth = w.__ink.synth as (t: string, seed: number) => unknown[];
        const hash = (t: string) => [...t].reduce((a, c) => (a * 31 + c.codePointAt(0)!) % 2147483647, 7);
        const layout = q.layoutLine(PAD.w, PAD.h, 'باب', q.arabic);
        w.__letters = [];
        for (const t of letters) {
          await q.buildModelsIdle(q.scopeFor([t]).lesson, layout, q.arabic).done;
          const input = { strokes: synth(t, hash(t)), targets: [t], exclude: [], layout, mode: 'recall', passScore: 60 };
          const ranked = q.missDeps(input);
          // The same run, scored the way acceptance scores: with the look-alike check.
          const full = {
            ...ranked,
            score: (strokes: unknown, c: string) => {
              const r = q.scoreWriting({
                strokes,
                text: c,
                layout: q.layoutLine(PAD.w, PAD.h, c, q.arabic),
                script: q.arabic,
                mode: 'recall',
                passScore: 60,
              });
              return r && { text: c, score: r.score, precision: r.precision, recall: r.recall };
            },
          };
          w.__letters.push({ t, input, deps: { ranked, full } });
        }
      },
      { letters, PAD },
    );
    const cpu = await cpuClock(page);
    const run = async (i: number, which: 'ranked' | 'full') => {
      const c0 = await cpu();
      const r = await page.evaluate(
        async ([i, which]) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const w = window as any;
          const l = w.__letters[i];
          const r = await w.__qalam.recognizeMiss(l.input, { deps: l.deps[which] }).result;
          return {
            word: r.word as string | null,
            wallMs: r.wallMs as number,
            best: `${r.best?.text} ${r.best?.score}, ${r.runnerUp?.text} ${r.runnerUp?.score}`,
          };
        },
        [i, which] as const,
      );
      return { ...r, cpuMs: (await cpu()) - c0 };
    };
    const res = [];
    for (let i = 0; i < letters.length; i++) {
      const a = await run(i, 'ranked');
      const b = await run(i, 'full');
      res.push({ t: letters[i], ranked: a.word, full: b.word, cpuMs: a.cpuMs, wallMs: a.wallMs, fullCpuMs: b.cpuMs, best: a.best });
    }
    console.table(res.map((r) => ({ ...r, cpuMs: Math.round(r.cpuMs), wallMs: Math.round(r.wallMs), fullCpuMs: Math.round(r.fullCpuMs) })));
    console.log(
      `Letters, CPU per run: ranking script ${ms(res.map((r) => r.cpuMs))} ms; with the look-alike check ${ms(res.map((r) => r.fullCpuMs))} ms. Wall, ranking script: ${ms(res.map((r) => r.wallMs))} ms.`,
    );
    expect(res.length).toBeGreaterThanOrEqual(30);
    for (const r of res) {
      expect(r.ranked, `${r.t}: same naming either way`).toBe(r.full);
      if (r.ranked !== null) expect(r.ranked).toBe(r.t);
      expect(r.cpuMs, r.t).toBeLessThan(250);
    }
    expect(res.filter((r) => r.ranked === r.t).length).toBeGreaterThanOrEqual(res.length / 2);
  });

  test('with no models built, a run builds them one per macrotask and each step stays short', async () => {
    const res = await page.evaluate(
      async ({ it, PAD }) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const q = (window as any).__qalam;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const synth = (window as any).__ink.synth as (t: string, seed: number) => unknown[];
        const layout = q.layoutLine(PAD.w, PAD.h, 'باب', q.arabic);
        q.clearWordModels();
        const scope = q.scopeFor(it.targets);
        const w = scope.lesson.find((x: string) => !it.exclude.includes(x));
        const r = await q.recognizeMiss({
          strokes: synth(w, 11),
          targets: it.targets,
          exclude: it.exclude,
          layout,
          mode: 'recall',
          passScore: 60,
        }).result;
        return {
          size: scope.lesson.length,
          excluded: it.exclude.length,
          built: r.built,
          steps: r.steps,
          calls: r.calls,
          wallMs: r.wallMs,
          maxStepMs: r.maxStepMs,
        };
      },
      { it: list[4], PAD },
    );
    console.log(
      `Cold run: ${res.size} words in scope, ${res.built} models built during the run, ${res.steps} steps, wall ${res.wallMs.toFixed(0)} ms, longest step ${res.maxStepMs.toFixed(0)} ms.`,
    );
    expect(res.built).toBe(res.size - res.excluded);
    // One model or one scorer call per step: the pen waits at most for one of them.
    expect(res.steps).toBe(res.built + res.calls + 1);
  });

  test('makes no network request: everything is read from the page itself', () => {
    expect(requests.length).toBeGreaterThan(0);
    expect(requests.filter((u) => !/^(file|data|blob):/.test(u))).toEqual([]);
  });
});

/**
 * R-104 concern 1 (TO-47 IV&V F-1): the known false naming, pinned as a known failure. The medium ink
 * of ألعب on ak1-c6 "هما طالبان", with ألعب taken out of the lesson scope, is named أحب (96 against
 * أدرس 59), and the scorer would accept it as أحب (96). The test states what should happen; it fails
 * today, so it is marked test.fail. TO-42A item B measured the wrong-word false accepts and shipped no
 * gate: gate G1 met R-99's bar and was held for the PM, and R-113 adopts it for single-word pads in
 * TO-42C. G1 does not fix this case (R-113 keeps it open), so it stays a known failure until a fix
 * lands; then test.fail comes off and it passes.
 */
test('R-104 known failure: ink of ألعب, out of scope, is neither named nor accepted as أحب', async ({ page }) => {
  test.fail(true, 'R-104: ألعب ink is named and accepted as أحب until a wrong-word fix lands (R-113 keeps it open)');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 960 });
  await open(page);
  await installInk(page);
  const it = itemOf({ lesson: 'ak1-c6', text: 'هما طالبان' });
  const r = await page.evaluate(
    async ({ it, PAD }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const q = (window as any).__qalam;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const synth = (window as any).__ink.synth as (t: string, seed: number) => unknown[];
      const hash = (t: string) => [...t].reduce((a, c) => (a * 31 + c.codePointAt(0)!) % 2147483647, 7);
      const layout = q.layoutLine(PAD.w, PAD.h, 'باب', q.arabic);
      const scope = q.scopeFor(it.targets);
      const strokes = synth('ألعب', hash('ألعب'));
      const out = { ...scope, lesson: (scope.lesson as string[]).filter((x) => x !== 'ألعب') };
      const named = await q.recognizeMiss({
        strokes,
        targets: it.targets,
        exclude: it.exclude,
        layout,
        mode: 'recall',
        passScore: 60,
        scope: out,
      }).result;
      const asAhibb = q.scoreWriting({
        strokes,
        text: 'أحب',
        layout: q.layoutLine(PAD.w, PAD.h, 'أحب', q.arabic),
        script: q.arabic,
        mode: 'recall',
        passScore: 60,
      });
      return { named: named?.word ?? null, score: asAhibb?.score ?? 0 };
    },
    { it: { targets: it.targets, exclude: it.exclude }, PAD },
  );
  expect(r.named).not.toBe('أحب');
  expect(r.score).toBeLessThan(60);
});
