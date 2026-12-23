import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { reducedMotion } from '../core/motion';
import { useSettings } from '../core/settings';
import { earnedCount, hasNewBadge, useBadges } from '../course/badges';
import { levelOf, streakOf, totalXp, useStats, xpForLevel, type StreakState } from '../course/stats';
import { dayKey } from '../course/today';
import { DROP_PATH, DROP_SHINE, Seal } from './Seal';

/**
 * The stats bar (gamify spec 3.7): streak, daily goal, level and badges, on every screen. Every pill
 * opens the Achievements page at its section. Compact shows the streak and goal only. At 760px and
 * under the goal pill is the ring alone and the level pill reads "Lv 12" (TO-20 F1); on Home and in
 * the compact bar the ring keeps its short number, "40/60" (TO-52 G). The numbers stay in each pill's
 * accessible name.
 */

/** The streak drop: filled once today counts, an outline until then. */
export function Drop({ counted, size = 22 }: { counted: boolean; size?: number }) {
  return (
    <svg className="drop-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={DROP_PATH}
        fill={counted ? 'var(--saffron)' : 'none'}
        stroke={counted ? 'var(--ink)' : 'var(--ink-3)'}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {counted && <path d={DROP_SHINE} fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round" />}
    </svg>
  );
}

const RING = 2 * Math.PI * 9;

/** The daily goal ring: fills with today's XP; a saffron disc with a check sits in it once met. */
function GoalRing({ xp, goal, size = 22 }: { xp: number; goal: number; size?: number }) {
  const met = xp >= goal;
  return (
    <svg className="goal-ring" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" fill="none" stroke="#e1e9e4" strokeWidth="4" />
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="var(--green)"
        strokeWidth="4"
        strokeDasharray={RING.toFixed(2)}
        strokeDashoffset={(RING * (1 - Math.min(1, goal ? xp / goal : 0))).toFixed(2)}
        transform="rotate(-90 12 12)"
      />
      {met && (
        <>
          <circle cx="12" cy="12" r="5" fill="var(--saffron)" />
          <path
            d="M9.8 12.1l1.5 1.5 2.9-3"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

export function streakName(s: StreakState): string {
  if (!s.current) return 'No streak yet. Earn 10 XP today to start one.';
  return s.todayCounted ? `Streak: ${days(s.current)}. Today counts.` : `Streak: ${days(s.current)}. Earn 10 XP today to keep it.`;
}

/**
 * The goal in words. Once it is met the day's XP stands alone, never "247 of 60 XP" (40B-15):
 * "Daily goal met: 247 XP today".
 */
export const goalName = (xp: number, goal: number) =>
  xp >= goal ? `Daily goal met: ${xp} XP today` : `Daily goal: ${xp} of ${goal} XP today`;

/** The goal pill's text: "40 of 60 XP" on the way, "247 XP today" once met (40B-15). The ring's check says it is met. */
export const goalText = (xp: number, goal: number) => (xp >= goal ? `${xp} XP today` : `${xp} of ${goal} XP`);

/**
 * The goal pill's number at phone width, where "40 of 60 XP" does not fit beside the other pills:
 * "40/60" on the way, "247 XP" once met (cold run TO-51 item 14: the ring alone showed no number).
 */
export const goalShort = (xp: number, goal: number) => (xp >= goal ? `${xp} XP` : `${xp}/${goal}`);

/** Everything the bar shows, worked out once. */
export function useProgressStats() {
  const stats = useStats();
  const settings = useSettings();
  const badges = useBadges();
  const now = new Date();
  const streak = streakOf(stats.days, dayKey(now));
  const xp = stats.days[dayKey(now)]?.xp ?? 0;
  const total = totalXp(stats);
  const level = levelOf(total);
  return { stats, streak, xp, goal: settings.dailyGoal, total, level, toNext: xpForLevel(level + 1) - total, badges };
}

const open = (section: string) => {
  window.location.hash = `/achievements/${section}`;
};

/** A grant that moved today's XP (addendum 4.4, H9): `at` is when, so a second grant extends the drawer. */
export interface DrawerEvent {
  before: number;
  after: number;
  goal: number;
  at: number;
}

/** The fan of 8 nuqta round a goal check (addendum 4.4, 5.5): up and down, never far to the right. */
const FAN = [-60, -30, 0, 30, 150, 180, 210, 240];
export function FanBurst() {
  return (
    <span className="fan-burst" aria-hidden="true">
      {FAN.map((a) => (
        <i key={a} style={{ ['--a' as string]: `${a}deg` }} />
      ))}
    </span>
  );
}

const CHECK = (
  <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false">
    <path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface Open {
  from: number;
  to: number;
  goal: number;
  crossed: boolean;
  /** When the fill starts counting (the grant's time) */
  at: number;
  closing: boolean;
}

/**
 * The goal drawer (addendum 4.4): the compact goal pill grows leftward over the lesson bar, fills
 * from today's XP before the grant to after it, and tucks back. When the grant crossed the goal a
 * check pops in and 8 nuqta fly from it, in a layer outside the drawer's clip. Decorative
 * (`aria-hidden`): the pill's own name carries the numbers, and the CheckBar says them.
 */
function GoalDrawer({ ev, nav }: { ev: DrawerEvent; nav: React.RefObject<HTMLElement> }) {
  const [open, setOpen] = useState<Open | null>(null);
  const [shown, setShown] = useState(0);
  const [box, setBox] = useState<{ right: number; top: number; width: number; pill: number } | null>(null);
  /** Under 300 px the label and the unit go, as at 760 px and under */
  const tight = !!box && box.width < 300;
  /**
   * Under 190 px the bar goes too, so the number fits beside the counter at phone width (40A-27). The
   * number keeps its unit there, since nothing else says what it counts (R-101 F-3): "41 of 60 XP",
   * or "41/120 XP" when the long form would not fit.
   */
  const narrow = !!box && box.width < 190;
  const [short, setShort] = useState(false);
  const face = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const [burst, setBurst] = useState<{ left: number; top: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const shownRef = useRef(0);
  shownRef.current = shown;

  // A new grant opens the drawer, or keeps it open and moves on from the values shown.
  useEffect(() => {
    if (!(ev.after > ev.before)) return;
    const crossed = ev.before < ev.goal && ev.after >= ev.goal;
    const reduce = reducedMotion();
    const wasOpen = !!ref.current;
    const from = wasOpen ? shownRef.current : ev.before;
    setOpen((o) => ({ from, to: ev.after, goal: ev.goal, crossed: !!o?.crossed || crossed, at: ev.at, closing: false }));
    setShown(reduce ? ev.after : from);
    const stay = reduce ? (crossed ? 2400 : 1600) : wasOpen ? (crossed ? 2440 : 1740) : crossed ? 2620 : 1920;
    const since = Date.now() - ev.at;
    const timers: number[] = [];
    if (reduce) timers.push(window.setTimeout(() => setOpen(null), Math.max(0, stay - since)));
    else {
      timers.push(window.setTimeout(() => setOpen((o) => (o ? { ...o, closing: true } : o)), Math.max(0, stay - since)));
      timers.push(window.setTimeout(() => setOpen(null), Math.max(0, stay + 240 - since)));
    }
    return () => timers.forEach(clearTimeout);
    // A new event is a new `at`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ev.at]);

  // The number counts up with the fill: from 420 ms after the grant, over 600 ms, ease-out cubic.
  useEffect(() => {
    if (!open || reducedMotion()) {
      if (open) setShown(open.to);
      return;
    }
    let raf = 0;
    const tick = () => {
      const k = Math.min(1, Math.max(0, (Date.now() - open.at - 420) / 600));
      setShown(Math.round(open.from + (open.to - open.from) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
    // Only a new grant restarts the count: `open` itself also changes when the drawer starts
    // closing, and that must not start the count again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open?.at, open?.from, open?.to]);

  // Geometry, from the top bar, the goal pill and the lesson bar; again on resize while open.
  const isOpen = !!open;
  useLayoutEffect(() => {
    if (!isOpen) return;
    const measure = () => {
      const n = nav.current,
        T = n?.parentElement,
        G = n?.querySelector('.pill-goal');
      if (!T || !G) return;
      const t = T.getBoundingClientRect(),
        g = G.getBoundingClientRect();
      // The drawer stops short of the counter, so it stays in view: the item counter in a lesson
      // (40A-27), the session counter and its XP float in Keep writing (IV&V UI F-4). With no
      // counter it may cover the right end of the lesson bar.
      const counter = T.querySelector('.runner-count, .keep-xp');
      const B = T.querySelector('.progress');
      const bl = counter ? counter.getBoundingClientRect().right + 8 : B ? B.getBoundingClientRect().left : t.left;
      setBox({ right: t.right - g.right, top: g.top - t.top, width: Math.min(380, Math.max(g.width, g.right - bl)), pill: g.width });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isOpen, nav]);

  // In narrow mode, the long form at its widest ("60 of 60 XP") must fit the face, or the short one is used.
  const goal = open?.goal ?? 0;
  useLayoutEffect(() => {
    const f = face.current,
      g = ghost.current;
    if (!narrow || !f || !g) return setShort(false);
    const cs = getComputedStyle(f);
    const room = f.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    setShort(g.getBoundingClientRect().width > room);
  }, [narrow, box, goal]);

  // The crossing burst sits at the check's centre, as a layer of the top bar above the drawer.
  const crossed = !!open?.crossed;
  useLayoutEffect(() => {
    if (!crossed || !box) return setBurst(null);
    const c = ref.current?.querySelector('.drawer-check'),
      T = nav.current?.parentElement;
    if (!c || !T) return;
    const r = c.getBoundingClientRect(),
      t = T.getBoundingClientRect();
    setBurst({ left: r.left + r.width / 2 - t.left, top: r.top + r.height / 2 - t.top });
  }, [crossed, box, nav]);

  if (!open) return null;
  const pct = (n: number) => `${Math.min(100, (100 * n) / (open.goal || 1))}%`;
  const style = {
    right: box?.right ?? 0,
    top: box?.top ?? 0,
    width: box?.width ?? 0,
    visibility: box ? undefined : 'hidden',
    ['--pill-w']: `${box?.pill ?? 0}px`,
  } as CSSProperties;
  return (
    <>
      <div
        ref={ref}
        className={`goal-drawer ${open.closing ? 'is-closing' : ''} ${tight ? 'is-tight' : ''} ${narrow ? 'is-narrow' : ''}`}
        style={style}
        aria-hidden="true"
      >
        <div className="goal-drawer-face" ref={face}>
          <span className="drawer-label">Daily goal</span>
          <span className="goal-bar">
            <span className="goal-bar-track">
              <span
                key={`${open.at}`}
                className="goal-fill"
                style={{ ['--from' as string]: pct(open.from), ['--to' as string]: pct(open.to) }}
              />
            </span>
          </span>
          {/* Past the goal the day's XP stands alone, with its unit at every width (40B-15). */}
          <span className="drawer-num">
            {shown >= open.goal ? (
              `${shown} XP`
            ) : (
              <>
                {short ? `${shown}/${open.goal}` : `${shown} of ${open.goal}`}
                <span className="drawer-unit"> XP</span>
              </>
            )}
          </span>
          {open.crossed && <span className="drawer-check">{CHECK}</span>}
          {narrow && (
            <span ref={ghost} className="drawer-ghost">
              {open.goal} of {open.goal} XP
            </span>
          )}
        </div>
      </div>
      {burst && (
        <span key={`b${open.at}`} className="drawer-burst" style={{ left: burst.left, top: burst.top }} aria-hidden="true">
          <FanBurst />
        </span>
      )}
    </>
  );
}

export function StatsBar({
  mode = 'full',
  className = '',
  drawer,
}: {
  mode?: 'full' | 'compact' | 'auto';
  className?: string;
  /** The last grant, for the goal drawer (compact bars in a lesson and in Keep writing) */
  drawer?: DrawerEvent | null;
}) {
  const { streak, xp, goal, level, toNext, badges } = useProgressStats();
  const earned = earnedCount(badges);
  const isNew = hasNewBadge(badges);
  const nav = useRef<HTMLElement>(null);
  return (
    <nav ref={nav} className={`stats-bar is-${mode} ${className}`} aria-label="Your progress">
      <button type="button" className="stat-pill pill-streak" aria-label={streakName(streak)} onClick={() => open('streak')}>
        <Drop counted={streak.todayCounted} />
        <span aria-hidden="true">{streak.current}</span>
      </button>
      <button
        type="button"
        className={`stat-pill pill-goal ${xp >= goal ? 'is-met' : ''}`}
        aria-label={goalName(xp, goal)}
        onClick={() => open('goal')}
      >
        <GoalRing xp={xp} goal={goal} />
        <span className="pill-text" aria-hidden="true">
          {goalText(xp, goal)}
        </span>
        <span className="pill-short" aria-hidden="true">
          {goalShort(xp, goal)}
        </span>
      </button>
      {mode !== 'compact' && (
        <>
          <button
            type="button"
            className="stat-pill pill-level"
            aria-label={`Level ${level}, ${toNext} XP to level ${level + 1}`}
            onClick={() => open('level')}
          >
            <span className="pill-wide" aria-hidden="true">
              Level {level}
            </span>
            <span className="pill-narrow" aria-hidden="true">
              Lv {level}
            </span>
          </button>
          <button
            type="button"
            className="stat-pill pill-badges"
            aria-label={`Badges: ${earned} earned${isNew ? ', new' : ''}`}
            onClick={() => open('badges')}
          >
            <Seal look="saffron" size={22} />
            <span aria-hidden="true">{earned}</span>
            {isNew && <span className="new-dot" aria-hidden="true" />}
          </button>
        </>
      )}
      {drawer && <GoalDrawer ev={drawer} nav={nav} />}
    </nav>
  );
}
