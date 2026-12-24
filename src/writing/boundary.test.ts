import { describe, expect, it } from 'vitest';
import {
  boundaryPolicy,
  expectationFor,
  GAP_EM,
  gracePending,
  inkCounts,
  isDotMark,
  isSmallBody,
  JOIN_MARGIN,
  judgeable,
  PASS_SHARE,
  PAUSE_MS,
  PIECE_FLOOR,
  PIECE_MARGIN,
  REACH_MARGIN,
  REACH_MARGIN_OPEN,
  WHOLE_FLOOR,
  WHOLE_MARGIN,
  REACH_ROOM,
  SHORT_EM,
  SMALL_BODY_EM,
  ON_LINE_EM,
  lastPiece,
  nextWordStarts,
  splittable,
  withinReach,
  wordBoundary,
  type Boundary,
  type PadLine,
  type PenStroke,
  type TargetShape,
  type WordExpectation,
} from './boundary';

/**
 * The five event sequences TO-28 asks for, the guards, every failure case of IV&V round 1 (F-1 a to
 * d, F-2 e and f) and the round 2 probes (M, B3, H2) under ruling R-75. Geometry is in ems of a pad
 * whose guide font is 200 px, written right to left starting at x = 1000; times in ms. The stroke
 * helper is the one IV&V's probes used. Lifted with the module from wt/TO-28 at 58f71f7 (TO-30); the
 * gap measured from the stroke's box (R-77, F-13), the settings and the flow line's sizes follow at
 * the end.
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
function target(centreEm: number, dotCount: number, parts: number, hamza = 0): TargetShape {
  const mains = [
    ...Array.from({ length: parts }, (_, i) => ({ x0: i * 120, y0: 0, x1: i * 120 + 100, y1: 100 })),
    ...Array.from({ length: hamza }, (_, i) => ({ x0: i * 40, y0: -60, x1: i * 40 + 30, y1: -30 })),
  ];
  return { centreEm, dotCount, mains, fontSize: EM };
}
const expectOf = (ts: TargetShape[], score?: (count: number) => number) => expectationFor(ts, boundaryPolicy(), score);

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
/** The best score for each stroke count: scores[count]. */
const byCount =
  (...scores: number[]) =>
  (count: number) =>
    scores[count] ?? scores[scores.length - 1];
/** Adding a stroke never raises the score: every stroke past the gap starts the next word. */
const flat = () => 90;

// Real target shapes from the pad's model (IV&V F-1 b): أفهم dotCount 1, 3 mains (ا, hamza, فهم), 1.45 em;
// نعم dotCount 1, one part, 1.10 em; ما no dots, one part; سلام no dots, two parts (سلا, م), 1.2 em.
// آسف dotCount 1, mains madda (0.29 x 0.08 em, flat: two marks), alif, سف (IV&V shapes.ts).
// The others are this file's own sketches: بيت five dots, one part; دار three parts; كتاب three dots, two parts.
const AFHAM = target(1.45, 1, 2, 1);
const NAAM = target(1.1, 1, 1);
const MA = target(0.7, 0, 1);
const SALAM = target(1.2, 0, 2);
const BAYT = target(1.1, 5, 1);
const DAR = target(1.0, 0, 3);
const KITAB = target(1.3, 3, 2);
const ASIF: TargetShape = {
  centreEm: 1.66,
  dotCount: 1,
  fontSize: EM,
  mains: [
    { x0: 0, y0: 0, x1: 0.29 * EM, y1: 0.08 * EM },
    { x0: 400, y0: 0, x1: 400 + 0.1 * EM, y1: 0.67 * EM },
    { x0: 800, y0: 0, x1: 800 + 1.36 * EM, y1: 0.39 * EM },
  ],
};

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

  it('gracePending says what the ink may still lack: marks first, then parts, nothing once both are in (TO-54 IV&V F-1)', () => {
    const exp = expectOf([AFHAM]);
    const body = [stroke(0, 0.12, 0.8, 0, 300), stroke(0.27, 1.0, 0.5, 600, 1500)];
    expect(gracePending(body, LINE, boundaryPolicy(), exp)).toBe('dots');
    expect(gracePending([...body, dot(0, 0.9, 1600)], LINE, boundaryPolicy(), exp)).toBe('dots');
    expect(gracePending([...body, dot(0, 0.9, 1600), dot(0.8, -0.2, 1700)], LINE, boundaryPolicy(), exp)).toBeNull();
    expect(gracePending([stroke(0, 0.12, 0.8, 0, 300), dot(0, 0.9, 400), dot(0.5, -0.2, 500)], LINE, boundaryPolicy(), exp)).toBe('parts');
    expect(gracePending(body, LINE, boundaryPolicy())).toBeNull();
  });

  it('counts a flat mark as two dots on the model as on the ink: the madda of آسف (F-9)', () => {
    expect(expectOf([ASIF])).toMatchObject({ marks: 3, parts: 2 });
    expect(inkCounts([stroke(0, 0.29, 0.08, 0, 100, 0.75)], LINE, boundaryPolicy())).toEqual({ marks: 2, parts: 0 });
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
    expect(firstFinish([body, ...dots], ticks(0, 5000), 'normal', expectOf([BAYT], flat))).toMatchObject({
      reason: 'pause',
      count: 6,
      at: 2460 + 1200,
    });
  });

  it('gives a slow dotter the grace when the body has none of its dots yet', () => {
    const slow = [body, ...dots.map((d) => ({ ...d, down: d.down + 1200, up: d.up! + 1200 }))];
    expect(firstFinish(slow, ticks(0, 8000), 'normal', expectOf([BAYT], flat))).toMatchObject({ reason: 'pause', count: 6 });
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
    expect(firstFinish(spaced, ticks(0, 4000), 'normal', expectOf([DAR], flat))).toMatchObject({ reason: 'pause', count: 3, at: 2700 });
    // Cost: with the gap before ر at 0.08 em the ink counts two parts of three, and the grace runs out: 0.9 s slower.
    expect(firstFinish(parts, ticks(0, 4000), 'normal', expectOf([DAR], flat))).toMatchObject({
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
    expect(firstFinish(kitab, ticks(0, 10_000), 'short', expectOf([KITAB], flat))).toMatchObject({ reason: 'pause', count: 5 });
  });

  it('on Normal, the part grace keeps a 1.5 s look before م inside the word', () => {
    // Cost: م counts as part of سلا (0.05 em away), so the grace also runs after it: 0.9 s slower.
    expect(firstFinish(salam, ticks(0, 8000), 'normal', expectOf([SALAM], flat))).toMatchObject({
      reason: 'pause',
      count: 2,
      at: 3300 + 2100,
    });
  });

  it('the grace is 0.75 P, not forever: a 2.3 s look on Normal still ends the word after سلا (the Long setting is for this)', () => {
    const slower = [salam[0], { ...salam[1], down: 3500, up: 4100 }];
    expect(firstFinish(slower, ticks(0, 8000), 'normal', expectOf([SALAM], flat))).toMatchObject({ count: 1, at: 1200 + 2100 });
    expect(firstFinish(slower, ticks(0, 9000), 'long', expectOf([SALAM], flat))).toMatchObject({ count: 2 });
  });
});

describe('a fast writer', () => {
  // كتاب with its two parts 0.1 em apart, so the ink counts both; and the same word written compactly.
  const s = [stroke(0, 0.75, 0.8, 0, 300), stroke(0.85, 0.6, 0.35, 380, 600), dot(0.35, 0.5, 680), dot(0.3, 0.5, 760), dot(1.0, -0.3, 850)];
  const compact = [s[0], stroke(0.8, 0.6, 0.35, 380, 600), ...s.slice(2)];

  it('finishes on the normal pause with every stroke', () => {
    expect(firstFinish(s, ticks(0, 4000), 'normal', expectOf([KITAB], flat))).toMatchObject({ reason: 'pause', count: 5, at: 910 + 1200 });
    // Cost: written compactly it counts one part of two, and the grace runs out: 0.9 s slower.
    expect(firstFinish(compact, ticks(0, 4000), 'normal', expectOf([KITAB], flat))).toMatchObject({ count: 5, at: 910 + 2100 });
  });

  it('finishes at the pen up of the next word started to the left, when that stroke does not raise the score', () => {
    const next = stroke(1.45 + 0.7, 0.5, 0.5, 980, 1200);
    expect(firstFinish([...s, next], ticks(0, 3000), 'normal', expectOf([KITAB], byCount(0, 0, 0, 0, 0, 92, 80)))).toMatchObject({
      reason: 'next-word',
      count: 5,
      at: 1200,
    });
  });

  it('written compactly, it splits all the same (F-8: counting short no longer blocks a split)', () => {
    const next = stroke(1.4 + 0.7, 0.5, 0.5, 980, 1200);
    expect(firstFinish([...compact, next], ticks(0, 3000), 'normal', expectOf([KITAB], byCount(0, 0, 0, 0, 0, 92, 80)))).toMatchObject({
      reason: 'next-word',
      count: 5,
      at: 1200,
    });
  });
});

