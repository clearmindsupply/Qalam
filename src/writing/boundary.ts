import { bh, bw, unionAll as union0, type Box } from '../core/geom';

/**
 * When a word written on the flow line is finished (MER-02-flow sections 4 and 13; TO-28 Q3 and Q4
 * after its fix round 2, rulings R-75 to R-77). Lifted whole from the spike prototype
 * (tests/spike/proto/boundary.ts on wt/TO-28 at 58f71f7) with its values and rules unchanged, but
 * for three things: the box helpers come from core/geom; (R-77, IV&V F-13) the next-word gap is
 * measured from the edge of the far stroke's box nearest the unchecked ink, not from its start
 * point, since the decision is taken at its pen up; and (R-87 as narrowed by R-90, TO-30 IV&V F-1)
 * the size floor is taken from each target's centreline width, and at the next-word split ink that
 * passes a live target counts as a word whatever its width.
 * Pure: it reads pen events and the pad's line, never the clock, the DOM or the scorer (the caller
 * passes in the score and the pass test). The caller (the writing pad) calls it at every pen down, at every pen up, and
 * when the timer it asked for runs out, and acts on the answer.
 *
 * A word is finished in one of two ways (TO-28 fix round 2, ruling R-75):
 * - next word: at the pen up of a stroke S that is not a dot mark and starts beyond the leading edge
 *   of the ink A before it (to its left in Arabic) by more than the gap, on the line, the caller's
 *   `score` gives the best score of A and of A+S over the live targets. If A+S beats A by the join
 *   margin, S is part of the word (the next part of a word written with a wide gap); otherwise A is
 *   finished at once, pass or miss, and S starts the next word.
 * - pause: the pen has been up for the pause, and longer while the ink has fewer marks or parts than
 *   the most any possible word has (dots and hamza are often added after the body). Marks and parts
 *   are counted the same way on the ink and on the targets (`expectationFor`): a mark is anything
 *   under 0.3 em (a flat one, such as a dash or a madda, stands for two), hamza included; parts on
 *   the ink are body strokes grouped along the line, so a part written letter by letter is one part.
 *   Marks and parts lengthen the wait; they never decide a split.
 * Ink too small to be the whole word is never judged by the pause: a word written in parts at
 * non-joining letters (ا د ذ ر ز و) leaves the pen up between parts. The size floor is 0.6 of the
 * narrowest possible word's centreline width, the width a pen covers writing it at print size, not
 * its print advance (R-87 part 1; TO-30 IV&V F-1: لا written at print size was never judged). At the
 * next-word split, ink under the floor that passes a possible word with the item's scorer counts as
 * a word, and the score comparison decides (R-87 part 2 as narrowed by R-90): a part of a short word
 * can pass as the word, so a pass never ends a word at the pause. There, after the rest a check would
 * take, ink under the floor that passes cues Check word instead, so a small short word is never a
 * silent dead end (R-91).
 *
 * TO-42A (40A-01, 40C-01): the piece after a letter that does not join (the final alif of هذا and جدا, the ة
 * of جريدة, the م of يستخدم) is a small share of the word, so it raises the score by only 4 to 8 points, and
 * R-75 took it as the next word. A short stroke (no wider than 0.85 em; the last ت of والمستشفيات at 1.3x is
 * 0.78 em) within the word's reach (the widest possible word's print width times the room a hand takes
 * against print, 1.3 as FLOW_ROOM, from where the word began) is weighed in two ways:
 * - While the ink before it passes no possible word, it joins when it raises the score by 1 point.
 * - Fix rounds 1 and 2 (IV&V F-1 and N-1, R-118): ink that passes may be a whole word. The scorer fits ink
 *   to the model's box, so a stroke beyond a whole word can raise its score (the alif of أنا raised آدم's by
 *   up to 9.6 points), and a whole word written narrow fits a start of itself better than itself. So ink
 *   that passes keeps R-75's margin, and only the last-piece rule (`lastPiece`) may decide a short stroke
 *   in its reach otherwise: the stroke joins when it completes the word's last piece, judged by
 *   its own shape and by the shape of the ink's last run, and it does not when the ink already ends in that
 *   piece. The measurement over every course word pair, at both sizes, 0.6 to 1.5 of the print's width and
 *   0.8x to 1.3x, is in the TO-42A report (fix round 2).
 * - TO-42D (R3-1): with several live targets (answers that start with different words), a live word the ink
 *   does not pass may claim the stroke only when the stroke makes it the better fit than the words the ink
 *   passes, and a word the ink passes is whole only while it is the likeliest word. The measurement over every
 *   such position, at both sizes, at the same widths and scales, is in the TO-42D report.
 */

/** One pen stroke as the pad sees it. Times in ms on one clock (PointerEvent.timeStamp). */
export interface PenStroke {
  down: number;
  /** Null while the pen is still down */
  up: number | null;
  /** Where the pen went down, pad px */
  start: { x: number; y: number };
  /** Box of the stroke so far, pad px */
  box: Box;
  /** Path length so far, pad px */
  length: number;
}

