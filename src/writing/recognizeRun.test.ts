import { describe, expect, it } from 'vitest';
import type { Stroke } from '../ink/types';
import { normaliseOutline, RECOGNIZE, type RecognizeDeps, type WordModel } from './recognize';
import { arabic } from '../script/arabic';
import { rankingScript, recognizeMiss, type MissInput, type Next } from './recognizeRun';

const line = (x0: number, y0: number, x1: number, y1: number, n = 20): Stroke['points'] =>
  Array.from({ length: n }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / (n - 1), y: y0 + ((y1 - y0) * i) / (n - 1), p: 0.5, t: i * 4 }));
const ink: Stroke[] = [{ id: 1, kind: 'pen', points: line(0, 0, 0, 120) }];

const shapes: Record<string, [number, number][]> = {
  tall: [
    [0, 0],
    [0, 100],
  ],
  flat: [
    [0, 0],
    [100, 0],
  ],
  vee: [
    [0, 0],
    [50, 100],
    [100, 0],
  ],
  wide: [
    [0, 0],
    [300, 10],
  ],
};
const lastIndex = <T>(xs: T[], f: (x: T) => boolean) => xs.map(f).lastIndexOf(true);
const model = (t: string): WordModel => ({ text: t, dots: 0, ...normaliseOutline([shapes[t]])! });

/** A scheduler that only runs a task when the test says so: one macrotask at a time. */
function queue() {
  const tasks: (() => void)[] = [];
  const next: Next = (fn) => {
    tasks.push(fn);
    return () => {
      const i = tasks.indexOf(fn);
      if (i >= 0) tasks.splice(i, 1);
    };
  };
  return { tasks, next, run: () => tasks.shift()?.() };
}

/** Fake scorer and model cache; `log` records every call in order, with the task it ran in. */
function fakeDeps(scores: Record<string, number>, built: Set<string>) {
  const log: string[] = [];
  let task = 0;
  const deps: RecognizeDeps = {
    has: (t) => built.has(t),
    model: (t) => {
      log.push(`${task} model ${t}`);
      built.add(t);
      return model(t);
    },
    score: (_, t) => {
      log.push(`${task} score ${t}`);
      return { text: t, score: scores[t] ?? 0, precision: 0.9, recall: 0.9 };
    },
  };
  return { deps, log, tick: () => task++ };
}

const input = (over: Partial<MissInput> = {}): MissInput => ({
  strokes: ink,
  targets: ['flat'],
  exclude: ['flat'],
  layout: { w: 1100, h: 480, fontSize: 200, baseline: 300, centerX: 530, ascender: 150, descender: 380, body: 250, marginX: 1060 },
  mode: 'recall',
  passScore: 60,
  scope: { lesson: ['flat', 'tall', 'vee', 'wide'], module: [], course: [] },
  ...over,
});

describe('rankingScript', () => {
  it('is the same script without the look-alike letter check, made once', () => {
    const r = rankingScript(arabic);
    expect(r.confusables).toEqual([]);
    expect(arabic.confusables.length).toBeGreaterThan(0);
    expect({ ...r, confusables: arabic.confusables }).toEqual(arabic);
    expect(rankingScript(arabic)).toBe(r);
  });
});

