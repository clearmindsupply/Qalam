// IV&V TO-28 round 2 probe: round 1's failure cases, translated to the fix-round-1 interface
// (expectationFor, marks and parts, injected passes), plus the residual paths IV&V checked in round 2.
// Uses the seat's prototype at f64a6ea unchanged. Run: vite-node boundary_probe_r2.ts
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

/** A TargetShape from the model's main-piece sizes in ems (measured in the page at f64a6ea, IV&V shapes.ts). */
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
const ASIF = shape(1.66, 1, [
  [0.29, 0.08],
  [0.1, 0.67],
  [1.36, 0.39],
]); // آسف: madda 0.29 x 0.08 em, alif, سف; one dot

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
const exp = (ts: TargetShape[], passes?: (n: number) => boolean) => expectationFor(ts, p, passes);
const always = () => true;
const from = (n: number) => (c: number) => c >= n;

// A. Round 1 seat case: سلا in one stroke, 1.5 s look, م.
const salamOne = [stroke(0, 0.9, 0.8, 0, 1200), stroke(0.95, 0.35, 0.3, 2700, 3300)];
console.log('A   سلا one stroke, look 1.5 s, Normal:', firstFinish(salamOne, 9000, 'normal', exp([SALAM], from(2))));

// B. Round 1 F-1 a: letter by letter, joins 0.02 and 0.06 em (round 1 geometry).
const tight = [stroke(0, 0.4, 0.3, 0, 500), stroke(0.42, 0.12, 0.8, 600, 900), stroke(0.6, 0.3, 0.75, 1000, 1200), stroke(0.95, 0.35, 0.3, 2700, 3300)];
console.log('B   letters, joins 0.02/0.06 em, Normal:', firstFinish(tight, 9000, 'normal', exp([SALAM], from(4))));
// B2. Same, joins 0.10 em (looser than the 0.08F part join): the ink counts 3 parts before م.
const loose = [stroke(0, 0.4, 0.3, 0, 500), stroke(0.5, 0.12, 0.8, 600, 900), stroke(0.72, 0.3, 0.75, 1000, 1200), stroke(1.1, 0.35, 0.3, 2700, 3300)];
console.log('B2  letters, joins 0.10 em, inkCounts before م:', inkCounts(loose.slice(0, 3), LINE, p));
console.log('B2  same, prefix fails (79%), Normal:', firstFinish(loose, 9000, 'normal', exp([SALAM], from(4))));
console.log('B2  same, prefix passes (21%), Normal:', firstFinish(loose, 9000, 'normal', exp([SALAM], always)));

// C. Round 1 F-1 b and d with the real shapes: أ, hamza, فهم, then the ف dot after 1.5 s.
const afham = [stroke(0, 0.12, 0.8, 0, 300), dot(0.0, 0.9, 400), stroke(0.22, 1.0, 0.5, 600, 1500), dot(0.9, 0.55, 3000)];
console.log('C   أفهم, {أفهم, نعم}, Normal:', firstFinish(afham, 9000, 'normal', exp([AFHAM, NAAM], from(4))));
console.log('C   أفهم alone, Normal:', firstFinish(afham, 9000, 'normal', exp([AFHAM], from(4))));

// D. Round 1 F-1 c: م 0.6F left of سلا (one stroke), no pause, prefix passing (worst case).
const wide = [stroke(0, 0.9, 0.8, 0, 1200), stroke(1.5, 0.35, 0.3, 1400, 1900)];
console.log('D   م 0.6F left, prefix passes, Long:', firstFinish(wide, 9000, 'long', exp([SALAM], always)));
// D2. The same gap after سلا written with 0.10 em joins (counts whole) and passing: the stated 3% residual.
const wideLoose = [...loose.slice(0, 3), stroke(1.62, 0.35, 0.3, 1400, 1900)];
console.log('D2  loose سلا, م 0.6F left, prefix passes, Long:', firstFinish(wideLoose, 9000, 'long', exp([SALAM], always)));

