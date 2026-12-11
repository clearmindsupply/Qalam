import { describe, expect, it } from 'vitest';
import {
  boundaryPolicy,
  expectationFor,
  inkCounts,
  isDotMark,
  judgeable,
  PAUSE_MS,
  SPLIT_GAP_EM,
  wordBoundary,
  type Boundary,
  type PadLine,
  type PenStroke,
  type TargetShape,
  type WordExpectation,
} from './boundary';

/**
 * The five event sequences TO-28 asks for, the guards, and every failure case of IV&V round 1
 * (F-1 a to d, F-2 e and f): the spike's 31 tests, lifted with the module (TO-30, from wt/TO-28 at
 * f64a6ea). The flow line's own sizes (F 104 and 56) and the settings follow at the end. Geometry is in ems of a pad whose guide font is 200 px, written right to
 * left starting at x = 1000; times in ms. The stroke helper is the one IV&V's probe used.
 */

const EM = 200;
const LINE: PadLine = { em: EM, ascender: 100, baseline: 260, descender: 330, dir: 'rtl' };

/** A stroke from its right edge `x` (ems from the start of the line), width and height in ems, at times down..up. */
function stroke(x: number, w: number, h: number, down: number, up: number | null, y = 0): PenStroke {
  const x1 = 1000 - x * EM,
    x0 = x1 - w * EM;
  const y1 = LINE.baseline - y * EM,
    y0 = y1 - h * EM;
  return { down, up, start: { x: x1, y: y0 + (y1 - y0) / 2 }, box: { x0, y0, x1, y1 }, length: Math.max(w, h) * EM * 1.3 };
}
/** A dot mark at x ems, above (y > 0) or below (y < 0) the baseline. */
const dot = (x: number, y: number, t: number) => stroke(x, 0.1, 0.1, t, t + 60, y);

/** A target as the model draws it: width, dots, parts (0.5 em boxes, 0.1 em apart) and dot-sized parts such as hamza. */
function target(widthEm: number, dotCount: number, parts: number, hamza = 0): TargetShape {
  const mains = [
    ...Array.from({ length: parts }, (_, i) => ({ x0: i * 120, y0: 0, x1: i * 120 + 100, y1: 100 })),
    ...Array.from({ length: hamza }, (_, i) => ({ x0: i * 40, y0: -60, x1: i * 40 + 30, y1: -30 })),
  ];
  return { widthEm, dotCount, mains, fontSize: EM };
}
const expectOf = (ts: TargetShape[], passes?: (count: number) => boolean) => expectationFor(ts, boundaryPolicy(), passes);

/** Run the decision at each time and return the first finish, if any. */
function firstFinish(strokes: PenStroke[], times: number[], pause: 'short' | 'normal' | 'long' = 'normal', expectation?: WordExpectation) {
  const policy = boundaryPolicy(pause);
  for (const now of times) {
    // Only strokes that have started by `now`, with the pen still down on any not yet lifted.
    const seen = strokes.filter((s) => s.down <= now).map((s) => (s.up !== null && s.up > now ? { ...s, up: null } : s));
    const b = wordBoundary(seen, now, LINE, policy, expectation);
    if (b.kind === 'finish') return { at: now, ...b };
  }
  return null;
}
const ticks = (from: number, to: number, step = 10) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
const never = () => false;
const always = () => true;
/** The ink passes once it has `n` strokes or more. */
const from = (n: number) => (count: number) => count >= n;

// Real target shapes from the pad's model (IV&V F-1 b): أفهم dotCount 1, 3 mains (ا, hamza, فهم), 1.45 em;
// نعم dotCount 1, one part, 1.10 em; ما no dots, one part; سلام no dots, two parts (سلا, م), 1.2 em.
// The others are this file's own sketches: بيت five dots, one part; دار three parts; كتاب three dots, two parts.
const AFHAM = target(1.45, 1, 2, 1);
const NAAM = target(1.1, 1, 1);
const MA = target(0.7, 0, 1);
const SALAM = target(1.2, 0, 2);
const BAYT = target(1.1, 5, 1);
const DAR = target(1.0, 0, 3);
const KITAB = target(1.3, 3, 2);

