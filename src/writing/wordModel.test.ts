import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { arabic } from '../script/arabic';
import type { ScriptConfig } from '../script/types';
import type { LineLayout } from './layout';
import { buildModelsIdle, buildWordModel, cachedModel, clearWordModels, layoutOf, MIN_MODEL_FS, wordModels, type Slice } from './wordModel';

/**
 * jsdom has no canvas, so a stand-in 2D context draws every text as a solid bar: half an em wide
 * per character, a fifth of an em tall, sitting on the baseline. Enough to run the model pipeline
 * (render, thin, components, outline) and the cache; real glyphs are tested in tests/e2e/recognize.spec.ts.
 */
function fakeCanvas(failOn?: string) {
  const drawn: { text: string; px: number; w: number; h: number }[] = [];
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    // Arrow functions below keep `this`: the canvas element.
    const buf = () => new Uint8ClampedArray(this.width * this.height * 4);
    let pixels = buf();
    let px = 10;
    const ctx = {
      canvas: this,
      fillStyle: '#000',
      textAlign: 'center',
      textBaseline: 'alphabetic',
      direction: 'rtl',
      set font(f: string) {
        px = Number(/(\d+(?:\.\d+)?)px/.exec(f)?.[1] ?? 10);
      },
      get font() {
        return `${px}px x`;
      },
      measureText: (t: string) => ({ width: 0.5 * px * [...t].length }),
      clearRect: () => {
        pixels = buf();
      },
      fillText: (t: string, x: number, y: number) => {
        if (t === failOn) throw new Error(`no glyphs for ${t}`);
        const canvas = ctx.canvas;
        drawn.push({ text: t, px, w: canvas.width, h: canvas.height });
        const half = (0.5 * px * [...t].length) / 2;
        for (let yy = Math.max(0, Math.round(y - 0.2 * px)); yy < Math.min(canvas.height, Math.round(y)); yy++)
          for (let xx = Math.max(0, Math.round(x - half)); xx < Math.min(canvas.width, Math.round(x + half)); xx++)
            pixels[(yy * canvas.width + xx) * 4 + 3] = 255;
      },
      getImageData: () => ({ data: pixels }),
    };
    return ctx as unknown as CanvasRenderingContext2D;
  });
  return drawn;
}

const pad = (fontSize: number): LineLayout => ({
  w: 1100,
  h: 480,
  fontSize,
  baseline: 300,
  centerX: 530,
  ascender: 300 - fontSize,
  descender: 300 + 0.5 * fontSize,
  body: 300 - 0.4 * fontSize,
  marginX: 1060,
});

/** A slice that runs only when the test says so. */
function slices() {
  const tasks: (() => void)[] = [];
  const slice: Slice = (fn) => {
    tasks.push(fn);
    return () => {
      const i = tasks.indexOf(fn);
      if (i >= 0) tasks.splice(i, 1);
    };
  };
  return { tasks, slice, run: () => tasks.shift()?.() };
}