/** The flow line on the pad (flowLine.ts `padLine`): F and the guide y values, pad px. */
export interface PadLine {
  /** One em of the guide font, pad px */
  em: number;
  ascender: number;
  baseline: number;
  descender: number;
  dir: 'rtl' | 'ltr';
}

/**
 * What the next word can be, from the targets still possible. Build it with `expectationFor`.
 * Without it only the size of the ink is checked and there is no next-word rule.
 */
export interface WordExpectation {
  /** Narrowest possible word's centreline width, ems at the pad's font size: the size floor (R-87) */
  minWidthEm: number;
  /** Widest possible word's print width, ems: the word's reach (TO-42A). Without it there is no reach rule. */
  widthEm?: number;
  /** Most dot marks any possible word has: its dots plus its dot-sized parts such as hamza */
  marks: number;
  /** Most body parts any possible word has, marks not counted */
  parts: number;
  /**
   * The best score of the ink made of the first `count` unchecked strokes over the live targets,
   * with the item's scorer at each target's slot layout: the shape score, 100 x F^0.75 with
   * F = 2PR / (P + R) from the scorer's precision and recall, so a part whose dots are not written yet
   * is not capped at the pass score minus one. Asked at the pen up of a stroke started past the gap,
   * for the strokes before it and with it. Cache it per stroke count; drop the cache when strokes
   * change. Without it there is no next-word rule: only the pause ends a word.
   */
  score?: (count: number) => number;
  /**
   * Does the ink made of the first `count` unchecked strokes pass a live target with the item's
   * scorer? At the next-word split, for the ink before a stroke started past the gap: ink that passes
   * may be ended there whatever its width, and the score comparison decides (R-87 part 2, narrowed by
   * R-90). At the pause, only for ink under the floor once the rest is over: a pass cues Check word
   * and judges nothing (R-91). Without it only the size floor decides.
   */
  passes?: (count: number) => boolean;
  /** Each live target's shape score for the first `count` strokes, in target order (TO-42A item J) */
  scoreEach?: (count: number) => readonly number[];
  /** Whether the first `count` strokes pass each live target, in target order (TO-42A item J) */
  passEach?: (count: number) => readonly boolean[];
  /**
   * How well the ink made of these unchecked strokes (by index) fits the last piece of each live target and
   * the piece before it (ScriptConfig.finalPiece: هذا's ا and هذ), as shape scores, in target order; null for a
   * target of one piece (TO-42A fix round 2, R-118). Asked only at the next-word split, for ink that passes a
   * live target. Without it the split does not ask.
   */
  pieceFitEach?: (strokes: readonly number[]) => readonly ({ piece: number; before: number } | null)[];
  /** Each live target's centreline width, ems, in target order: with `passEach`, the pass share at the split (TO-42D B) */
  centreEms?: readonly number[];
}

/** One possible target as the pad's model draws it at the line's size. */
export interface TargetShape {
  /** Centreline width at F, ems: flowLine.ts `bodyCentreline` of the model at F, over F (R-87) */
  centreEm: number;
  /** getRefInfo(t, layout, script).dotCount */
  dotCount: number;
  /** getRefInfo(t, layout, script).main boxes, px */
  mains: readonly Box[];
  /** That layout's font size, px */
  fontSize: number;
}

export interface BoundaryPolicy {
  /** Pen-up time that ends a word */
  pauseMs: number;
  /** Extra wait while the ink has fewer marks or parts than the most any possible word has */
  dotGraceMs: number;
  /** A stroke starting this many ems beyond the leading edge of the ink before it is weighed as the next word's start */
  gapEm: number;
  /** It joins the word only if the best score with it beats the best score without it by this many points */
  joinMargin: number;
  /**
   * A short stroke within the word's reach joins it if it raises the best score by this many points
   * (TO-42A): the last piece of a word after a non-joining letter
   */
  reachMargin: number;
  /** The same while the ink before it passes no possible word (ink that passes one: see pieceFloor) */
  reachMarginOpen: number;
  /** The word's reach: the widest possible word's print width times this, from where the word began */
  reachRoom: number;
  /** A stroke no wider than this many ems counts as short for the reach rule */
  shortEm: number;
  /**
   * The last-piece rule (fix round 2): the ink's last run counts as the piece before the last piece when it
   * fits that by `pieceMargin` more than the last piece; a short stroke then completes the word when it fits
   * the last piece by at least `pieceFloor`, and better than the piece before
   */
  pieceFloor: number;
  pieceMargin: number;
  /** The run counts as the last piece itself when it fits it by at least `wholeFloor` and by `wholeMargin` more than the piece before */
  wholeFloor: number;
  wholeMargin: number;
  /** Body strokes whose spans along the line come within this many ems are one part of the ink */
  partJoinEm: number;
  /** Ink narrower than this share of the narrowest possible word is too small to judge */
  minWidthShare: number;
  /**
   * At the next-word split, ink under that floor that passes a live word counts as a word only if it spans at least
   * this share of the centreline of a word it passes (TO-42D B): a lone alif, the first stroke of ال, passes as لا
   */
  passShare: number;
  /** And the longest stroke must reach this many ems (a lone dot or hamza is never a word) */
  minBodyEm: number;
  /** A next-word start must lie within the guide band widened by this many ems (on a pad taller than the line) */
  bandEm: number;
  /** A stroke smaller than this many ems that is also short counts as a dot mark */
  dotEm: number;
  /**
   * A dot-sized stroke that spans at least this many ems and sits on the line (`onLineEm`) is a small body: it may start
   * the next word (TO-54 item A). A tap or a dot never spans this much.
   */
  smallBodyEm: number;
  /** A small body reaches within this many ems of the baseline and rises above it, as a letter on the line does */
  onLineEm: number;
  /** A pen hovering this close to the unchecked ink (ems) holds the timer, up to holdMaxMs past the usual deadline */
  hoverEm: number;
  holdMaxMs: number;
}

