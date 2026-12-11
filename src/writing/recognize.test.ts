import { describe, expect, it } from 'vitest';
import { MODULES } from '../course';
import { asMode, drillPool, writablesOf } from '../course/drills';
import { nextSlot, startKeep } from '../course/keep';
import type { Progress } from '../course/progress';
import { todaySet } from '../course/today';
import { written } from '../course/vocab';
import type { Exercise, WriteExercise } from '../exercises/types';
import type { Stroke } from '../ink/types';
import {
  courseIndex,
  inkShape,
  nameWord,
  normaliseOutline,
  rankScope,
  RECOGNIZE,
  DEFAULT_SHORTLIST,
  recognize,
  scopeFor,
  type RecognizeDeps,
  type RecognizePolicy,
  type Scored,
  type WordModel,
} from './recognize';
import { splitWords } from './sentence';

// Lifted from the TO-28 prototype's tests (tests/spike/proto/recognize.test.ts), then extended.

const line = (x0: number, y0: number, x1: number, y1: number, n = 20): Stroke['points'] =>
  Array.from({ length: n }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / (n - 1), y: y0 + ((y1 - y0) * i) / (n - 1), p: 0.5, t: i * 4 }));
const stroke = (id: number, points: Stroke['points']): Stroke => ({ id, kind: 'pen', points });
const tap = (id: number, x: number, y: number): Stroke => stroke(id, [{ x, y, p: 0.5, t: 0 }]);

const model = (text: string, paths: [number, number][][], dots: number): WordModel => ({ text, dots, ...normaliseOutline(paths)! });

const flat = model(
  'flat',
  [
    [
      [0, 0],
      [100, 0],
    ],
  ],
  0,
);
const tall = model(
  'tall',
  [
    [
      [0, 0],
      [0, 100],
    ],
  ],
  0,
);
const vee = model(
  'vee',
  [
    [
      [0, 0],
      [50, 100],
      [100, 0],
    ],
  ],
  0,
);

describe('RECOGNIZE', () => {
  it('holds the TO-28 recommended values: lesson scope, shortlist 3, minScore 95, minMargin 10', () => {
    expect(RECOGNIZE).toEqual({ scopes: ['lesson'], size: 3, aspectWeight: 0.12, dotWeight: 0.06, minScore: 95, minMargin: 10 });
    expect(DEFAULT_SHORTLIST).toEqual({ size: 3, aspectWeight: 0.12, dotWeight: 0.06 });
  });
});

describe('inkShape', () => {
  it('counts small strokes as dots and keeps the rest as the body', () => {
    const s = inkShape([stroke(1, line(300, 200, 100, 200)), tap(2, 200, 230), stroke(3, line(215, 160, 205, 160, 4))]);
    expect(s!.dots).toEqual([2, 3]);
    expect(s!.aspect).toBeGreaterThan(50);
  });

  it('returns null for no ink', () => {
    expect(inkShape([])).toBeNull();
    expect(inkShape([stroke(1, [])])).toBeNull();
  });
});

describe('normaliseOutline', () => {
  it('spreads about 96 points along the paths, inside the unit box', () => {
    const n = normaliseOutline([
      [
        [10, 10],
        [210, 10],
        [210, 60],
      ],
    ])!;
    expect(n.aspect).toBeCloseTo(4);
    expect(n.outline.length / 2).toBeGreaterThanOrEqual(96);
    expect(n.outline.length / 2).toBeLessThanOrEqual(98);
    for (const v of n.outline) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1 + 1e-6);
    }
    expect(normaliseOutline([])).toBeNull();
    expect(normaliseOutline([[]])).toBeNull();
  });
});

describe('rankScope', () => {
  const dotted = { ...flat, dots: 1 };

  it('puts the word whose outline and dots match first', () => {
    const ink = inkShape([stroke(1, line(0, 0, 0, 120)), stroke(2, line(0, 0, 0, 1, 2))])!;
    expect(rankScope(ink, [dotted, vee, tall])[0].text).toBe('tall');
    const v = inkShape([stroke(1, [...line(0, 0, 60, 120), ...line(60, 120, 120, 0)])])!;
    expect(rankScope(v, [dotted, tall, vee])[0].text).toBe('vee');
  });

  it('charges each dot outside the ink range', () => {
    const ink = inkShape([stroke(1, line(300, 200, 100, 200))])!;
    const [a, b] = rankScope(ink, [dotted, flat]);
    expect(a.text).toBe('flat');
    expect(b.cost - a.cost).toBeCloseTo(RECOGNIZE.dotWeight);
  });
});