describe('expectationFor and inkCounts', () => {
  it('takes the size floor from the narrowest target and the marks and parts from the most any target has', () => {
    expect(expectOf([AFHAM, NAAM])).toMatchObject({ minWidthEm: 1.1, marks: 2, parts: 2 });
    expect(expectOf([MA, NAAM])).toMatchObject({ minWidthEm: 0.7, marks: 1, parts: 1 });
  });

  it('counts hamza as a mark on the model, as the ink counts a hamza stroke (F-1 d)', () => {
    expect(expectOf([AFHAM])).toMatchObject({ marks: 2, parts: 2 });
    const ink = [stroke(0, 0.12, 0.8, 0, 300), dot(0, 0.9, 400), stroke(0.27, 1.0, 0.5, 600, 1500)];
    expect(inkCounts(ink, LINE, boundaryPolicy())).toEqual({ marks: 1, parts: 2 });
    // Parts closer than 0.08 em count as one: the count errs low, so the grace stays on (slower, never early).
    expect(inkCounts([ink[0], ink[1], stroke(0.2, 1.0, 0.5, 600, 1500)], LINE, boundaryPolicy())).toEqual({ marks: 1, parts: 1 });
  });

  it('counts a part written letter by letter as one part, and a dash as two dots', () => {
    const letters = [stroke(0, 0.4, 0.3, 0, 500), stroke(0.42, 0.12, 0.8, 600, 900), stroke(0.6, 0.3, 0.75, 1000, 1200)];
    expect(inkCounts(letters, LINE, boundaryPolicy())).toEqual({ marks: 0, parts: 1 });
    expect(inkCounts([stroke(0, 0.2, 0.05, 0, 100)], LINE, boundaryPolicy())).toEqual({ marks: 2, parts: 0 });
  });
});

describe('body then dots', () => {
  const body = stroke(0, 1.1, 0.35, 0, 900);
  const dots = [dot(0.75, -0.25, 1500), dot(0.45, -0.25, 1700), dot(0.5, -0.3, 1900), dot(0.1, 0.55, 2200), dot(0.0, 0.55, 2400)];

  it('waits for dots added after the body, and finishes on the pause after the last one', () => {
    expect(firstFinish([body, ...dots], ticks(0, 5000), 'normal', expectOf([BAYT], from(6)))).toMatchObject({
      reason: 'pause',
      count: 6,
      at: 2460 + 1200,
    });
  });

  it('gives a slow dotter the grace when the body has none of its dots yet', () => {
    const slow = [body, ...dots.map((d) => ({ ...d, down: d.down + 1200, up: d.up! + 1200 }))];
    expect(firstFinish(slow, ticks(0, 8000), 'normal', expectOf([BAYT], from(6)))).toMatchObject({ reason: 'pause', count: 6 });
  });

  it('without the expectation, a long look after the body ends the word (why TO-30 must pass it)', () => {
    const slow = [body, ...dots.map((d) => ({ ...d, down: d.down + 1200, up: d.up! + 1200 }))];
    expect(firstFinish(slow, ticks(0, 8000), 'normal')).toMatchObject({ reason: 'pause', count: 1 });
  });
});

describe('a word written in parts at non-joining letters', () => {
  // دار: د, then ا a little to its left, then ر; the pen lifts between parts.
  const parts = [stroke(0, 0.45, 0.4, 0, 400), stroke(0.55, 0.12, 0.75, 650, 900), stroke(0.75, 0.4, 0.45, 1150, 1500, -0.2)];

  it('does not take the next part for the next word', () => {
    const spaced = [parts[0], parts[1], stroke(0.8, 0.4, 0.45, 1150, 1500, -0.2)];
    expect(firstFinish(spaced, ticks(0, 4000), 'normal', expectOf([DAR], from(3)))).toMatchObject({ reason: 'pause', count: 3, at: 2700 });
    // Cost: with the gap before ر at 0.08 em the ink counts two parts of three, and the grace runs out: 0.9 s slower.
    expect(firstFinish(parts, ticks(0, 4000), 'normal', expectOf([DAR], from(3)))).toMatchObject({
      reason: 'pause',
      count: 3,
      at: 1500 + 2100,
    });
  });

  it('never judges the first part alone, however long the pen stays up', () => {
    expect(wordBoundary([parts[0]], 60_000, LINE, boundaryPolicy('short'), expectOf([DAR]))).toEqual<Boundary>({
      kind: 'wait',
      reason: 'small',
      until: null,
    });
  });
});