/** The pen's last hover sample over the pad (Edge reports a Surface Pen in range as pointer moves with no button). */
export interface Hover {
  x: number;
  y: number;
  t: number;
}

export type PauseSetting = 'short' | 'normal' | 'long';

/** Pause values for the Settings choice. Reasons in the TO-28 memo. */
export const PAUSE_MS: Record<PauseSetting, number> = { short: 700, normal: 1200, long: 2000 };

/**
 * Next-word gap, ems, and join margin, shape-score points, chosen in fix round 2 from split.spike.ts
 * (memo, Q3). At 0.3F and medium distortion a margin of 8 split 100% of whole words (compact hands
 * and shorter alternatives included) from the next word, kept 83% of last parts written past the gap
 * in their word, and split 87% of wrong words from the next word.
 */
export const GAP_EM = 0.25;
export const JOIN_MARGIN = 8;
/** The reach rule's margins (ink that passes a possible word, and ink that passes none), its room and its short-stroke width (TO-42A item A). */
export const REACH_MARGIN = 2;
export const REACH_MARGIN_OPEN = 1;
export const REACH_ROOM = 1.3;
export const SHORT_EM = 0.85;
/**
 * The pass share (TO-42D B). The lone alif that starts ال spans 0.006 to 0.019 of the line's size and passes as لا,
 * whose centreline is 0.32 to 0.37: under 0.06 of it. Every word of a course sentence written whole, at 0.6 of its
 * width and 0.75x, spans at least 0.30 of its own centreline (لا, بلد, لقد; TO-42D report, item B).
 */
export const PASS_SHARE = 0.15;
/** The last-piece rule's values (TO-42A fix round 2): see `lastPiece` and the report's fix round 2. */
export const PIECE_FLOOR = 70;
export const PIECE_MARGIN = 10;
export const WHOLE_FLOOR = 80;
export const WHOLE_MARGIN = 10;

/**
 * The small body (TO-54 item A, cold run friction 20 and part of 19). A first stroke of the next word written small,
 * such as the م of من or the ع of عملت at 0.7 of the print's width at 390 px (10 to 14 px on a 56 px line, 0.18 to 0.25
 * em), is under the dot size, so the next-word rule never weighed it, and the word before it was checked together with
 * the next word at the pause, and missed. A dot-sized stroke that spans 0.15 em or more and sits on the line (its
 * bottom within 0.12 em of the baseline, its top above it) is weighed like any other stroke. Dots and taps span less
 * (a dot at the line's size is about 0.06 to 0.12 em), and a dot or a hamza lies above or below the line.
 */
export const SMALL_BODY_EM = 0.15;
export const ON_LINE_EM = 0.12;

export function boundaryPolicy(pause: PauseSetting = 'normal'): BoundaryPolicy {
  const pauseMs = PAUSE_MS[pause];
  return {
    pauseMs,
    dotGraceMs: Math.round(pauseMs * 0.75),
    gapEm: GAP_EM,
    joinMargin: JOIN_MARGIN,
    reachMargin: REACH_MARGIN,
    reachMarginOpen: REACH_MARGIN_OPEN,
    reachRoom: REACH_ROOM,
    shortEm: SHORT_EM,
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
    smallBodyEm: SMALL_BODY_EM,
    onLineEm: ON_LINE_EM,
    hoverEm: 0.5,
    holdMaxMs: pauseMs,
  };
}

export type Boundary =
  /** Nothing written */
  | { kind: 'empty' }
  /** The pen is down on the current word */
  | { kind: 'writing' }
  /** Pen up, word not finished. Call again at `until` (null: no timer, only Check word or more ink can finish it) */
  | { kind: 'wait'; reason: 'pause' | 'dots' | 'parts' | 'small'; until: number | null }
  /** The first `count` strokes are a finished word */
  | { kind: 'finish'; reason: 'pause' | 'next-word'; count: number }
  /**
   * The pen has rested for the pause on ink under the size floor that passes a live target: nothing
   * is judged, and the caller points to Check word (R-91). More ink, or the next word, goes on as usual.
   */
  | { kind: 'cue' };