describe('nameWord', () => {
  const s = (text: string, score: number, f = 0.9): Scored => ({ text, score, precision: f, recall: f });

  it('names the best word only above the score and margin', () => {
    expect(nameWord([s('a', 92), s('b', 70)], { minScore: 75, minMargin: 10 }).word).toBe('a');
    expect(nameWord([s('a', 92), s('b', 86)], { minScore: 75, minMargin: 10 }).word).toBeNull();
    expect(nameWord([s('a', 70), s('b', 40)], { minScore: 75, minMargin: 10 }).word).toBeNull();
  });

  it('breaks a tie of capped scores on shape agreement, and a tie never names', () => {
    const n = nameWord([s('a', 59, 0.7), s('b', 59, 0.9)], { minScore: 50, minMargin: 0 });
    expect(n.best!.text).toBe('b');
    expect(nameWord([s('a', 80), s('b', 80)], { minScore: 60, minMargin: 2 }).word).toBeNull();
  });

  it('names nothing from nothing', () => {
    expect(nameWord([], { minScore: 60, minMargin: 0 })).toMatchObject({ word: null, best: null });
  });

  it('at the RECOGNIZE values: 95 with a margin of 10 names, 94 or a margin of 9 does not', () => {
    expect(nameWord([s('a', 95), s('b', 85)], RECOGNIZE)).toMatchObject({ word: 'a', margin: 10 });
    expect(nameWord([s('a', 94), s('b', 60)], RECOGNIZE).word).toBeNull();
    expect(nameWord([s('a', 99), s('b', 90)], RECOGNIZE).word).toBeNull();
    // A lone candidate has no runner-up: margin 100, so only the floor decides.
    expect(nameWord([s('a', 96)], RECOGNIZE)).toMatchObject({ word: 'a', margin: 100 });
  });
});

