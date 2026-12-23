import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { holdOpenings } from '../audio/speech';
import { reducedMotion } from '../core/motion';
import { findLesson, partsOf, unitLabelOf } from '../course';
import { ALPHABET_28, BADGE_IDS, ctxNow, findBadge, lessonComplete, lookOf, STREAK_TIERS, tierNumber, unlockText } from '../course/badges';
import { drainCelebrations, type Celebration } from '../course/celebrations';
import { loadProgress } from '../course/progress';
import { counted, loadStats, prevDay, REST_MAX, streakOf, totalXp, xpForLevel } from '../course/stats';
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
const emit = () => {
  // An item opened under the page waits to speak until the page closes (cold run TO-51 item 6).
  holdOpenings(playing !== null);
  listeners.forEach((l) => l());
};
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
  /** Between the stage and the heading (the streak milestone's week strip) */
  before?: ReactNode;
  /** Between the heading and the paragraph (the milestone line) */
  lead?: ReactNode;
  extra?: ReactNode;
  actions: { label: string; run: () => void; primary?: boolean }[];
  className?: string;
  stageRef?: React.RefObject<HTMLDivElement>;
}

/** The overlay page: stage, heading, paragraph, buttons; dialog behaviour. */
function Page({ stage, title, text, before, lead, extra, actions, className = '', stageRef }: PageProps) {
  const h = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    h.current?.focus();
  }, []);
  // Escape (Continue) and Tab are heard on the document while the overlay is open, so they still
  // work after a pen tap on the page has moved focus off the dialog (IV&V UI F-2).
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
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
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className={`celebrate page ${className}`} role="dialog" aria-modal="true" aria-labelledby="cel-h" ref={box}>
      <div className="cel-body">
        <div className="cel-stage" ref={stageRef}>
          {stage}
        </div>
        {before}
        <h2 className="cel-h" id="cel-h" tabIndex={-1} ref={h}>
          {title}
        </h2>
        {lead}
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

/** Emitters 30px inside the stage's left and right edges, at half height (or `at` of it). */
const stageOrigins = (el: HTMLElement | null, at = 0.5): Origin[] => {
  const r = el?.getBoundingClientRect();
  if (!r) return [];
  const y = r.top + r.height * at;
  return [
    { x: r.left + 30, y, from: -85, to: -30 },
    { x: r.right - 30, y, from: -150, to: -95 },
  ];
};

function useConfetti(on: boolean, delay: number, stage: React.RefObject<HTMLDivElement>, at = 0.5) {
  useEffect(() => {
    if (!on) return;
    return confettiLater(delay, () => stageOrigins(stage.current, at));
  }, [on, delay, stage, at]);
}

/** A custom property for an inline style. */
const vars = (v: Record<string, string | number>) => v as CSSProperties;

// ---------- the overlays ----------

function Overlay({ c, more }: { c: Celebration; more: number }) {
  if (c.kind === 'badge') return <BadgeOverlay id={c.id} tier={c.tier} more={more} />;
  if (c.kind === 'level') return <LevelOverlay from={c.from} to={c.to} />;
  if (c.kind === 'streak') return <StreakOverlay />;
  if (c.id.startsWith('unit:')) return <UnitOverlay lessonId={c.id.slice(5)} />;
  return <MomentOverlay id={c.id} />;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function BadgeOverlay({ id, tier, more }: { id: string; tier: number; more: number }) {
  const def = findBadge(id);
  const stage = useRef<HTMLDivElement>(null);
  const look = def ? lookOf(def, tier) : 'ink';
  // Illuminated looks, and the saffron module badges (addendum 5.4), get rays and confetti.
  const rays = look === 'illuminated' || (id.startsWith('module-') && look === 'saffron');
  const wreath = id === 'letters-all';
  useConfetti(rays, 480, stage);
  if (!def) return null;
  const value = Math.max(def.tiers[tier - 1] ?? 0, def.value(ctxNow()));
  const [splat, dots] = SPLAT[look];
  let text = unlockText(def, tier, value);
  if (more > 0)
    text += more === 1 ? ' 1 more new badge is on your Achievements page.' : ` ${more} more new badges are on your Achievements page.`;
  const tiered = def.tiers.length > 1;
  return (
    <Page
      className={`cel-badge look-${look} ${wreath ? 'has-wreath' : ''}`}
      stageRef={stage}
      stage={
        <>
          {rays && <span className="cel-rays" aria-hidden="true" />}
          <Splat splat={splat} dots={dots} />
          <span className="cel-seal">
            <Seal look={look} glyph={def.glyph} num={tierNumber(def, tier)} size={200} />
            <span className="cel-shine" aria-hidden="true" />
          </span>
          {wreath && <Wreath />}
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
    const state = counted(stats.days, d) ? 'counted' : s.rest.includes(d) ? 'rest' : 'missed';
    out.unshift({ day: d, state, letter, today: d === today });
    d = prevDay(d);
  }
  return { week: out, streak: s };
}

const weekName = (week: { state: string }[]) => {
  const n = (k: string) => week.filter((w) => w.state === k).length;
  return `Last 7 days: ${n('counted')} counted, ${plural(n('rest'), 'rest day', 'rest days')}, ${n('missed')} missed`;
};

/** A check mark, drawn in a 24 by 24 box. */
const CHECK_PATH = 'M20 6 9 17l-5-5';

function WeekStrip({ week }: { week: ReturnType<typeof weekOf>['week'] }) {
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
                <path d={CHECK_PATH} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            {w.state === 'rest' && <i className="rest-bars" />}
          </span>
        </span>
      ))}
    </div>
  );
}