/** The box around some boxes (never called with none). */
const unionAll = (bs: Box[]): Box => union0(bs)!;

export const isDotMark = (s: PenStroke, line: PadLine, p: BoundaryPolicy) =>
  Math.max(bw(s.box), bh(s.box)) < p.dotEm * line.em && s.length < 2 * p.dotEm * line.em;

/**
 * A small body: a dot-sized stroke that spans `smallBodyEm` and sits on the line, as a small letter does (the م of من
 * written at 0.7 of its width at 390 px). It may start the next word; a dot or a tap never does (TO-54 item A).
 */
export const isSmallBody = (s: PenStroke, line: PadLine, p: BoundaryPolicy) =>
  isDotMark(s, line, p) &&
  Math.max(bw(s.box), bh(s.box)) >= p.smallBodyEm * line.em &&
  s.box.y1 >= line.baseline - p.onLineEm * line.em &&
  s.box.y0 < line.baseline;

/** A mark on the model: a dot-sized piece, judged by the same size rule as `isDotMark`. */
const isMarkBox = (b: Box, fontSize: number, p: BoundaryPolicy) => Math.max(bw(b), bh(b)) < p.dotEm * fontSize;

/** How many dots a mark stands for: a flat one (a dash, a madda) two, others one. The same rule on ink and model (fix round 2, F-9). */
const markWeight = (b: Box, em: number) => (bw(b) > 2 * bh(b) && bw(b) > 0.08 * em ? 2 : 1);

/**
 * The expectation for the targets still possible: the size floor from the narrowest, the marks and
 * parts from the most any target has, so a short or dotless alternative never takes the protection
 * away from a longer one (IV&V F-1 b). Hamza is a dot-sized part on the model and a dot-sized stroke
 * on the ink, so it counts as a mark on both sides (F-1 d).
 */
export function expectationFor(
  targets: readonly TargetShape[],
  policy: BoundaryPolicy,
  score?: (count: number) => number,
  passes?: (count: number) => boolean,
): WordExpectation {
  return {
    minWidthEm: Math.min(...targets.map((t) => t.centreEm)),
    centreEms: targets.map((t) => t.centreEm),
    widthEm: Math.max(...targets.map((t) => (t.mains.length ? bw(unionAll([...t.mains])) / t.fontSize : 0))),
    marks: Math.max(
      ...targets.map(
        (t) => t.dotCount + t.mains.filter((b) => isMarkBox(b, t.fontSize, policy)).reduce((n, b) => n + markWeight(b, t.fontSize), 0),
      ),
    ),
    parts: Math.max(...targets.map((t) => t.mains.filter((b) => !isMarkBox(b, t.fontSize, policy)).length)),
    score,
    passes,
  };
}

/**
 * Marks and parts of the ink. A mark is a dot-sized stroke (a dash-shaped one stands for two dots).
 * Parts are the body strokes grouped by their spans along the line, joined when they come within
 * `partJoinEm`: a part written letter by letter is one part (F-1 a). Parts that sit closer than
 * that, or overlap, count as one, so the count errs low and the grace stays on: slower, never early.
 */
export function inkCounts(strokes: readonly PenStroke[], line: PadLine, p: BoundaryPolicy) {
  let marks = 0;
  const spans: [number, number][] = [];
  for (const s of strokes)
    if (isDotMark(s, line, p)) marks += markWeight(s.box, line.em);
    else spans.push([s.box.x0, s.box.x1]);
  spans.sort((a, b) => a[0] - b[0]);
  let parts = 0,
    end = -Infinity;
  for (const [x0, x1] of spans) {
    if (x0 > end + p.partJoinEm * line.em) parts++;
    end = Math.max(end, x1);
  }
  return { marks, parts };
}

/**
 * What the ink may still lack, by the pause's grace: fewer marks (dots, hamza) than the most any live target has, or,
 * with the marks there, fewer parts. While either is pending the word may still be being written (TO-54 IV&V F-1: a word
 * written body first, its dots to come), so nothing but the pause may end it.
 */
export function gracePending(
  strokes: readonly PenStroke[],
  line: PadLine,
  p: BoundaryPolicy,
  expect?: WordExpectation,
): 'dots' | 'parts' | null {
  if (!expect) return null;
  const ink = inkCounts(strokes, line, p);
  return ink.marks < expect.marks ? 'dots' : ink.parts < expect.parts ? 'parts' : null;
}

/** Is this ink big enough to be the whole word: a body stroke, and 0.6 of the narrowest possible word's centreline (R-87 part 1)? */
export function judgeable(strokes: readonly PenStroke[], line: PadLine, p: BoundaryPolicy, expect?: WordExpectation) {
  if (!strokes.length) return false;
  const longest = Math.max(...strokes.map((s) => Math.max(bw(s.box), bh(s.box))));
  if (longest < p.minBodyEm * line.em) return false;
  if (!expect) return true;
  return bw(unionAll(strokes.map((s) => s.box))) >= p.minWidthShare * expect.minWidthEm * line.em;
}

