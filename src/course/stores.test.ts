import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BADGES_KEY, loadBadges, replaceBadges, resetBadges, useBadges, type BadgeStore } from './badges';
import { loadProgress, PROGRESS_KEY, resetProgress, saveProgress, useProgress, type Progress } from './progress';
import { loadReview, resetReview, REVIEW_KEY, saveReview, useReview, type ReviewState } from './review';
import { emptyStats, loadStats, resetStats, saveStats, STATS_KEY, useStats, type Stats } from './stats';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/**
 * The bytes each course store keeps in localStorage, and when it tells the app (TO-36, Q-03).
 * Backups and other tabs read these keys, so the keys, the JSON written, the fallbacks for
 * damaged values, the events and the re-reads are pinned here exactly, whatever code writes them.
 */

const AT = '2026-12-01T10:00:00.000Z';

/** Fresh stats as a first run with no progress writes them. */
const FRESH_STATS =
  '{"v":1,"days":{},"keep":{"items":0,"right":0,"words":0,"sentences":0,"sessions":0,"bestCombo":0,"seen":[]},"backfill":0,"streakShown":"","levelShown":1}';

interface Case<T> {
  name: string;
  key: string;
  event: string;
  save: (v: T) => void;
  reset: () => void;
  load: () => T;
  useValue: () => T;
  /** Whether the hook also reads the store again every minute */
  polls: boolean;
  /** Three values to store, with the exact JSON each save writes */
  values: [T, string][];
  /** What load gives for a missing or damaged value */
  empty: T;
  /** What a first-run load writes back when nothing readable is stored, or null when it writes nothing */
  firstRun: string | null;
  /** Stored text that is valid JSON but unsound, with what load keeps of it */
  damaged: [string, T][];
}

const progressCase: Case<Progress> = {
  name: 'progress',
  key: 'qalam.course.v1',
  event: 'qalam:progress',
  save: saveProgress,
  reset: resetProgress,
  load: loadProgress,
  useValue: useProgress,
  polls: false,
  values: [
    [{ 'm1-l1': { written: { best: 3, total: 5, at: AT } } }, '{"m1-l1":{"written":{"best":3,"total":5,"at":"2026-12-01T10:00:00.000Z"}}}'],
    [
      { 'm1-l1': { drag: { best: 1, total: 2, at: AT } }, 'from-a-newer-copy': { written: { best: 1, total: 1, at: AT } } },
      '{"m1-l1":{"drag":{"best":1,"total":2,"at":"2026-12-01T10:00:00.000Z"}},"from-a-newer-copy":{"written":{"best":1,"total":1,"at":"2026-12-01T10:00:00.000Z"}}}',
    ],
    [{}, '{}'],
  ],
  empty: {},
  firstRun: null,
  damaged: [
    ['null', {}],
    ['[]', {}],
    ['5', {}],
    ['"x"', {}],
    [
      '{"m1-l1":{"written":{"best":9,"total":4,"at":"2026-12-01T10:00:00.000Z"},"drag":null,"listen":{"best":"3","total":5,"at":"2026-12-01T10:00:00.000Z"}},"__proto__":{"written":{"best":1,"total":1,"at":"2026-12-01T10:00:00.000Z"}},"m1-l2":[]}',
      { 'm1-l1': { written: { best: 4, total: 4, at: AT } } },
    ],
  ],
};

const reviewCase: Case<ReviewState> = {
  name: 'review',
  key: 'qalam.review.v1',
  event: 'qalam:review',
  save: saveReview,
  reset: resetReview,
  load: loadReview,
  useValue: useReview,
  polls: true,
  values: [
    [{ 'build|بيت': { step: 2, due: 1000, misses: 1 } }, '{"build|بيت":{"step":2,"due":1000,"misses":1}}'],
    [
      { 'build|بيت': { step: 3, due: 2000, misses: 1 }, 'gone|from this build': { step: 1, due: 0, misses: 4 } },
      '{"build|بيت":{"step":3,"due":2000,"misses":1},"gone|from this build":{"step":1,"due":0,"misses":4}}',
    ],
    [{}, '{}'],
  ],
  empty: {},
  firstRun: null,
  damaged: [
    ['null', {}],
    ['[]', {}],
    ['"x"', {}],
    [
      '{"build|بيت":{"step":2,"due":1000,"misses":1},"a":{"step":0,"due":1,"misses":0},"b":{"step":1,"due":-1,"misses":0},"c":{"step":1,"due":1,"misses":1.5},"constructor":{"step":1,"due":1,"misses":0},"d":null}',
      { 'build|بيت': { step: 2, due: 1000, misses: 1 } },
    ],
  ],
};

