// IV&V TO-28 probe: early-cut and merge cases the memo does not state. Uses the seat's prototype as is.
import {
  boundaryPolicy,
  wordBoundary,
  type PadLine,
  type PenStroke,
  type WordExpectation,
} from '/home/claude/wt/TO-28/tests/spike/proto/boundary';

const EM = 200;
const LINE: PadLine = { em: EM, ascender: 100, baseline: 260, descender: 330, dir: 'rtl' };
// Same helper as the seat's boundary.test.ts: right edge x ems from the line start, width, height, times.
function stroke(x: number, w: number, h: number, down: number, up: number | null, y = 0): PenStroke {
  const x1 = 1000 - x * EM,
    x0 = x1 - w * EM;
  const y1 = LINE.baseline - y * EM,
    y0 = y1 - h * EM;
  return { down, up, start: { x: x1, y: y0 + (y1 - y0) / 2 }, box: { x0, y0, x1, y1 }, length: Math.max(w, h) * EM * 1.3 };
}
const dot = (x: number, y: number, t: number) => stroke(x, 0.1, 0.1, t, t + 60, y);

function firstFinish(strokes: PenStroke[], until: number, pause: 'short' | 'normal' | 'long', expect?: WordExpectation) {
  const policy = boundaryPolicy(pause);
  for (let now = 0; now <= until; now += 10) {
    const seen = strokes.filter((s) => s.down <= now).map((s) => (s.up !== null && s.up > now ? { ...s, up: null } : s));
    const b = wordBoundary(seen, now, LINE, policy, expect);
    if (b.kind === 'finish') return { at: now, ...b, of: strokes.length };
  }
  return null;
}

const SALAM: WordExpectation = { minWidthEm: 1.2, minDots: 0, minParts: 2 };

// A. The seat's own case (سلا in one stroke, 1.5 s look, م) on Normal with minParts 2: kept whole.
const salamOne = [stroke(0, 0.9, 0.8, 0, 1200), stroke(0.95, 0.35, 0.3, 2700, 3300)];
console.log('A  seat case, سلا as one stroke, Normal, parts known:', firstFinish(salamOne, 8000, 'normal', SALAM));

// B. Same word, same 1.5 s look, but سلا written letter by letter (س, ل, ا as three strokes).
const salamLetters = [
  stroke(0, 0.4, 0.3, 0, 500),
  stroke(0.42, 0.12, 0.8, 600, 900),
  stroke(0.6, 0.3, 0.75, 1000, 1200),
  stroke(0.95, 0.35, 0.3, 2700, 3300),
];
console.log('B  سلا letter by letter, Normal, parts known:', firstFinish(salamLetters, 8000, 'normal', SALAM));

// C. أفهم alone vs the course next set {نعم, أفهم}: أ, hamza, فهم body, then a 1.5 s look before the ف dot.
const afham = [
  stroke(0, 0.12, 0.8, 0, 300), // أ
  dot(0.0, 0.9, 400), // hamza (a dot mark by size)
  stroke(0.2, 1.0, 0.5, 600, 1500), // فهم body
  dot(0.9, 0.55, 3000), // ف dot, 1.5 s later
];
const AFHAM_ONLY: WordExpectation = { minWidthEm: 1.2, minDots: 2, minParts: 2 };
const WITH_NAAM: WordExpectation = { minWidthEm: 0.8, minDots: 1, minParts: 1 }; // min over {نعم, أفهم}
console.log('C1 أفهم as the only target, Normal:', firstFinish(afham, 8000, 'normal', AFHAM_ONLY));
console.log('C2 أفهم when نعم is also possible, Normal:', firstFinish(afham, 8000, 'normal', WITH_NAAM));

// D. Part gap wider than 0.5F: سلا (one stroke) then م started 0.6F to its left, no pause at all.
const salamWideGap = [stroke(0, 0.9, 0.8, 0, 1200), stroke(0.9 + 0.6, 0.35, 0.3, 1400, 1900)];
console.log('D  م started 0.6F left of سلا, Long:', firstFinish(salamWideGap, 8000, 'long', SALAM));

// E. Two words spaced like print (0.3F, the flow line's own print gap; 0.39F at FLOW_ROOM 1.3), written without a pause.
const twoWords = [
  stroke(0, 1.1, 0.35, 0, 600), // word 1 body
  dot(0.5, -0.25, 700),
  stroke(1.1 + 0.39, 0.9, 0.5, 800, 1500), // word 2, 0.39F left of word 1
];
const W1: WordExpectation = { minWidthEm: 1.0, minDots: 1, minParts: 1 };
console.log('E  next word 0.39F left, Normal (count < 3 means the words were split):', firstFinish(twoWords, 8000, 'normal', W1));

// C again with the scorer's real values (models.json): أفهم dotCount 1, parts 3, width 1.45 em; نعم dotCount 1, parts 1, width 1.10 em.
console.log('C1r أفهم only (real values), Normal:', firstFinish(afham, 8000, 'normal', { minWidthEm: 1.45, minDots: 1, minParts: 3 }));
console.log('C2r {نعم, أفهم} (real values), Normal:', firstFinish(afham, 8000, 'normal', { minWidthEm: 1.1, minDots: 1, minParts: 1 }));
console.log('C3r أفهم only, minParts not passed (optional), Normal:', firstFinish(afham, 8000, 'normal', { minWidthEm: 1.45, minDots: 1 }));

// F. A dot-sized stroke (a stray tap, or a dot put well left) started 0.6F left of a whole word ends it at once.
const bodyF = stroke(0, 1.1, 0.35, 0, 600);
console.log('F  dot-sized stroke 0.6F left:', wordBoundary([bodyF, dot(1.1 + 0.6, 0.1, 700)], 700, LINE, boundaryPolicy('long'), { minWidthEm: 1, minDots: 0 }));

// G. The band on the specified flow pad (MER-02-flow 2.1, F 104): ascender 52, descender 192, pad height 250.
const FLOW: PadLine = { em: 104, ascender: 52, baseline: 147, descender: 192, dir: 'rtl' };
const p = boundaryPolicy();
console.log('G  band at F 104: y from', FLOW.ascender - p.bandEm * FLOW.em, 'to', FLOW.descender + p.bandEm * FLOW.em, 'of a 250 px pad');
