import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drawStroke, INK_COLOR, type InkStyle } from './render';
import type { InkPoint, Stroke } from './types';

/**
 * Ink drawing against a recording 2D context (jsdom has no canvas): the round pen fills one closed
 * outline, and the qalam nib fills one quad per segment in a consistent winding, then a hairline.
 */

type Call = [string, ...unknown[]];

/** A 2D context that records every method call and property set. */
function recorder() {
  const calls: Call[] = [];
  const props: Record<string, unknown> = {};
  const ctx = new Proxy(props, {
    get: (t, k: string) => (k in t ? t[k] : (...args: unknown[]) => void calls.push([k, ...args])),
    set: (t, k: string, v) => {
      t[k] = v;
      calls.push([`=${k}`, v]);
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls, props };
}

class FakePath2D {
  constructor(public d: string) {}
}

const pt = (x: number, y: number, p = 0.5, t = 0): InkPoint => ({ x, y, p, t });
const stroke = (points: InkPoint[], kind: Stroke['kind'] = 'pen'): Stroke => ({ id: 1, kind, points });
const round = (size = 6): InkStyle => ({ color: INK_COLOR, size, style: 'pen', nibAngle: 40 });
const qalam = (size = 10, nibAngle = 90): InkStyle => ({ color: '#123456', size, style: 'qalam', nibAngle });

/** The quads drawn for the nib's fill, as point lists. */
function quads(calls: Call[]): number[][][] {
  const out: number[][][] = [];
  const fillAt = calls.findIndex(([k]) => k === 'fill');
  for (const [k, ...a] of calls.slice(0, fillAt)) {
    if (k === 'moveTo') out.push([a as number[]]);
    else if (k === 'lineTo') out[out.length - 1].push(a as number[]);
  }
  return out;
}
const area = (q: number[][]) => q.reduce((s, [x0, y0], i) => s + x0 * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * y0, 0);
/** The calls after the first `name`, up to and including the hairline's stroke. */
const after = (calls: Call[], name: string) => {
  const rest = calls.slice(calls.findIndex(([k]) => k === name) + 1);
  return rest.slice(0, rest.findIndex(([k]) => k === 'stroke') + 1);
};

beforeEach(() => vi.stubGlobal('Path2D', FakePath2D));
afterEach(() => vi.unstubAllGlobals());

describe('drawStroke', () => {
  it('draws nothing for a stroke with no points', () => {
    const r = recorder();
    drawStroke(r.ctx, stroke([]), round(), true);
    drawStroke(r.ctx, stroke([]), qalam(), true);
    expect(r.calls).toEqual([]);
  });

  it('fills the round pen as one closed outline in the ink colour, around the stroke', () => {
    const r = recorder();
    const pts = [pt(100, 100), pt(140, 110), pt(180, 100), pt(220, 130)];
    drawStroke(r.ctx, stroke(pts), round(6), true);
    expect(r.props).toMatchObject({ fillStyle: INK_COLOR, strokeStyle: INK_COLOR });
    const fills = r.calls.filter(([k]) => k === 'fill');
    expect(fills).toHaveLength(1);
    const d = (fills[0][1] as FakePath2D).d.split(' ');
    expect([d[0], d[3], d[d.length - 1]]).toEqual(['M', 'Q', 'Z']);
    const nums = d.filter((s) => !'MQZ'.includes(s)).map(Number);
    expect(nums.every(Number.isFinite)).toBe(true);
    expect((nums.length - 2) % 4).toBe(0);
    const xs = nums.filter((_, i) => i % 2 === 0),
      ys = nums.filter((_, i) => i % 2 === 1);
    expect(Math.min(...xs)).toBeGreaterThan(100 - 6);
    expect(Math.max(...xs)).toBeLessThan(220 + 6);
    expect(Math.min(...ys)).toBeGreaterThan(100 - 6);
    expect(Math.max(...ys)).toBeLessThan(130 + 6);
  });

  it('follows pen pressure, and draws a mouse or finger stroke with its own settings', () => {
    const path = (kind: Stroke['kind'], p: number) => {
      const r = recorder();
      drawStroke(r.ctx, stroke([pt(0, 0, p), pt(40, 10, p), pt(80, 0, p)], kind), round(8), true);
      return (r.calls.find(([k]) => k === 'fill')![1] as FakePath2D).d;
    };
    expect(path('pen', 0.1)).not.toBe(path('pen', 1));
    expect(path('mouse', 0.5)).not.toBe(path('pen', 0.5));
    expect(path('touch', 0.5)).toBe(path('mouse', 0.5));
  });

  it('draws one qalam point as a short nib mark across the nib angle, then a hairline', () => {
    const r = recorder();
    drawStroke(r.ctx, stroke([pt(50, 60, 1)]), qalam(10, 90), true);
    expect(r.props).toMatchObject({ fillStyle: '#123456', strokeStyle: '#123456' });
    const [q] = quads(r.calls);
    // Nib 17 px at full pressure: 8.5 either side along the nib edge, 3.06 across it.
    const want = [
      [53.06, 51.5],
      [46.94, 51.5],
      [46.94, 68.5],
      [53.06, 68.5],
    ];
    const sorted = (ps: number[][]) => ps.map(([x, y]) => [+x.toFixed(6), +y.toFixed(6)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    expect(sorted(q)).toEqual(sorted(want));
    expect(r.calls).toContainEqual(['fill', 'nonzero']);
    const hair = after(r.calls, 'fill');
    expect(hair).toEqual([
      ['=lineWidth', 2],
      ['=lineCap', 'round'],
      ['=lineJoin', 'round'],
      ['beginPath'],
      ['moveTo', 50, 60],
      ['lineTo', 50.01, 60],
      ['stroke'],
    ]);
  });

  it('fills one quad per qalam segment, all wound the same way so overlaps add up', () => {
    const r = recorder();
    const pts = [pt(0, 0, 0.3), pt(30, 5, 0.6), pt(60, -10, 1), pt(40, 30, 0.8), pt(10, 20, 0.5)];
    drawStroke(r.ctx, stroke(pts), qalam(8, 40), true);
    const qs = quads(r.calls);
    expect(qs).toHaveLength(pts.length - 1);
    for (const q of qs) {
      expect(q).toHaveLength(4);
      expect(area(q)).toBeGreaterThanOrEqual(0);
    }
  });

  it('smooths the qalam path through its middle points, keeping both ends', () => {
    const r = recorder();
    drawStroke(r.ctx, stroke([pt(0, 0), pt(10, 10), pt(20, 0)]), qalam(2), true);
    expect(after(r.calls, 'fill')).toEqual([
      ['=lineWidth', 1],
      ['=lineCap', 'round'],
      ['=lineJoin', 'round'],
      ['beginPath'],
      ['moveTo', 0, 0],
      ['lineTo', 10, 5],
      ['lineTo', 20, 0],
      ['stroke'],
    ]);
  });
});