const day = (xp: number) => ({ xp, items: 3, pen: 1, goal: 60 as const });
const stats = (days: Stats['days'], levelShown = 1): Stats => ({ ...emptyStats(), days, levelShown });

const statsCase: Case<Stats> = {
  name: 'stats',
  key: 'qalam.stats.v1',
  event: 'qalam:stats',
  save: saveStats,
  reset: resetStats,
  load: loadStats,
  useValue: useStats,
  polls: true,
  values: [
    [
      stats({ '2026-12-01': day(12) }),
      '{"v":1,"days":{"2026-12-01":{"xp":12,"items":3,"pen":1,"goal":60}},"keep":{"items":0,"right":0,"words":0,"sentences":0,"sessions":0,"bestCombo":0,"seen":[]},"backfill":0,"streakShown":"","levelShown":1}',
    ],
    [
      stats({ '2026-12-01': day(12), '2026-12-02': day(30) }, 2),
      '{"v":1,"days":{"2026-12-01":{"xp":12,"items":3,"pen":1,"goal":60},"2026-12-02":{"xp":30,"items":3,"pen":1,"goal":60}},"keep":{"items":0,"right":0,"words":0,"sentences":0,"sessions":0,"bestCombo":0,"seen":[]},"backfill":0,"streakShown":"","levelShown":2}',
    ],
    [emptyStats(), FRESH_STATS],
  ],
  empty: emptyStats(),
  firstRun: FRESH_STATS,
  damaged: [
    ['null', emptyStats()],
    ['[]', emptyStats()],
    [
      '{"v":1,"days":{"2026-12-01":{"xp":12,"items":3,"pen":1,"goal":45},"999-01-01":{"xp":1,"items":1,"pen":1},"2026-02-30":{"xp":1,"items":1,"pen":1},"2026-12-02":{"xp":-1,"items":1,"pen":1}},"keep":{"items":5,"right":"2","seen":["بيت","not a word",7,"بيت"]},"backfill":-3,"streakShown":"today","levelShown":0}',
      {
        ...stats({ '2026-12-01': day(12) }),
        keep: { items: 5, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: ['بيت'] },
      },
    ],
  ],
};

const badges = (earned: BadgeStore['earned'], seen = ''): BadgeStore => ({ v: 1, earned, seen });

const badgesCase: Case<BadgeStore> = {
  name: 'badges',
  key: 'qalam.badges.v1',
  event: 'qalam:badges',
  save: replaceBadges,
  reset: resetBadges,
  load: () => loadBadges(),
  useValue: useBadges,
  polls: false,
  values: [
    [badges({ streak: { tier: 1, at: [AT] } }), '{"v":1,"earned":{"streak":{"tier":1,"at":["2026-12-01T10:00:00.000Z"]}},"seen":""}'],
    [
      // Saved in table order, whatever order they were given in.
      badges({ goal: { tier: 1, at: [AT] }, streak: { tier: 2, at: [AT, AT] } }, AT),
      '{"v":1,"earned":{"streak":{"tier":2,"at":["2026-12-01T10:00:00.000Z","2026-12-01T10:00:00.000Z"]},"goal":{"tier":1,"at":["2026-12-01T10:00:00.000Z"]}},"seen":"2026-12-01T10:00:00.000Z"}',
    ],
    [badges({}), '{"v":1,"earned":{},"seen":""}'],
  ],
  empty: badges({}),
  firstRun: '{"v":1,"earned":{},"seen":""}',
  damaged: [
    ['null', badges({})],
    ['[]', badges({})],
    [
      '{"v":1,"earned":{"streak":{"tier":2,"at":["2026-12-01T10:00:00.000Z","yesterday","2026-12-01T10:00:00.000Z","2026-12-01T10:00:00.000Z"]},"goal":{"tier":9,"at":[]},"no-such-badge":{"tier":1,"at":[]}},"seen":5}',
      badges({ streak: { tier: 2, at: [AT, AT] } }),
    ],
  ],
};

const CASES = [progressCase, reviewCase, statsCase, badgesCase] as Case<unknown>[];

