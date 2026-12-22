import { describe, expect, it } from 'vitest';
import type { Stroke } from '../ink/types';
import { arabic } from '../script/arabic';
import {
  bodyDepthEm,
  EXTRA_LETTERS_MARGIN,
  padGate,
  pairSideAgrees,
  PAD_GATE_BUDGET,
  STEP_MARGIN,
  type PadGateDeps,
  type PadGateInput,
} from './padGate';
import { normaliseOutline, RECOGNIZE, type RecognizePolicy, type WordModel } from './recognize';

const line = (x0: number, y0: number, x1: number, y1: number, n = 20): Stroke['points'] =>
  Array.from({ length: n }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / (n - 1), y: y0 + ((y1 - y0) * i) / (n - 1), p: 0.5, t: i * 4 }));
/** Ink of a tall stroke: the prefilter ranks "tall" first, then "vee", "wide" and "flat". */
const ink: Stroke[] = [{ id: 1, kind: 'pen', points: line(0, 0, 0, 120) }];

const shapes: Record<string, [number, number][]> = {
  tall: [
    [0, 0],
    [0, 100],
  ],
  vee: [
    [0, 0],
    [50, 100],
    [100, 0],
  ],
  flat: [
    [0, 0],
    [100, 0],
  ],
  wide: [
    [0, 0],
    [300, 10],
  ],
};
const model = (t: string): WordModel => ({ text: t, dots: 0, ...normaliseOutline([shapes[t]])! });

/**
 * A fake clock, timers, yield, models and scorer, run as the page runs them: a scorer call or a model
 * build takes the ms given for its word and lets no timer in; timers that are due fire between tasks,
 * at a yield (which takes 1 ms). `log` records every step in order.
 */
function env(o: { scores: Record<string, number>; cost?: Record<string, number>; built?: string[]; buildMs?: number; stuck?: boolean }) {
  let t = 1000;
  const timers: { at: number; fn: () => void; live: boolean }[] = [];
  const built = new Set(o.built ?? Object.keys(shapes));
  const log: string[] = [];
  /** Between tasks: every timer due by now fires. */
  const fire = () => {
    for (const x of timers)
      if (x.live && x.at <= t) {
        x.live = false;
        log.push(`timer at ${x.at - 1000}`);
        x.fn();
      }
  };
  const deps: PadGateDeps = {
    now: () => t,
    after: (fn, ms) => {
      const x = { at: t + ms, fn, live: true };
      timers.push(x);
      return () => (x.live = false);
    },
    yieldNow: async () => {
      log.push('yield');
      fire();
      // A stuck yield: the page is busy elsewhere; the clock runs on to the next timer, which fires.
      if (o.stuck) {
        t = Math.min(...timers.filter((x) => x.live).map((x) => x.at));
        fire();
        return new Promise<void>(() => {});
      }
      t += 1;
      fire();
    },
    has: (w) => built.has(w),
    model: (w) => {
      if (!built.has(w)) {
        log.push(`model ${w}`);
        t += o.buildMs ?? 30;
        built.add(w);
      }
      return model(w);
    },
    score: (_, w) => {
      log.push(`score ${w}`);
      t += o.cost?.[w] ?? 50;
      return { text: w, score: o.scores[w] ?? 0, precision: 0.9, recall: 0.9 };
    },
  };
  return { deps, log, now: () => t };
}

const policy: RecognizePolicy = { ...RECOGNIZE, size: 3 };
const input = (over: Partial<PadGateInput> = {}): PadGateInput => ({
  strokes: ink,
  accepted: ['vee'],
  target: 'vee',
  score: 80,
  precision: 0.9,
  recall: 0.9,
  acceptedAt: 1000,
  scoreMs: 50,
  scope: ['vee', 'tall', 'flat', 'wide'],
  policy,
  ...over,
});

