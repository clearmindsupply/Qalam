import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Pointer-based drag and drop that works the same for the Surface Pen, touch, and mouse.
 * HTML5 drag-and-drop is avoided on purpose: it does not fire for pen or touch in most browsers.
 *
 * - A press that moves less than a few pixels is a tap (onTap), so every tile also works by tapping.
 * - Keyboard: Enter or Space on a focused tile is a tap.
 * - While dragging, a floating copy follows the pointer and drop zones are found by hit-testing
 *   elements marked with data-drop-zone.
 */

export interface DragEvt {
  id: string;
  zone: string | null;
  x: number;
  y: number;
  /** Where the floating copy was, for animating the tile from the drop point */
  rect: DOMRect;
}

export interface DragOptions {
  disabled?: boolean;
  onTap?(id: string): void;
  onStart?(id: string): void;
  onHover?(e: DragEvt): void;
  onDrop?(e: DragEvt): void;
  onCancel?(id: string): void;
}

export interface DragInfo {
  id: string;
  w: number;
  h: number;
}

interface Session {
  id: string;
  pid: number;
  sx: number;
  sy: number;
  ox: number;
  oy: number;
  rect: DOMRect;
  el: HTMLElement;
  started: boolean;
  clone: HTMLElement | null;
  zone: string | null;
}

const THRESHOLD = 7;

export function zoneAt(x: number, y: number): string | null {
  const el = document.elementFromPoint(x, y) as HTMLElement | null;
  const z = el?.closest<HTMLElement>('[data-drop-zone]');
  return z?.dataset.dropZone ?? null;
}

export function useDragEngine(opts: DragOptions) {
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const [drag, setDrag] = useState<DragInfo | null>(null);
  const session = useRef<Session | null>(null);

  const api = useMemo(() => {
    const place = (s: Session, x: number, y: number) => {
      if (s.clone) s.clone.style.transform = `translate(${x - s.ox}px, ${y - s.oy}px) scale(1.06) rotate(-1.5deg)`;
    };

    const begin = (s: Session) => {
      s.started = true;
      const c = s.el.cloneNode(true) as HTMLElement;
      c.removeAttribute('data-flip');
      c.removeAttribute('data-drop-zone');
      c.removeAttribute('id');
      c.classList.add('drag-float');
      c.setAttribute('aria-hidden', 'true');
      c.style.width = `${s.rect.width}px`;
      c.style.height = `${s.rect.height}px`;
      document.body.appendChild(c);
      s.clone = c;
      setDrag({ id: s.id, w: s.rect.width, h: s.rect.height });
      optsRef.current.onStart?.(s.id);
    };

    const detach = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };

    const move = (ev: PointerEvent) => {
      const s = session.current;
      if (!s || ev.pointerId !== s.pid) return;
      if (!s.started) {
        if (Math.hypot(ev.clientX - s.sx, ev.clientY - s.sy) < THRESHOLD) return;
        begin(s);
      }
      ev.preventDefault();
      place(s, ev.clientX, ev.clientY);
      s.zone = zoneAt(ev.clientX, ev.clientY);
      optsRef.current.onHover?.({ id: s.id, zone: s.zone, x: ev.clientX, y: ev.clientY, rect: s.clone!.getBoundingClientRect() });
    };

    const up = (ev: PointerEvent) => {
      const s = session.current;
      if (!s || ev.pointerId !== s.pid) return;
      detach();
      session.current = null;
      if (!s.started) {
        optsRef.current.onTap?.(s.id);
        return;
      }
      const zone = zoneAt(ev.clientX, ev.clientY);
      const rect = new DOMRect(ev.clientX - s.ox, ev.clientY - s.oy, s.rect.width, s.rect.height);
      s.clone?.remove();
      setDrag(null);
      optsRef.current.onDrop?.({ id: s.id, zone, x: ev.clientX, y: ev.clientY, rect });
    };

    const cancel = (ev: PointerEvent) => {
      const s = session.current;
      if (!s || ev.pointerId !== s.pid) return;
      detach();
      session.current = null;
      s.clone?.remove();
      setDrag(null);
      if (s.started) optsRef.current.onCancel?.(s.id);
    };

    const down = (id: string, e: React.PointerEvent<HTMLElement>) => {
      if (optsRef.current.disabled || session.current) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      session.current = {
        id,
        pid: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        ox: e.clientX - rect.left,
        oy: e.clientY - rect.top,
        rect,
        el,
        started: false,
        clone: null,
        zone: null,
      };
      try {
        el.releasePointerCapture(e.pointerId); // let hit-testing see what is under the pen
      } catch {
        /* ignore */
      }
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', cancel);
    };

    const cleanup = () => {
      detach();
      session.current?.clone?.remove();
      session.current = null;
    };

    return { down, cleanup };
  }, []);

  useEffect(() => api.cleanup, [api]);

  return {
    drag,
    dragging: drag?.id ?? null,
    /** Spread onto a draggable element */
    bind: (id: string) => ({
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => api.down(id, e),
      onClick: (e: React.MouseEvent<HTMLElement>) => {
        if (e.detail === 0 && !optsRef.current.disabled) optsRef.current.onTap?.(id); // keyboard activation
      },
      'data-drag-id': id,
    }),
    /** Spread onto a drop target */
    zone: (zoneId: string) => ({ 'data-drop-zone': zoneId }),
  };
}
