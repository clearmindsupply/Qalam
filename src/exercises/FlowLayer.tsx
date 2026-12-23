import { useLayoutEffect, useRef } from 'react';
import { drawStroke, type InkStyle } from '../ink/render';
import type { Stroke } from '../ink/types';
import type { ScriptConfig } from '../script/types';
import { setFont } from '../writing/layout';
import type { FlowLine } from '../writing/flowLine';

/**
 * What the flow line draws above its guides and under the learner's ink (MER-02-flow sections 2 to
 * 5): the typed words, the wait and verdict line, the "write here" nuqta, and ink fading out. It
 * renders from props and keeps no state; WritingExercise decides every change and its timing.
 * Everything here is aria-hidden: the answer line above the pad is the record.
 */

/** A rectangle in pad px, placed from the pad's right edge so typed words keep their distance from the margin (2.7). */
export interface RightBox {
  right: number;
  top: number;
  width: number;
  height: number;
}

/** A word set on the line: its print, and during the sweep the ink it replaces. */
export interface TypedWord {
  key: number;
  word: string;
  /** The word size it was typed at: a line at another size lifts it at once (2.7) */
  F: number;
  /** The print's right edge (its ink), as a distance from the pad's right edge */
  printFR: number;
  /** The print's ink width at F */
  printW: number;
  /** From the print's right edge to the point its text is drawn centred on, px */
  alignX: number;
  /** The union of its ink and its print, padded 6 px left and right */
  box: RightBox;
  /** Filled in for the learner: red print, no sweep */
  skipped: boolean;
  /** Right on its retry: a thin red line stays under it */
  fixed: boolean;
  phase: 'sweep' | 'set' | 'leaving';
  /** During the sweep: the word's strokes, drawn into the box (`dx`, `dy` move pad px into it) */
  ink?: { strokes: Stroke[]; dx: number; dy: number };
}

/** The line under the unchecked ink: the pen-up wait, its fade on a right word, or a miss. */
export interface Cue {
  key: number;
  kind: 'waiting' | 'gone' | 'miss';
  left: number;
  top: number;
  width: number;
  /** How long the waiting line takes to fill, ms (under reduced motion it shows full at once) */
  fill?: number;
  /** A waiting line made longer by the grace for dots or parts still to come: drawn dotted (TO-54 item E) */
  longer?: 'dots' | 'parts';
}

/** Ink taken off the pad that fades out where it was: a filled-in word's ink and marks, or a stroke after the last word. */
export interface Fade {
  key: number;
  left: number;
  top: number;
  width: number;
  height: number;
  strokes: Stroke[];
  /** Draws the green model and red marks in pad px, already moved into the box */
  marks?: (ctx: CanvasRenderingContext2D) => void;
}

const dpr = () => window.devicePixelRatio || 1;

/** Size a canvas to a CSS box at the device pixel ratio and return its context in CSS px. */
function prepare(c: HTMLCanvasElement, w: number, h: number) {
  const r = dpr();
  c.width = Math.max(1, Math.round(w * r));
  c.height = Math.max(1, Math.round(h * r));
  const ctx = c.getContext('2d')!;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return ctx;
}

/** The typed word in Naskh at F on the line's baseline, in the element's own colour (ink-2, or red when filled in). */
function PrintCanvas({
  w,
  h,
  text,
  F,
  x,
  y,
  script,
}: {
  w: number;
  h: number;
  text: string;
  F: number;
  x: number;
  y: number;
  script: ScriptConfig;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = prepare(c, w, h);
    setFont(ctx, script, F);
    ctx.fillStyle = getComputedStyle(c).color;
    ctx.fillText(text, x, y);
  }, [w, h, text, F, x, y, script]);
  return <canvas ref={ref} className="flow-word" />;
}

