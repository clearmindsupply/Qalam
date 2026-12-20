import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, type CSSProperties, type ReactNode } from 'react';
import { getSettings, useSettings } from '../core/settings';
import { drawStroke, INK_COLOR, padInkStyle, type InkStyle } from './render';
import type { InkPoint, PointerKind, Stroke } from './types';

export interface InkPadHandle {
  strokes(): Stroke[];
  /** Clear with an undo record (user action) */
  clear(): void;
  /** Clear ink and history (new attempt) */
  reset(): void;
  undo(): void;
  redo(): void;
  /** Remove these strokes, with an undo record (like the eraser) */
  removeStrokes(ids: number[]): void;
  size(): { w: number; h: number };
  overlay(): CanvasRenderingContext2D | null;
  clearOverlay(): void;
  redrawBackground(): void;
  /**
   * Take these strokes off the pad and return them, in pad order (a word that was decided, MER-02-flow
   * 2.3). The undo and redo history is cleared, so Undo can never bring a decided word back.
   */
  takeStrokes(ids: number[]): Stroke[];
  /** Draw these strokes at an alpha (1 is normal): held strokes are 0.35 */
  setAlpha(ids: number[], alpha: number): void;
  /** Whether a pointer (pen, mouse or touch) has a stroke or an erase in progress on the pad */
  penDown(): boolean;
}

/** Where and when a stroke started, pad px and PointerEvent.timeStamp; `erase` for the eraser. */
export interface StrokeStart {
  x: number;
  y: number;
  t: number;
  erase: boolean;
}

export interface InkPadProps {
  /** Guides and ghost text, drawn under the ink. Called again on every resize. */
  drawBackground?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  onChange?: (strokes: Stroke[]) => void;
  /** A pointer went down on the pad to write or erase */
  onStrokeStart?: (at: StrokeStart) => void;
  /** A stroke was finished and added to the pad (not called for an erase); `t` is the pen-up's PointerEvent.timeStamp */
  onStrokeEnd?: (stroke: Stroke, at: { t: number }) => void;
  /** An erase was finished (the pointer is up) */
  onEraseEnd?: () => void;
  /**
   * A stroke ended in pointercancel (R-98): the browser or the OS took the pointer (a palm, a gesture, a
   * scroll), so the stroke is dropped, never added to the pad, scored, checked or recognized. The
   * strokes before it stay. `t` is the cancel's PointerEvent.timeStamp.
   */
  onStrokeCancel?: (at: { t: number }) => void;
  /** A pen in range over the pad with no button pressed and no stroke in progress (pen hover) */
  onHover?: (at: { x: number; y: number; t: number }) => void;
  /** Drawn above the guides and under the ink (flow writing's typed words and lines) */
  underlay?: ReactNode;
  /** Called after the pad changes size, which clears the overlay, so feedback can be drawn again */
  onResize?: () => void;
  /** Raw pointer samples, for the pen check screen */
  onSample?: (e: PointerEvent, phase: 'down' | 'move' | 'up', coalesced: number) => void;
  tool?: 'ink' | 'erase';
  locked?: boolean;
  /** While locked, a pen (only a pen) may still start a stroke: the W1 retry on pen items (addendum 3.10) */
  unlockPen?: boolean;
  className?: string;
  /** Inline style for the pad's box (flow writing sets its height) */
  style?: CSSProperties;
  label?: string;
}

type Action =
  { type: 'add'; stroke: Stroke } | { type: 'erase'; removed: { stroke: Stroke; index: number }[] } | { type: 'clear'; strokes: Stroke[] };

interface Active {
  pid: number;
  kind: PointerKind;
  rect: DOMRect;
  stroke: Stroke | null;
  erase: { stroke: Stroke; index: number }[] | null;
}

/** Surface Pen eraser end reports buttons bit 32; the barrel button (bit 2) also erases. */
const isEraserEvent = (ev: PointerEvent) =>
  ev.pointerType === 'pen' && ((ev.buttons & 32) !== 0 || ev.button === 5 || (ev.buttons & 2) !== 0);

/** Once the pen has been used anywhere in the app, touches on pads count as palms. */
let penSeen = false;

function segDist(px: number, py: number, a: InkPoint, b: InkPoint) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - a.x) * dx + (py - a.y) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
}