// E. Round 1 F-2 e: two words 0.39F apart, first passes.
const two = [stroke(0, 1.1, 0.35, 0, 600), dot(0.5, -0.25, 700), stroke(1.49, 0.9, 0.5, 800, 1500)];
const W1 = shape(1.0, 1, [[1.0, 0.4]]);
console.log('E   0.39F, first passes, Normal:', firstFinish(two, 9000, 'normal', exp([W1], (n) => n === 2)));

// F. Round 1 F-2 f: dot-sized stroke 0.6F left of a whole word.
console.log('F   far dot, Long:', wordBoundary([stroke(0, 1.1, 0.35, 0, 600), dot(1.7, 0.1, 700)], 760, LINE, boundaryPolicy('long'), exp([shape(1, 0, [[1, 0.4]])], always)));

// H. Madda: آسف written as alif, madda (a flat stroke like the model's, 0.29 x 0.08 em), سف, then the ف dot 1.5 s later.
const asif = [stroke(0, 0.1, 0.67, 0, 300), stroke(0.0, 0.29, 0.08, 400, 500, 0.75), stroke(0.15, 1.36, 0.39, 700, 1600), dot(1.0, 0.5, 3100)];
console.log('H   آسف expectation:', exp([ASIF]), 'ink before the dot:', inkCounts(asif.slice(0, 3), LINE, p));
console.log('H   آسف, look 1.5 s before the ف dot, Normal:', firstFinish(asif, 9000, 'normal', exp([ASIF], from(4))));
console.log('H   آسف, same with a madda written as a small hook (1 mark), Normal:', firstFinish([asif[0], stroke(0.0, 0.15, 0.1, 400, 500, 0.75), asif[2], asif[3]], 9000, 'normal', exp([ASIF], from(4))));

// M. Merge cost, shorter alternative: ما when نعم is possible, the next word started 0.6F left 300 ms later.
const MA = shape(0.58, 0, [[0.58, 0.67]]);
const maThenNext = [stroke(0, 0.6, 0.67, 0, 700), stroke(1.2, 0.8, 0.5, 1000, 1700)];
console.log('M   ما (passes) then next word 0.6F left, {ما, نعم}, Normal:', firstFinish(maThenNext, 9000, 'normal', exp([MA, NAAM], (n) => n === 1)));
console.log('M   same, ما the only target:', firstFinish(maThenNext, 9000, 'normal', exp([MA], (n) => n === 1)));

// H2. آسف with the alif and سف 0.12 em apart (alif does not join), madda written flat as in print.
const asif2 = [stroke(0, 0.1, 0.67, 0, 300), stroke(0.0, 0.29, 0.08, 400, 500, 0.75), stroke(0.22, 1.36, 0.39, 700, 1600), dot(1.0, 0.5, 3100)];
console.log('H2  آسف, alif 0.12 em from سف, ink before the dot:', inkCounts(asif2.slice(0, 3), LINE, p));
console.log('H2  آسف, flat madda, look 1.5 s before the ف dot, Normal:', firstFinish(asif2, 9000, 'normal', exp([ASIF], from(4))));
console.log('H2  same with the madda as a small hook (1 mark):', firstFinish([asif2[0], stroke(0.0, 0.15, 0.1, 400, 500, 0.75), asif2[2], asif2[3]], 9000, 'normal', exp([ASIF], from(4))));
// B3. Letter by letter with joins of 0.09 em: just over the join.
const j09 = [stroke(0, 0.4, 0.3, 0, 500), stroke(0.49, 0.12, 0.8, 600, 900), stroke(0.7, 0.3, 0.75, 1000, 1200), stroke(1.08, 0.35, 0.3, 2700, 3300)];
console.log('B3  letters, joins 0.09 em, Normal:', firstFinish(j09, 9000, 'normal', exp([SALAM], from(4))));
