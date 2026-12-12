import { beforeEach, describe, expect, it, vi } from 'vitest';
import { arabic } from '../script/arabic';
import type { ScriptConfig } from '../script/types';

/**
 * Line layout arithmetic, with the canvas stubbed (jsdom draws nothing): the guide lines measured
 * from the font, the font size that fills the pad, and where the line sits for each margin side.
 * The browser specs cover the same code with the real font.
 */

const BASE = 250; // the baseline measureScript draws on, in its 100 px canvas
/** The ink box the stub canvas reports for each character drawn: top and bottom, in px. */
const GLYPH: Record<string, [number, number]> = { أ: [BASE - 80, BASE + 2], ج: [BASE - 45, BASE + 35] };
const glyph = (ch: string): [number, number] =>
  GLYPH[ch] ??
  (arabic.metrics.ascender.includes(ch)
    ? [BASE - 75, BASE]
    : arabic.metrics.body.includes(ch)
      ? [BASE - 40, BASE]
      : [BASE - 45, BASE + 30]);

const stub = vi.hoisted(() => ({ canvases: 0, drawn: [] as string[] }));

/** A 2D context that keeps its font settings, measures text at half the font size per character, and records what it draws. */
function fakeContext() {
  const ctx = {
    font: '',
    textAlign: '',
    textBaseline: '',
    direction: '',
    fillStyle: '',
    last: '',
    clearRect: () => (ctx.last = ''),
    fillText: (text: string, x: number, y: number) => {
      ctx.last = text;
      stub.drawn.push(`${text}@${x},${y}`);
    },
    measureText: (text: string) => ({ width: [...text].length * 0.5 * parseFloat(ctx.font.split(' ')[1]) }),
  };
  return ctx;
}

vi.mock('./raster', () => ({
  makeCanvas: () => {
    stub.canvases++;
    return { canvas: {}, ctx: fakeContext() };
  },
  readBitmap: (ctx: { last: string }) => ctx.last,
  bitmapBox: (drawn: string) => {
    if (!drawn.trim()) return null;
    const [y0, y1] = glyph(drawn);
    return { x0: 0, y0, x1: 10, y1 };
  },
}));

const LTR: ScriptConfig = { ...arabic, id: 'test-ltr', dir: 'ltr', marginSide: 'left' };

let layout: typeof import('./layout');
beforeEach(async () => {
  vi.resetModules();
  stub.canvases = 0;
  stub.drawn = [];
  layout = await import('./layout');
});

describe('line layout', () => {
  it('sets the script font, centred on the baseline, in the script direction', () => {
    const ctx = fakeContext();
    layout.setFont(ctx as unknown as CanvasRenderingContext2D, arabic, 50);
    expect(ctx).toMatchObject({ font: '400 50px "Qalam Naskh"', textAlign: 'center', textBaseline: 'alphabetic', direction: 'rtl' });
    layout.setFont(ctx as unknown as CanvasRenderingContext2D, LTR, 12.5, 700);
    expect(ctx).toMatchObject({ font: '700 12.5px "Qalam Naskh"', direction: 'ltr' });
  });

  it('measures the guide lines from the tallest, the deepest and the body letters, once per script', () => {
    expect(layout.measureScript(arabic)).toEqual({ ascent: 0.8, descent: 0.35, body: 0.4 });
    const drawn = stub.drawn.length;
    expect(drawn).toBe([...arabic.metrics.ascender, ...arabic.metrics.descender, ...arabic.metrics.body].length);
    expect(layout.measureScript(arabic)).toBe(layout.measureScript(arabic));
    expect(stub.drawn).toHaveLength(drawn);
  });

  it('measures text width with one shared canvas', () => {
    expect(layout.textWidth('بيت', arabic, 100)).toBe(150);
    expect(layout.textWidth('بيت', arabic, 40)).toBe(60);
    expect(stub.canvases).toBe(1);
  });

  it('sizes a short line to fill 78 percent of the pad height and sits it between the guide lines', () => {
    const L = layout.layoutLine(900, 420, 'ب', arabic);
    const fs = (420 * 0.78) / 1.15;
    expect(L.fontSize).toBeCloseTo(fs, 9);
    expect(L.baseline).toBeCloseTo((420 - 1.15 * fs) / 2 + 0.8 * fs, 9);
    expect(L.ascender).toBeCloseTo(L.baseline - 0.8 * fs, 9);
    expect(L.descender).toBeCloseTo(L.baseline + 0.35 * fs, 9);
    expect(L.body).toBeCloseTo(L.baseline - 0.4 * fs, 9);
    // Right margin for Arabic: the text centres in the space left of it.
    expect(L).toMatchObject({ w: 900, h: 420, marginX: 860, centerX: 434 });
  });

  it('shrinks a long line to 86 percent of the width inside the margins', () => {
    const text = 'هذه مدينة جميلة جدا';
    const L = layout.layoutLine(900, 420, text, arabic);
    expect(L.fontSize).toBeLessThan((420 * 0.78) / 1.15);
    expect(layout.textWidth(text, arabic, L.fontSize)).toBeCloseTo((900 - 40 - 24) * 0.86, 6);
  });

  it('puts the margin on the left for a left-to-right script', () => {
    expect(layout.layoutLine(900, 420, 'a', LTR)).toMatchObject({ marginX: 40, centerX: 466 });
  });

  it('draws the text at the layout centre on its baseline', () => {
    const L = layout.layoutLine(900, 420, 'باب', arabic);
    const ctx = fakeContext();
    stub.drawn = [];
    layout.drawText(ctx as unknown as CanvasRenderingContext2D, 'باب', L, arabic);
    expect(ctx.font).toBe(`400 ${L.fontSize}px "Qalam Naskh"`);
    expect(stub.drawn).toEqual([`باب@${L.centerX},${L.baseline}`]);
  });
});