describe('recognizeMiss', () => {
  it('makes one scorer call per macrotask and resolves to the naming', async () => {
    const q = queue();
    const f = fakeDeps({ tall: 97, vee: 70, wide: 40 }, new Set(['flat', 'tall', 'vee', 'wide']));
    const run = recognizeMiss(input(), { deps: f.deps, next: (fn) => q.next(() => (f.tick(), fn())) });
    // Nothing runs inside the call itself.
    expect(f.log).toEqual([]);
    let tasks = 0;
    while (q.tasks.length) {
      q.run();
      tasks++;
    }
    const r = (await run.result)!;
    expect(r).toMatchObject({ word: 'tall', scope: 'lesson', calls: 3, steps: tasks, built: 0 });
    // Each scorer call in its own task: no two share a task number.
    const scoreTasks = f.log.filter((l) => l.includes('score')).map((l) => l.split(' ')[0]);
    expect(new Set(scoreTasks).size).toBe(3);
    expect(tasks).toBe(4);
  });

  it('builds a word model it does not have one per macrotask, before the prefilter', async () => {
    const q = queue();
    const f = fakeDeps({ tall: 97 }, new Set(['flat']));
    const run = recognizeMiss(input(), { deps: f.deps, next: (fn) => q.next(() => (f.tick(), fn())) });
    while (q.tasks.length) q.run();
    const r = (await run.result)!;
    expect(r.built).toBe(3);
    const perTask = new Map<string, string[]>();
    for (const l of f.log) perTask.set(l.split(' ')[0], [...(perTask.get(l.split(' ')[0]) ?? []), l.split(' ').slice(1).join(' ')]);
    for (const calls of perTask.values()) expect(calls.length).toBe(1);
    expect(f.log.filter((l) => l.includes('model')).length).toBe(3);
    // Models first, then the scorer.
    expect(f.log.findIndex((l) => l.includes('score'))).toBeGreaterThan(lastIndex(f.log, (l) => l.includes('model')));
  });

  it('cancels on pen down: no further scorer call, and resolves to null', async () => {
    const q = queue();
    const f = fakeDeps({ tall: 97, vee: 70 }, new Set(['flat', 'tall', 'vee', 'wide']));
    const run = recognizeMiss(input(), { deps: f.deps, next: q.next });
    q.run(); // prefilter
    q.run(); // first scorer call
    expect(f.log.filter((l) => l.includes('score'))).toHaveLength(1);
    run.cancel();
    expect(q.tasks).toHaveLength(0);
    while (q.tasks.length) q.run();
    expect(await run.result).toBeNull();
    expect(f.log.filter((l) => l.includes('score'))).toHaveLength(1);
    run.cancel(); // twice is harmless
  });

  it('a cancel before the first step scores nothing', async () => {
    const q = queue();
    const f = fakeDeps({ tall: 97 }, new Set());
    const run = recognizeMiss(input(), { deps: f.deps, next: q.next });
    run.cancel();
    expect(await run.result).toBeNull();
    expect(f.log).toEqual([]);
  });

  it('never accepts: the missed targets are never scored or named, and the result only names', async () => {
    const f = fakeDeps({ flat: 100, tall: 96, vee: 60 }, new Set(['flat', 'tall', 'vee', 'wide']));
    const r = (await recognizeMiss(input({ exclude: ['flat', 'tall'] }), { deps: f.deps }).result)!;
    expect(f.log.some((l) => l.endsWith(' flat') || l.endsWith(' tall'))).toBe(false);
    expect(r.word).toBeNull();
    expect(Object.keys(r).sort()).toEqual(
      ['best', 'built', 'busyMs', 'calls', 'margin', 'maxStepMs', 'runnerUp', 'scope', 'shortlist', 'steps', 'wallMs', 'word'].sort(),
    );
  });

  it('yields to other macrotasks with the real setTimeout', async () => {
    const order: string[] = [];
    const deps: RecognizeDeps = {
      model,
      score: (_, t) => {
        order.push(`score ${t}`);
        return { text: t, score: t === 'tall' ? 99 : 50, precision: 0.9, recall: 0.9 };
      },
    };
    const run = recognizeMiss(input({ exclude: [] }), { deps });
    // Something else the page wants to do, queued after the run started: a pen event, a frame.
    const probe = () =>
      new Promise<void>((r) =>
        setTimeout(() => {
          order.push('other');
          r();
        }, 0),
      );
    await Promise.all([probe().then(probe).then(probe).then(probe), run.result]);
    const r = (await run.result)!;
    expect(r.word).toBe('tall');
    // The other work ran between the scorer calls, not after all of them.
    const first = order.indexOf('other');
    expect(first).toBeLessThan(lastIndex(order, (x) => x.startsWith('score')));
    expect(order.filter((x) => x.startsWith('score'))).toHaveLength(RECOGNIZE.size);
  });

  it('a step that throws ends the run with no naming', async () => {
    const deps: RecognizeDeps = {
      model,
      score: () => {
        throw new Error('no canvas');
      },
    };
    const err = console.error;
    console.error = () => {};
    try {
      expect(await recognizeMiss(input(), { deps }).result).toBeNull();
    } finally {
      console.error = err;
    }
  });
});