describe('a slow writer', () => {
  const kitab = [
    stroke(0, 0.75, 0.8, 0, 1400),
    stroke(0.8, 0.6, 0.35, 2400, 3600),
    dot(0.35, 0.5, 4500),
    dot(0.3, 0.5, 4700),
    dot(1.0, -0.3, 5600),
  ];
  // سلام: سلا in one stroke, then a 1.5 s look before م, which it sits 0.05 em from.
  const salam = [stroke(0, 0.9, 0.8, 0, 1200), stroke(0.95, 0.35, 0.3, 2700, 3300)];

  it('even on Short, a part too small to be the word and missing dots keep the word open', () => {
    expect(firstFinish(kitab, ticks(0, 10_000), 'short', expectOf([KITAB], from(5)))).toMatchObject({ reason: 'pause', count: 5 });
  });

  it('on Normal, the part grace keeps a 1.5 s look before م inside the word', () => {
    // Cost: م counts as part of سلا (0.05 em away), so the grace also runs after it: 0.9 s slower.
    expect(firstFinish(salam, ticks(0, 8000), 'normal', expectOf([SALAM], from(2)))).toMatchObject({
      reason: 'pause',
      count: 2,
      at: 3300 + 2100,
    });
  });

  it('the grace is 0.75 P, not forever: a 2.3 s look on Normal still ends the word after سلا (the Long setting is for this)', () => {
    const slower = [salam[0], { ...salam[1], down: 3500, up: 4100 }];
    expect(firstFinish(slower, ticks(0, 8000), 'normal', expectOf([SALAM], from(2)))).toMatchObject({ count: 1, at: 1200 + 2100 });
    expect(firstFinish(slower, ticks(0, 9000), 'long', expectOf([SALAM], from(2)))).toMatchObject({ count: 2 });
  });
});

describe('a fast writer', () => {
  // كتاب with its two parts 0.1 em apart, so the ink counts both; and the same word written compactly.
  const s = [stroke(0, 0.75, 0.8, 0, 300), stroke(0.85, 0.6, 0.35, 380, 600), dot(0.35, 0.5, 680), dot(0.3, 0.5, 760), dot(1.0, -0.3, 850)];
  const compact = [s[0], stroke(0.8, 0.6, 0.35, 380, 600), ...s.slice(2)];

  it('finishes on the normal pause with every stroke', () => {
    expect(firstFinish(s, ticks(0, 4000), 'normal', expectOf([KITAB], from(5)))).toMatchObject({
      reason: 'pause',
      count: 5,
      at: 910 + 1200,
    });
    // Cost: written compactly it counts one part of two, and the grace runs out: 0.9 s slower.
    expect(firstFinish(compact, ticks(0, 4000), 'normal', expectOf([KITAB], from(5)))).toMatchObject({ count: 5, at: 910 + 2100 });
  });

  it('finishes when the next word started to the left ends its first stroke, if the word passes and is whole', () => {
    const next = stroke(1.45 + 0.7, 0.5, 0.5, 980, 1200);
    expect(
      firstFinish(
        [...s, next],
        ticks(0, 3000),
        'normal',
        expectOf([KITAB], (n) => n === 5),
      ),
    ).toMatchObject({
      reason: 'next-word',
      count: 5,
      at: 1200,
    });
  });

  it('written compactly, it never splits: the next word merges unless the learner pauses P plus the grace first (the cost)', () => {
    const next = stroke(1.4 + 0.7, 0.5, 0.5, 980, 1200);
    expect(
      firstFinish(
        [...compact, next],
        ticks(0, 4000),
        'normal',
        expectOf([KITAB], (n) => n === 5),
      ),
    ).toMatchObject({
      reason: 'pause',
      count: 6,
    });
  });
});

describe('the next word started at once', () => {
  const body = stroke(0, 1.1, 0.35, 0, 600);
  const word = target(1.1, 0, 1);

  it('is decided at the new stroke pen up: writing while it is down', () => {
    const next = stroke(1.1 + 0.6, 0.4, 0.4, 650, null);
    expect(wordBoundary([body, next], 700, LINE, boundaryPolicy(), expectOf([word], always))).toEqual<Boundary>({ kind: 'writing' });
    expect(wordBoundary([body, { ...next, up: 900 }], 900, LINE, boundaryPolicy(), expectOf([word], always))).toEqual<Boundary>({
      kind: 'finish',
      reason: 'next-word',
      count: 1,
    });
  });

  it('a word with its dots still to come does not split at once', () => {
    const next = stroke(1.1 + 0.6, 0.4, 0.4, 650, 900);
    expect(wordBoundary([body, next], 900, LINE, boundaryPolicy(), expectOf([BAYT], always)).kind).toBe('wait');
  });

  it('a stroke left of the word but far above the line is not the next word', () => {
    const high = stroke(1.1 + 0.6, 0.4, 0.4, 650, 700, 2.5);
    expect(wordBoundary([body, high], 700, LINE, boundaryPolicy(), expectOf([word], always)).kind).not.toBe('finish');
  });

  it('a stroke left of the word but inside the gap is the same word', () => {
    const near = stroke(1.1 + 0.2, 0.4, 0.4, 650, 700);
    expect(wordBoundary([body, near], 700, LINE, boundaryPolicy(), expectOf([word], always)).kind).not.toBe('finish');
  });
});