/** Counts each store event dispatched on window. */
function countEvents() {
  const n: Record<string, number> = {};
  const listeners = CASES.map((c) => {
    const on = () => (n[c.event] = (n[c.event] ?? 0) + 1);
    window.addEventListener(c.event, on);
    return () => window.removeEventListener(c.event, on);
  });
  return { n, stop: () => listeners.forEach((off) => off()) };
}

let events: ReturnType<typeof countEvents>;
beforeEach(() => {
  localStorage.clear();
  events = countEvents();
});
afterEach(() => {
  events.stop();
  vi.useRealTimers();
});

describe.each(CASES)('the $name store', (c) => {
  it('uses its key and event names', () => {
    const consts: Record<string, string> = { progress: PROGRESS_KEY, review: REVIEW_KEY, stats: STATS_KEY, badges: BADGES_KEY };
    expect(consts[c.name]).toBe(c.key);
  });

  it('writes the same JSON on every save and tells the app once per save', () => {
    c.values.forEach(([v, json], i) => {
      c.save(v);
      expect(localStorage.getItem(c.key)).toBe(json);
      expect(events.n[c.event]).toBe(i + 1);
      expect(c.load()).toEqual(v);
    });
    // No other store's event fires.
    expect(Object.keys(events.n)).toEqual([c.event]);
  });

  it('reads nothing stored, or text that is not JSON, as empty, and writes back only a first-run value', () => {
    expect(c.load()).toEqual(c.empty);
    expect(localStorage.getItem(c.key)).toBe(c.firstRun);
    localStorage.setItem(c.key, '{"cut off');
    expect(c.load()).toEqual(c.empty);
    expect(localStorage.getItem(c.key)).toBe(c.firstRun ?? '{"cut off');
    // A first-run write is silent.
    expect(events.n[c.event]).toBeUndefined();
  });

  it('keeps the sound entries of a damaged value and leaves the stored text as it was', () => {
    for (const [raw, kept] of c.damaged) {
      localStorage.setItem(c.key, raw);
      expect(c.load(), raw).toEqual(kept);
      expect(localStorage.getItem(c.key)).toBe(raw);
    }
    expect(events.n[c.event]).toBeUndefined();
  });

  it('removes its key on reset and tells the app', () => {
    c.save(c.values[0][0]);
    c.reset();
    expect(localStorage.getItem(c.key)).toBeNull();
    expect(events.n[c.event]).toBe(2);
    c.reset();
    expect(events.n[c.event]).toBe(3);
  });

  it('still tells the app when storage is full or blocked, and never throws', () => {
    c.save(c.values[0][0]);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(() => c.save(c.values[1][0])).not.toThrow();
    expect(localStorage.getItem(c.key)).toBe(c.values[0][1]);
    expect(() => c.reset()).not.toThrow();
    expect(localStorage.getItem(c.key)).toBe(c.values[0][1]);
    expect(events.n[c.event]).toBe(3);
  });

  it('reads as empty when storage cannot be read', () => {
    c.save(c.values[0][0]);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(c.load()).toEqual(c.empty);
  });

  it(`its hook reads again on its event and on a storage event${c.polls ? ', and every minute' : ', and does not poll'}, until unmounted`, () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    const Show = () => createElement('pre', null, JSON.stringify(c.useValue()));
    const shows = (v: unknown) => expect(JSON.parse(host.textContent ?? '')).toEqual(v);
    const [[a, aJson], [b, bJson], [d, dJson]] = c.values;

    localStorage.setItem(c.key, aJson);
    act(() => root.render(createElement(Show)));
    shows(a);

    // Written behind the app's back: nothing changes until something says so.
    localStorage.setItem(c.key, bJson);
    act(() => void vi.advanceTimersByTime(59_000));
    shows(a);
    act(() => void window.dispatchEvent(new Event(c.event)));
    shows(b);

    localStorage.setItem(c.key, dJson);
    act(() => void window.dispatchEvent(new Event('storage')));
    shows(d);

    localStorage.setItem(c.key, aJson);
    act(() => void vi.advanceTimersByTime(60_000));
    shows(c.polls ? a : d);

    act(() => root.unmount());
    host.remove();
    const reads = vi.spyOn(Storage.prototype, 'getItem');
    window.dispatchEvent(new Event(c.event));
    window.dispatchEvent(new Event('storage'));
    vi.advanceTimersByTime(120_000);
    expect(reads.mock.calls.filter(([k]) => k === c.key)).toEqual([]);
  });
});