/**
 * Can this ink, the first `strokes.length` unchecked strokes, be ended by the next word? It is big
 * enough, or it passes a live target (R-87 part 2 as narrowed by R-90: the next-word split only) and
 * is not a sliver of the word it passes: at least `passShare` of that word's centreline (TO-42D B).
 * The lone alif that starts الفصحى passes as لا, another answer's first word, and the lam after it
 * lowers لا's score, so the alif was set as لا at 1.3x (TO-42A F-3).
 */
export function splittable(strokes: readonly PenStroke[], line: PadLine, p: BoundaryPolicy, expect?: WordExpectation) {
  if (!strokes.length) return false;
  if (judgeable(strokes, line, p, expect)) return true;
  if (expect?.passes?.(strokes.length) !== true) return false;
  if (!expect.passEach || !expect.centreEms) return true;
  const width = bw(unionAll(strokes.map((s) => s.box)));
  const passed = expect.passEach(strokes.length);
  return expect.centreEms.some((c, i) => passed[i] && width >= p.passShare * c * line.em);
}

/**
 * How far a stroke lies beyond the leading edge of the ink before it, in the writing direction
 * (positive: beyond), from the edge of its box nearest that ink (R-77, IV&V F-13): a last letter
 * drawn from its far end is measured where it meets the word, not where the pen went down.
 */
const beyond = (s: Box, b: Box, dir: PadLine['dir']) => (dir === 'rtl' ? b.x0 - s.x1 : s.x0 - b.x1);

/**
 * Is stroke `s` a short stroke within the reach of the word begun by the ink `before` (TO-42A)? It is no
 * wider than `shortEm`, and its far edge lies within the widest possible word's print width, times
 * `reachRoom`, of where that ink began (its right edge in Arabic).
 */
export function withinReach(before: readonly PenStroke[], s: PenStroke, line: PadLine, p: BoundaryPolicy, expect?: WordExpectation) {
  if (!expect?.widthEm || !before.length || bw(s.box) > p.shortEm * line.em) return false;
  const b = unionAll(before.map((x) => x.box));
  const reach = p.reachRoom * expect.widthEm * line.em;
  return line.dir === 'rtl' ? s.box.x0 >= b.x1 - reach : s.box.x1 <= b.x0 + reach;
}

/**
 * TO-42A item J (40C-02, 40C-03): with several live targets (an item whose answers start with different
 * words), the best score of the ink A can come from another answer's word that A happens to look like
 * (عند, written as the start of عندي, scores 97 as غدا), which hides the rise the stroke gives the word
 * being written. So while A passes no live target, a stroke also joins when it raises one target's own
 * score by the join margin, or by the reach margin within the word's reach. Ink that passes a target may
 * be a whole word, so it is left to R-75's best-score test and the last-piece rule. With one target this
 * is R-75's test.
 */
function joinsOwnTarget(j: number, reach: boolean, policy: BoundaryPolicy, expect?: WordExpectation): boolean {
  if (!expect?.scoreEach || !expect.passEach || expect.passEach(j).some(Boolean)) return false;
  const without = expect.scoreEach(j),
    withS = expect.scoreEach(j + 1);
  return without.some((a, i) => {
    const rise = withS[i] - a;
    return rise >= policy.joinMargin || (reach && rise >= policy.reachMarginOpen);
  });
}

/**
 * The last-piece rule (TO-42A fix round 2, R-118), for a short stroke `j` within the reach of ink that
 * passes a live target of two pieces or more (ScriptConfig.finalPiece: هذا is هذ then ا, أنا is أ then نا).
 * The ink's last run along the line is classified by itself, against the last piece and the piece before
 * it, so a word squeezed or stretched is judged by its own shape. That run is the leftmost body stroke with
 * every body stroke within `partJoinEm` of it along the line, one part of the ink as `inkCounts` counts it
 * (هذ written letter by letter is one run, and so is بعيد drawn in two strokes that meet), or a small stroke
 * over no body stroke (a final ت written small).
 * - 'completes': the run is the piece before by `pieceMargin` (the ink ends in هذ), so the word lacks its
 *   last piece, and the stroke fits that piece by at least `pieceFloor` and better than the piece before
 *   (the alif of هذا), raises that word's own score by the reach margin (TO-42D: with several targets the
 *   boundary's rise can come from another word), and it does not make that word fail where the ink without it passed it (أدرس
 *   squeezed to 0.6 of its width reads as أدر, and في's ف fits س, but أدرس with it fails). For a target
 *   the ink does not pass while it passes another live word, the stroke completes it also when it raises
 *   that target's own score by the reach margin: the ink is that word unfinished (صديقي's first strokes
 *   pass as لم, another answer's first word; item J, 40C-03). Either way such a target has a say only when
 *   the stroke makes it the better fit: with the stroke it scores at least as well as every live word the ink
 *   passes, the ink was likeliest as that target already or the stroke lowers each word the ink passes by the
 *   reach margin, and none of those words is whole already: its ink ends in its own last piece (by `wholeFloor`,
 *   and no worse than as the piece before) and was at least as likely that word as the target. أنا written narrow passes, and أفهم's alif lifts أفهم (47 to 65) but lifts أنا too (91 to
 *   94): the alif is the next word's (TO-42D, R3-1). With one target this never applies.
 * - 'lacks': the word lacks its last piece, but the stroke does not fit it: R-75's margin decides.
 * - 'whole': for a live word the ink passes, the run is its last piece, by `wholeMargin` and with a fit of at
 *   least `wholeFloor`, and no word the ink passes says otherwise (آدم ends in م: 84 to 88 as م, 65 to 67 as
 *   د): the word is whole, so the stroke is the next word's, even past R-75's margin (the alif of أنا raised
 *   آدم's score by 9.6 at 1.1x and 0.32F). A word the ink does not pass has no say (قبلت's last run fits
 *   أنا's نا), nor does a word the ink passes while another live word scores better (الساعة's first strokes
 *   pass as أنا and end like نا, but score better as الساعة; TO-42D, R3-1).
 * - null: no such target, no fits, or no clear answer: R-75's margin decides, as on 5114e65. A run that fits
 *   both pieces well is no clear answer: أنا's نا (96 as نا, 89 as أ), or the لا of أولاد stretched wide
 *   (99 as د, 90 as لا), where the next stroke is the word's own د.
 */