describe('word models', () => {
  let drawn: ReturnType<typeof fakeCanvas>;
  beforeEach(() => {
    clearWordModels();
    drawn = fakeCanvas();
  });
  afterEach(() => clearWordModels());

  it('takes the skeleton at 208 px or more (R-72), and the dots at the word layout', () => {
    const m = buildWordModel('كتاب', pad(104), arabic);
    expect(MIN_MODEL_FS).toBe(208);
    expect(drawn.some((d) => d.text === 'كتاب' && d.px === 208)).toBe(true);
    // The scorer's own model of the word, at the slot's size: getRefInfo draws on the layout's canvas.
    expect(drawn.some((d) => d.text === 'كتاب' && d.px === 104 && d.w === 1100 && d.h === 480)).toBe(true);
    expect(m.dots).toBe(0);
    expect(m.outline.length).toBeGreaterThan(2 * 60);
    expect(m.aspect).toBeGreaterThan(3);
    // A larger layout is drawn at its own size.
    buildWordModel('باب', pad(260), arabic);
    expect(drawn.some((d) => d.text === 'باب' && d.px === 260)).toBe(true);
  });

  it('caches by script and text: one build per word, whatever layout asks again', () => {
    const [a] = wordModels(['بيت'], pad(200), arabic);
    const n = drawn.length;
    const [b] = wordModels(['بيت'], pad(120), arabic);
    expect(b).toBe(a);
    expect(drawn.length).toBe(n);
    expect(cachedModel('بيت', arabic)).toBe(a);
    const other: ScriptConfig = { ...arabic, id: 'other' };
    expect(cachedModel('بيت', other)).toBeUndefined();
    expect(wordModels(['بيت'], pad(200), other)[0]).not.toBe(a);
    // Longer words, wider bodies.
    const [short, long] = wordModels(['من', 'المستشفيات'], pad(200), arabic);
    expect(long.aspect).toBeGreaterThan(short.aspect);
  });

  it('lays each word out on the pad, or with the slot function given', () => {
    const L = pad(200);
    expect(layoutOf(L, 'من', arabic)).toMatchObject({ w: 1100, h: 480 });
    const slot = vi.fn((t: string) => ({ ...L, fontSize: 104 + t.length }));
    expect(layoutOf(slot, 'من', arabic).fontSize).toBe(106);
    wordModels(['قلم'], slot, arabic);
    expect(slot).toHaveBeenCalledWith('قلم');
  });

  it('builds in idle time: one word per slice, nearest first, skipping words already built', async () => {
    wordModels(['بيت'], pad(200), arabic);
    const s = slices();
    const run = buildModelsIdle(['باب', 'بيت', 'قلم', 'باب', 'كتاب'], pad(200), arabic, s.slice);
    expect(cachedModel('باب', arabic)).toBeUndefined();
    s.run();
    expect(cachedModel('باب', arabic)).toBeDefined();
    expect(cachedModel('قلم', arabic)).toBeUndefined();
    s.run();
    expect(cachedModel('قلم', arabic)).toBeDefined();
    expect(cachedModel('كتاب', arabic)).toBeUndefined();
    s.run();
    expect(s.tasks).toHaveLength(0);
    expect(await run.done).toBe(3);
  });

  it('stops when cancelled, keeping what it built', async () => {
    const s = slices();
    const run = buildModelsIdle(['باب', 'قلم', 'كتاب'], pad(200), arabic, s.slice);
    s.run();
    run.cancel();
    expect(s.tasks).toHaveLength(0);
    expect(await run.done).toBe(1);
    expect(cachedModel('باب', arabic)).toBeDefined();
    expect(cachedModel('قلم', arabic)).toBeUndefined();
    run.cancel();
  });

  it('skips a word whose model throws, reports it, builds the rest and still resolves (TO-31 IV&V F-2)', async () => {
    vi.restoreAllMocks();
    fakeCanvas('قلم');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const s = slices();
    const run = buildModelsIdle(['باب', 'قلم', 'كتاب'], pad(200), arabic, s.slice);
    s.run();
    expect(() => s.run()).not.toThrow();
    expect(cachedModel('قلم', arabic)).toBeUndefined();
    expect(run.failed).toEqual(['قلم']);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toContain('قلم');
    // The next word is still built, and done resolves without a cancel.
    expect(s.tasks).toHaveLength(1);
    s.run();
    expect(cachedModel('كتاب', arabic)).toBeDefined();
    expect(s.tasks).toHaveLength(0);
    expect(await run.done).toBe(2);
    warn.mockRestore();
  });

  it('with nothing to build, is done at once', async () => {
    const s = slices();
    expect(await buildModelsIdle([], pad(200), arabic, s.slice).done).toBe(0);
    expect(s.tasks).toHaveLength(0);
  });

  it('uses requestIdleCallback where the browser has it', async () => {
    const ric = vi.fn((cb: IdleRequestCallback) => {
      setTimeout(() => cb({ didTimeout: false, timeRemaining: () => 10 }), 0);
      return 1;
    });
    vi.stubGlobal('requestIdleCallback', ric);
    vi.stubGlobal('cancelIdleCallback', vi.fn());
    try {
      expect(await buildModelsIdle(['باب', 'قلم'], pad(200), arabic).done).toBe(2);
      expect(ric).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
