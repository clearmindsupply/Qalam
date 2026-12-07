/**
 * The celebration queue (gamify spec 5.0). Rewards push moments here as they happen; the overlay
 * host at the App root (screens/Celebrate.tsx) plays them later, one at a time, in a fixed order.
 * Pure state with listeners, no React, so the rules can be unit tested and any module can queue
 * without importing a screen.
 */

export type Celebration =
  | { kind: 'streak' }
  | { kind: 'level'; from: number; to: number }
  | { kind: 'badge'; id: string; tier: number }
  /** Addendum moments: one-off milestones that reuse the overlay page (see Celebrate.tsx). */
  | { kind: 'moment'; id: string };

/** At most this many badge overlays play in one flush; the rest wait on the Achievements page. */
export const MAX_BADGES_PER_FLUSH = 3;

let queue: Celebration[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function queueCelebration(c: Celebration) {
  // A badge reached twice before a flush keeps its higher tier; other kinds are kept once.
  if (c.kind === 'badge') {
    const i = queue.findIndex((q) => q.kind === 'badge' && q.id === c.id);
    if (i >= 0) {
      const had = queue[i] as { tier: number };
      if (had.tier < c.tier) queue[i] = c;
      emit();
      return;
    }
  } else if (c.kind === 'level') {
    const i = queue.findIndex((q) => q.kind === 'level');
    if (i >= 0) {
      const had = queue[i] as { from: number };
      queue[i] = { kind: 'level', from: had.from, to: c.to };
      emit();
      return;
    }
  } else if (queue.some((q) => q.kind === c.kind && (c.kind !== 'moment' || (q as { id: string }).id === c.id))) return;
  queue = [...queue, c];
  emit();
}

export const pendingCelebrations = (): readonly Celebration[] => queue;

/** Take the queued moments of one kind out of the queue (Keep writing turns the streak into a toast). */
export function takeCelebrations(kind: Celebration['kind']): Celebration[] {
  const taken = queue.filter((c) => c.kind === kind);
  if (taken.length) {
    queue = queue.filter((c) => c.kind !== kind);
    emit();
  }
  return taken;
}

export function clearCelebrations() {
  queue = [];
  emit();
}

export function subscribeCelebrations(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** What one flush plays: the overlays in order, and how many badges did not get one. */
export interface Flush {
  list: Celebration[];
  /** Badges left out of this flush (already stored, so the Achievements page shows them) */
  more: number;
}

const RANK: Record<Celebration['kind'], number> = { streak: 0, moment: 1, level: 2, badge: 3 };

/**
 * Order a flush: streak, then addendum moments (the unit), then level, then badges in table order. At most
 * MAX_BADGES_PER_FLUSH badges; the rest are counted in `more` and dropped from the queue.
 */
export function orderFlush(items: readonly Celebration[], badgeOrder: readonly string[]): Flush {
  const pos = (c: Celebration) => (c.kind === 'badge' ? badgeOrder.indexOf(c.id) : 0);
  // The unit moment is dropped beside a units or module badge: the badge carries it (addendum 5.0).
  const unitCarried = items.some((c) => c.kind === 'badge' && (c.id === 'units' || c.id.startsWith('module-')));
  const kept = unitCarried ? items.filter((c) => !(c.kind === 'moment' && c.id.startsWith('unit:'))) : items;
  const sorted = [...kept].sort((a, b) => RANK[a.kind] - RANK[b.kind] || pos(a) - pos(b));
  const badges = sorted.filter((c) => c.kind === 'badge');
  const keep = badges.slice(0, MAX_BADGES_PER_FLUSH);
  return { list: sorted.filter((c) => c.kind !== 'badge' || keep.includes(c)), more: badges.length - keep.length };
}

/** Take everything queued, in flush order. */
export function drainCelebrations(badgeOrder: readonly string[]): Flush {
  const f = orderFlush(queue, badgeOrder);
  queue = [];
  emit();
  return f;
}