/** Streak milestones (addendum 5.2): 3, 7, 14, 30, 100 and 365 days, then every 365. */
const STREAK_MILESTONES = [3, 7, 14, 30, 100, 365];
export const isStreakMilestone = (n: number) => STREAK_MILESTONES.includes(n) || (n > 365 && n % 365 === 0);
export function milestoneLine(n: number): string {
  const lines: Record<number, string> = {
    3: 'Three days of writing in a row.',
    7: 'A full week of writing.',
    14: 'Two full weeks of writing.',
    30: 'A full month of writing.',
    100: 'A hundred days of writing.',
    365: 'A full year of writing.',
  };
  return lines[n] ?? `${n / 365} full years of writing.`;
}

function StreakOverlay() {
  const stage = useRef<HTMLDivElement>(null);
  const { week, streak } = weekOf();
  const n = streak.current;
  const milestone = isStreakMilestone(n);
  // Confetti on every milestone from the stamp (900 ms), from 40 percent of the stage's height.
  useConfetti(milestone || STREAK_TIERS.includes(n), 900, stage, milestone ? 0.4 : 0.5);
  const rest = streak.earnedRestToday
    ? ' You earned a rest day. It keeps your streak if you miss a day.'
    : streak.held > 0
      ? ` Rest days saved: ${streak.held} of ${REST_MAX}.`
      : '';
  return (
    <Page
      className={`cel-streak ${milestone ? 'is-milestone' : ''}`}
      stageRef={stage}
      stage={
        <>
          {milestone && n >= 100 && <span className="cel-rays" aria-hidden="true" />}
          {milestone && (
            <>
              <span className="ms-ring" aria-hidden="true">
                {Array.from({ length: 16 }, (_, i) => (
                  <i key={i} style={vars({ '--a': `${i * 22.5}deg`, '--i': i })} />
                ))}
              </span>
              <Splat splat="var(--saffron)" dots="var(--ink)" />
            </>
          )}
          <svg className="cel-drop" viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <clipPath id="drop-fill">
                <rect className="drop-fill-rect" x="0" y="0" width="24" height="24" />
              </clipPath>
            </defs>
            {milestone && <path d={DROP_PATH} fill="#fff" />}
            <path d={DROP_PATH} fill="var(--saffron)" clipPath="url(#drop-fill)" />
            <path d={DROP_PATH} fill="none" stroke="var(--ink)" strokeWidth={milestone ? 1.5 : 1.6} strokeLinejoin="round" />
          </svg>
          <span className="cel-streak-n">
            <Odometer from={Math.max(0, n - 1)} to={n} />
          </span>
        </>
      }
      before={milestone ? <WeekStrip week={week} /> : undefined}
      title={`${n} day streak`}
      lead={milestone ? <p className="cel-ms">{milestoneLine(n)}</p> : undefined}
      text={`Come back tomorrow to make it ${n + 1}.${rest}`}
      extra={milestone ? undefined : <WeekStrip week={week} />}
      actions={[{ label: 'Continue', run: () => advance(), primary: true }]}
    />
  );
}

/** The 28 letters round the all-letters seal (addendum 5.7), right to left across the top. */
function Wreath() {
  return (
    <span className="wreath" lang="ar" aria-hidden="true">
      {ALPHABET_28.map((ch, i) => (
        <b key={ch} style={vars({ '--a': `${(-i * 360) / 28}deg`, '--i': i })}>
          {ch}
        </b>
      ))}
    </span>
  );
}

/**
 * Unit complete (addendum 5.3): the lesson's Arabic title writes itself in, underlined in saffron,
 * then its row of parts fills, one node after another. Confetti from the row's two ends.
 */
function UnitOverlay({ lessonId }: { lessonId: string }) {
  const row = useRef<HTMLOListElement>(null);
  const found = findLesson(lessonId);
  const parts = found ? partsOf(found.lesson) : [];
  useEffect(() => {
    if (!parts.length) return;
    return confettiLater(1000 + parts.length * 80 + 200, () => {
      const r = row.current?.getBoundingClientRect();
      if (!r) return [];
      const y = r.top + r.height / 2;
      return [
        { x: r.left, y, from: -100, to: -40 },
        { x: r.right, y, from: -140, to: -80 },
      ];
    });
  }, [parts.length]);
  if (!found) return <MomentOverlay id={lessonId} />;
  const { lesson, module } = found;
  const label = unitLabelOf(module).toLowerCase();
  const progress = loadProgress();
  const k = module.lessons.filter((l) => lessonComplete(progress, l)).length;
  return (
    <Page
      className="cel-unit"
      stage={
        <span className="unit-stage">
          <span className="unit-ar-wrap">
            <span className="unit-ar" lang="ar" dir="rtl" aria-hidden="true">
              {lesson.titleAr}
            </span>
            <svg className="done-underline" viewBox="0 0 320 22" preserveAspectRatio="none" aria-hidden="true">
              <path d="M312 12C230 4 120 20 8 9" />
            </svg>
          </span>
          <ol className="unit-row" ref={row} aria-hidden="true">
            {parts.map((p, i) => (
              <li key={p.id} style={vars({ '--i': i })}>
                <svg viewBox="0 0 24 24">
                  <path d={CHECK_PATH} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </li>
            ))}
          </ol>
        </span>
      }
      title={`${lesson.title} complete`}
      text={`You finished every part of this ${label}. ${k} of ${module.lessons.length} ${label}s done in ${module.title}.`}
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