function InkCanvas({
  className,
  w,
  h,
  strokes,
  dx,
  dy,
  style,
  marks,
}: {
  className: string;
  w: number;
  h: number;
  strokes: Stroke[];
  dx: number;
  dy: number;
  style: InkStyle;
  marks?: (ctx: CanvasRenderingContext2D) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = prepare(c, w, h);
    ctx.save();
    ctx.translate(dx, dy);
    for (const s of strokes) drawStroke(ctx, s, style, true);
    ctx.restore();
    marks?.(ctx);
  }, [w, h, strokes, dx, dy, style, marks]);
  return <canvas ref={ref} className={className} />;
}

export function FlowLayer({
  L,
  script,
  words,
  cue,
  here,
  fades,
  inkStyle,
  nextRightX,
  floor,
}: {
  L: FlowLine;
  script: ScriptConfig;
  words: TypedWord[];
  cue: Cue | null;
  /** The nuqta's place on the baseline, pad px, or null when it does not show */
  here: number | null;
  fades: Fade[];
  inkStyle: InkStyle;
  /** Where the next word's slot starts, pad px (for tests and the nuqta) */
  nextRightX: number;
  /** The size floor for the next word, pad px: 0.6 of the narrowest live target's centreline (R-87; for tests) */
  floor?: number | null;
}) {
  return (
    <div
      className="flow-layer"
      aria-hidden="true"
      data-f={L.F}
      data-baseline={L.baseline}
      data-cue={L.cue}
      data-margin={L.marginX}
      data-first-right={L.firstRight}
      data-inset={L.inset}
      data-next-right={Math.round(nextRightX * 10) / 10}
      data-floor={typeof floor === 'number' ? Math.round(floor * 10) / 10 : undefined}
    >
      {words.map((t) => {
        const boxLeft = L.w - t.box.right - t.box.width;
        const printRight = L.w - t.printFR;
        const cls = ['flow-set', t.phase === 'sweep' && 'is-sweeping', t.phase === 'leaving' && 'is-leaving', t.skipped && 'is-skipped'];
        return (
          <div
            key={t.key}
            className={cls.filter(Boolean).join(' ')}
            style={{ right: t.box.right, top: t.box.top, width: t.box.width, height: t.box.height }}
            data-word={t.word}
            data-print-right={Math.round(printRight * 10) / 10}
            data-print-left={Math.round((printRight - t.printW) * 10) / 10}
          >
            <PrintCanvas
              w={t.box.width}
              h={t.box.height}
              text={t.word}
              F={L.F}
              x={printRight - t.alignX - boxLeft}
              y={L.baseline - t.box.top}
              script={script}
            />
            {t.phase === 'sweep' && t.ink && (
              <>
                <InkCanvas
                  className="flow-ink-out"
                  w={t.box.width}
                  h={t.box.height}
                  strokes={t.ink.strokes}
                  dx={t.ink.dx}
                  dy={t.ink.dy}
                  style={inkStyle}
                />
                <i className="flow-caret" />
              </>
            )}
            {t.fixed && (
              <i
                className="flow-cue is-fixed"
                style={{ left: printRight - t.printW - boxLeft + 4, top: L.cue - t.box.top, width: Math.max(8, t.printW - 8) }}
              />
            )}
          </div>
        );
      })}
      {fades.map((f) => (
        <div key={f.key} className="flow-fade" style={{ left: f.left, top: f.top, width: f.width, height: f.height }}>
          <InkCanvas
            className="flow-ink-out"
            w={f.width}
            h={f.height}
            strokes={f.strokes}
            dx={-f.left}
            dy={-f.top}
            style={inkStyle}
            marks={f.marks}
          />
        </div>
      ))}
      {cue && (
        <i
          key={cue.key}
          className={`flow-cue is-${cue.kind}${cue.longer ? ' is-longer' : ''}`}
          data-longer={cue.longer}
          style={{ left: cue.left, top: cue.top, width: cue.width, ['--fill' as string]: `${cue.fill ?? 600}ms` }}
        />
      )}
      {here !== null && <i className="flow-here" style={{ left: here, top: L.baseline }} />}
    </div>
  );
}