describe('recognize with fake deps', () => {
  const models = new Map([flat, tall, vee].map((m) => [m.text, m]));
  const ink = [stroke(1, line(0, 0, 0, 120))];
  /** Fake scorer and models; `log` records each yield and each scorer call, in order. */
  const fake = (scores: Record<string, number>) => {
    const calls: string[] = [];
    const log: string[] = [];
    const deps: RecognizeDeps = {
      model: (t) => models.get(t)!,
      score: (_, t) => {
        calls.push(t);
        log.push(`score ${t}`);
        return { text: t, score: scores[t], precision: 0.9, recall: 0.9 };
      },
      yieldNow: async () => {
        log.push('yield');
      },
    };
    return { deps, calls, log };
  };
  const policy: RecognizePolicy = {
    size: 2,
    aspectWeight: 0.12,
    dotWeight: 0.06,
    minScore: 75,
    minMargin: 10,
    scopes: ['lesson', 'course'],
  };

  it('scores only the shortlist, yields before every call, and names the confident word', async () => {
    const { deps, calls, log } = fake({ tall: 90, flat: 40, vee: 50 });
    const r = (await recognize(ink, { lesson: ['flat', 'vee', 'tall'], module: [], course: [] }, [], deps, policy))!;
    expect(r).toMatchObject({ word: 'tall', scope: 'lesson', calls: 2 });
    expect(r.shortlist[0]).toBe('tall');
    expect(calls).toEqual(r.shortlist);
    expect(log).toEqual(['yield', `score ${calls[0]}`, 'yield', `score ${calls[1]}`]);
  });

  it('never names an excluded word, never even scores it, and falls through to the next scope', async () => {
    // tall would win every scope by far if it were scored.
    const { deps, calls } = fake({ tall: 100, flat: 40, vee: 50 });
    const r = (await recognize(ink, { lesson: ['tall', 'flat'], module: [], course: ['vee', 'tall', 'flat'] }, ['tall'], deps, policy))!;
    expect(r.word).toBeNull();
    expect(r.scope).toBe('course');
    expect(r.calls).toBe(3);
    expect(calls).not.toContain('tall');
  });

  it('tries the scopes in policy order and stops at the first that names a word', async () => {
    const { deps, calls } = fake({ tall: 95, flat: 40, vee: 50 });
    const scope = { lesson: ['vee', 'flat'], module: ['tall', 'vee'], course: ['tall', 'flat', 'vee'] };
    const r = await recognize(ink, scope, [], deps, { ...policy, scopes: ['lesson', 'module', 'course'] });
    expect(r).toMatchObject({ word: 'tall', scope: 'module', calls: 4 });
    // The lesson's shortlist first (in prefilter order), then the module's: tall, nearest the ink, leads it.
    expect(calls.slice(0, 2).sort()).toEqual(['flat', 'vee']);
    expect(calls.slice(2)).toEqual(['tall', 'vee']);
    // Lesson only (the RECOGNIZE scopes): module and course are never looked at.
    const lessonOnly = fake({ tall: 95, flat: 40, vee: 50 });
    const l = await recognize(ink, scope, [], lessonOnly.deps, { ...policy, scopes: ['lesson'] });
    expect(l).toMatchObject({ word: null, scope: 'lesson', calls: 2 });
    expect(lessonOnly.calls).not.toContain('tall');
  });

  it('counts its scorer calls: at most `size` per scope, none without ink or words', async () => {
    const { deps } = fake({ tall: 60, flat: 60, vee: 60 });
    const scope = { lesson: ['flat', 'vee', 'tall', 'flat'], module: [], course: ['flat', 'tall'] };
    expect((await recognize(ink, scope, [], deps, { ...policy, size: 3 }))!.calls).toBe(5);
    expect((await recognize(ink, scope, [], deps, { ...policy, size: 1 }))!.calls).toBe(2);
    expect(await recognize([], scope, [], deps, policy)).toMatchObject({ word: null, calls: 0, scope: null });
    expect(await recognize(ink, { lesson: [], module: [], course: [] }, [], deps, policy)).toMatchObject({ word: null, calls: 0 });
  });

  it('uses RECOGNIZE when no policy is given: lesson scope, 3 calls', async () => {
    const { deps, calls } = fake({ tall: 96, flat: 40, vee: 50 });
    const r = await recognize(ink, { lesson: ['flat', 'vee', 'tall'], module: ['flat'], course: ['flat'] }, [], deps);
    expect(r).toMatchObject({ word: 'tall', scope: 'lesson', calls: 3 });
    expect(calls).toHaveLength(3);
  });

  it('a scorer that returns nothing names nothing', async () => {
    const deps: RecognizeDeps = { model: (t) => models.get(t)!, score: () => null, yieldNow: async () => {} };
    expect(await recognize(ink, { lesson: ['flat', 'tall'], module: [], course: [] }, [], deps, policy)).toMatchObject({
      word: null,
      calls: 2,
    });
  });

  it('stops before the next scorer call when the pen goes down, and resolves to null', async () => {
    const signal = { aborted: false };
    const { deps, calls } = fake({ tall: 90, flat: 40, vee: 50 });
    const counting = { ...deps, score: (st: readonly Stroke[], t: string) => ((signal.aborted = true), deps.score(st, t)) };
    expect(await recognize(ink, { lesson: ['flat', 'vee', 'tall'], module: [], course: [] }, [], counting, policy, signal)).toBeNull();
    expect(calls).toHaveLength(1);
    // Already aborted: nothing at all.
    const none = fake({ tall: 90 });
    expect(await recognize(ink, { lesson: ['tall'], module: [], course: [] }, [], none.deps, policy, { aborted: true })).toBeNull();
    expect(none.log).toEqual([]);
    // An AbortController's signal fits.
    const c = new AbortController();
    const ac = fake({ tall: 90, flat: 40, vee: 50 });
    const p = recognize(
      ink,
      { lesson: ['flat', 'vee', 'tall'], module: [], course: [] },
      [],
      { ...ac.deps, yieldNow: async () => c.abort() },
      policy,
      c.signal,
    );
    expect(await p).toBeNull();
    expect(ac.calls).toEqual([]);
  });

  it('yields before every model not yet built too, when the deps say which are built', async () => {
    const built = new Set(['flat']);
    const log: string[] = [];
    const deps: RecognizeDeps = {
      has: (t) => built.has(t),
      model: (t) => {
        if (!built.has(t)) log.push(`model ${t}`);
        built.add(t);
        return models.get(t)!;
      },
      score: (_, t) => (log.push(`score ${t}`), { text: t, score: t === 'tall' ? 96 : 50, precision: 0.9, recall: 0.9 }),
      yieldNow: async () => {
        log.push('yield');
      },
    };
    const r = await recognize(ink, { lesson: ['flat', 'tall', 'vee'], module: [], course: [] }, [], deps, RECOGNIZE);
    expect(r).toMatchObject({ word: 'tall', calls: 3 });
    // Never two pieces of work between yields.
    expect(log.slice(0, 4)).toEqual(['yield', 'model tall', 'yield', 'model vee']);
    expect(log.filter((x) => x === 'yield')).toHaveLength(5);
    for (let i = 0; i < log.length; i++) if (log[i] !== 'yield') expect(log[i - 1]).toBe('yield');
  });
});

// ---------- scope ----------

const lessons = MODULES.flatMap((m) => m.lessons);
/** Written words of each lesson's `words` list, the test's own reading of the course data. */
const listedIn = (word: string) => lessons.filter((l) => l.words.some((k) => splitWords(written(k)).includes(word)));
const writeItems = (exs: readonly Exercise[]) => exs.filter((e): e is WriteExercise => e.kind === 'write');
const textsOf = (ex: WriteExercise) => [ex.text, ...(ex.answers ?? []).map((a) => a.text)];