describe('IV&V round 1 failure cases', () => {
  it('F-1 a: سلا written letter by letter, then a 1.5 s look before م: not cut on Normal', () => {
    const letters = [
      stroke(0, 0.4, 0.3, 0, 500),
      stroke(0.42, 0.12, 0.8, 600, 900),
      stroke(0.6, 0.3, 0.75, 1000, 1200),
      stroke(0.95, 0.35, 0.3, 2700, 3300),
    ];
    // Every gap here is under 0.08 em: the ink counts one part of two, and the grace runs to the end (0.9 s slower).
    expect(firstFinish(letters, ticks(0, 8000), 'normal', expectOf([SALAM], from(4)))).toMatchObject({
      reason: 'pause',
      count: 4,
      at: 3300 + 2100,
    });
  });

  it('F-1 b and d: أفهم with نعم also possible, the ف dot 1.5 s after the body: not cut', () => {
    const afham = [stroke(0, 0.12, 0.8, 0, 300), dot(0.0, 0.9, 400), stroke(0.2, 1.0, 0.5, 600, 1500), dot(0.9, 0.55, 3000)];
    // The alif sits 0.08 em from فهم and counts with it, so the ink stays a part short: 0.9 s slower.
    expect(firstFinish(afham, ticks(0, 8000), 'normal', expectOf([AFHAM, NAAM], from(4)))).toMatchObject({
      reason: 'pause',
      count: 4,
      at: 3060 + 2100,
    });
    expect(firstFinish(afham, ticks(0, 8000), 'normal', expectOf([AFHAM], from(4)))).toMatchObject({ reason: 'pause', count: 4 });
  });

  it('F-1 b: with ما also possible, نعم still waits for its dot', () => {
    const naam = [stroke(0, 1.0, 0.45, 0, 900), dot(0.6, 0.5, 2200)];
    expect(firstFinish(naam, ticks(0, 8000), 'normal', expectOf([MA, NAAM], from(2)))).toMatchObject({ count: 2 });
    // Cost: ما has no dot but نعم does, so ما written alone waits P plus the grace, even though it passes.
    const ma = [stroke(0, 0.7, 0.75, 0, 800)];
    expect(firstFinish(ma, ticks(0, 8000), 'normal', expectOf([MA, NAAM], from(1)))).toMatchObject({ count: 1, at: 800 + 2100 });
    expect(firstFinish(ma, ticks(0, 8000), 'normal', expectOf([MA], from(1)))).toMatchObject({ count: 1, at: 800 + 1200 });
  });

  it('F-1 c: م started 0.6F left of سلا, with no pause: it stays one word', () => {
    const wide = [stroke(0, 0.9, 0.8, 0, 1200), stroke(0.9 + 0.6, 0.35, 0.3, 1400, 1900)];
    expect(firstFinish(wide, ticks(0, 8000), 'long', expectOf([SALAM], from(2)))).toMatchObject({ reason: 'pause', count: 2 });
    // Even when سلا alone passes سلام (a word cut before its last part passed its own word 21% of the time at
    // medium), it is a part short, so it never splits at once, and the whole word passes at the pause.
    expect(firstFinish(wide, ticks(0, 8000), 'long', expectOf([SALAM], always))).toMatchObject({ reason: 'pause', count: 2 });
    expect(firstFinish(wide, ticks(0, 8000), 'short', expectOf([SALAM], always))).toMatchObject({ reason: 'pause', count: 2 });
  });

  it('F-2 e: two words spaced like print (0.39F), written without a pause, split at the pause when the first passes', () => {
    const twoWords = [stroke(0, 1.1, 0.35, 0, 600), dot(0.5, -0.25, 700), stroke(1.1 + 0.39, 0.9, 0.5, 800, 1500)];
    const first = target(1.0, 1, 1);
    // Cost: not at once (0.39F is under the 0.5F next-word gap) but at the pause, and the next word keeps its stroke.
    expect(
      firstFinish(
        twoWords,
        ticks(0, 8000),
        'normal',
        expectOf([first], (n) => n === 2),
      ),
    ).toMatchObject({ reason: 'pause', count: 2, at: 1500 + 1200 });
    // Spaced 0.6F, it splits at once.
    const wider = [twoWords[0], twoWords[1], stroke(1.1 + 0.6, 0.9, 0.5, 800, 1500)];
    expect(
      firstFinish(
        wider,
        ticks(0, 8000),
        'normal',
        expectOf([first], (n) => n === 2),
      ),
    ).toMatchObject({ reason: 'next-word', count: 2, at: 1500 });
    // Cost: a first word that does not pass is merged with the next and checked with it at the pause.
    expect(firstFinish(twoWords, ticks(0, 8000), 'normal', expectOf([first], never))).toMatchObject({ reason: 'pause', count: 3 });
  });

  it('F-1 c at the pause: a whole word whose last part fails is not split at the part gap unless the part before is whole', () => {
    const wide = [stroke(0, 0.9, 0.8, 0, 1200), stroke(0.9 + 0.3, 0.35, 0.3, 1400, 1900)];
    expect(
      firstFinish(
        wide,
        ticks(0, 8000),
        'normal',
        expectOf([SALAM], (n) => n === 1),
      ),
    ).toMatchObject({ reason: 'pause', count: 2 });
  });

  it('F-2 f: a dot-sized stroke far to the left never starts the next word', () => {
    const body = stroke(0, 1.1, 0.35, 0, 600);
    const b = wordBoundary([body, dot(1.1 + 0.6, 0.1, 700)], 760, LINE, boundaryPolicy('long'), expectOf([target(1, 0, 1)], always));
    expect(b.kind).toBe('wait');
  });
});