describe('the next word started at once', () => {
  const body = stroke(0, 1.1, 0.35, 0, 600);
  const word = target(1.1, 0, 1);

  it('is decided at the new stroke pen up: writing while it is down', () => {
    const next = stroke(1.1 + 0.6, 0.4, 0.4, 650, null);
    expect(wordBoundary([body, next], 700, LINE, boundaryPolicy(), expectOf([word], flat))).toEqual<Boundary>({ kind: 'writing' });
    expect(wordBoundary([body, { ...next, up: 900 }], 900, LINE, boundaryPolicy(), expectOf([word], flat))).toEqual<Boundary>({
      kind: 'finish',
      reason: 'next-word',
      count: 1,
    });
  });

  it('a word still missing its dots is finished all the same and checked (it misses, R-75)', () => {
    const next = stroke(1.1 + 0.6, 0.4, 0.4, 650, 900);
    expect(wordBoundary([body, next], 900, LINE, boundaryPolicy(), expectOf([BAYT], flat))).toEqual<Boundary>({
      kind: 'finish',
      reason: 'next-word',
      count: 1,
    });
  });

  it('a stroke left of the word but far above the line is not the next word', () => {
    const high = stroke(1.1 + 0.6, 0.4, 0.4, 650, 700, 2.5);
    expect(wordBoundary([body, high], 700, LINE, boundaryPolicy(), expectOf([word], flat)).kind).not.toBe('finish');
  });

  it('a stroke left of the word but inside the gap is the same word', () => {
    const near = stroke(1.1 + 0.2, 0.4, 0.4, 650, 700);
    expect(wordBoundary([body, near], 700, LINE, boundaryPolicy(), expectOf([word], flat)).kind).not.toBe('finish');
  });

  it('a stroke past the gap that raises the score by the margin or more joins the word', () => {
    const part = stroke(1.1 + 0.6, 0.4, 0.4, 650, 900);
    expect(wordBoundary([body, part], 900, LINE, boundaryPolicy(), expectOf([word], byCount(0, 70, 78))).kind).toBe('wait');
    expect(wordBoundary([body, part], 900, LINE, boundaryPolicy(), expectOf([word], byCount(0, 70, 77))).kind).toBe('finish');
  });
});

describe('IV&V failure cases', () => {
  it('F-1 a: سلا written letter by letter, then a 1.5 s look before م: not cut on Normal', () => {
    const letters = [
      stroke(0, 0.4, 0.3, 0, 500),
      stroke(0.42, 0.12, 0.8, 600, 900),
      stroke(0.6, 0.3, 0.75, 1000, 1200),
      stroke(0.95, 0.35, 0.3, 2700, 3300),
    ];
    // Every gap here is under 0.08 em: the ink counts one part of two, and the grace runs to the end (0.9 s slower).
    expect(firstFinish(letters, ticks(0, 8000), 'normal', expectOf([SALAM], flat))).toMatchObject({
      reason: 'pause',
      count: 4,
      at: 3300 + 2100,
    });
  });

  it('F-1 b and d: أفهم with نعم also possible, the ف dot 1.5 s after the body: not cut', () => {
    const afham = [stroke(0, 0.12, 0.8, 0, 300), dot(0.0, 0.9, 400), stroke(0.2, 1.0, 0.5, 600, 1500), dot(0.9, 0.55, 3000)];
    // The alif sits 0.08 em from فهم and counts with it, so the ink stays a part short: 0.9 s slower.
    expect(firstFinish(afham, ticks(0, 8000), 'normal', expectOf([AFHAM, NAAM], flat))).toMatchObject({
      reason: 'pause',
      count: 4,
      at: 3060 + 2100,
    });
  });

  it('F-1 b: with ما also possible, نعم still waits for its dot; ما alone waits P plus the grace (the cost)', () => {
    const naam = [stroke(0, 1.0, 0.45, 0, 900), dot(0.6, 0.5, 2200)];
    expect(firstFinish(naam, ticks(0, 8000), 'normal', expectOf([MA, NAAM], flat))).toMatchObject({ count: 2 });
    const ma = [stroke(0, 0.7, 0.75, 0, 800)];
    expect(firstFinish(ma, ticks(0, 8000), 'normal', expectOf([MA, NAAM], flat))).toMatchObject({ count: 1, at: 800 + 2100 });
  });

  it('F-1 c: م started 0.6F left of سلا with no pause stays in the word when it raises the score by the margin', () => {
    const wide = [stroke(0, 0.9, 0.8, 0, 1200), stroke(0.9 + 0.6, 0.35, 0.3, 1400, 1900)];
    expect(firstFinish(wide, ticks(0, 8000), 'long', expectOf([SALAM], byCount(0, 78, 95)))).toMatchObject({ reason: 'pause', count: 2 });
    // The residual: a last part that adds less than the margin to the score is cut (rate measured in the memo, Q3).
    expect(firstFinish(wide, ticks(0, 8000), 'long', expectOf([SALAM], byCount(0, 93, 95)))).toMatchObject({
      reason: 'next-word',
      count: 1,
      at: 1900,
    });
  });

  it('F-2 e: two words spaced like print (0.39F), written without a pause, split at once, right or wrong', () => {
    const twoWords = [stroke(0, 1.1, 0.35, 0, 600), dot(0.5, -0.25, 700), stroke(1.1 + 0.39, 0.9, 0.5, 800, 1500)];
    const first = target(1.0, 1, 1);
    expect(firstFinish(twoWords, ticks(0, 8000), 'normal', expectOf([first], byCount(0, 60, 90, 70)))).toMatchObject({
      reason: 'next-word',
      count: 2,
      at: 1500,
    });
    // A first word that fails is finished all the same (a miss on its own ink, MER-02-flow 5.2), not merged.
    expect(firstFinish(twoWords, ticks(0, 8000), 'normal', expectOf([first], byCount(0, 30, 40, 38)))).toMatchObject({
      reason: 'next-word',
      count: 2,
      at: 1500,
    });
  });

  it('F-2 f: a dot-sized stroke far to the left never starts the next word', () => {
    const body = stroke(0, 1.1, 0.35, 0, 600);
    const b = wordBoundary([body, dot(1.1 + 0.6, 0.1, 700)], 760, LINE, boundaryPolicy('long'), expectOf([target(1, 0, 1)], flat));
    expect(b.kind).toBe('wait');
  });

  it('F-8, Probe M: ما written right, then the next word 0.6F to its left, with {ما, نعم} possible: split at once', () => {
    const maThenNext = [stroke(0, 0.6, 0.67, 0, 700), stroke(1.2, 0.8, 0.5, 1000, 1700)];
    expect(firstFinish(maThenNext, ticks(0, 9000), 'normal', expectOf([MA, NAAM], byCount(0, 96, 70)))).toMatchObject({
      reason: 'next-word',
      count: 1,
      at: 1700,
    });
  });

  it('F-9, Probe H2: آسف with the alif apart from سف and a flat madda, a 1.5 s look before the ف dot: not cut', () => {
    const asif = [
      stroke(0, 0.1, 0.67, 0, 300),
      stroke(0.0, 0.29, 0.08, 400, 500, 0.75),
      stroke(0.22, 1.36, 0.39, 700, 1600),
      dot(1.0, 0.5, 3100),
    ];
    expect(firstFinish(asif, ticks(0, 9000), 'normal', expectOf([ASIF], flat))).toMatchObject({ reason: 'pause', count: 4 });
    // With the madda written as a small hook (one mark) it is kept too.
    const hook = [asif[0], stroke(0.0, 0.15, 0.1, 400, 500, 0.75), asif[2], asif[3]];
    expect(firstFinish(hook, ticks(0, 9000), 'normal', expectOf([ASIF], flat))).toMatchObject({ reason: 'pause', count: 4 });
  });

  it('F-9, Probe B3: سلا letter by letter with 0.09 em joins counts whole, so a 1.5 s look before م is cut on Normal (the stated residual); Long keeps it', () => {
    const j09 = [
      stroke(0, 0.4, 0.3, 0, 500),
      stroke(0.49, 0.12, 0.8, 600, 900),
      stroke(0.7, 0.3, 0.75, 1000, 1200),
      stroke(1.08, 0.35, 0.3, 2700, 3300),
    ];
    expect(firstFinish(j09, ticks(0, 9000), 'normal', expectOf([SALAM], flat))).toMatchObject({ reason: 'pause', count: 3, at: 2400 });
    expect(firstFinish(j09, ticks(0, 9000), 'long', expectOf([SALAM], flat))).toMatchObject({ reason: 'pause', count: 4 });
  });
});