describe('padGate (G1 on a single word pad, R-113)', () => {
  it('holds the budget R-113 sets: 400 ms', () => {
    expect(PAD_GATE_BUDGET).toBe(400);
  });

  it('refuses when the recognizer names another course word at 95 with a margin of 10', async () => {
    const e = env({ scores: { tall: 99, wide: 20 } });
    const r = (await padGate(input(), e.deps).result)!;
    expect(r).toMatchObject({ outcome: 'refused', word: 'tall', late: null });
    expect(r.shortlist).toEqual(['tall', 'vee', 'wide']);
    // The target is compared by its accept score: it is never scored again.
    expect(e.log.filter((l) => l.startsWith('score'))).toEqual(['score tall', 'score wide']);
    expect(r.calls).toBe(2);
    expect(r.runnerUp).toMatchObject({ text: 'vee', score: 80 });
  });

  it('passes when the best word is the target, or not confident, or one of the item’s accepted answers', async () => {
    expect((await padGate(input(), env({ scores: { tall: 94, wide: 20 } }).deps).result)!.outcome).toBe('passed');
    // A margin of 9 over the target names nothing.
    expect((await padGate(input({ score: 89 }), env({ scores: { tall: 98, wide: 20 } }).deps).result)!.outcome).toBe('passed');
    expect(await padGate(input({ accepted: ['vee', 'tall'] }), env({ scores: { tall: 99 } }).deps).result).toMatchObject({
      outcome: 'passed',
      word: 'tall',
    });
  });

  it('is TO-42A item B’s G1 when the target is not on the shortlist: the shortlist alone decides', async () => {
    // flat is ranked last, off a shortlist of 3: tall 99 is named over vee 70 and wide 30.
    const e = env({ scores: { tall: 99, vee: 70, wide: 30 } });
    const r = (await padGate(input({ target: 'flat', accepted: ['flat'], score: 93 }), e.deps).result)!;
    expect(r).toMatchObject({ outcome: 'refused', word: 'tall' });
    expect(r.shortlist).not.toContain('flat');
    expect(r.calls).toBe(3);
  });

  it('F-1 (R-135): never names a word at or under the target’s own accept score, the target off the shortlist or not', async () => {
    // flat is off the shortlist (tall, vee, wide): tall clears vee by 26, but the target itself scored 97.
    const e = env({ scores: { tall: 96, vee: 70, wide: 30 } });
    const r = (await padGate(input({ target: 'flat', accepted: ['flat'], score: 97 }), e.deps).result)!;
    expect(r).toMatchObject({ outcome: 'passed', word: null, held: 'target' });
    expect(r.best).toMatchObject({ text: 'tall', score: 96 });
    // Equal is not above.
    expect(
      (await padGate(input({ target: 'flat', accepted: ['flat'], score: 96 }), env({ scores: { tall: 96, vee: 70, wide: 30 } }).deps)
        .result)!,
    ).toMatchObject({
      outcome: 'passed',
      held: 'target',
    });
    // Above it, the shortlist names it as before.
    expect(
      (await padGate(input({ target: 'flat', accepted: ['flat'], score: 95 }), env({ scores: { tall: 96, vee: 70, wide: 30 } }).deps)
        .result)!,
    ).toMatchObject({
      outcome: 'refused',
      word: 'tall',
      held: null,
    });
    // A target that scored 100 cannot be beaten: graded at once, on the shortlist or not.
    const sure = env({ scores: { tall: 100 } });
    expect((await padGate(input({ target: 'flat', accepted: ['flat'], score: 100 }), sure.deps).result)!).toMatchObject({
      outcome: 'sure',
      calls: 0,
    });
    expect(sure.log).toEqual([]);
  });

  it('F-2 (R-135): a baseline pair letter is named for the other only from its own side of the line', async () => {
    const pairs = arabic.baselinePairs;
    expect(pairs.pairs).toEqual([
      ['ر', 'د'],
      ['ز', 'ذ'],
    ]);
    // ز written below the line is never named ذ; ذ on the line is.
    expect(pairSideAgrees('ز', 'ذ', { depthEm: 0.16, pairs })).toBe(false);
    expect(pairSideAgrees('ز', 'ذ', { depthEm: -0.04, pairs })).toBe(true);
    // د on the line is never named ر; ر below it is.
    expect(pairSideAgrees('د', 'ر', { depthEm: -0.04, pairs })).toBe(false);
    expect(pairSideAgrees('د', 'ر', { depthEm: 0.16, pairs })).toBe(true);
    // Not a pair (ز and ر differ in their dot): no check.
    expect(pairSideAgrees('ز', 'ر', { depthEm: 0.16, pairs })).toBe(true);
    // Through the gate: vee and tall made a pair, vee "below", tall "on".
    const veePairs = { pairs: [['vee', 'tall']] as [string, string][], depthEm: 0.085 };
    const at = (depthEm: number) =>
      padGate(input({ baseline: { depthEm, pairs: veePairs } }), env({ scores: { tall: 99, wide: 20 } }).deps).result;
    expect(await at(0.2)).toMatchObject({ outcome: 'passed', word: null, held: 'pair' });
    expect(await at(0)).toMatchObject({ outcome: 'refused', word: 'tall', held: null });
  });

  it('measures how far the body reaches below the baseline in ems, dots left out', () => {
    const body: Stroke = { id: 1, kind: 'pen', points: line(100, 100, 0, 220) };
    const dot: Stroke = { id: 2, kind: 'pen', points: line(50, 260, 52, 262, 3) };
    // Baseline at 200, em 100: the body ends at 220, 0.2 em below; the low dot does not count.
    expect(bodyDepthEm([body, dot], 200, 100)).toBeCloseTo(0.2);
    expect(bodyDepthEm([body], 240, 100)).toBeCloseTo(-0.2);
  });

  it('O-2: names the target with letters after it at a margin of 6, and no other word at less than 10', async () => {
    expect(EXTRA_LETTERS_MARGIN).toBe(6);
    // "veex" is the target vee with a letter after it; it takes tall's place in the shapes.
    shapes.veex = shapes.tall;
    try {
      const scope = ['vee', 'veex', 'flat', 'wide'];
      const at = (scores: Record<string, number>, over: Partial<PadGateInput> = {}) =>
        padGate(input({ scope, score: 88, ...over }), env({ scores, built: Object.keys(shapes) }).deps).result;
      expect(await at({ veex: 96, wide: 20 })).toMatchObject({ outcome: 'refused', word: 'veex', extra: true, margin: 8 });
      expect(await at({ veex: 94, wide: 20 })).toMatchObject({ outcome: 'passed', word: null });
      expect(await at({ veex: 99 }, { score: 94 })).toMatchObject({ outcome: 'passed', word: null });
      // The longer word as an accepted answer is never refused.
      expect(await at({ veex: 96 }, { accepted: ['vee', 'veex'] })).toMatchObject({ outcome: 'passed', word: 'veex' });
      // Off: G1's margin alone.
      expect(await at({ veex: 96, wide: 20 }, { extraMargin: null })).toMatchObject({ outcome: 'passed', word: null, extra: false });
      // With a longer word in scope, the target needs over 94 to be sure; without one, over 90.
      expect(await at({ veex: 100 }, { score: 93 })).toMatchObject({ outcome: 'refused' });
      expect(await at({ veex: 100 }, { score: 95 })).toMatchObject({ outcome: 'sure' });
    } finally {
      delete shapes.veex;
    }
  });

  it('grades at once, with no scorer call or yield, when nothing can be named over the target', async () => {
    const e = env({ scores: { tall: 100 } });
    const r = (await padGate(input({ score: 91 }), e.deps).result)!;
    expect(r).toMatchObject({ outcome: 'sure', calls: 0, built: 0, waitMs: 0 });
    expect(e.log).toEqual([]);
    // At 90 a word at 100 could still be named: the shortlist is scored.
    expect((await padGate(input({ score: 90 }), env({ scores: { tall: 100 } }).deps).result)!.outcome).toBe('refused');
  });

  it('never starts a step that would end past the budget: the scorer’s grade stands, by the deadline', async () => {
    // Each call takes 300 ms. The first fits (300 x 1.25 from 1 ms); after it, at 301 ms, the second cannot.
    const e = env({ scores: { tall: 99, wide: 20 }, cost: { tall: 300, wide: 300 } });
    const r = (await padGate(input({ scoreMs: 300 }), e.deps).result)!;
    expect(r).toMatchObject({ outcome: 'late', late: 'step', word: null });
    expect(r.waitMs).toBeLessThanOrEqual(PAD_GATE_BUDGET);
    expect(e.log.filter((l) => l.startsWith('score'))).toEqual(['score tall']);
  });

  it('a slow call that would not fit is not started even once', async () => {
    const e = env({ scores: { tall: 99 }, cost: { tall: 500 } });
    const r = (await padGate(input({ scoreMs: 400 / STEP_MARGIN + 1 }), e.deps).result)!;
    expect(r).toMatchObject({ outcome: 'late', late: 'step', calls: 0, waitMs: 0 });
  });

  it('does not use an answer that came past the deadline', async () => {
    // Expected to take 50 ms, the last call takes 450: the recognizer names tall at 503 ms, too late.
    const e = env({ scores: { tall: 99, wide: 20 }, cost: { wide: 450 } });
    const r = (await padGate(input(), e.deps).result)!;
    expect(r).toMatchObject({ outcome: 'late', late: 'overrun', word: 'tall' });
    expect(r.waitMs).toBe(502);
    // The timer is stopped with the decision: it never fires after it.
    await new Promise((ok) => setTimeout(ok, 0));
    expect(e.log).not.toContain('timer at 400');
  });

  it('ends at the deadline when a step waits its turn too long (the timer)', async () => {
    const e = env({ scores: { tall: 99 }, stuck: true });
    const r = (await padGate(input(), e.deps).result)!;
    expect(r).toMatchObject({ outcome: 'late', late: 'timer' });
    expect(e.log).toContain('timer at 400');
    expect(r.waitMs).toBe(400);
  });

  it('builds missing models one per step, and gives up at once when they would not fit', async () => {
    const some = env({ scores: { tall: 99, wide: 20 }, built: ['vee', 'flat', 'wide'], buildMs: 40 });
    const r = (await padGate(input({ buildMs: 40 }), some.deps).result)!;
    expect(r).toMatchObject({ outcome: 'refused', built: 1 });
    expect(some.log.slice(0, 2)).toEqual(['yield', 'model tall']);
    // Four models at 120 ms each and two calls cannot fit in 400 ms: nothing is built or scored.
    const none = env({ scores: { tall: 99 }, built: [], buildMs: 120 });
    const r2 = (await padGate(input({ buildMs: 120 }), none.deps).result)!;
    expect(r2).toMatchObject({ outcome: 'late', late: 'models', built: 0, calls: 0, waitMs: 0 });
    expect(none.log).toEqual([]);
  });

  it('a cancel (the item closed) resolves to null and makes no further call', async () => {
    const e = env({ scores: { tall: 99, wide: 20 } });
    const run = padGate(input(), e.deps);
    run.cancel();
    expect(await run.result).toBeNull();
    await new Promise((r) => setTimeout(r, 0));
    expect(e.log.filter((l) => l.startsWith('score'))).toHaveLength(0);
  });

  it('a step that throws ends the wait with the scorer’s grade', async () => {
    const e = env({ scores: {} });
    const deps = {
      ...e.deps,
      score: () => {
        throw new Error('boom');
      },
    };
    const err = console.error;
    console.error = () => {};
    try {
      expect((await padGate(input(), deps).result)!).toMatchObject({ outcome: 'late', late: 'error' });
    } finally {
      console.error = err;
    }
  });

  it('only names: the result holds no score and accepts nothing', async () => {
    const r = (await padGate(input(), env({ scores: { tall: 99 } }).deps).result)!;
    expect(Object.keys(r).sort()).toEqual(
      ['best', 'built', 'calls', 'extra', 'held', 'late', 'margin', 'outcome', 'runnerUp', 'shortlist', 'waitMs', 'word'].sort(),
    );
  });
});