function strokeHit(s: Stroke, x: number, y: number, r: number) {
  const pts = s.points;
  if (pts.length === 1) return Math.hypot(pts[0].x - x, pts[0].y - y) <= r;
  for (let i = 1; i < pts.length; i++) if (segDist(x, y, pts[i - 1], pts[i]) <= r) return true;
  return false;
}

export const InkPad = forwardRef<InkPadHandle, InkPadProps>(function InkPad(props, ref) {
  const { tool = 'ink', locked = false, className, label, drawBackground } = props;
  const settings = useSettings();
  const propsRef = useRef(props);
  propsRef.current = props;

  const boxRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLCanvasElement>(null);
  const dryRef = useRef<HTMLCanvasElement>(null);
  const wetRef = useRef<HTMLCanvasElement>(null);
  const overRef = useRef<HTMLCanvasElement>(null);

  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const strokes = useRef<Stroke[]>([]);
  const undoStack = useRef<Action[]>([]);
  const redoStack = useRef<Action[]>([]);
  const active = useRef<Active | null>(null);
  const nextId = useRef(1);
  /** Strokes drawn at another alpha than 1, by id */
  const alphas = useRef(new Map<number, number>());
  // undefined = not requested yet, null = unavailable or pending
  const presenter = useRef<{ updateInkTrailStartPoint(e: PointerEvent, s: object): void } | null | undefined>(undefined);

  const ctxOf = (c: HTMLCanvasElement | null) => c?.getContext('2d') ?? null;
  const style = (): InkStyle => padInkStyle(getSettings());
  const notify = () => propsRef.current.onChange?.(strokes.current.slice());

  const redrawDry = useCallback(() => {
    const ctx = ctxOf(dryRef.current);
    if (!ctx) return;
    const { w, h } = size.current;
    ctx.clearRect(0, 0, w, h);
    const st = style();
    for (const s of strokes.current) drawStroke(ctx, s, st, true, alphas.current.get(s.id) ?? 1);
  }, []);

  const redrawBg = useCallback(() => {
    const ctx = ctxOf(bgRef.current);
    if (!ctx) return;
    const { w, h } = size.current;
    ctx.clearRect(0, 0, w, h);
    if (w && h) propsRef.current.drawBackground?.(ctx, w, h);
  }, []);

  const renderWet = () => {
    const ctx = ctxOf(wetRef.current);
    const a = active.current;
    if (!ctx) return;
    const { w, h } = size.current;
    ctx.clearRect(0, 0, w, h);
    if (a?.stroke) drawStroke(ctx, a.stroke, style(), false);
  };

  // Size all four layers to the container at device pixel ratio.
  useEffect(() => {
    const box = boxRef.current!;
    const resize = () => {
      const r = box.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(r.width),
        h = Math.round(r.height);
      if (w === size.current.w && h === size.current.h && dpr === size.current.dpr) return;
      size.current = { w, h, dpr };
      for (const c of [bgRef.current, dryRef.current, wetRef.current, overRef.current]) {
        if (!c) continue;
        c.width = Math.max(1, Math.round(w * dpr));
        c.height = Math.max(1, Math.round(h * dpr));
        c.style.width = `${w}px`;
        c.style.height = `${h}px`;
        c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      redrawBg();
      redrawDry();
      propsRef.current.onResize?.();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    resize();
    return () => ro.disconnect();
  }, [redrawBg, redrawDry]);

  useEffect(() => {
    redrawBg();
  }, [drawBackground, redrawBg]);

  useEffect(() => {
    redrawDry();
  }, [settings.penStyle, settings.nibSize, settings.nibAngle, redrawDry]);

  // Edge on Windows: let the OS draw the newest ink between frames (Delegated Ink Trails API).
  useEffect(() => {
    if (!settings.lowLatency || presenter.current !== undefined) return;
    const ink = (navigator as unknown as { ink?: { requestPresenter(o: object): Promise<never> } }).ink;
    if (!ink?.requestPresenter || !overRef.current) {
      presenter.current = null;
      return;
    }
    presenter.current = null;
    ink
      .requestPresenter({ presentationArea: overRef.current })
      .then((p) => {
        presenter.current = p;
      })
      .catch(() => {
        presenter.current = null;
      });
  }, [settings.lowLatency]);

  const trail = (ev: PointerEvent) => {
    const p = presenter.current;
    if (!p || ev.pointerType !== 'pen' || !getSettings().lowLatency) return;
    try {
      p.updateInkTrailStartPoint(ev, { color: INK_COLOR, diameter: Math.max(1, Math.round(getSettings().nibSize * 0.8)) });
    } catch {
      /* trail is cosmetic */
    }
  };

  const toPoint = (ev: PointerEvent, rect: DOMRect, kind: PointerKind): InkPoint => ({
    x: ev.clientX - rect.left,
    y: ev.clientY - rect.top,
    p: kind === 'pen' ? Math.max(0.05, ev.pressure || 0.05) : 0.5,
    t: ev.timeStamp,
  });

  const eraseAt = (x: number, y: number, rec: { stroke: Stroke; index: number }[]) => {
    const r = Math.max(10, getSettings().nibSize * 1.6);
    let hit = false;
    for (let i = strokes.current.length - 1; i >= 0; i--) {
      if (strokeHit(strokes.current[i], x, y, r)) {
        rec.push({ stroke: strokes.current[i], index: i });
        strokes.current.splice(i, 1);
        hit = true;
      }
    }
    return hit;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const ev = e.nativeEvent;
    const kind = (ev.pointerType || 'mouse') as PointerKind;
    if (kind === 'pen') penSeen = true;
    propsRef.current.onSample?.(ev, 'down', 1);
    if (locked && !(kind === 'pen' && propsRef.current.unlockPen)) return;
    if (kind === 'touch' && getSettings().penOnly && penSeen) return; // palm rejection
    if (kind === 'mouse' && ev.button !== 0) return;
    if (active.current) {
      // A palm that landed before the pen: drop its stroke and let the pen take over.
      if (kind === 'pen' && active.current.kind === 'touch' && getSettings().penOnly) {
        active.current = null;
        const { w, h } = size.current;
        ctxOf(wetRef.current)?.clearRect(0, 0, w, h);
      } else return; // one stroke at a time
    }
    e.preventDefault();
    try {
      boxRef.current!.setPointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
    const rect = boxRef.current!.getBoundingClientRect();
    const erase = tool === 'erase' || isEraserEvent(ev);
    propsRef.current.onStrokeStart?.({ x: ev.clientX - rect.left, y: ev.clientY - rect.top, t: ev.timeStamp, erase });

    if (erase) {
      const rec: { stroke: Stroke; index: number }[] = [];
      active.current = { pid: ev.pointerId, kind, rect, stroke: null, erase: rec };
      const pt = toPoint(ev, rect, kind);
      if (eraseAt(pt.x, pt.y, rec)) {
        redrawDry();
        notify();
      }
      return;
    }
    const stroke: Stroke = { id: nextId.current++, kind, points: [toPoint(ev, rect, kind)] };
    active.current = { pid: ev.pointerId, kind, rect, stroke, erase: null };
    renderWet();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ev = e.nativeEvent;
    const co = typeof ev.getCoalescedEvents === 'function' ? ev.getCoalescedEvents() : [];
    propsRef.current.onSample?.(ev, 'move', co.length || 1);
    const a = active.current;
    if (!a && ev.pointerType === 'pen' && ev.buttons === 0 && propsRef.current.onHover) {
      const r = boxRef.current!.getBoundingClientRect();
      propsRef.current.onHover({ x: ev.clientX - r.left, y: ev.clientY - r.top, t: ev.timeStamp });
    }
    if (a?.pid !== ev.pointerId) return;
    const list = co.length ? co : [ev];
    if (a.erase) {
      let hit = false;
      for (const c of list) {
        const pt = toPoint(c, a.rect, a.kind);
        hit = eraseAt(pt.x, pt.y, a.erase) || hit;
      }
      if (hit) {
        redrawDry();
        notify();
      }
      return;
    }
    const pts = a.stroke!.points;
    for (const c of list) {
      const pt = toPoint(c, a.rect, a.kind);
      const last = pts[pts.length - 1];
      if (Math.abs(pt.x - last.x) + Math.abs(pt.y - last.y) < 0.3) continue;
      pts.push(pt);
    }
    renderWet();
    trail(ev);
  };

  const finish = (e: React.PointerEvent<HTMLDivElement>) => {
    const ev = e.nativeEvent;
    propsRef.current.onSample?.(ev, 'up', 1);
    const a = active.current;
    if (a?.pid !== ev.pointerId) return;
    active.current = null;
    try {
      boxRef.current?.releasePointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
    // R-98: a stroke that ends in pointercancel is dropped. An erase keeps what it erased.
    if (ev.type === 'pointercancel' && !a.erase) {
      const { w, h } = size.current;
      ctxOf(wetRef.current)?.clearRect(0, 0, w, h);
      propsRef.current.onStrokeCancel?.({ t: ev.timeStamp });
      return;
    }
    if (a.erase) {
      if (a.erase.length) {
        undoStack.current.push({ type: 'erase', removed: a.erase });
        redoStack.current = [];
      }
      propsRef.current.onEraseEnd?.();
      return;
    }
    const s = a.stroke!;
    strokes.current.push(s);
    undoStack.current.push({ type: 'add', stroke: s });
    redoStack.current = [];
    const { w, h } = size.current;
    ctxOf(wetRef.current)?.clearRect(0, 0, w, h);
    const dctx = ctxOf(dryRef.current);
    if (dctx) drawStroke(dctx, s, style(), true);
    notify();
    propsRef.current.onStrokeEnd?.(s, { t: ev.timeStamp });
  };

  useImperativeHandle(
    ref,
    () => ({
      strokes: () => strokes.current.slice(),
      clear: () => {
        if (!strokes.current.length) return;
        undoStack.current.push({ type: 'clear', strokes: strokes.current });
        strokes.current = [];
        redoStack.current = [];
        redrawDry();
        notify();
      },
      reset: () => {
        strokes.current = [];
        undoStack.current = [];
        redoStack.current = [];
        alphas.current.clear();
        redrawDry();
        notify();
      },
      undo: () => {
        const a = undoStack.current.pop();
        if (!a) return;
        if (a.type === 'add') strokes.current = strokes.current.filter((s) => s !== a.stroke);
        else if (a.type === 'erase') for (const r of a.removed.slice().reverse()) strokes.current.splice(r.index, 0, r.stroke);
        else strokes.current = a.strokes.slice();
        redoStack.current.push(a);
        redrawDry();
        notify();
      },
      redo: () => {
        const a = redoStack.current.pop();
        if (!a) return;
        if (a.type === 'add') strokes.current.push(a.stroke);
        else if (a.type === 'erase') strokes.current = strokes.current.filter((s) => !a.removed.some((r) => r.stroke === s));
        else strokes.current = [];
        undoStack.current.push(a);
        redrawDry();
        notify();
      },
      removeStrokes: (ids: number[]) => {
        const removed = strokes.current.map((stroke, index) => ({ stroke, index })).filter((r) => ids.includes(r.stroke.id));
        if (!removed.length) return;
        undoStack.current.push({ type: 'erase', removed });
        strokes.current = strokes.current.filter((s) => !ids.includes(s.id));
        redoStack.current = [];
        redrawDry();
        notify();
      },
      size: () => ({ w: size.current.w, h: size.current.h }),
      overlay: () => ctxOf(overRef.current),
      clearOverlay: () => {
        const { w, h } = size.current;
        ctxOf(overRef.current)?.clearRect(0, 0, w, h);
      },
      redrawBackground: redrawBg,
      takeStrokes: (ids: number[]) => {
        const taken = strokes.current.filter((s) => ids.includes(s.id));
        if (!taken.length) return [];
        strokes.current = strokes.current.filter((s) => !ids.includes(s.id));
        for (const s of taken) alphas.current.delete(s.id);
        undoStack.current = [];
        redoStack.current = [];
        redrawDry();
        notify();
        return taken;
      },
      setAlpha: (ids: number[], alpha: number) => {
        for (const id of ids) {
          if (alpha === 1) alphas.current.delete(id);
          else alphas.current.set(id, alpha);
        }
        redrawDry();
      },
      penDown: () => active.current !== null,
    }),
    [redrawDry, redrawBg],
  );

  return (
    <div
      ref={boxRef}
      className={`inkpad ${locked ? 'is-locked' : ''} ${tool === 'erase' ? 'is-erasing' : ''} ${className ?? ''}`}
      style={props.style}
      role="img"
      aria-label={label ?? 'Writing pad'}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={bgRef} />
      {props.underlay}
      <canvas ref={dryRef} />
      <canvas ref={wetRef} />
      <canvas ref={overRef} />
    </div>
  );
});