describe('guards', () => {
  it('never finishes while the pen is down on the current word', () => {
    const s = [stroke(0, 1.1, 0.35, 0, null)];
    for (const now of ticks(0, 20_000, 500))
      expect(wordBoundary(s, now, LINE, boundaryPolicy('short'), expectOf([BAYT], flat)).kind).toBe('writing');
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

  it('without score there is no next-word rule: the pause ends all of the ink', () => {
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
    expect(wordBoundary([a, b], 600, ltr, boundaryPolicy(), { minWidthEm: 0.5, marks: 0, parts: 1, score: flat })).toMatchObject({
      kind: 'finish',
      reason: 'next-word',
      count: 1,
    });
  });
});

describe('TO-30: the gap from the stroke box (R-77, IV&V F-13)', () => {
  it('a last letter drawn from its far end is measured where it meets the word, not where the pen went down', () => {
    // سلا, then م drawn from its far (left) end: the pen goes down 0.5 em left of the word, but the
    // stroke reaches back to 0.1 em from it, inside the gap. The score says it adds nothing, so only
    // the gap can keep it in the word.
    const sala = stroke(0, 0.9, 0.8, 0, 1200);
    const mim = stroke(0.9 + 0.1, 0.4, 0.3, 1400, 1700);
    const farEnd: PenStroke = { ...mim, start: { x: mim.box.x0, y: mim.start.y } };
    const exp = expectOf([SALAM], flat);
    expect(wordBoundary([sala, farEnd], 1700, LINE, boundaryPolicy(), exp)).toEqual<Boundary>({
      kind: 'wait',
      reason: 'pause',
      until: 2900,
    });
    // The same stroke whose box starts past the gap does start the next word.
    const away = stroke(0.9 + 0.3, 0.4, 0.3, 1400, 1700);
    expect(wordBoundary([sala, away], 1700, LINE, boundaryPolicy(), exp)).toEqual<Boundary>({
      kind: 'finish',
      reason: 'next-word',
      count: 1,
    });
  });

  it('a next word started less than 0.25 em away joins the word and is checked with it at the pause (R-77, F-11)', () => {
    const one = stroke(0, 1.0, 0.4, 0, 500);
    const two = stroke(1.0 + 0.2, 0.6, 0.4, 600, 900);
    const b = firstFinish([one, two], ticks(0, 4000), 'normal', expectOf([NAAM], flat));
    expect(b).toMatchObject({ reason: 'pause', count: 2 });
  });
});

describe('TO-30: the settings and the flow line', () => {
  it('has the three pauses and the policy values of TO-28 Q3 (fix round 2)', () => {
    expect(PAUSE_MS).toEqual({ short: 700, normal: 1200, long: 2000 });
    expect([GAP_EM, JOIN_MARGIN]).toEqual([0.25, 8]);
    expect(boundaryPolicy()).toEqual(boundaryPolicy('normal'));
    for (const [k, ms] of Object.entries(PAUSE_MS) as ['short' | 'normal' | 'long', number][])
      expect(boundaryPolicy(k)).toEqual({
        pauseMs: ms,
        dotGraceMs: Math.round(ms * 0.75),
        gapEm: 0.25,
        joinMargin: 8,
        reachMargin: 2,
        reachMarginOpen: 1,
        reachRoom: 1.3,
        shortEm: 0.85,
        pieceFloor: PIECE_FLOOR,
        pieceMargin: PIECE_MARGIN,
        wholeFloor: WHOLE_FLOOR,
        wholeMargin: WHOLE_MARGIN,
        partJoinEm: 0.08,
        minWidthShare: 0.6,
        passShare: PASS_SHARE,
        minBodyEm: 0.25,
        bandEm: 0.5,
        dotEm: 0.3,
        smallBodyEm: 0.15,
        onLineEm: 0.12,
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
    const exp: WordExpectation = { minWidthEm: 1, marks: 0, parts: 1, score: flat };

    it(`at F ${F}: a dot alone is a dot mark and never judged; a body is judged`, () => {
      const d = at(dot(0, 0.5, 0));
      expect(isDotMark(d, line, boundaryPolicy())).toBe(true);
      expect(judgeable([d], line, boundaryPolicy(), exp)).toBe(false);
      const body = at(stroke(0, 1.1, 0.35, 0, 600));
      expect(isDotMark(body, line, boundaryPolicy())).toBe(false);
      expect(judgeable([body], line, boundaryPolicy(), exp)).toBe(true);
    });

    it(`at F ${F}: the next word finishes at its first stroke's pen up past a quarter em, not before`, () => {
      const body = at(stroke(0, 1.1, 0.35, 0, 600));
      expect(wordBoundary([body, at(stroke(1.1 + 0.3, 0.4, 0.4, 650, null))], 650, line, boundaryPolicy(), exp).kind).toBe('writing');
      expect(wordBoundary([body, at(stroke(1.1 + 0.3, 0.4, 0.4, 650, 800))], 800, line, boundaryPolicy(), exp)).toMatchObject({
        kind: 'finish',
        reason: 'next-word',
        count: 1,
      });
      expect(wordBoundary([body, at(stroke(1.1 + 0.2, 0.4, 0.4, 650, 800))], 800, line, boundaryPolicy(), exp).kind).toBe('wait');
    });
  }
});

describe('TO-30 fix rounds 1 and 2: the centreline floor, and a pass at the next-word split (R-87, R-90, IV&V F-1)', () => {
  // لا as the app measures it: the centreline of the model's body (bodyCentreline) is 0.365 em, so the
  // floor is 0.6 x 0.365 = 0.219 em; its print advance is 0.518 em, and the old floor, 0.6 of that, was
  // 0.311 em. The ink is the e2e's synthetic skeleton of لا, 0.245 em wide at print size (IV&V probe A,
  // TO-30 IV&V round 2 R2-3): narrower than the model, since the skeleton drops short pieces.
  const LA = target(0.365, 0, 1);
  const la = (scale: number, down = 0, up = 600, x = 0) => stroke(x, 0.245 * scale, 0.75 * scale, down, up);
  const yes = () => true;
  const no = () => false;
  const passing = (pass: (count: number) => boolean, ts: TargetShape[] = [LA], score?: (count: number) => number) =>
    expectationFor(ts, boundaryPolicy(), score, pass);

  it('takes the floor from the narrowest centreline: لا at print size is big enough; at 0.75x and half size it is not (the cue applies)', () => {
    expect(expectOf([LA, AFHAM]).minWidthEm).toBe(0.365);
    expect(judgeable([la(1)], LINE, boundaryPolicy(), expectOf([LA]))).toBe(true);
    // 0.184 em against a floor of 0.219 em: in the app, لا at 0.75x is under the floor and cues Check word (R-91).
    expect(judgeable([la(0.75)], LINE, boundaryPolicy(), expectOf([LA]))).toBe(false);
    expect(judgeable([la(0.5)], LINE, boundaryPolicy(), expectOf([LA]))).toBe(false);
  });

  it('a pass makes ink under the floor splittable, never judgeable; a fail leaves the floor to decide', () => {
    expect(splittable([la(0.5)], LINE, boundaryPolicy(), passing(yes))).toBe(true);
    expect(judgeable([la(0.5)], LINE, boundaryPolicy(), passing(yes))).toBe(false);
    expect(splittable([la(0.5)], LINE, boundaryPolicy(), passing(no))).toBe(false);
    expect(splittable([la(1)], LINE, boundaryPolicy(), passing(no))).toBe(true);
    // The pass test is asked about the strokes it is given: the first `count`.
    const asked: number[] = [];
    splittable(
      [la(0.5), dot(0.01, 0.9, 700)],
      LINE,
      boundaryPolicy(),
      passing((n) => (asked.push(n), false)),
    );
    expect(asked).toEqual([2]);
  });

  it('TO-42D B: a pass makes ink splittable only when it spans 0.15 of the centreline of a word it passes (not a lone alif)', () => {
    expect(PASS_SHARE).toBe(0.15);
    // الفصحى in ak3-l6 listen 4, where لا and لن are also first words: its first stroke, a lone alif 0.006 em wide at
    // 1.3x, passes as لا (75). The lam after it starts past the gap and lowers لا's score.
    const FUSHA = target(2.769, 0, 3);
    const alif = stroke(0, 0.006, 0.9, 0, 300);
    const exp = (pass: boolean[], ts = [LA, FUSHA]): WordExpectation => ({
      ...expectationFor(ts, boundaryPolicy(), byCount(0, 75.2, 64), () => pass.some(Boolean)),
      passEach: () => pass,
    });
    expect(exp([true, false]).centreEms).toEqual([0.365, 2.769]);
    expect(splittable([alif], LINE, boundaryPolicy(), exp([true, false]))).toBe(false);
    const lam = stroke(0.006 + 0.27, 0.6, 0.9, 400, 700);
    expect(wordBoundary([alif, lam], 700, LINE, boundaryPolicy(), exp([true, false])).kind).toBe('wait');
    // A whole لا written small (0.5x, 0.12 em: a third of its centreline) still ends at the split (R-87 part 2).
    expect(splittable([la(0.5)], LINE, boundaryPolicy(), exp([true, false]))).toBe(true);
    expect(0.245 * 0.5).toBeGreaterThan(PASS_SHARE * 0.365);
    // Any word it passes will do; without the per-target passes, the pass alone decides, as before.
    expect(splittable([alif], LINE, boundaryPolicy(), exp([true, true], [LA, target(0.03, 0, 1)]))).toBe(true);
    expect(splittable([alif], LINE, boundaryPolicy(), passing(yes, [LA, FUSHA]))).toBe(true);
  });

  it('R-90, R-91: a pass never finishes a word at the pause; after the rest a check would take, it cues Check word', () => {
    expect(firstFinish([la(0.5)], ticks(0, 8000), 'normal', passing(yes))).toBeNull();
    const asked: number[] = [];
    const exp = passing((n) => (asked.push(n), true));
    // Not asked before the rest is over: the caller gets a timer for it.
    expect(wordBoundary([la(0.5)], 1799, LINE, boundaryPolicy(), exp)).toEqual<Boundary>({ kind: 'wait', reason: 'small', until: 1800 });
    expect(asked).toEqual([]);
    expect(wordBoundary([la(0.5)], 1800, LINE, boundaryPolicy(), exp)).toEqual<Boundary>({ kind: 'cue' });
    expect(asked).toEqual([1]);
    // The rest is the one a check would take: P, or P and the grace while another target's marks are pending.
    expect(wordBoundary([la(0.5)], 1800, LINE, boundaryPolicy(), passing(yes, [LA, AFHAM]))).toMatchObject({ kind: 'wait', until: 2700 });
    expect(wordBoundary([la(0.5)], 2700, LINE, boundaryPolicy(), passing(yes, [LA, AFHAM]))).toEqual<Boundary>({ kind: 'cue' });
    // Ink that fails waits on with no timer, as before; without a pass test there is no timer at all.
    expect(wordBoundary([la(0.5)], 5000, LINE, boundaryPolicy(), passing(no))).toEqual<Boundary>({
      kind: 'wait',
      reason: 'small',
      until: null,
    });
    expect(wordBoundary([la(0.5)], 700, LINE, boundaryPolicy(), expectOf([LA]))).toEqual<Boundary>({
      kind: 'wait',
      reason: 'small',
      until: null,
    });
    // Over the floor, the pause finishes it as any word, and never asks the pass test.
    const big: number[] = [];
    expect(
      firstFinish(
        [la(1)],
        ticks(0, 6000),
        'normal',
        passing((n) => (big.push(n), false)),
      ),
    ).toMatchObject({
      reason: 'pause',
      count: 1,
      at: 600 + 1200,
    });
    expect(big).toEqual([]);
  });

  it('R-90, R-91: لا in two strokes with a look longer than the pause: a first stroke under the floor is cued, not checked', () => {
    // At print size: the two strokes together are as wide as la(1), 0.245 em; the first alone is under the floor.
    const first = stroke(0, 0.12, 0.6, 0, 400);
    const second = stroke(0.1, 0.145, 0.7, 2400, 2700);
    const exp = passing(yes, [LA], flat);
    expect(wordBoundary([first], 1600, LINE, boundaryPolicy(), exp)).toEqual<Boundary>({ kind: 'cue' });
    expect(firstFinish([first, second], ticks(0, 8000), 'normal', exp)).toMatchObject({ reason: 'pause', count: 2, at: 2700 + 1200 });
  });

  it('IV&V P2 and P3: لا under the floor, then the next word 0.39 em to its left at once: لا is ended at that stroke, alone', () => {
    const ink = [la(0.5, 0, 500), stroke(0.12 + 0.39, 0.5, 0.6, 700, 1300)];
    // The next word's first part raises no score over لا by the margin: it starts the next word.
    const exp = passing((n) => n === 1, [LA, AFHAM], byCount(0, 92, 60));
    expect(firstFinish(ink, ticks(0, 6000), 'normal', exp)).toMatchObject({ reason: 'next-word', count: 1, at: 1300 });
    // Before R-87 (no pass test, the floor from the advance) both were held as one word for the pause.
    const before = expectationFor([target(0.518, 0, 1), AFHAM], boundaryPolicy(), byCount(0, 92, 60));
    expect(firstFinish(ink, ticks(0, 6000), 'normal', before)).toMatchObject({ reason: 'pause', count: 2 });
  });

  it('ink that does not pass and is under the floor is still never ended, so a word written in parts is not cut', () => {
    // ا of أنا, then a 1.5 s look, then نا: the alif alone fails every target.
    const alif = stroke(0, 0.1, 0.7, 0, 400);
    const na = stroke(0.1 + 0.15, 0.5, 0.45, 1900, 2500);
    const ANA = target(0.55, 1, 2, 1);
    const exp = expectationFor([ANA, LA], boundaryPolicy(), flat, (n) => n === 2);
    expect(firstFinish([alif, na], ticks(0, 8000), 'normal', exp)).toMatchObject({ reason: 'pause', count: 2 });
  });

  it('nothing is cut earlier by the pass test: the body-then-dots and slow-writer sequences finish as without it', () => {
    const cases: [PenStroke[], TargetShape[], 'normal' | 'long', ((n: number) => number) | undefined][] = [
      [[stroke(0, 1.1, 0.35, 0, 900), dot(0.75, -0.25, 1500), dot(0.45, -0.25, 1700), dot(0.5, -0.3, 1900)], [BAYT], 'normal', flat],
      [
        [stroke(0, 0.12, 0.8, 0, 300), stroke(0.27, 1.0, 0.5, 600, 1500), dot(0.5, 0.5, 3000), dot(0, 0.9, 3200)],
        [AFHAM, NAAM],
        'normal',
        flat,
      ],
      [
        [
          stroke(0, 0.4, 0.3, 0, 500),
          stroke(0.49, 0.12, 0.8, 600, 900),
          stroke(0.7, 0.3, 0.75, 1000, 1200),
          stroke(1.08, 0.35, 0.3, 2700, 3300),
        ],
        [SALAM],
        'normal',
        flat,
      ],
      [
        [
          stroke(0, 0.4, 0.3, 0, 500),
          stroke(0.49, 0.12, 0.8, 600, 900),
          stroke(0.7, 0.3, 0.75, 1000, 1200),
          stroke(1.08, 0.35, 0.3, 2700, 3300),
        ],
        [SALAM],
        'long',
        flat,
      ],
      [[stroke(0, 0.9, 0.8, 0, 1200), stroke(0.9 + 0.6, 0.35, 0.3, 1400, 1900)], [SALAM], 'long', byCount(0, 78, 95)],
      [[stroke(0, 0.6, 0.67, 0, 700), stroke(1.2, 0.8, 0.5, 1000, 1700)], [MA, NAAM], 'normal', byCount(0, 96, 70)],
    ];
    for (const [ink, ts, pause, score] of cases) {
      const without = firstFinish(ink, ticks(0, 9000), pause, expectationFor(ts, boundaryPolicy(pause), score));
      // Even a pass test that passes every part: no stroke of these lies past the gap from ink under the floor.
      const withPass = firstFinish(ink, ticks(0, 9000), pause, expectationFor(ts, boundaryPolicy(pause), score, yes));
      expect(without).not.toBeNull();
      expect(withPass).toEqual(without);
    }
  });
});

describe('TO-42A: the piece after a letter that does not join (item A) and several answers (item J)', () => {
  // هذا as the model draws it at 200 px: هذ 0.89 em, then its alif 0.10 em away, 1.10 em in all. The
  // skeleton ink drops the ذ's tail (R-90's P3 artifact), so its هذ ends at 0.63 em and its alif sits
  // 0.38 em further on, past the gap.
  const HADHA: TargetShape = {
    centreEm: 0.95,
    dotCount: 1,
    fontSize: EM,
    mains: [
      { x0: 0, y0: 0, x1: 0.89 * EM, y1: 0.45 * EM },
      { x0: 0.99 * EM, y0: 0, x1: 1.1 * EM, y1: 0.67 * EM },
    ],
  };
  const hadh = stroke(0, 0.63, 0.35, 0, 600);
  const alif = stroke(1.01, 0.01, 0.62, 700, 900);

  it('has the reach rule values: 2 points (1 while the ink passes no word), 1.3 times the widest word, strokes up to 0.85 em', () => {
    expect([REACH_MARGIN, REACH_MARGIN_OPEN, REACH_ROOM, SHORT_EM]).toEqual([2, 1, 1.3, 0.85]);
    expect(expectOf([HADHA]).widthEm).toBeCloseTo(1.1, 5);
  });

  it('a short stroke within the word’s reach that raises the score by 2 points joins it: the alif of هذا (40A-01)', () => {
    // R-75 alone would split here: 4.5 points is under the join margin of 8.
    expect(withinReach([hadh], alif, LINE, boundaryPolicy(), expectOf([HADHA]))).toBe(true);
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), expectOf([HADHA], byCount(0, 92.5, 97)))).toEqual<Boundary>({
      kind: 'wait',
      reason: 'dots',
      until: 900 + 1200 + 900,
    });
    // The dot then comes, and the pause checks the whole word.
    expect(
      firstFinish([hadh, alif, dot(0.5, 0.5, 1000)], ticks(0, 4000), 'normal', expectOf([HADHA], byCount(0, 92.5, 97, 99))),
    ).toMatchObject({
      reason: 'pause',
      count: 3,
    });
  });

  it('the same stroke is the next word when it raises the score too little, lies past the reach, or is wide', () => {
    const split = { kind: 'finish', reason: 'next-word', count: 1 };
    // Ink that passes no word: 1 point is enough, under it is not.
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), expectOf([HADHA], byCount(0, 92.5, 93.5))).kind).toBe('wait');
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), expectOf([HADHA], byCount(0, 92.5, 93.4)))).toEqual(split);
    // Ink that passes a word (it may be whole): 2 points, when the stroke completes its last piece (fix round 2).
    const passing = (rise: number): WordExpectation => ({
      ...expectationFor([HADHA], boundaryPolicy(), byCount(0, 92.5, 92.5 + rise), () => true),
      pieceFitEach: (ks) => [ks[0] === 0 ? { piece: 40, before: 90 } : { piece: 95, before: 30 }],
    });
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), passing(2)).kind).toBe('wait');
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), passing(1.9))).toEqual(split);
    // Past 1.3 x 1.10 em from where the word began.
    const far = stroke(1.45, 0.01, 0.62, 700, 900);
    expect(withinReach([hadh], far, LINE, boundaryPolicy(), expectOf([HADHA]))).toBe(false);
    expect(wordBoundary([hadh, far], 900, LINE, boundaryPolicy(), expectOf([HADHA], byCount(0, 92.5, 97)))).toEqual(split);
    // Wider than 0.85 em, inside the reach of a 2 em word.
    const two: TargetShape = { centreEm: 1.0, dotCount: 0, fontSize: EM, mains: [{ x0: 0, y0: 0, x1: 2 * EM, y1: 100 }] };
    const wide = stroke(0.95, 0.9, 0.3, 700, 900);
    expect(withinReach([hadh], wide, LINE, boundaryPolicy(), expectOf([two]))).toBe(false);
    expect(wordBoundary([hadh, wide], 900, LINE, boundaryPolicy(), expectOf([two], byCount(0, 80, 85)))).toEqual(split);
  });

  it('after a whole word, the next word’s first stroke still splits at once: its score falls (every course pair, TO-42A report)', () => {
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), expectOf([HADHA], byCount(0, 99, 91)))).toMatchObject({
      kind: 'finish',
      count: 1,
    });
  });

  it('fix round 2, R-118: ink that passes takes a short stroke in its reach when the stroke completes its last piece', () => {
    const split = { kind: 'finish', reason: 'next-word', count: 1 };
    type Fit = { piece: number; before: number } | null;
    // Fits of the last piece (هذا: ا) and the piece before it (هذ), by stroke: hadh is the ink's last run,
    // alif the new stroke.
    const passing = (rise: number, hadh: Fit, al: Fit): WordExpectation => ({
      ...expectationFor([HADHA], boundaryPolicy(), byCount(0, 92, 92 + rise), () => true),
      pieceFitEach: (ks) => [ks[0] === 0 ? hadh : al],
    });
    const DHAL = { piece: 40, before: 90 },
      ALIF = { piece: 95, before: 35 };
    // هذ then its alif: the ink ends in ذ and the stroke is an alif. It completes the piece; 2 points join it.
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), passing(4.5, DHAL, ALIF))).toBe('completes');
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), passing(4.5, DHAL, ALIF)).kind).toBe('wait');
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), passing(1.9, DHAL, ALIF))).toEqual(split);
    // It completes the piece by its fits, but the word passed without it and fails with it (أدرس squeezed,
    // then في's ف): not 'completes', so R-75's margin decides.
    const failsWith = (rise: number): WordExpectation => ({ ...passing(rise, DHAL, ALIF), passEach: (c) => [c <= 1] });
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), failsWith(6.2))).toBe('lacks');
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), failsWith(6.2))).toEqual(split);
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), failsWith(8)).kind).toBe('wait');
    // A word that did not pass yet (صديقي's first strokes pass only as لم, another answer's word) may grow:
    // by the stroke's fits, or by its own score rising 2 points or more when the stroke does not fit the piece.
    const grows: WordExpectation = { ...passing(4.5, DHAL, ALIF), passEach: () => [false] };
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), grows)).toBe('completes');
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), grows).kind).toBe('wait');
    const part = { piece: 62, before: 80 };
    const growsBy = (rise: number): WordExpectation => ({
      ...passing(4.5, DHAL, part),
      passEach: () => [false],
      scoreEach: (c) => [c <= 1 ? 65 : 65 + rise],
    });
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), growsBy(14))).toBe('completes');
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), growsBy(1.9))).toBe('lacks');
    // The same ink passing its own word: no growth rule, R-75's margin.
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), { ...growsBy(14), passEach: () => [true] })).toBe('lacks');
    // The ink already ends in its piece (a whole word, however narrow): no join, even past R-75's margin
    // (آدم then أنا rose 9.6 at 1.1x and 0.32F).
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), passing(9.6, ALIF, ALIF))).toBe('whole');
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), passing(9.6, ALIF, ALIF))).toEqual(split);
    // The ink lacks its piece but the stroke does not fit it: R-75's margin decides, as on 5114e65.
    const odd = { piece: 50, before: 45 };
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), passing(5, DHAL, odd))).toBe('lacks');
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), passing(7.9, DHAL, odd))).toEqual(split);
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), passing(8, DHAL, odd)).kind).toBe('wait');
    // No clear answer for the ink's last run, or no live word of two pieces or more: R-75's margin.
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), passing(5, { piece: 70, before: 66 }, ALIF))).toBeNull();
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), passing(5, { piece: 96, before: 92 }, ALIF))).toBeNull();
    // Only a word the ink passes can be whole: قبلت's last run fits أنا's نا, but the ink passes قبلت, not أنا.
    expect(
      lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), { ...passing(9.6, { piece: 87, before: 66 }, ALIF), passEach: () => [false] }),
    ).toBeNull();
    expect(
      lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), { ...passing(9.6, { piece: 87, before: 66 }, ALIF), passEach: () => [true] }),
    ).toBe('whole');
    // A run that fits both pieces well is no clear answer: أنا's نا (96 as نا, 89 as أ), and the لا of أولاد
    // stretched to 1.5 of its width (99 as د, 90 as لا), where the next stroke is its own د.
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), passing(5, { piece: 96, before: 89 }, ALIF))).toBeNull();
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), passing(5, { piece: 99, before: 90 }, ALIF))).toBeNull();
    // آدم's م: 87 as م, 66 as د. Whole.
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), passing(5, { piece: 87, before: 66 }, ALIF))).toBe('whole');
    expect(lastPiece([hadh, alif], 1, LINE, boundaryPolicy(), passing(5, null, null))).toBeNull();
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), passing(7.9, null, null))).toEqual(split);
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), passing(8, null, null)).kind).toBe('wait');
  });

  it('fix round 2: the piece fits are asked only when they can change the answer (each is a scorer run)', () => {
    const asked: string[] = [];
    const exp = (rise: number, run: { piece: number; before: number }): WordExpectation => ({
      ...expectationFor([HADHA], boundaryPolicy(), byCount(0, 92, 92 + rise), () => true),
      pieceFitEach: (ks) => {
        asked.push(ks.join());
        return [ks[0] === 0 ? run : { piece: 95, before: 35 }];
      },
    });
    // Under the reach margin of 2 every answer splits: nothing is asked.
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), exp(1.9, { piece: 40, before: 90 })).kind).toBe('finish');
    expect(asked).toEqual([]);
    // The run is the word's last piece (whole): the stroke's own fits are not needed.
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), exp(9.6, { piece: 87, before: 66 })).kind).toBe('finish');
    expect(asked).toEqual(['0']);
    // The run lacks the piece: then the stroke is asked too, and it completes the word.
    asked.length = 0;
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), exp(4.5, { piece: 40, before: 90 })).kind).toBe('wait');
    expect(asked).toEqual(['0', '1']);
  });

  it('fix round 2: body strokes that meet within the part gap are one run (بعيد drawn in two strokes, then its alif)', () => {
    // بع, then يد starting 0.005 em past it, then the alif 0.3 em further on, inside the reach. As runs: يد
    // alone fits neither ا nor بعيد; بع with يد is بعيد. The alif raises the score by 6.4, under R-75's 8.
    const ba = stroke(0, 0.5, 0.3, 0, 300);
    const fits = (ks: readonly number[]) => {
      const k = ks.join();
      return [k === '0,1' ? { piece: 40, before: 88 } : k === '2' ? { piece: 100, before: 36 } : { piece: 39, before: 43 }];
    };
    const exp: WordExpectation = {
      ...expectationFor([HADHA], boundaryPolicy(), byCount(0, 80, 90, 96.4), () => true),
      pieceFitEach: fits,
    };
    const near = stroke(0.505, 0.3, 0.35, 350, 600);
    const al = stroke(1.105, 0.01, 0.62, 700, 900);
    expect(withinReach([ba, near], al, LINE, boundaryPolicy(), exp)).toBe(true);
    expect(lastPiece([ba, near, al], 2, LINE, boundaryPolicy(), exp)).toBe('completes');
    expect(wordBoundary([ba, near, al], 1000, LINE, boundaryPolicy(), exp).kind).toBe('wait');
    // 0.1 em apart, past partJoinEm (0.08 em): two parts, the run is يد alone, with no clear answer, and
    // R-75's margin splits.
    const apart = stroke(0.6, 0.3, 0.35, 350, 600);
    const al2 = stroke(1.2, 0.01, 0.62, 700, 900);
    expect(withinReach([ba, apart], al2, LINE, boundaryPolicy(), exp)).toBe(true);
    expect(lastPiece([ba, apart, al2], 2, LINE, boundaryPolicy(), exp)).toBeNull();
    expect(wordBoundary([ba, apart, al2], 1000, LINE, boundaryPolicy(), exp)).toEqual({ kind: 'finish', reason: 'next-word', count: 2 });
  });

  it('fix round 2: a stroke past the reach, or wide, is R-75’s alone; ink that passes nothing keeps the open margin', () => {
    const far = stroke(1.45, 0.01, 0.62, 700, 900);
    const passing = (rise: number): WordExpectation => ({
      ...expectationFor([HADHA], boundaryPolicy(), byCount(0, 92, 92 + rise), () => true),
      pieceFitEach: (ks) => [ks[0] === 0 ? { piece: 40, before: 90 } : { piece: 95, before: 35 }],
    });
    expect(wordBoundary([hadh, far], 900, LINE, boundaryPolicy(), passing(5))).toMatchObject({ kind: 'finish', count: 1 });
    expect(wordBoundary([hadh, far], 900, LINE, boundaryPolicy(), passing(8)).kind).toBe('wait');
    // Passing nothing: 1 point within the reach joins, whatever the piece fits say.
    const open: WordExpectation = { ...expectOf([HADHA], byCount(0, 55, 56)), pieceFitEach: () => [{ piece: 95, before: 95 }] };
    expect(wordBoundary([hadh, alif], 900, LINE, boundaryPolicy(), open).kind).toBe('wait');
  });

  it('the reach is measured left to right too', () => {
    const ltr: PadLine = { ...LINE, dir: 'ltr' };
    const a: PenStroke = { down: 0, up: 300, start: { x: 100, y: 230 }, box: { x0: 100, y0: 200, x1: 226, y1: 260 }, length: 160 };
    const near: PenStroke = { down: 400, up: 600, start: { x: 302, y: 230 }, box: { x0: 302, y0: 140, x1: 304, y1: 260 }, length: 120 };
    const exp = { ...expectOf([HADHA]), score: byCount(0, 92.5, 97) };
    expect(withinReach([a], near, ltr, boundaryPolicy(), exp)).toBe(true);
    expect(wordBoundary([a, near], 600, ltr, boundaryPolicy(), exp).kind).toBe('wait');
  });

  // عندي, written before its ي, scores 97 as غدا, another answer's first word; with the ي it is 92 as عندي.
  const INDI = target(1.5, 3, 2);
  const GHADAN = target(1.0, 1, 2);
  const ind = stroke(0, 0.95, 0.3, 0, 600);
  const ya = stroke(1.28, 0.47, 0.26, 700, 900);
  const scores = [
    [0, 0],
    [75, 96.8],
    [92, 70],
  ];

  it('J: while the ink passes no target, a stroke joins when it raises its own target’s score, though the best score falls (40C-03)', () => {
    const exp: WordExpectation = {
      ...expectOf([INDI, GHADAN], (c) => Math.max(...scores[c])),
      scoreEach: (c) => scores[c],
      passEach: () => [false, false],
    };
    expect(wordBoundary([ind, ya], 900, LINE, boundaryPolicy(), exp).kind).toBe('wait');
    // Without the per-target scores, R-75's best-score test splits it (96.8 to 92).
    expect(
      wordBoundary(
        [ind, ya],
        900,
        LINE,
        boundaryPolicy(),
        expectOf([INDI, GHADAN], (c) => Math.max(...scores[c])),
      ).kind,
    ).toBe('finish');
  });

  it('J: ink that passes a target keeps R-75’s best-score test, so a whole word never takes the next stroke this way', () => {
    const exp: WordExpectation = {
      ...expectOf([INDI, GHADAN], (c) => Math.max(...scores[c])),
      scoreEach: (c) => scores[c],
      passEach: () => [false, true],
    };
    expect(wordBoundary([ind, ya], 900, LINE, boundaryPolicy(), exp)).toMatchObject({ kind: 'finish', reason: 'next-word', count: 1 });
  });
});