export function lastPiece(
  strokes: readonly PenStroke[],
  j: number,
  line: PadLine,
  p: BoundaryPolicy,
  expect?: WordExpectation,
): 'completes' | 'lacks' | 'whole' | null {
  if (!expect?.pieceFitEach) return null;
  const run = lastRun(strokes.slice(0, j), line, p);
  if (!run.length) return null;
  // The run first: the stroke's own fits are asked only when some target lacks its piece (each fit is a
  // scorer run, 30 to 90 ms at a pen-up).
  const fitL = expect.pieceFitEach(run);
  if (fitL.every((f) => f === null)) return null;
  const lacking = fitL.map((l) => !!l && l.before - l.piece >= p.pieceMargin);
  const fitS = lacking.some(Boolean) ? expect.pieceFitEach([j]) : null;
  // Does the stroke make target i fail where the ink without it passed it?
  let pass: [readonly boolean[], readonly boolean[]] | null = null;
  const passed = () => (pass ??= [expect.passEach!(j), expect.passEach!(j + 1)]);
  const breaks = (i: number) => !!expect.passEach && passed()[0][i] === true && passed()[1][i] === false;
  // Only a word the ink passes can be whole: قبلت's last run fits أنا's نا, but the ink is not أنا.
  const passes = (i: number) => !expect.passEach || passed()[0][i] === true;
  // Is target i the likeliest live word for the ink without the stroke, by shape score (TO-42D, R3-1)?
  const likeliest = (i: number) => {
    if (!expect.scoreEach) return true;
    const was = expect.scoreEach(j);
    return was.every((s) => was[i] >= s);
  };
  // TO-42D (R3-1): a live word the ink does not pass has a say only when the stroke makes it the better fit than
  // every word the ink passes: with the stroke it scores at least as well as each of them, and either the ink was
  // likeliest as that word already or the stroke lowers each of them by the reach margin (the round 3 record's two
  // forms, together); and none of them is whole already (its ink ends in its own last piece, and the ink was at
  // least as likely that word as the word that claims the stroke).
  // - صديقي after لم (40C-03): the third stroke lifts صديقي (64.8 to 78.9) above لم, and lowers لم (76.3 to 67.4).
  // - هذ, then its alif, where سوء is live (40C-02): the ink passes سوء and its last run fits سوء's ء, but it was
  //   likeliest as هذا (92.5 against 72.4), and the alif lifts هذا above سوء (97.0 against 74.5).
  // - أنا written narrow, then أفهم's alif: أفهم rises (47.3 to 64.5), but so does أنا (90.5 to 94.0).
  // - الدرس written narrow, then الثاني's alif, where هذا is live: the ink reads as هذا with the alif (82.7 to 91.5,
  //   above الدرس's 86.4), but it was likeliest as الدرس (88.3), and هو, which it passes too, rises (86.2 to 87.6);
  //   at 390 px الدرس falls by 0.7 only.
  // - أنا written narrow, then سعيد's first stroke, where أشعر is live: أشعر rises above أنا (92.9 against 77.5)
  //   and أنا falls, but the ink ends in أنا's نا (95.1, against 89.8 as أ) and was likelier as أنا (90.5 to 49.2).
  //   So with يسكنون before في's first stroke, where عائلتي is live (at 390 px, 0.6 of the width, 0.8x).
  const betterFit = (i: number) => {
    if (!expect.passEach) return false;
    const rivals = passed()[0].flatMap((ok, k) => (ok && k !== i ? [k] : []));
    if (!rivals.length) return true;
    if (!expect.scoreEach) return false;
    const was = expect.scoreEach(j),
      now = expect.scoreEach(j + 1);
    const whole = (k: number) => !!fitL[k] && fitL[k].piece >= p.wholeFloor && fitL[k].piece >= fitL[k].before && was[k] >= was[i];
    if (rivals.some(whole)) return false;
    if (!rivals.every((k) => now[i] >= now[k])) return false;
    return likeliest(i) || rivals.every((k) => was[k] - now[k] >= p.reachMargin);
  };
  // A stroke completes target i only if it raises i's own score by the reach margin (TO-42D): with several live
  // targets the rise the boundary weighs is the best score's, which can come from another word. الموضوع written
  // narrow ends in ضو by the fits, and سهلا's first stroke fits its ع; but the stroke lowers الموضوع (86.7 to 82.8)
  // and lifts سهلا (84.3 to 91.2). With one target the two rises are the same.
  const rises = (i: number) => !expect.scoreEach || expect.scoreEach(j + 1)[i] - expect.scoreEach(j)[i] >= p.reachMargin;
  // Does target i, which the ink does not pass (it passes another live word: صديقي's first strokes pass
  // as لم), grow by the stroke? Its own score rises by the reach margin (as item J's rule for ink that
  // passes nothing), and the stroke makes it the better fit.
  const grows = (i: number) => {
    if (!expect.passEach || !expect.scoreEach || passed()[0][i] !== false) return false;
    return expect.scoreEach(j + 1)[i] - expect.scoreEach(j)[i] >= p.reachMargin && betterFit(i);
  };
  // The same test for 'whole' (TO-42D, R3-1): a word the ink passes is judged whole only while it is the likeliest
  // live word. الساعة's first 5 strokes, stretched to 1.2 of its width, pass as أنا (68.4) and their last run fits
  // أنا's نا, but they score better as الساعة (82.2 against أنا's 68.4).
  let completes = false,
    lacks = false,
    whole = true,
    wholeOf = false;
  fitL.forEach((l, i) => {
    if (!l) return;
    if (lacking[i]) {
      lacks = true;
      whole = false;
      const s = fitS?.[i];
      const fits = !!s && s.piece >= p.pieceFloor && s.piece > s.before && !breaks(i) && rises(i) && (passes(i) || betterFit(i));
      if (fits || grows(i)) completes = true;
    } else if (!passes(i) || !likeliest(i)) return;
    else if (l.piece - l.before < p.wholeMargin || l.piece < p.wholeFloor) whole = false;
    else wholeOf = true;
  });
  return completes ? 'completes' : lacks ? 'lacks' : whole && wholeOf ? 'whole' : null;
}