/** Every word of every lesson that teaches a target word is in the lesson scope, after the item's own words. */
function expectTeaching(ex: WriteExercise) {
  const targets = textsOf(ex);
  const own = [...new Set(targets.flatMap(splitWords))];
  const scope = scopeFor(targets, MODULES);
  expect(scope.lesson.slice(0, own.length)).toEqual(own);
  const idx = courseIndex(MODULES);
  let taught = 0;
  for (const w of own) {
    const by = listedIn(w);
    // A word no words list has is taught by the first lesson that writes it.
    const teachers = by.length ? by : [lessons.find((l) => idx.lessons.find((x) => x.id === l.id)!.words.includes(w))!];
    for (const l of teachers) {
      taught++;
      const words = idx.lessons.find((x) => x.id === l.id)!.words;
      for (const lw of words) expect(scope.lesson, `${w} is taught in ${l.id}, which writes ${lw}`).toContain(lw);
    }
  }
  expect(taught).toBeGreaterThanOrEqual(own.length);
  // Nearer scopes sit inside wider ones.
  for (const w of scope.lesson) expect(scope.module).toContain(w);
  expect(new Set(scope.course).size).toBe(scope.course.length);
  for (const w of scope.module) expect(scope.course).toContain(w);
  return scope;
}

describe('scopeFor', () => {
  it('builds the course index once', () => {
    expect(courseIndex(MODULES)).toBe(courseIndex(MODULES));
    expect(courseIndex(MODULES).course.length).toBeGreaterThan(1000);
  });

  it('a lesson item gets the lessons that teach its words, its own words first', () => {
    const l = lessons.find((x) => x.id === 'm1-l5')!;
    const ex = writeItems(Object.values(l.parts).flat()).find((e) => splitWords(e.text).length > 1)!;
    const scope = expectTeaching(ex);
    expect(scope.lesson.length).toBeLessThan(400);
  });

  it('a word only met in sentences is taught by the first lesson that writes it', () => {
    const idx = courseIndex(MODULES);
    const only = idx.course.find((w) => !listedIn(w).length && idx.lessons.filter((l) => l.words.includes(w)).length > 1)!;
    expect(only).toBeTruthy();
    const first = idx.lessons.findIndex((l) => l.words.includes(only));
    expect(idx.teach.get(only)).toEqual([first]);
    const scope = scopeFor([only], MODULES);
    expect(scope.lesson).toEqual([only, ...idx.lessons[first].words.filter((w) => w !== only)]);
  });

  it('words the course does not have are their own lesson scope', () => {
    const scope = scopeFor(['قطقط زرزر'], MODULES);
    expect(scope.lesson).toEqual(['قطقط', 'زرزر']);
    expect(scope.module).toEqual(['قطقط', 'زرزر']);
    expect(scope.course.slice(0, 2)).toEqual(['قطقط', 'زرزر']);
    expect(scope.course.length).toBe(courseIndex(MODULES).course.length + 2);
  });

  it('an item opened in a drill gets the lessons that teach its words', () => {
    const pool = writeItems(drillPool('recall', 'all', {}));
    expect(pool.length).toBeGreaterThan(100);
    for (const ex of pool.filter((_, i) => i % 97 === 0)) expectTeaching(ex);
    const dictation = writeItems(drillPool('dictation', 'ak2', {}));
    for (const ex of dictation.filter((_, i) => i % 41 === 0)) expectTeaching(ex);
  });

  it('an item opened in Today gets the lessons that teach its words', () => {
    const at = '2026-12-01T10:00:00.000Z';
    const progress: Progress = Object.fromEntries(
      ['ab-u9', 'm1-l5', 'ak1-c6'].map((id) => [id, { written: { best: 1, total: 1, at } }]),
    ) as Progress;
    const today = todaySet(progress, {}, new Date('2026-12-08T09:00:00Z'))!;
    const items = writeItems(today.exercises);
    expect(items.length).toBeGreaterThan(3);
    for (const ex of items) expectTeaching(ex);
  });

  it('an item opened in Keep writing gets the lessons that teach its words', () => {
    const at = '2026-12-01T10:00:00.000Z';
    const progress = { 'ak1-c12': { written: { best: 1, total: 1, at } } } as unknown as Progress;
    const s = startKeep({
      progress,
      review: {},
      seen: [],
      day: '2026-12-07',
      sessions: 0,
      hasVoice: true,
      now: Date.parse('2026-12-07T10:00:00Z'),
    });
    const seen: WriteExercise[] = [];
    for (let i = 0; i < 12; i++) seen.push(...writeItems(nextSlot(s).items));
    expect(seen.length).toBeGreaterThan(3);
    for (const ex of seen) expectTeaching(ex);
    // The same item asked in another mode keeps its scope.
    const ex = writablesOf([lessons.find((l) => l.id === 'ak1-c12')!])[0];
    expect(scopeFor(textsOf(asMode(ex, 'dictation')), MODULES).lesson).toEqual(scopeFor([ex.text], MODULES).lesson);
  });
});