describe('TO-42D A (R3-1): a live word the ink does not pass has a say only when the stroke makes it the better fit', () => {
  type Fit = { piece: number; before: number } | null;
  // Two pieces, 1.1 em wide, as HADHA above: the stroke 0.38 em past the ink lies within the word's reach.
  const TWO: TargetShape = {
    centreEm: 0.95,
    dotCount: 1,
    fontSize: EM,
    mains: [
      { x0: 0, y0: 0, x1: 0.89 * EM, y1: 0.45 * EM },
      { x0: 0.99 * EM, y0: 0, x1: 1.1 * EM, y1: 0.67 * EM },
    ],
  };
  const word = stroke(0, 0.63, 0.35, 0, 600);
  const next = stroke(1.01, 0.01, 0.62, 700, 900);
  /** Live targets with their shape scores and passes without the stroke (`was`) and with it (`now`), and their piece fits. */
  const live = (o: { was: number[]; now: number[]; pass: boolean[]; passNow?: boolean[]; run: Fit[]; fit: Fit[] }): WordExpectation => ({
    ...expectationFor(
      o.was.map(() => TWO),
      boundaryPolicy(),
      (c) => Math.max(...(c <= 1 ? o.was : o.now)),
      (c) => (c <= 1 ? o.pass : (o.passNow ?? o.pass)).some(Boolean),
    ),
    scoreEach: (c) => (c <= 1 ? o.was : o.now),
    passEach: (c) => (c <= 1 ? o.pass : (o.passNow ?? o.pass)),
    pieceFitEach: (ks) => (ks[0] === 0 ? o.run : o.fit),
  });
  const split = { kind: 'finish', reason: 'next-word', count: 1 };

  it('أنا written narrow, then أفهم’s alif (m1-l3 listen 4): أفهم grows, but أنا, which the ink passes, stays the better fit; R-75 splits', () => {
    // The round 3 trace: أنا 90.5 to 94.0, أفهم 47.3 to 64.5; the ink's last run fits أنا's نا at 95.1 and أ at 89.8
    // (no clear answer), and أفهم's أ at 89.8, فهم at 39.1 (it lacks its last piece).
    const exp = live({
      was: [90.5, 47.3],
      now: [94.0, 64.5],
      pass: [true, false],
      run: [
        { piece: 95.1, before: 89.8 },
        { piece: 39.1, before: 89.8 },
      ],
      fit: [
        { piece: 60, before: 90 },
        { piece: 45, before: 90 },
      ],
    });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp)).toBe('lacks');
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), exp)).toEqual(split);
  });

  it('الطالبة written narrow, then طويلة’s first stroke (ab-u9 written 5): it fits الطالب’s last piece, but الطالبة stays the better fit', () => {
    // The stroke fits لب at 77.9 and لطا at 72.8; with it الطالب scores 87.5 and الطالبة, which the ink passes, 89.1.
    const exp = live({
      was: [70, 85],
      now: [87.5, 89.1],
      pass: [false, true],
      run: [
        { piece: 60, before: 80 },
        { piece: 85, before: 80 },
      ],
      fit: [
        { piece: 77.9, before: 72.8 },
        { piece: 50, before: 60 },
      ],
    });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp)).toBe('lacks');
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), exp)).toEqual(split);
  });

  it('صديقي after لم (40C-03) still joins: the stroke lifts صديقي above لم, the word the ink passes', () => {
    const fits = (rise: number) =>
      live({
        was: [76.3, 58.7, 64.8],
        now: [67.4, 52.8, 64.8 + rise],
        pass: [true, false, false],
        run: [null, null, { piece: 40, before: 90 }],
        fit: [null, null, { piece: 95, before: 35 }],
      });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), fits(14.1))).toBe('completes');
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), fits(14.1)).kind).toBe('wait');
    // The same stroke lifting صديقي to 67.3 only, under لم's 67.4: لم stays the better fit.
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), fits(2.5))).toBe('lacks');
    // By its own score alone (the stroke does not fit the piece), the same test.
    const grows = (to: number) =>
      live({
        was: [76.3, 58.7, 64.8],
        now: [67.4, 52.8, to],
        pass: [true, false, false],
        run: [null, null, { piece: 40, before: 90 }],
        fit: [null, null, { piece: 50, before: 60 }],
      });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), grows(78.9))).toBe('completes');
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), grows(67.3))).toBe('lacks');
  });

  it('أنا written narrow, then سعيد’s first stroke (ak1-c11 together 4): أشعر rises above أنا, but the ink already ends in أنا’s نا', () => {
    // The trace at 0.6 of the width, 1x, 0.26F: أشعر 49.2 to 92.9, أنا (which the ink passes) 90.5 to 77.5. The run
    // fits أشعر's أ (89.8) far better than شعر (37.8), and the stroke fits شعر (80.6); but it fits أنا's نا at 95.1.
    const exp = (anaRun: Fit) =>
      live({
        was: [49.2, 90.5, 48.3, 47],
        now: [92.9, 77.5, 76.5, 65],
        pass: [false, true, false, false],
        run: [{ piece: 37.8, before: 89.8 }, anaRun, { piece: 95.1, before: 41.9 }, null],
        fit: [{ piece: 80.6, before: 48.8 }, { piece: 59.9, before: 48.8 }, { piece: 59.9, before: 78.1 }, null],
      });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp({ piece: 95.1, before: 89.8 }))).toBe('lacks');
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), exp({ piece: 95.1, before: 89.8 }))).toEqual(split);
    // Were the ink not to end in أنا's last piece, أشعر would take the stroke as its own.
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp({ piece: 70, before: 89.8 }))).toBe('completes');
  });

  it('هذ then its alif where سوء is live (40C-02): the ink passes سوء and ends like its ء, but is likelier as هذا, which the alif completes', () => {
    // The trace at the font's width, 1x and 1.05x: هذا 92.5 to 97.0 (not passed: its dot is not written), سوء 72.4 to
    // 74.5 (passed). The run fits هذا's ا at 48.3 and هذ at 85.3, and سوء's ء at 86.5 and سو at 71.3.
    const exp = (sooWas: number) =>
      live({
        was: [92.5, sooWas],
        now: [97.0, 74.5],
        pass: [false, true],
        run: [
          { piece: 48.3, before: 85.3 },
          { piece: 86.5, before: 71.3 },
        ],
        fit: [
          { piece: 100, before: 40.8 },
          { piece: 70, before: 26.7 },
        ],
      });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(72.4))).toBe('completes');
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), exp(72.4)).kind).toBe('wait');
    // Were the ink likelier as سوء, it would be a whole سوء, and the alif the next word's.
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(93))).toBe('lacks');
  });

  it('الدرس written narrow, then الثاني’s alif (ak1-c9 together 4): it reads as هذا with the alif, but the ink was likeliest as الدرس and هو rises too', () => {
    // The trace at 0.6 of the width, 1x, 0.26F. Targets هذا, لا, هو, الدرس, الثاني; the ink passes هو and الدرس. Its
    // last run (the squeezed س) fits هذا's هذ at 76.5 and ا at 31.3, and the alif fits ا at 100.
    const exp = (huNow: number, hadhaWas = 82.7) =>
      live({
        was: [hadhaWas, 60.9, 86.2, 88.3, 86.2],
        now: [91.5, 62.5, huNow, 86.4, 83.5],
        pass: [false, false, true, true, false],
        run: [{ piece: 31.3, before: 76.5 }, null, null, { piece: 69.0, before: 81.9 }, { piece: 85.6, before: 92.0 }],
        fit: [{ piece: 100, before: 41.6 }, null, null, { piece: 48.3, before: 73.6 }, { piece: 47.5, before: 37.5 }],
      });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(87.6))).toBe('lacks');
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), exp(87.6))).toEqual(split);
    // Had the ink been likeliest as هذا already, the alif would be هذا's.
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(87.6, 89))).toBe('completes');
  });

  it('يسكنون written narrow, then في’s first stroke at 390 px (ak1-c3 together 4): عائلتي rises above it, but the ink ends in its ن', () => {
    // 0.6 of the width, 0.8x: هم 86.7, يسكنون 86.3 (the only word the ink passes), عائلتي 83.9 to 85.1 with the stroke,
    // يسكنون 82.8. The run fits يسكنون's ن at 93.9 (43.4 as يسكنو); the stroke fits عائلتي's ئلتي at 77.9.
    const exp = (ailatiWas: number, ailatiNow = 85.1) =>
      live({
        was: [86.7, 86.3, ailatiWas, 78.9],
        now: [90.1, 82.8, ailatiNow, 76.7],
        pass: [false, true, false, false],
        run: [null, { piece: 93.9, before: 43.4 }, { piece: 56.2, before: 81.9 }, null],
        fit: [null, { piece: 77.8, before: 63.1 }, { piece: 77.9, before: 77.0 }, null],
      });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(83.9))).toBe('lacks');
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), exp(83.9))).toEqual(split);
    // Were the ink likeliest as عائلتي, and the stroke to lift it, the stroke would complete عائلتي.
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(87, 91))).toBe('completes');
  });

  it('a lowering counts only by the reach margin: الدرس then الثاني’s alif at 390 px lowers الدرس by 0.7 only', () => {
    const exp = (darsNow: number) =>
      live({
        was: [81.7, 62, 86, 87.9, 86.2],
        now: [91, 61.6, 88.4, darsNow, 86.1],
        pass: [false, false, false, true, false],
        run: [{ piece: 31.6, before: 76.2 }, null, null, { piece: 68.0, before: 81.8 }, { piece: 85.7, before: 92.7 }],
        fit: [{ piece: 100, before: 41 }, null, null, { piece: 48.3, before: 74.6 }, { piece: 46.9, before: 37.6 }],
      });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(87.2))).toBe('lacks');
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(85.9))).toBe('completes');
  });

  it('الموضوع written narrow, then سهلا’s first stroke (ak3-l7 listen 6): the stroke fits its ع but lowers it; the rise is سهلا’s', () => {
    // 0.6 of the width, 1x, 0.26F. The ink passes الموضوع (86.7); its run fits ضو at 84.9 and ع at 61.1, and the stroke
    // fits ع at 74.9 and ضو at 68.8. With the stroke الموضوع falls to 82.8 and سهلا, which the ink does not pass, rises
    // from 84.3 to 91.2: the best score rises by 4.5, under R-75's 8, so the stroke is the next word's.
    const exp = (mawduNow: number) =>
      live({
        was: [86.7, 84.3],
        now: [mawduNow, 91.2],
        pass: [true, false],
        run: [{ piece: 61.1, before: 84.9 }, null],
        fit: [{ piece: 74.9, before: 68.8 }, null],
      });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(82.8))).toBe('lacks');
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), exp(82.8))).toEqual(split);
    // Had it lifted الموضوع by the reach margin, it would complete الموضوع.
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(88.7))).toBe('completes');
  });

  it('a word the ink passes is whole only while it is the likeliest live word (الساعة at 1.2 of its width, 1.3x, ak1-c9 listen 4)', () => {
    // الساعة's first 5 strokes pass as أنا (68.4), and their last run fits نا at 91.4 and أ at 28.3, but they score
    // 82.2 as الساعة. Not whole: R-75's margin decides, and the 6th stroke (a rise of 8.9) joins, as on 5114e65.
    const exp = (anaWas: number) =>
      live({
        was: [81.1, anaWas, 82.2],
        now: [91.1, 68.2, 89.4],
        pass: [false, true, false],
        run: [
          { piece: 34.8, before: 28.3 },
          { piece: 91.4, before: 28.3 },
          { piece: 83.3, before: 82.4 },
        ],
        fit: [null, null, null],
      });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(68.4))).toBeNull();
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), exp(68.4)).kind).toBe('wait');
    // Were the ink likelier as أنا, it would be whole, and the stroke the next word's even past the margin.
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), exp(88))).toBe('whole');
    expect(wordBoundary([word, next], 900, LINE, boundaryPolicy(), exp(88))).toEqual(split);
  });

  it('with one live target nothing changes: there is no other word to have a say', () => {
    const one = (rise: number): WordExpectation => ({
      ...expectationFor([TWO], boundaryPolicy(), byCount(0, 92, 92 + rise), () => true),
      scoreEach: (c) => [c <= 1 ? 92 : 92 + rise],
      passEach: () => [true],
      pieceFitEach: (ks) => [ks[0] === 0 ? { piece: 40, before: 90 } : { piece: 95, before: 35 }],
    });
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), one(4.5))).toBe('completes');
    expect(lastPiece([word, next], 1, LINE, boundaryPolicy(), { ...one(9.6), pieceFitEach: () => [{ piece: 95, before: 35 }] })).toBe(
      'whole',
    );
  });
});

