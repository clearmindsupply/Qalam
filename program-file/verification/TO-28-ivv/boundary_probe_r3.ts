// IV&V TO-28 round 3 probe: the round 1 and round 2 cases (F-1 a to d, F-2 e and f, M, B2, B3, H2) against
// the fix-round-2 prototype (58f71f7, R-75), with score functions built from the seat's measured diffs where
// one exists, plus two paths IV&V checked in round 3. Seat prototype unchanged. Run: vite-node boundary_probe_r3.ts
import {
  boundaryPolicy,
  expectationFor,
  inkCounts,
  wordBoundary,
  type PadLine,
  type PenStroke,
  type TargetShape,
  type WordExpectation,
} from '/home/claude/wt/TO-28/tests/spike/proto/boundary';

const EM = 200;
const LINE: PadLine = { em: EM, ascender: 100, baseline: 260, descender: 330, dir: 'rtl' };
function stroke(x: number, w: number, h: number, down: number, up: number | null, y = 0): PenStroke {
  const x1 = 1000 - x * EM,
    x0 = x1 - w * EM;
  const y1 = LINE.baseline - y * EM,
    y0 = y1 - h * EM;
  return { down, up, start: { x: x1, y: y0 + (y1 - y0) / 2 }, box: { x0, y0, x1, y1 }, length: Math.max(w, h) * EM * 1.3 };
}
const dot = (x: number, y: number, t: number) => stroke(x, 0.1, 0.1, t, t + 60, y);
const shape = (widthEm: number, dotCount: number, mains: [number, number][]): TargetShape => ({
  widthEm,
  dotCount,
  fontSize: EM,
  mains: mains.map(([w, h], i) => ({ x0: i * 400, y0: 0, x1: i * 400 + w * EM, y1: h * EM })),
});
const SALAM = shape(1.64, 0, [
  [1.18, 0.67],
  [0.38, 0.65],
]);
const AFHAM = shape(1.45, 1, [
  [0.15, 0.2],
  [0.1, 0.67],
  [1.21, 0.77],
]);
const NAAM = shape(1.1, 1, [[1.1, 0.68]]);
const MA = shape(0.58, 0, [[0.58, 0.67]]);
const ASIF = shape(1.66, 1, [
  [0.29, 0.08],
  [0.1, 0.67],
  [1.36, 0.39],
]);

function firstFinish(strokes: PenStroke[], until: number, pause: 'short' | 'normal' | 'long', expect?: WordExpectation) {
  const policy = boundaryPolicy(pause);
  for (let now = 0; now <= until; now += 10) {
    const seen = strokes.filter((s) => s.down <= now).map((s) => (s.up !== null && s.up > now ? { ...s, up: null } : s));
    const b = wordBoundary(seen, now, LINE, policy, expect);
    if (b.kind === 'finish') return { at: now, ...b, of: strokes.length };
  }
  return null;
}
const p = boundaryPolicy();
const exp = (ts: TargetShape[], score?: (n: number) => number) => expectationFor(ts, p, score);
/** score(count) from a list indexed by stroke count. */
const by = (...s: number[]) => (n: number) => s[n] ?? s[s.length - 1];
const flat = () => 90;

