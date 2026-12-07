import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react';
import { reducedMotion } from '../core/motion';
import { BADGE_IDS, ctxNow, findBadge, lookOf, tierNumber, unlockText } from '../course/badges';
import { drainCelebrations, type Celebration } from '../course/celebrations';
import { loadStats, prevDay, REST_MAX, streakOf, totalXp, xpForLevel } from '../course/stats';
import { dayKey } from '../course/today';
import { Mixed } from '../exercises/ui';
import { confettiLater, type Origin } from './confetti';
import { DROP_PATH, Seal } from './Seal';

/**
 * Celebrations (gamify spec 5.0 to 5.4): one overlay at a time over the whole app, from the queue in
 * course/celebrations.ts. Each is a fresh notebook page with one big moment: a badge stamped down, a
 * level plate, or the streak drop filling. Silent. The rest of the app is inert while one is open;
 * focus goes to its heading; Tab moves between its buttons; Escape is Continue.
 */

interface Playing {
  list: Celebration[];
  /** Badges left out of this flush */
  more: number;
  i: number;
  /** What runs after the last Continue */
  then: () => void;
}

let playing: Playing | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

/** Whether an overlay is open (global key handlers stand aside). */
export const isCelebrating = () => playing !== null;

/**
 * Play whatever is queued, in order, then run `action`. With nothing queued, `action` runs at once.
 * Footer buttons of the complete screen and Keep writing's summary go through this.
 */
export function flushThen(action: () => void = () => {}) {
  if (playing) {
    const prev = playing.then;
    playing = { ...playing, then: () => (prev(), action()) };
    return;
  }
  const f = drainCelebrations(BADGE_IDS);
  if (!f.list.length) {
    action();
    return;
  }
  playing = { ...f, i: 0, then: action };
  emit();
}

function advance(replaceThen?: () => void) {
  if (!playing) return;
  const p = { ...playing, then: replaceThen ?? playing.then };
  if (p.i + 1 < p.list.length) {
    playing = { ...p, i: p.i + 1 };
    emit();
    return;
  }
  playing = null;
  emit();
  p.then();
}

/** Home, Achievements and Settings play anything queued (for example from Write about it) when they open. */
export function useFlushOnMount() {
  useEffect(() => {
    const t = setTimeout(() => flushThen(), 0);
    return () => clearTimeout(t);
  }, []);
}

/** The overlay host, rendered once at the App root next to the screen. */
export function CelebrateHost() {
  const p = useSyncExternalStore(subscribe, () => playing);
  useEffect(() => {
    const screen = document.getElementById('app-screen');
    if (!screen) return;
    if (p) screen.setAttribute('inert', '');
    else screen.removeAttribute('inert');
  }, [p]);
  if (!p) return null;
  const c = p.list[p.i];
  const badgeIndex = p.list.slice(0, p.i + 1).filter((x) => x.kind === 'badge').length;
  const lastBadge = c.kind === 'badge' && !p.list.slice(p.i + 1).some((x) => x.kind === 'badge');
  return <Overlay key={`${p.i}-${c.kind}`} c={c} more={lastBadge && badgeIndex === 3 ? p.more : 0} />;
}

// ---------- shared pieces ----------

/** A number that counts up from 0 (ease-out cubic), or is final at once when motion is reduced. */
export function useCountUp(target: number, delay: number, duration = 700): number {
  const [v, setV] = useState(() => (reducedMotion() ? target : 0));
  useEffect(() => {
    if (reducedMotion()) {
      setV(target);
      return;
    }
    let frame = 0;
    const t = setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / duration);
        setV(Math.round(target * (1 - (1 - k) ** 3)));
        if (k < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(frame);
    };
  }, [target, delay, duration]);
  return v;
}

/** Old number out, new number in (the level plate, the streak count). */
function Odometer({ from, to }: { from: number; to: number }) {
  return (
    <span className="odo" aria-hidden="true">
      <span className="odo-old">{from}</span>
      <span className="odo-new">{to}</span>
    </span>
  );
}

/** Splat ring and 12 ink dots around the stamp's impact. */
function Splat({ splat, dots }: { splat: string; dots: string }) {
  return (
    <>
      <span className="cel-splat" style={{ borderColor: splat }} aria-hidden="true" />
      <span className="cel-dots" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ ['--a' as string]: `${i * 30}deg`, background: dots }} />
        ))}
      </span>
    </>
  );
}

