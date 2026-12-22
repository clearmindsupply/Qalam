import type { ScriptConfig } from '../script/types';
import { drawText, layoutLine, measureScript, textWidth, type LineLayout } from './layout';
import { components, makeCanvas, readBitmap, thin, type Comp } from './raster';
import { normaliseOutline, type Pt, type WordModel } from './recognize';
import { getRefInfo } from './scorer';

/**
 * The recognizer's word models (TO-28 Q4): each course word's body skeleton taken from the font,
 * the way debug.ts skeletonStrokes takes it (render, thin, components, drop the model's dots),
 * normalised to its box, with the dot count the scorer expects at the word's own layout.
 *
 * This is the one canvas file of the recognizer. A model takes about 27 ms on the TO-28 host, so
 * a lesson's 40 or so words cost about a second: build them in idle time when an item opens
 * (buildModelsIdle, one word per idle slice), never all at once on a miss.
 */

/**
 * Smallest font size a skeleton is taken at, px (ruling R-72): thinning a word drawn smaller breaks
 * letters into fragments. A word laid out smaller (a flow line's slot) is drawn larger for its
 * skeleton; the outline is normalised, so size is free.
 */
export const MIN_MODEL_FS = 208;

/**
 * Where a word sits when it is scored: one LineLayout for the pad (each word is then laid out on
 * the pad's width and height, the way WritingExercise lays out every target but the current one),
 * or a function giving each word its own layout (a flow line's slotLayout).
 */
export type LayoutFor = LineLayout | ((text: string) => LineLayout);

export function layoutOf(layout: LayoutFor, text: string, script: ScriptConfig): LineLayout {
  return typeof layout === 'function' ? layout(text) : layoutLine(layout.w, layout.h, text, script);
}

/** Same rule as getRefInfo: a dot is small against the font and not long. */
const isDotComp = (c: Comp, fs: number) => {
  const w = c.box.x1 - c.box.x0,
    h = c.box.y1 - c.box.y0;
  return Math.hypot(w, h) < 0.24 * fs && Math.max(w, h) < 2.5 * Math.max(1, Math.min(w, h));
};

/** The word's body skeleton as ordered paths, drawn at font size fs on a canvas just big enough. */
function bodySkeleton(text: string, fs: number, script: ScriptConfig): Pt[][] {
  const m = measureScript(script);
  const w = Math.ceil(textWidth(text, script, fs) + fs);
  const h = Math.ceil((m.ascent + m.descent + 1) * fs);
  const baseline = (0.5 + m.ascent) * fs;
  const L: LineLayout = {
    w,
    h,
    fontSize: fs,
    baseline,
    centerX: w / 2,
    ascender: baseline - m.ascent * fs,
    descender: baseline + m.descent * fs,
    body: baseline - m.body * fs,
    marginX: 0,
  };
  const { ctx } = makeCanvas(w, h);
  ctx.fillStyle = '#000';
  drawText(ctx, text, L, script);
  const bm = readBitmap(ctx);
  const sk = thin(bm);
  const { labels, comps } = components(sk);
  const solid = components(bm);
  const dotBlobs = new Set(solid.comps.filter((c) => c.area > 3 && isDotComp(c, fs)).map((c) => c.id));
  const body: Pt[][] = [];
  const rest: Pt[][] = [];
  // Short fragments left by thinning are dropped: kept, they would look like dots.
  const minLen = Math.max(40, 0.32 * fs);
  for (const c of comps) {
    const pts: Pt[] = [];
    for (let y = c.box.y0; y < c.box.y1; y++) for (let x = c.box.x0; x < c.box.x1; x++) if (labels[y * sk.w + x] === c.id) pts.push([x, y]);
    if (!pts.length) continue;
    const dotSized = Math.hypot(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0) < 0.24 * fs;
    if (dotSized && dotBlobs.has(solid.labels[pts[0][1] * bm.w + pts[0][0]])) continue;
    // Greedy nearest-neighbour walk from the end the script starts writing at.
    pts.sort(script.flow === 'rtl' ? (a, b) => b[0] - a[0] : (a, b) => a[0] - b[0]);
    let path: Pt[] = [pts.shift()!];
    const keep = (p: Pt[]) => {
      if ((dotSized && p.length > 2) || p.length >= minLen) body.push(p);
      else if (p.length > 2) rest.push(p);
    };
    while (pts.length) {
      const [lx, ly] = path[path.length - 1];
      let bi = 0,
        bd = Infinity;
      for (let i = 0; i < pts.length; i++) {
        const d = (pts[i][0] - lx) ** 2 + (pts[i][1] - ly) ** 2;
        if (d < bd) {
          bd = d;
          bi = i;
        }
      }
      if (bd > 144) {
        keep(path);
        path = [pts.splice(bi, 1)[0]];
        continue;
      }
      path.push(pts.splice(bi, 1)[0]);
    }
    keep(path);
  }
  // Every other pixel is plenty; the outline is resampled by length anyway.
  const thinOut = (p: Pt[]) => p.filter((_, j) => j % 2 === 0);
  return (body.length ? body : rest).map(thinOut);
}