/** The ink's last run along the line, by index: see `lastPiece`. */
function lastRun(strokes: readonly PenStroke[], line: PadLine, p: BoundaryPolicy): number[] {
  const body = strokes.map((_, i) => i).filter((i) => !isDotMark(strokes[i], line, p));
  const overlaps = (a: Box, b: Box, room = 0) => a.x0 <= b.x1 + room && a.x1 >= b.x0 - room;
  const edge = (i: number) => (line.dir === 'rtl' ? strokes[i].box.x0 : -strokes[i].box.x1);
  let first = -1;
  strokes.forEach((x, i) => {
    if (isDotMark(x, line, p) && body.some((k) => overlaps(x.box, strokes[k].box))) return;
    if (first < 0 || edge(i) < edge(first)) first = i;
  });
  if (first < 0 || isDotMark(strokes[first], line, p)) return first < 0 ? [] : [first];
  const run = [first];
  let span = { ...strokes[first].box };
  for (let grew = true; grew;) {
    grew = false;
    for (const k of body)
      if (!run.includes(k) && overlaps(strokes[k].box, span, p.partJoinEm * line.em)) {
        run.push(k);
        span = unionAll([span, strokes[k].box]);
        grew = true;
      }
  }
  return run.sort((a, b) => a - b);
}

/**
 * Where the next word may have started in this ink (TO-54 item B): each stroke that the next-word rule would weigh (on
 * the line, not a dot mark unless a small body, started past the gap beyond the ink before it, after a body stroke), by
 * index, the widest gap first. The caller asks whether the strokes from there are the next word (WritingExercise: the
 * ink fails this word, and they pass the next one), for a word the rule kept whole because the stroke raised its score.
 */
export function nextWordStarts(strokes: readonly PenStroke[], line: PadLine, policy: BoundaryPolicy): number[] {
  const top = line.ascender - policy.bandEm * line.em,
    bottom = line.descender + policy.bandEm * line.em;
  const out: { j: number; gap: number }[] = [];
  for (let j = 1; j < strokes.length; j++) {
    const s = strokes[j];
    if (s.up === null || (isDotMark(s, line, policy) && !isSmallBody(s, line, policy))) continue;
    if (s.start.y < top || s.start.y > bottom) continue;
    const before = strokes.slice(0, j);
    if (Math.max(...before.map((b) => Math.max(bw(b.box), bh(b.box)))) < policy.minBodyEm * line.em) continue;
    const gap = beyond(s.box, unionAll(before.map((b) => b.box)), line.dir);
    if (gap > policy.gapEm * line.em) out.push({ j, gap });
  }
  return out.sort((a, b) => b.gap - a.gap || a.j - b.j).map((x) => x.j);
}