describe('guards', () => {
  it('never finishes while the pen is down on the current word', () => {
    const s = [stroke(0, 1.1, 0.35, 0, null)];
    for (const now of ticks(0, 20_000, 500))
      expect(wordBoundary(s, now, LINE, boundaryPolicy('short'), expectOf([BAYT])).kind).toBe('writing');
  });

  it('a lone dot or hamza is never a word', () => {
    expect(wordBoundary([dot(0, 0.5, 0)], 60_000, LINE, boundaryPolicy())).toEqual<Boundary>({
      kind: 'wait',
      reason: 'small',
      until: null,
    });
  });

  it('asks to be called again when the pause runs out', () => {
    const b = wordBoundary([stroke(0, 1.1, 0.35, 0, 500)], 600, LINE, boundaryPolicy(), expectOf([target(1, 0, 1)]));
    expect(b).toEqual<Boundary>({ kind: 'wait', reason: 'pause', until: 1700 });
  });

  it('a pen hovering over the ink holds the timer, up to one more pause', () => {
    const s = [stroke(0, 1.1, 0.35, 0, 500)];
    const exp = expectOf([target(1, 0, 1)]);
    const over = (t: number) => ({ x: 1000 - 0.5 * EM, y: LINE.baseline - 0.6 * EM, t });
    expect(wordBoundary(s, 1800, LINE, boundaryPolicy(), exp, over(1790)).kind).toBe('wait');
    expect(wordBoundary(s, 2950, LINE, boundaryPolicy(), exp, over(2940))).toMatchObject({ kind: 'finish', reason: 'pause' });
    expect(wordBoundary(s, 1800, LINE, boundaryPolicy(), exp, { x: 100, y: 40, t: 1790 }).kind).toBe('finish');
    expect(wordBoundary(s, 1800, LINE, boundaryPolicy(), exp, over(1500)).kind).toBe('finish');
  });

  it('without passes there is no next-word rule: the pause ends all of the ink', () => {
    const body = stroke(0, 1.1, 0.35, 0, 600);
    const next = stroke(1.1 + 1.0, 0.5, 0.5, 650, 900);
    const exp = expectOf([target(1, 0, 1)]);
    expect(wordBoundary([body, next], 900, LINE, boundaryPolicy(), exp).kind).toBe('wait');
    expect(wordBoundary([body, next], 2100, LINE, boundaryPolicy(), exp)).toMatchObject({ kind: 'finish', count: 2 });
  });

  it('works left to right too', () => {
    const ltr: PadLine = { ...LINE, dir: 'ltr' };
    const a: PenStroke = { down: 0, up: 300, start: { x: 100, y: 230 }, box: { x0: 100, y0: 200, x1: 300, y1: 260 }, length: 260 };
    const b: PenStroke = { down: 400, up: 600, start: { x: 450, y: 230 }, box: { x0: 450, y0: 200, x1: 560, y1: 260 }, length: 150 };
    expect(wordBoundary([a, b], 600, ltr, boundaryPolicy(), { minWidthEm: 0.5, marks: 0, parts: 1, passes: always })).toMatchObject({
      kind: 'finish',
      reason: 'next-word',
      count: 1,
    });
  });
});