// A. سلا in one stroke, 1.5 s look, م 0.05 em away (no stroke past the gap: pause path).
console.log('A   سلا one stroke, look 1.5 s, Normal:', firstFinish([stroke(0, 0.9, 0.8, 0, 1200), stroke(0.95, 0.35, 0.3, 2700, 3300)], 9000, 'normal', exp([SALAM], flat)));
// B. Letter by letter, joins 0.02 and 0.06 em.
const tight = [stroke(0, 0.4, 0.3, 0, 500), stroke(0.42, 0.12, 0.8, 600, 900), stroke(0.6, 0.3, 0.75, 1000, 1200), stroke(0.95, 0.35, 0.3, 2700, 3300)];
console.log('B   letters, joins 0.02/0.06 em, Normal:', firstFinish(tight, 9000, 'normal', exp([SALAM], flat)));
// B2, B3. Joins 0.10 and 0.09 em (looser than the 0.08F part join): the pause-path residual.
const loose = [stroke(0, 0.4, 0.3, 0, 500), stroke(0.5, 0.12, 0.8, 600, 900), stroke(0.72, 0.3, 0.75, 1000, 1200), stroke(1.1, 0.35, 0.3, 2700, 3300)];
console.log('B2  letters, joins 0.10 em, Normal:', firstFinish(loose, 9000, 'normal', exp([SALAM], flat)), 'Long:', firstFinish(loose, 9000, 'long', exp([SALAM], flat)));
const j09 = [stroke(0, 0.4, 0.3, 0, 500), stroke(0.49, 0.12, 0.8, 600, 900), stroke(0.7, 0.3, 0.75, 1000, 1200), stroke(1.08, 0.35, 0.3, 2700, 3300)];
console.log('B3  letters, joins 0.09 em, Normal:', firstFinish(j09, 9000, 'normal', exp([SALAM], flat)), 'Long:', firstFinish(j09, 9000, 'long', exp([SALAM], flat)));
// C. أفهم with {أفهم, نعم}, ف dot 1.5 s after the body.
const afham = [stroke(0, 0.12, 0.8, 0, 300), dot(0.0, 0.9, 400), stroke(0.22, 1.0, 0.5, 600, 1500), dot(0.9, 0.55, 3000)];
console.log('C   أفهم with {أفهم, نعم}, Normal:', firstFinish(afham, 9000, 'normal', exp([AFHAM, NAAM], flat)));
// D. م started 0.6F left of سلا, no pause: joins at a rise of 8, cut at 7 (the stated residual, 29.7% at 0.6F).
const wide = [stroke(0, 0.9, 0.8, 0, 1200), stroke(1.5, 0.35, 0.3, 1400, 1900)];
console.log('D   م 0.6F left, rise 8, Long:', firstFinish(wide, 9000, 'long', exp([SALAM], by(0, 80, 88))), '| rise 7:', firstFinish(wide, 9000, 'long', exp([SALAM], by(0, 80, 87))));
// E. Two words 0.39F apart, first right (score falls) or wrong (rises by 4): split at once either way.
const two = [stroke(0, 1.1, 0.35, 0, 600), dot(0.5, -0.25, 700), stroke(1.49, 0.9, 0.5, 800, 1500)];
const W1 = shape(1.0, 1, [[1.0, 0.4]]);
console.log('E   0.39F, first right:', firstFinish(two, 9000, 'normal', exp([W1], by(0, 60, 96, 82))), '| first wrong:', firstFinish(two, 9000, 'normal', exp([W1], by(0, 40, 55, 59))));
// F. A dot-sized stroke 0.6F left of a whole word.
console.log('F   far dot, Long:', wordBoundary([stroke(0, 1.1, 0.35, 0, 600), dot(1.7, 0.1, 700)], 760, LINE, boundaryPolicy('long'), exp([shape(1, 0, [[1, 0.4]])], flat)));
// H2. آسف, alif 0.12 em from سف, flat madda (two marks on both sides now), a 1.5 s look before the ف dot.
const asif2 = [stroke(0, 0.1, 0.67, 0, 300), stroke(0.0, 0.29, 0.08, 400, 500, 0.75), stroke(0.22, 1.36, 0.39, 700, 1600), dot(1.0, 0.5, 3100)];
console.log('H2  آسف expectation:', exp([ASIF]), 'ink before dot:', inkCounts(asif2.slice(0, 3), LINE, p));
console.log('H2  آسف flat madda, Normal:', firstFinish(asif2, 9000, 'normal', exp([ASIF], flat)));
// M. ما written right with {ما, نعم}, next word 0.6F left 300 ms later; shape diff -18.3 at 0.6F (seat data).
const maNext = [stroke(0, 0.6, 0.67, 0, 700), stroke(1.2, 0.8, 0.5, 1000, 1700)];
console.log('M   ما then next word 0.6F, {ما, نعم}:', firstFinish(maNext, 9000, 'normal', exp([MA, NAAM], by(0, 96, 77.7))));

// R3-1. The same, next word only 0.2F left (closer than the 0.25F gap): merged, checked at the pause as one word.
const maClose = [stroke(0, 0.6, 0.67, 0, 700), stroke(0.8, 0.8, 0.5, 1000, 1700)];
console.log('R3-1 ما then next word 0.2F left, {ما, نعم}:', firstFinish(maClose, 9000, 'normal', exp([MA, NAAM], by(0, 96, 77.7))));
// R3-2. م drawn from its left end (start 0.4F past سلا's left edge) while its box touches سلا: weighed like a far stroke.
const mFromLeft: PenStroke = { down: 1400, up: 1900, start: { x: 1000 - 1.3 * EM, y: 250 }, box: { x0: 1000 - 1.3 * EM, y0: 190, x1: 1000 - 0.9 * EM, y1: 270 }, length: 100 };
const touching = [stroke(0, 0.9, 0.8, 0, 1200), mFromLeft];
console.log('R3-2 م touching سلا but started at its left end, rise 5, Normal:', firstFinish(touching, 9000, 'normal', exp([SALAM], by(0, 88, 93))));

// D and R3-2 again with سلا at its print width (1.18 em of 1.64; 0.9 em is under the 0.6 size floor and never weighed).
const wideR = [stroke(0, 1.18, 0.67, 0, 1200), stroke(1.18 + 0.6, 0.38, 0.65, 1400, 1900)];
console.log('D\'  م 0.6F left of سلا (1.18 em), rise 8, Long:', firstFinish(wideR, 9000, 'long', exp([SALAM], by(0, 80, 88))), '| rise 7:', firstFinish(wideR, 9000, 'long', exp([SALAM], by(0, 80, 87))));
const mFromLeftR: PenStroke = { down: 1400, up: 1900, start: { x: 1000 - 1.56 * EM, y: 250 }, box: { x0: 1000 - 1.56 * EM, y0: 130, x1: 1000 - 1.18 * EM, y1: 270 }, length: 120 };
console.log('R3-2\' م touching سلا (box gap 0), started at its left end 0.38F past the ink, rise 5, Normal:', firstFinish([stroke(0, 1.18, 0.67, 0, 1200), mFromLeftR], 9000, 'normal', exp([SALAM], by(0, 88, 93))));
console.log('R3-2\' same stroke drawn from its right end (start at the ink edge), rise 5:', firstFinish([stroke(0, 1.18, 0.67, 0, 1200), { ...mFromLeftR, start: { x: 1000 - 1.18 * EM, y: 250 } }], 9000, 'normal', exp([SALAM], by(0, 88, 93))));
