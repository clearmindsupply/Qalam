import { useCallback, useEffect, useRef } from 'react';

/**
 * A timeout that belongs to the item on screen: whatever is still waiting when the item closes
 * is dropped. Speech that follows a check goes through it, so a word said late can never land
 * after the next item has played its own word.
 */
export function useLater(): (fn: () => void, ms: number) => void {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const t of pending) clearTimeout(t);
      pending.clear();
    };
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  }, []);
}