/** Build one word's model: its body skeleton (at MIN_MODEL_FS or more) and the dots the scorer expects at `layout`. */
export function buildWordModel(text: string, layout: LineLayout, script: ScriptConfig): WordModel {
  const fs = Math.max(layout.fontSize, MIN_MODEL_FS);
  const n = normaliseOutline(bodySkeleton(text, fs, script));
  return {
    text,
    dots: getRefInfo(text, layout, script).dotCount,
    aspect: n?.aspect ?? 1,
    // A word with no ink to draw has an empty outline: it ranks last and is never shortlisted first.
    outline: n?.outline ?? new Float32Array(0),
  };
}

/** Built models, keyed by script and text. A model is about 800 bytes; the whole course is under 1 MB. */
const cache = new Map<string, WordModel>();
const keyOf = (text: string, script: ScriptConfig) => `${script.id}\u0000${text}`;

/** The cached model of a word, if it is built. */
export const cachedModel = (text: string, script: ScriptConfig): WordModel | undefined => cache.get(keyOf(text, script));

/** A running mean of recent model builds, ms (TO-42C): what the pad gate expects the next one to take. */
let buildMean: number | null = null;

/** What building one word model has recently taken here, ms, or undefined before the first build. */
export const modelBuildMs = (): number | undefined => buildMean ?? undefined;

/** One word's model, from the cache or built now (synchronous: about 27 ms when not cached). */
export function wordModel(text: string, layout: LayoutFor, script: ScriptConfig): WordModel {
  const k = keyOf(text, script);
  let m = cache.get(k);
  if (!m) {
    const t0 = performance.now();
    m = buildWordModel(text, layoutOf(layout, text, script), script);
    const ms = performance.now() - t0;
    buildMean = buildMean === null ? ms : 0.7 * buildMean + 0.3 * ms;
    cache.set(k, m);
  }
  return m;
}

/** The models of these words, from the cache or built now, in order. Synchronous: use buildModelsIdle to warm the cache. */
export function wordModels(texts: readonly string[], layout: LayoutFor, script: ScriptConfig): WordModel[] {
  return texts.map((t) => wordModel(t, layout, script));
}

/** Forget every built model (tests). */
export function clearWordModels() {
  cache.clear();
}

/** Run fn later, in its own task; returns a function that stops it. */
export type Slice = (fn: () => void) => () => void;

/** An idle slice where the browser has one (Edge, Chrome), else the next macrotask. */
export const idleSlice: Slice = (fn) => {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(() => fn());
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 0);
  return () => clearTimeout(id);
};

export interface IdleBuild {
  /** Stop building; models already built stay cached */
  cancel(): void;
  /** How many models were built, once the list is done or the build is cancelled */
  done: Promise<number>;
  /** Words whose model threw: each is reported with console.warn and skipped, and the build goes on */
  failed: readonly string[];
}

/**
 * Build the models of these words in idle time, one word per slice, nearest first, skipping words
 * already cached. Call it when an item opens with scopeFor(...).lesson; cancel it when the item
 * closes. Nothing it does can block the pen for longer than one model. A word whose model throws
 * is reported and skipped, so the rest are still built and `done` still resolves (TO-31 IV&V F-2);
 * the recognizer then says nothing for ink that needs that word.
 */
export function buildModelsIdle(texts: readonly string[], layout: LayoutFor, script: ScriptConfig, slice: Slice = idleSlice): IdleBuild {
  const todo = [...new Set(texts)];
  const failed: string[] = [];
  let built = 0,
    i = 0,
    stop: (() => void) | null = null,
    finish!: (n: number) => void;
  const done = new Promise<number>((r) => (finish = r));
  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    stop = null;
    finish(built);
  };
  const next = () => {
    while (i < todo.length && cachedModel(todo[i], script)) i++;
    if (i >= todo.length) return end();
    stop = slice(() => {
      stop = null;
      if (over) return;
      const t = todo[i++];
      if (!cachedModel(t, script)) {
        try {
          wordModel(t, layout, script);
          built++;
        } catch (e) {
          failed.push(t);
          console.warn(`Qalam could not build the word model of ${t}`, e);
        }
      }
      next();
    });
  };
  next();
  return {
    cancel() {
      stop?.();
      end();
    },
    done,
    failed,
  };
}