/**
 * TO-54 item A (cold run friction 20): a right word written on at once was checked with the next word and missed when the
 * next word's first stroke was written small, under the dot size: the م of من after تخرجت, the ع of عملت after أنا, the
 * ز of زميل after عندي, all at 0.7 of the print's width at 390 px (10 to 14 px on a 56 px line). Such a small body on the
 * line is weighed as the next word's start; dots, hamzas and taps still never are.
 */
describe('TO-54 A: a small first stroke of the next word, on the line', () => {
  const policy = boundaryPolicy();
  const word = stroke(0, 1.1, 0.35, 0, 600);
  const exp = expectOf([target(1, 0, 1)], flat);
  it('has the values: 0.15 em and more, its bottom within 0.12 em of the baseline', () => {
    expect([SMALL_BODY_EM, ON_LINE_EM]).toEqual([0.15, 0.12]);
  });
  it('tells a small body from a dot, a hamza and a tap', () => {
    // The م of من at 0.7 on a 56 px line: 10 by 10 px, sitting on the line.
    const meem = stroke(1.1 + 0.3, 0.18, 0.18, 700, 900);
    expect(isDotMark(meem, LINE, policy)).toBe(true);
    expect(isSmallBody(meem, LINE, policy)).toBe(true);
    // A dot over a tooth, a dot below the line, a hamza over an alif, a tap on the line: never.
    expect(isSmallBody(dot(1.4, 0.3, 700), LINE, policy)).toBe(false);
    expect(isSmallBody(dot(1.4, -0.15, 700), LINE, policy)).toBe(false);
    expect(isSmallBody(stroke(1.4, 0.18, 0.18, 700, 900, 0.55), LINE, policy)).toBe(false);
    expect(isSmallBody(stroke(1.4, 0.05, 0.05, 700, 760), LINE, policy)).toBe(false);
    // A dot sitting just over the line (F-2 f's) spans under 0.15 em.
    expect(isSmallBody(dot(1.7, 0.1, 700), LINE, policy)).toBe(false);
    // A body stroke is not dot-sized, so it is not a small body: it is weighed as before.
    expect(isSmallBody(stroke(1.4, 0.4, 0.4, 700, 900), LINE, policy)).toBe(false);
  });
  it('a small body past the gap ends the word before it at its pen up (it was taken into the word before)', () => {
    const meem = stroke(1.1 + 0.3, 0.18, 0.18, 700, 900);
    expect(wordBoundary([word, meem], 900, LINE, policy, exp)).toMatchObject({ kind: 'finish', reason: 'next-word', count: 1 });
    // Inside the gap it is the same word.
    expect(wordBoundary([word, stroke(1.1 + 0.2, 0.18, 0.18, 700, 900)], 900, LINE, policy, exp).kind).toBe('wait');
    // When it raises the score by the margin it joins, as any stroke does.
    expect(wordBoundary([word, meem], 900, LINE, policy, expectOf([target(1, 0, 1)], byCount(0, 70, 80))).kind).toBe('wait');
  });
  it('a hamza or a dot past the gap still never starts the next word', () => {
    expect(wordBoundary([word, stroke(1.4, 0.18, 0.18, 700, 900, 0.55)], 900, LINE, policy, exp).kind).toBe('wait');
    expect(wordBoundary([word, dot(1.4, -0.2, 700)], 900, LINE, policy, exp).kind).toBe('wait');
  });
});