const SPLAT: Record<string, [string, string]> = {
  ink: ['var(--ink)', 'var(--saffron)'],
  slate: ['var(--slate)', 'var(--green)'],
  green: ['var(--green)', 'var(--saffron)'],
  saffron: ['var(--saffron)', 'var(--ink)'],
  illuminated: ['var(--saffron)', 'var(--ink)'],
};

interface PageProps {
  stage: ReactNode;
  title: ReactNode;
  text: ReactNode;
  extra?: ReactNode;
  actions: { label: string; run: () => void; primary?: boolean }[];
  className?: string;
  stageRef?: React.RefObject<HTMLDivElement>;
}

/** The overlay page: stage, heading, paragraph, buttons; dialog behaviour. */
function Page({ stage, title, text, extra, actions, className = '', stageRef }: PageProps) {
  const h = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    h.current?.focus();
  }, []);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      advance();
      return;
    }
    if (e.key !== 'Tab') return;
    const btns = [...(box.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
    if (!btns.length) return;
    e.preventDefault();
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    const j = i < 0 ? (e.shiftKey ? btns.length - 1 : 0) : (i + (e.shiftKey ? btns.length - 1 : 1)) % btns.length;
    btns[j].focus();
  };
  return (
    <div className={`celebrate page ${className}`} role="dialog" aria-modal="true" aria-labelledby="cel-h" ref={box} onKeyDown={onKey}>
      <div className="cel-body">
        <div className="cel-stage" ref={stageRef}>
          {stage}
        </div>
        <h2 className="cel-h" id="cel-h" tabIndex={-1} ref={h}>
          {title}
        </h2>
        <p className="cel-p">{text}</p>
        {extra}
        <div className="cel-actions">
          {actions.map((a) => (
            <button key={a.label} type="button" className={`btn ${a.primary ? 'btn-saffron' : 'btn-secondary'}`} onClick={a.run}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Emitters 30px inside the stage's left and right edges, at half height. */
const stageOrigins = (el: HTMLElement | null): Origin[] => {
  const r = el?.getBoundingClientRect();
  if (!r) return [];
  const y = r.top + r.height / 2;
  return [
    { x: r.left + 30, y, from: -85, to: -30 },
    { x: r.right - 30, y, from: -150, to: -95 },
  ];
};

function useConfetti(on: boolean, delay: number, stage: React.RefObject<HTMLDivElement>) {
  useEffect(() => {
    if (!on) return;
    return confettiLater(delay, () => stageOrigins(stage.current));
  }, [on, delay, stage]);
}

// ---------- the overlays ----------

function Overlay({ c, more }: { c: Celebration; more: number }) {
  if (c.kind === 'badge') return <BadgeOverlay id={c.id} tier={c.tier} more={more} />;
  if (c.kind === 'level') return <LevelOverlay from={c.from} to={c.to} />;
  if (c.kind === 'streak') return <StreakOverlay />;
  return <MomentOverlay id={c.id} />;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function BadgeOverlay({ id, tier, more }: { id: string; tier: number; more: number }) {
  const def = findBadge(id);
  const stage = useRef<HTMLDivElement>(null);
  const look = def ? lookOf(def, tier) : 'ink';
  useConfetti(look === 'illuminated', 480, stage);
  if (!def) return null;
  const value = Math.max(def.tiers[tier - 1] ?? 0, def.value(ctxNow()));
  const [splat, dots] = SPLAT[look];
  let text = unlockText(def, tier, value);
  if (more > 0)
    text += more === 1 ? ' 1 more new badge is on your Achievements page.' : ` ${more} more new badges are on your Achievements page.`;
  const tiered = def.tiers.length > 1;
  return (
    <Page
      className={`cel-badge look-${look}`}
      stageRef={stage}
      stage={
        <>
          {look === 'illuminated' && <span className="cel-rays" aria-hidden="true" />}
          <Splat splat={splat} dots={dots} />
          <span className="cel-seal">
            <Seal look={look} glyph={def.glyph} num={tierNumber(def, tier)} size={200} />
            <span className="cel-shine" aria-hidden="true" />
          </span>
        </>
      }
      title={<Mixed text={def.name} />}
      text={text}
      extra={
        tiered ? (
          <span className="cel-tier" aria-hidden="true">
            {def.tiers.map((_, i) => (
              <i key={i} className={i < tier ? 'is-on' : ''} />
            ))}
          </span>
        ) : undefined
      }
      actions={[
        { label: 'See all badges', run: () => advance(() => (window.location.hash = `/achievements/badge-${id}`)) },
        { label: 'Continue', run: () => advance(), primary: true },
      ]}
    />
  );
}

function LevelOverlay({ from, to }: { from: number; to: number }) {
  const total = totalXp(loadStats());
  return (
    <Page
      className="cel-level"
      stage={
        <>
          <Splat splat="var(--saffron)" dots="var(--ink)" />
          <span className="level-plate">
            <Odometer from={from} to={to} />
          </span>
        </>
      }
      title={`Level ${to}`}
      text={`You have ${total.toLocaleString('en-US')} XP. Level ${to + 1} is at ${xpForLevel(to + 1).toLocaleString('en-US')} XP.`}
      actions={[{ label: 'Continue', run: () => advance(), primary: true }]}
    />
  );
}

const STREAK_TIERS = [3, 7, 30, 100, 365];

/** The last 7 local days ending today: counted, rest day used, or missed. */
export function weekOf(now = new Date()) {
  const stats = loadStats();
  const today = dayKey(now);
  const s = streakOf(stats.days, today);
  const out: { day: string; state: 'counted' | 'rest' | 'missed'; letter: string; today: boolean }[] = [];
  let d = today;
  for (let i = 0; i < 7; i++) {
    const [y, m, dd] = d.split('-').map(Number);
    const letter = new Date(y, m - 1, dd).toLocaleDateString('en', { weekday: 'narrow' });
    const state = (stats.days[d]?.xp ?? 0) >= 10 ? 'counted' : s.rest.includes(d) ? 'rest' : 'missed';
    out.unshift({ day: d, state, letter, today: d === today });
    d = prevDay(d);
  }
  return { week: out, streak: s };
}

export const weekName = (week: { state: string }[]) => {
  const n = (k: string) => week.filter((w) => w.state === k).length;
  return `Last 7 days: ${n('counted')} counted, ${plural(n('rest'), 'rest day', 'rest days')}, ${n('missed')} missed`;
};

export function WeekStrip({ week }: { week: ReturnType<typeof weekOf>['week'] }) {
  return (
    <div className="week-strip" role="img" aria-label={weekName(week)}>
      {week.map((w) => (
        <span key={w.day} className={`week-day is-${w.state} ${w.today ? 'is-today' : ''}`}>
          <span className="week-letter" aria-hidden="true">
            {w.letter}
          </span>
          <span className="week-dot" aria-hidden="true">
            {w.state === 'counted' && (
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path d="M20 6 9 17l-5-5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            {w.state === 'rest' && <i className="rest-bars" />}
          </span>
        </span>
      ))}
    </div>
  );
}

function StreakOverlay() {
  const stage = useRef<HTMLDivElement>(null);
  const { week, streak } = weekOf();
  const n = streak.current;
  useConfetti(STREAK_TIERS.includes(n), 900, stage);
  const rest = streak.earnedRestToday
    ? ' You earned a rest day. It keeps your streak if you miss a day.'
    : streak.held > 0
      ? ` Rest days saved: ${streak.held} of ${REST_MAX}.`
      : '';
  return (
    <Page
      className="cel-streak"
      stageRef={stage}
      stage={
        <>
          <svg className="cel-drop" viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <clipPath id="drop-fill">
                <rect className="drop-fill-rect" x="0" y="0" width="24" height="24" />
              </clipPath>
            </defs>
            <path d={DROP_PATH} fill="var(--saffron)" clipPath="url(#drop-fill)" />
            <path d={DROP_PATH} fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          <span className="cel-streak-n">
            <Odometer from={Math.max(0, n - 1)} to={n} />
          </span>
        </>
      }
      title={`${n} day streak`}
      text={`Come back tomorrow to make it ${n + 1}.${rest}`}
      extra={<WeekStrip week={week} />}
      actions={[{ label: 'Continue', run: () => advance(), primary: true }]}
    />
  );
}

/** Addendum moments (TO-23) plug in here; an unknown id still closes cleanly. */
function MomentOverlay({ id }: { id: string }) {
  return (
    <Page className="cel-moment" stage={null} title={id} text="" actions={[{ label: 'Continue', run: () => advance(), primary: true }]} />
  );
}