describe('the settings and the flow line (TO-30)', () => {
  it('has the three pauses and the policy values of TO-28 Q3', () => {
    expect(PAUSE_MS).toEqual({ short: 700, normal: 1200, long: 2000 });
    expect(SPLIT_GAP_EM).toBe(0.25);
    expect(boundaryPolicy()).toEqual(boundaryPolicy('normal'));
    for (const [k, ms] of Object.entries(PAUSE_MS) as ['short' | 'normal' | 'long', number][])
      expect(boundaryPolicy(k)).toEqual({
        pauseMs: ms,
        dotGraceMs: Math.round(ms * 0.75),
        gapEm: 0.5,
        splitGapEm: 0.25,
        partJoinEm: 0.08,
        minWidthShare: 0.6,
        minBodyEm: 0.25,
        bandEm: 0.5,
        dotEm: 0.3,
        hoverEm: 0.5,
        holdMaxMs: ms,
      });
  });

  it('finishes on each pause setting, and not before', () => {
    const s = [stroke(0, 1.1, 0.35, 0, 500)];
    const exp: WordExpectation = { minWidthEm: 1, marks: 0, parts: 1 };
    for (const [k, ms] of Object.entries(PAUSE_MS) as ['short' | 'normal' | 'long', number][]) {
      expect(wordBoundary(s, 500 + ms - 1, LINE, boundaryPolicy(k), exp).kind).toBe('wait');
      expect(wordBoundary(s, 500 + ms, LINE, boundaryPolicy(k), exp)).toMatchObject({ kind: 'finish', reason: 'pause', count: 1 });
    }
  });

  // The flow line at 1368 px (F 104) and 390 px (F 56): every threshold is in F, so the same ink
  // scaled to the line gives the same answers.
  for (const F of [104, 56]) {
    const k = F / EM;
    const line: PadLine = { em: F, ascender: 0.5 * F, baseline: 1.41 * F, descender: 1.84 * F, dir: 'rtl' };
    const at = (s: PenStroke): PenStroke => ({
      ...s,
      start: { x: s.start.x * k, y: line.baseline + (s.start.y - LINE.baseline) * k },
      box: {
        x0: s.box.x0 * k,
        x1: s.box.x1 * k,
        y0: line.baseline + (s.box.y0 - LINE.baseline) * k,
        y1: line.baseline + (s.box.y1 - LINE.baseline) * k,
      },
      length: s.length * k,
    });
    const exp: WordExpectation = { minWidthEm: 1, marks: 0, parts: 1, passes: () => true };

    it(`at F ${F}: a dot alone is a dot mark and never judged; a body is judged`, () => {
      const d = at(dot(0, 0.5, 0));
      expect(isDotMark(d, line, boundaryPolicy())).toBe(true);
      expect(judgeable([d], line, boundaryPolicy(), exp)).toBe(false);
      const body = at(stroke(0, 1.1, 0.35, 0, 600));
      expect(isDotMark(body, line, boundaryPolicy())).toBe(false);
      expect(judgeable([body], line, boundaryPolicy(), exp)).toBe(true);
    });

    it(`at F ${F}: the next word finishes at its first stroke's pen up past half an em, not before`, () => {
      const body = at(stroke(0, 1.1, 0.35, 0, 600));
      expect(wordBoundary([body, at(stroke(1.1 + 0.6, 0.4, 0.4, 650, null))], 650, line, boundaryPolicy(), exp).kind).toBe('writing');
      expect(wordBoundary([body, at(stroke(1.1 + 0.6, 0.4, 0.4, 650, 800))], 800, line, boundaryPolicy(), exp)).toMatchObject({
        kind: 'finish',
        reason: 'next-word',
        count: 1,
      });
      expect(wordBoundary([body, at(stroke(1.1 + 0.4, 0.4, 0.4, 650, 800))], 800, line, boundaryPolicy(), exp).kind).toBe('wait');
    });
  }
});