/**
 * TO-54 item B (cold run friction 19): where the next word may have started, for the writing pad's check that the strokes
 * from there are the next word when the rule kept a wrong word whole.
 */
describe('TO-54 B: next-word starts in kept ink', () => {
  const policy = boundaryPolicy();
  const word = stroke(0, 1.1, 0.35, 0, 600);
  it('lists the strokes started past the gap, on the line, the widest gap first', () => {
    const piece = stroke(1.1 + 0.3, 0.2, 0.6, 700, 800);
    const next = stroke(1.1 + 0.3 + 0.2 + 0.5, 0.6, 0.4, 900, 1100);
    const inside = stroke(1.1 + 0.3 + 0.2 + 0.5 + 0.6 + 0.1, 0.3, 0.3, 1200, 1300);
    expect(nextWordStarts([word, piece, next, inside], LINE, policy)).toEqual([2, 1]);
  });
  it('never a dot, a hamza above the line, a stroke inside the gap or one still being written; a small body counts', () => {
    expect(nextWordStarts([word, dot(1.6, 0.1, 700)], LINE, policy)).toEqual([]);
    expect(nextWordStarts([word, stroke(1.4, 0.18, 0.18, 700, 900, 0.55)], LINE, policy)).toEqual([]);
    expect(nextWordStarts([word, stroke(1.1 + 0.2, 0.5, 0.4, 700, 900)], LINE, policy)).toEqual([]);
    expect(nextWordStarts([word, stroke(1.6, 0.5, 0.4, 700, null)], LINE, policy)).toEqual([]);
    expect(nextWordStarts([word, stroke(1.4, 0.18, 0.18, 700, 900)], LINE, policy)).toEqual([1]);
  });
  it('needs a body before it: a dot then a stroke is not a word and the next', () => {
    expect(nextWordStarts([dot(0, 0.3, 0), stroke(0.5, 0.5, 0.4, 100, 300)], LINE, policy)).toEqual([]);
  });
});
