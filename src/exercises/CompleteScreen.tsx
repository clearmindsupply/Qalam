import { useEffect, useRef, type ReactNode } from 'react';
import { reducedMotion } from '../core/motion';
import { confettiLater } from '../screens/confetti';
import { flushThen, isCelebrating, useCountUp } from '../screens/Celebrate';
import { FanBurst, goalName, goalText } from '../screens/StatsBar';
import { Mixed } from './ui';

/**
 * The lesson complete screen (gamify spec 5.1), for a part, a drill or review round, Today, Write
 * about it, and Keep writing's summary. A fresh notebook page: the praise word writes itself in
 * from right to left, a saffron stroke underlines it, three stat tiles pop in and count up, and the
 * daily goal bar fills. Nothing loops, the footer works from the first frame, and with reduced
 * motion everything is in its final state at once. Footer buttons first play any queued
 * celebrations, then do what they say.
 */

export interface StatTile {
  kind: 'xp' | 'first' | 'time' | 'run' | 'count';
  label: string;
  value: number;
  /** How the number reads: "+36", "93%", "3:42" */
  format: (n: number) => string;
}

export interface DoneAction {
  label: string;
  run: () => void;
}

export interface CompleteProps {
  /** The heading: "Finding a home: New words 1 complete" */
  title: string;
  /** Every graded item right on the first try: the praise word is ممتاز, else أحسنت */
  perfect: boolean;
  /**
   * Whether the praise word shows at all. Not for a set where nothing was answered (every item
   * skipped): no praise word, underline, confetti or mark (cold run TO-51 item 12). Default true.
   */
  praise?: boolean;
  /** A perfect course part: the teacher's mark beside the praise word (addendum 5.6) */
  mark?: boolean;
  tiles: StatTile[];
  /** Today's XP when the session started and now, and the goal */
  goal: { before: number; after: number; goal: number };
  /** A line under the heading */
  note?: ReactNode;
  /** Below the goal row (Keep writing: items to practice again) */
  extra?: ReactNode;
  back?: DoneAction;
  again?: DoneAction;
  /** The secondary button: Keep writing after a part, Done in Keep writing's summary */
  secondary?: DoneAction;
  primary: DoneAction;
}

export const formatTime = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
};

const TILE_DELAY = [1000, 1100, 1200];

function Tile({ tile, i }: { tile: StatTile; i: number }) {
  const shown = useCountUp(tile.value, TILE_DELAY[i] + 150);
  return (
    <div className={`tile-stat is-${tile.kind}`} style={{ animationDelay: `${TILE_DELAY[i]}ms` }}>
      <span className="tile-stat-label">{tile.label}</span>
      <span className="tile-stat-value">
        <span aria-hidden="true">{tile.format(shown)}</span>
        <span className="sr-only">{tile.format(tile.value)}</span>
      </span>
    </div>
  );
}

export function CompleteScreen(p: CompleteProps) {
  const h = useRef<HTMLHeadingElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const { before, after, goal } = p.goal;
  const crossed = before < goal && after >= goal;
  const pct = (n: number) => `${Math.min(100, goal ? (100 * n) / goal : 0)}%`;

  useEffect(() => {
    h.current?.focus();
  }, []);

  // Ink-dot confetti from both ends of the praise word as it finishes writing itself.
  const stopConfetti = useRef<() => void>(() => {});
  const praise = p.praise !== false;
  useEffect(() => {
    if (reducedMotion() || !praise) return;
    const stop = confettiLater(950, () => {
      const r = word.current?.getBoundingClientRect();
      if (!r) return [];
      const y = r.top + r.height * 0.55;
      return [
        { x: r.left + r.width * 0.1, y, from: -80, to: -35 },
        { x: r.left + r.width * 0.9, y, from: -145, to: -100 },
      ];
    });
    stopConfetti.current = stop;
    return stop;
  }, [praise]);

  // A footer button stops this page's confetti first, so none falls over a queued overlay (IV&V UI F-5).
  const act = (a: DoneAction) => () => {
    stopConfetti.current();
    flushThen(a.run);
  };

  // Enter runs the primary action, as the CheckBar does, unless focus is on another button.
  const primary = p.primary;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || isCelebrating()) return;
      const a = document.activeElement as HTMLElement | null;
      if (a?.closest('button, a, input, select, textarea')) return;
      e.preventDefault();
      stopConfetti.current();
      flushThen(primary.run);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [primary]);

  // The stats bar's own words for the goal (R-100), so the summary never says "252 of 60 XP".
  const goalLabel = goalName(after, goal);

  return (
    <div className="done">
      <div className="done-main page">
        <div className="done-inner">
          {praise && (
            <div className="done-word-wrap">
              <p className="done-word" lang="ar" aria-hidden="true" ref={word}>
                {p.perfect ? 'ممتاز' : 'أحسنت'}
              </p>
              <svg className="done-underline" viewBox="0 0 320 22" preserveAspectRatio="none" aria-hidden="true">
                <path d="M312 12C230 4 120 20 8 9" />
              </svg>
              {p.mark && p.perfect && (
                <span className="perfect-mark" aria-hidden="true">
                  <svg viewBox="0 0 112 84">
                    <path d="M88 14C70 2 30 4 14 24C2 40 10 66 40 74C70 82 104 68 104 44C104 28 92 18 74 14" />
                  </svg>
                  <b lang="ar">١٠٠٪</b>
                  <FanBurst />
                </span>
              )}
            </div>
          )}
          <h2 className="done-title" tabIndex={-1} ref={h}>
            <Mixed text={p.title} />
          </h2>
          {p.note && <p className="done-note">{p.note}</p>}
          {p.tiles.length > 0 && (
            <div className="done-tiles" style={{ gridTemplateColumns: `repeat(${p.tiles.length}, minmax(0, var(--tile-w)))` }}>
              {p.tiles.map((t, i) => (
                <Tile key={t.kind} tile={t} i={i} />
              ))}
            </div>
          )}
          <div className="done-goal">
            <span className="done-goal-label">Daily goal</span>
            <div className="goal-bar" role="img" aria-label={goalLabel}>
              <div className="goal-fill" style={{ ['--from' as string]: pct(before), ['--to' as string]: pct(after) }} />
            </div>
            <span className="done-goal-num">
              {goalText(after, goal)}
              {crossed && (
                <span className="goal-check" aria-hidden="true">
                  <FanBurst />
                  <svg viewBox="0 0 24 24" width="16" height="16">
                    <path
                      d="M20 6 9 17l-5-5"
                      fill="none"
                      stroke="var(--ink)"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
            </span>
          </div>
          {p.extra}
        </div>
      </div>
      <footer className="done-foot">
        <div className="done-foot-inner">
          <span className="done-quiet">
            {p.back && (
              <button type="button" className="btn btn-quiet" onClick={act(p.back)}>
                {p.back.label}
              </button>
            )}
            {p.again && (
              <button type="button" className="btn btn-quiet" onClick={act(p.again)}>
                {p.again.label}
              </button>
            )}
          </span>
          {p.secondary && (
            <button type="button" className="btn btn-secondary done-keep" onClick={act(p.secondary)}>
              {p.secondary.label}
            </button>
          )}
          <button type="button" className="btn btn-primary done-primary" onClick={act(p.primary)}>
            {p.primary.label}
          </button>
        </div>
      </footer>
    </div>
  );
}
