import { useSettings } from '../core/settings';
import { earnedCount, hasNewBadge, useBadges } from '../course/badges';
import { levelOf, streakOf, totalXp, useStats, xpForLevel, type StreakState } from '../course/stats';
import { dayKey } from '../course/today';
import { DROP_PATH, DROP_SHINE, Seal } from './Seal';

/**
 * The stats bar (gamify spec 3.7): streak, daily goal, level and badges, on every screen. Every pill
 * opens the Achievements page at its section. Compact shows the streak and goal only. At 760px and
 * under the goal pill is the ring alone and the level pill reads "Lv 12" (TO-20 F1); the numbers
 * stay in each pill's accessible name.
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
export function GoalRing({ xp, goal, size = 22 }: { xp: number; goal: number; size?: number }) {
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

export const goalName = (xp: number, goal: number) =>
  xp >= goal ? `Daily goal met: ${xp} of ${goal} XP today` : `Daily goal: ${xp} of ${goal} XP today`;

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

export function StatsBar({ mode = 'full', className = '' }: { mode?: 'full' | 'compact' | 'auto'; className?: string }) {
  const { streak, xp, goal, level, toNext, badges } = useProgressStats();
  const earned = earnedCount(badges);
  const isNew = hasNewBadge(badges);
  return (
    <nav className={`stats-bar is-${mode} ${className}`} aria-label="Your progress">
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
          {xp} of {goal} XP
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
    </nav>
  );
}