export function wordBoundary(
  strokes: readonly PenStroke[],
  now: number,
  line: PadLine,
  policy: BoundaryPolicy,
  expect?: WordExpectation,
  hover?: Hover | null,
): Boundary {
  if (!strokes.length) return { kind: 'empty' };

  // Next word (R-75): at the pen up of a stroke S that is not a dot mark (a stray tap, a far dot; a small body on the line counts, TO-54 A),
  // starts on the line past the gap beyond the ink A before it, after A is big enough to be a word.
  // S joins A only if the best score with S beats the best score without it by the margin.
  const score = expect?.score;
  if (score) {
    const top = line.ascender - policy.bandEm * line.em,
      bottom = line.descender + policy.bandEm * line.em;
    for (let j = 1; j < strokes.length; j++) {
      const before = strokes.slice(0, j);
      const s = strokes[j];
      // A dot mark is never the next word's start, but a small body on the line can be (TO-54 item A).
      if (s.up === null || (isDotMark(s, line, policy) && !isSmallBody(s, line, policy))) continue;
      if (s.start.y < top || s.start.y > bottom) continue;
      if (beyond(s.box, unionAll(before.map((b) => b.box)), line.dir) <= policy.gapEm * line.em) continue;
      if (!splittable(before, line, policy, expect)) continue;
      const gain = score(j + 1) - score(j);
      const reach = withinReach(before, s, line, policy, expect);
      if (expect?.passes?.(j) === true) {
        // Ink that passes a live target may be a whole word (fix round 2, R-118): R-75's margin alone,
        // except a short stroke within the reach, which the last-piece rule may decide: it joins when it
        // completes the word's last piece after a letter that does not join (the alif of هذا), and not
        // when the ink clearly ends in that piece already (the alif of أنا after آدم). A stroke that
        // completes a word does not make it fail where it passed (see lastPiece).
        // Under the reach margin every answer splits, so the rule is not asked (it costs scorer fits).
        const piece = reach && gain >= policy.reachMargin ? lastPiece(strokes, j, line, policy, expect) : null;
        if (piece === 'completes' ? gain >= policy.reachMargin : piece !== 'whole' && gain >= policy.joinMargin) continue;
        return { kind: 'finish', reason: 'next-word', count: j };
      }
      // Ink that passes no live word: R-75's margin, or a short stroke within the word's reach that raises
      // the score by the open margin (TO-42A item A), or a rise of one target's own score (item J).
      if (gain >= policy.joinMargin) continue;
      if (reach && gain >= policy.reachMarginOpen) continue;
      if (joinsOwnTarget(j, reach, policy, expect)) continue;
      return { kind: 'finish', reason: 'next-word', count: j };
    }
  }

  const last = strokes[strokes.length - 1];
  if (last.up === null) return { kind: 'writing' };
  // The pause judges ink by its size alone (R-90): a pass never finishes a word here.
  const big = judgeable(strokes, line, policy, expect);
  if (!big && !expect?.passes) return { kind: 'wait', reason: 'small', until: null };

  const lastUp = Math.max(...strokes.map((s) => s.up ?? -Infinity));
  // The grace follows the most demanding target: it lengthens the wait, never decides a split.
  const pending = gracePending(strokes, line, policy, expect);
  const dotsPending = pending === 'dots';
  const partsPending = pending === 'parts';
  let need = policy.pauseMs + (dotsPending || partsPending ? policy.dotGraceMs : 0);
  // A pen held just over the ink is about to add something (a dot, a hamza): wait while it stays, up to a limit.
  if (hover && now - hover.t < 150) {
    const box = unionAll(strokes.map((s) => s.box));
    const r = policy.hoverEm * line.em;
    const near = hover.x >= box.x0 - r && hover.x <= box.x1 + r && hover.y >= box.y0 - r && hover.y <= box.y1 + r;
    if (near) need = Math.min(Math.max(need, now - lastUp + 150), need + policy.holdMaxMs);
  }
  if (!big) {
    // Under the floor (R-91): after the same rest a check would take, a pass cues Check word; a fail
    // waits on with no timer, as before. The pass test is asked once the rest is over, never before.
    if (now - lastUp < need) return { kind: 'wait', reason: 'small', until: lastUp + need };
    return expect?.passes?.(strokes.length) ? { kind: 'cue' } : { kind: 'wait', reason: 'small', until: null };
  }
  if (now - lastUp < need) return { kind: 'wait', reason: dotsPending ? 'dots' : partsPending ? 'parts' : 'pause', until: lastUp + need };
  return { kind: 'finish', reason: 'pause', count: strokes.length };
}
