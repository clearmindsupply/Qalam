import { useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * FLIP animation for anything marked data-flip="key" inside root. When a keyed element
 * changes position between renders (tapped into the answer line, reordered, sent back to
 * the bank), it glides from where it was to where it is now.
 */
export function useFlip(root: RefObject<HTMLElement>) {
  const prev = useRef(new Map<string, DOMRect>());
  const origins = useRef(new Map<string, DOMRect>());
  const running = useRef(new WeakMap<Element, Animation>());

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const next = new Map<string, DOMRect>();
    el.querySelectorAll<HTMLElement>('[data-flip]').forEach((node) => {
      const key = node.dataset.flip!;
      const visual = node.getBoundingClientRect();
      const anim = running.current.get(node);
      if (anim) anim.cancel();
      const r = anim ? node.getBoundingClientRect() : visual;
      next.set(key, r);
      const p = prev.current.get(key);
      const from =
        origins.current.get(key) ?? (p ? new DOMRect(p.left + visual.left - r.left, p.top + visual.top - r.top, p.width, p.height) : null);
      if (!from || reduce) return;
      const dx = from.left - r.left,
        dy = from.top - r.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      const a = node.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], {
        duration: 300,
        easing: 'cubic-bezier(.2,.9,.25,1)',
      });
      running.current.set(node, a);
      a.onfinish = () => running.current.delete(node);
    });
    origins.current.clear();
    prev.current = next;
  });

  return {
    /** Make the next layout change animate this key from a specific rect (e.g. the drop point). */
    setOrigin: (key: string, rect: DOMRect) => origins.current.set(key, rect),
  };
}
