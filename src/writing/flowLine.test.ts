import { describe, expect, it } from 'vitest';
import { arabic } from '../script/arabic';
import {
  bodyCentreline,
  evenCeil,
  FLOW_F,
  FLOW_ROOM,
  FLOW_SETTLE,
  flowHeight,
  flowLine,
  inPadSlot,
  needsLift,
  nextRight,
  padLine,
  printRight,
  slotLayout,
} from './flowLine';

/** Qalam Naskh as measured from the bundled font (MER-02-flow 2.1). */
const M = { ascent: 0.91, descent: 0.43, body: 0.5 };

describe('flowLine (MER-02-flow 2.1)', () => {
  it('lays out the line at 1368 px (pad 1144 wide, F 104) as the table says', () => {
    expect(flowLine(1144, false, arabic, M)).toEqual({
      w: 1144,
      h: 250,
      F: 104,
      ascender: 52,
      body: 95,
      baseline: 147,
      descender: 192,
      cue: 204,
      marginX: 1104,
      firstRight: 1083,
      inset: 24,
    });
  });

  it('lays out the line at 390 px (pad 358 wide, F 56) as the table says', () => {
    expect(flowLine(358, true, arabic, M)).toEqual({
      w: 358,
      h: 136,
      F: 56,
      ascender: 28,
      body: 51,
      baseline: 79,
      descender: 103,
      cue: 110,
      marginX: 318,
      firstRight: 307,
      inset: 12,
    });
  });

  it('takes its height from the formula, so the air in the ScriptConfig changes it', () => {
    expect(flowHeight(false, arabic, M)).toBe(250);
    expect(flowHeight(true, arabic, M)).toBe(136);
    const roomy = { ...arabic, flowAir: { above: 0.8, below: 0.6 } };
    // (0.8 + 0.91 + 0.43 + 0.12 + 0.6) F = 2.86 F
    expect(flowLine(1144, false, roomy, M).h).toBe(evenCeil(2.86 * 104));
    expect(flowLine(1144, false, roomy, M).ascender).toBe(83);
    expect(flowLine(358, true, roomy, M).h).toBe(evenCeil(2.86 * 56));
  });

  it('rounds the height up to an even number', () => {
    expect([evenCeil(249.6), evenCeil(134.4), evenCeil(250), evenCeil(251), evenCeil(250.0000001)]).toEqual([250, 136, 250, 252, 250]);
  });

  it('keeps the design constants', () => {
    expect(FLOW_F).toEqual({ wide: 104, narrow: 56 });
    expect(FLOW_ROOM).toBe(1.3);
    expect(FLOW_SETTLE).toBe(600);
  });
});

describe('line full: needsLift (2.5)', () => {
  const F = 104;
  const need = FLOW_ROOM * 200 + 0.3 * F;
  it('is true just below the room the widest next word needs, false at it', () => {
    expect(needsLift(need - 0.01, [120, 200, 80], F)).toBe(true);
    expect(needsLift(need, [120, 200, 80], F)).toBe(false);
    expect(needsLift(need + 50, [200], F)).toBe(false);
  });
  it('never lifts when no word comes next', () => {
    expect(needsLift(0, [], F)).toBe(false);
  });
});

describe('where the print sits: printRight (3.1)', () => {
  const L = flowLine(1144, false, arabic, M);
  it('starts where the learner began the word', () => {
    expect(printRight(900, L)).toBe(900);
    expect(printRight(900, L, 1000)).toBe(900);
  });
  it('never over the margin', () => {
    expect(printRight(1120, L)).toBe(L.marginX - 8);
  });
  it('never within 0.3F of the word before', () => {
    expect(printRight(990, L, 1000)).toBeCloseTo(1000 - 0.3 * 104);
  });
});

describe('slots', () => {
  const L = flowLine(1144, false, arabic, M);
  it('a slot is the line at F, its print ending at `right`', () => {
    const s = slotLayout(L, 800, 'اسمي', arabic, 150);
    expect(s.fontSize).toBe(L.F);
    expect(s.baseline).toBe(L.baseline);
    expect(s.centerX).toBe(800 - 75);
    expect([s.w, s.h, s.marginX, s.ascender, s.descender, s.body]).toEqual([L.w, L.h, L.marginX, L.ascender, L.descender, L.body]);
  });
  it('a scoring slot keeps the print inside the pad', () => {
    expect(inPadSlot(L, 60, 'اسمي', arabic, 150).centerX).toBe(152 - 75);
    expect(inPadSlot(L, 1300, 'اسمي', arabic, 150).centerX).toBe(L.w - 2 - 75);
  });
  it('the next slot is the first one on an empty line, else 0.3F left of the typed words', () => {
    expect(nextRight(L)).toBe(L.firstRight);
    expect(nextRight(L, 700)).toBeCloseTo(700 - 31.2);
  });
  it('the boundary module reads the line in F', () => {
    expect(padLine(L, arabic)).toEqual({ em: 104, ascender: 52, baseline: 147, descender: 192, dir: 'rtl' });
  });
});

describe('bodyCentreline (R-87)', () => {
  /** A rendered model: rectangles labelled as parts, on a 200 x 100 bitmap. */
  function model(rects: [number, number, number, number][]) {
    const w = 200,
      labels = new Int32Array(w * 100);
    const main = rects.map(([x0, y0, x1, y1], i) => {
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) labels[y * w + x] = i + 1;
      return { id: i + 1, area: (x1 - x0) * (y1 - y0), box: { x0, y0, x1, y1 }, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
    });
    return { w, labels, main };
  }

  it('is the width of the body skeleton: about the ink box less one stroke width', () => {
    const bar = bodyCentreline(model([[20, 40, 100, 52]]), 30);
    expect(bar).toBeGreaterThanOrEqual(80 - 12 - 2);
    expect(bar).toBeLessThan(80);
  });

  it('spans the body parts and leaves out dot-sized marks such as hamza', () => {
    const two = bodyCentreline(
      model([
        [20, 40, 60, 50],
        [80, 10, 90, 60],
      ]),
      30,
    );
    expect(two).toBeGreaterThanOrEqual(90 - 20 - 10 - 2);
    expect(two).toBeLessThan(70);
    // A 12 px mark far to the right is not body.
    expect(
      bodyCentreline(
        model([
          [20, 40, 60, 50],
          [80, 10, 90, 60],
          [170, 5, 182, 15],
        ]),
        30,
      ),
    ).toBe(two);
    expect(bodyCentreline(model([[170, 5, 182, 15]]), 30)).toBe(0);
  });
});
