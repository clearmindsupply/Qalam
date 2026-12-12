import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { updateSettings, type DailyGoal } from '../core/settings';
import { badgeStates, ctxNow, lookOf, markBadgesSeen, tierNumber, type BadgeGroup, type BadgeState } from '../course/badges';
import { bestDay, prevDay, REST_MAX, xpForLevel, type Stats } from '../course/stats';
import { dayKey } from '../course/today';
import { Icon, Mixed } from '../exercises/ui';
import { useFlushOnMount } from './Celebrate';
import { Seal } from './Seal';
import { Drop, StatsBar, useProgressStats } from './StatsBar';

/**
 * Achievements (gamify spec section 8): level, streak and daily goal at the top, then every badge,
 * then personal records in place of leagues. Opening the page clears the new-badge dot. Each seal
 * and card opens a detail dialog with every level of that badge.
 */

const dateOf = (iso: string | undefined) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const GOAL_CHOICES: { value: DailyGoal; label: string; note: string }[] = [
  { value: 30, label: '30 XP a day', note: 'About 5 minutes' },
  { value: 60, label: '60 XP a day', note: 'About 10 minutes' },
  { value: 90, label: '90 XP a day', note: 'About 15 minutes' },
  { value: 120, label: '120 XP a day', note: 'About 20 minutes' },
];

const GROUPS: { id: BadgeGroup; title: string }[] = [
  { id: 'words', title: 'Words and writing' },
  { id: 'path', title: 'Path' },
  { id: 'habits', title: 'Habits' },
];

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "Level 2 of 5", "Earned 3 Dec 2026", or "Not yet". */
function stateLine(s: BadgeState): string {
  if (!s.tier) return 'Not yet';
  if (s.def.tiers.length > 1) return `Level ${s.tier} of ${s.def.tiers.length}`;
  return `Earned ${dateOf(s.at[0])}`;
}

export function Achievements({ section, go }: { section?: string; go: (route: string) => void }) {
  const p = useProgressStats();
  const [detail, setDetail] = useState<{ id: string; opener: HTMLElement | null } | null>(null);
  useFlushOnMount();
  // Opening the page shows every badge, so the new-badge dot goes.
  useEffect(() => {
    markBadgesSeen();
  }, []);
  // Arriving at a section (from a stats pill or "See all badges"): scroll it into view and focus it.
  useEffect(() => {
    if (!section) return;
    const el = document.getElementById(section);
    if (!el) return;
    el.scrollIntoView({ block: section.startsWith('badge-') ? 'center' : 'start' });
    // The section's own heading when the id is on it (Badges), else the first heading or button inside.
    const target = el.matches('h2, h3, button') ? el : el.querySelector<HTMLElement>('h2, h3, button');
    target?.focus({ preventScroll: true });
  }, [section]);

  const states = badgeStates(ctxNow(), p.badges);
  const letters = states.filter((s) => s.def.group === 'letters');
  const open = (id: string) => (e: { currentTarget: HTMLElement }) => setDetail({ id, opener: e.currentTarget });
  const back = () => (window.history.length > 1 ? window.history.back() : go(''));

  return (
    <div className="ach-screen page">
      <header className="runner-top ach-top">
        <button type="button" className="icon-btn" onClick={back} aria-label="Back">
          {Icon.close()}
        </button>
        <h1 className="ach-title">Achievements</h1>
        <StatsBar mode="auto" />
      </header>
      <div className="ach">
        <div className="ach-sum">
          <LevelCard level={p.level} total={p.total} toNext={p.toNext} />
          <StreakCard streak={p.streak} />
          <GoalCard stats={p.stats} goal={p.goal} />
        </div>

        <section className="ach-sec" aria-labelledby="badges">
          <div className="ach-sec-head">
            <h2 id="badges" tabIndex={-1}>
              Letters
            </h2>
            <span className="ach-count">
              {letters.filter((s) => s.tier).length} of {letters.length} earned
            </span>
          </div>
          <ul className="letters-row">
            {letters.map((s) => (
              <li key={s.def.id}>
                <button
                  type="button"
                  id={`badge-${s.def.id}`}
                  className="seal-btn"
                  aria-label={`${s.def.name}, ${s.tier ? `earned ${dateOf(s.at[0])}` : 'not yet'}`}
                  onClick={open(s.def.id)}
                >
                  <Seal look={s.tier ? lookOf(s.def, s.tier) : 'locked'} glyph={s.def.glyph} size={80} />
                </button>
                {s.def.id === 'letters-all' ? (
                  <span className="letters-all">All 28 letters</span>
                ) : (
                  <span className="letters-ar" lang="ar" aria-hidden="true">
                    {s.def.name.replace(/^Letters /, '')}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {GROUPS.map((g) => {
          const list = states.filter((s) => s.def.group === g.id);
          return (
            <section key={g.id} className="ach-sec" aria-labelledby={`ach-${g.id}`}>
              <div className="ach-sec-head">
                <h2 id={`ach-${g.id}`}>{g.title}</h2>
                <span className="ach-count">
                  {list.filter((s) => s.tier).length} of {list.length} earned
                </span>
              </div>
              <div className="badge-grid">
                {list.map((s) => (
                  <BadgeCard key={s.def.id} s={s} onOpen={open(s.def.id)} />
                ))}
              </div>
            </section>
          );
        })}

        <section className="ach-sec" aria-labelledby="ach-records">
          <div className="ach-sec-head">
            <h2 id="ach-records">Personal records</h2>
          </div>
          <dl className="records">
            <div className="record">
              <dt>Best day</dt>
              <dd>{bestDay(p.stats).toLocaleString('en-US')} XP</dd>
            </div>
            <div className="record">
              <dt>Longest streak</dt>
              <dd>{plural(p.streak.longest, 'day', 'days')}</dd>
            </div>
            <div className="record">
              <dt>Best run</dt>
              <dd>{p.stats.keep.bestCombo} in a row</dd>
            </div>
            <div className="record">
              <dt>Total XP</dt>
              <dd>{p.total.toLocaleString('en-US')}</dd>
            </div>
          </dl>
        </section>
      </div>
      {detail && <BadgeDialog s={states.find((x) => x.def.id === detail.id)!} onClose={() => (setDetail(null), detail.opener?.focus())} />}
    </div>
  );
}

function LevelCard({ level, total, toNext }: { level: number; total: number; toNext: number }) {
  const from = xpForLevel(level),
    to = xpForLevel(level + 1);
  return (
    <div className="ach-card" id="level">
      <span className="level-plate is-small" aria-hidden="true">
        {level}
      </span>
      <div className="ach-card-text">
        <h3 tabIndex={-1}>Level {level}</h3>
        <span className="ach-note">{total.toLocaleString('en-US')} XP in all</span>
        <div className="ach-bar" role="img" aria-label={`${toNext} XP to level ${level + 1}`}>
          <div className="ach-bar-fill" style={{ width: `${(100 * (total - from)) / (to - from)}%` }} />
        </div>
        <span className="ach-note" aria-hidden="true">
          {toNext.toLocaleString('en-US')} XP to level {level + 1}
        </span>
      </div>
    </div>
  );
}

function StreakCard({ streak }: { streak: ReturnType<typeof useProgressStats>['streak'] }) {
  return (
    <div className="ach-card" id="streak">
      <Drop counted={streak.todayCounted} size={40} />
      <div className="ach-card-text">
        {streak.current ? (
          <>
            <h3 tabIndex={-1}>{streak.current} day streak</h3>
            <span className="ach-note">Longest: {plural(streak.longest, 'day', 'days')}</span>
          </>
        ) : (
          <>
            <h3 tabIndex={-1}>No streak yet</h3>
            <span className="ach-note">Earn 10 XP today to start one.</span>
          </>
        )}
        <span className="ach-note ach-rest">
          Rest days saved: {streak.held} of {REST_MAX}
          <span className="rest-marks" aria-hidden="true">
            {Array.from({ length: REST_MAX }, (_, i) => (
              <i key={i} className={i < streak.held ? 'is-on' : ''} />
            ))}
          </span>
        </span>
      </div>
    </div>
  );
}

const WEEKDAY = (d: string, style: 'long' | 'narrow') => {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(y, m - 1, dd).toLocaleDateString('en', { weekday: style });
};

function GoalCard({ stats, goal }: { stats: Stats; goal: DailyGoal }) {
  const [changing, setChanging] = useState(false);
  const today = dayKey();
  const days: string[] = [];
  for (let d = today, i = 0; i < 7; i++, d = prevDay(d)) days.unshift(d);
  const top = 2 * goal;
  const name = `XP in the last 7 days: ${days.map((d) => `${WEEKDAY(d, 'long')} ${stats.days[d]?.xp ?? 0}`).join(', ')}`;
  return (
    <div className="ach-card ach-goal" id="goal">
      <div className="ach-goal-head">
        <h3 tabIndex={-1}>
          Daily goal: <span className="nowrap">{goal} XP</span>
        </h3>
        <button type="button" className="btn btn-quiet" aria-expanded={changing} onClick={() => setChanging((v) => !v)}>
          Change
        </button>
      </div>
      {changing && <GoalChoices goal={goal} compact />}
      <div className="week-chart" role="img" aria-label={name}>
        <span className="week-goal-line" style={{ bottom: `${22 + (goal / top) * 64}px` }} aria-hidden="true">
          <span>{goal}</span>
        </span>
        {days.map((d) => {
          const s = stats.days[d];
          const xp = s?.xp ?? 0;
          return (
            <span key={d} className={`week-bar ${s && xp >= s.goal ? 'is-met' : ''} ${d === today ? 'is-today' : ''}`} aria-hidden="true">
              <span className="week-bar-xp">{xp}</span>
              <span className="week-bar-fill" style={{ height: `${(Math.min(xp, top) / top) * 64}px` }} />
              <span className="week-bar-day">{WEEKDAY(d, 'narrow')}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** The four goals as a radio group of chips (Achievements) or blocks with their minutes (Settings). */
export function GoalChoices({ goal, compact = false }: { goal: DailyGoal; compact?: boolean }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const j = (i + step + GOAL_CHOICES.length) % GOAL_CHOICES.length;
    updateSettings({ dailyGoal: GOAL_CHOICES[j].value });
    refs.current[j]?.focus();
  };
  return (
    <div className={compact ? 'goal-chips' : 'seg seg-block goal-seg'} role="radiogroup" aria-label="Daily goal">
      {GOAL_CHOICES.map((c, i) => (
        <button
          key={c.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={goal === c.value}
          tabIndex={goal === c.value ? 0 : -1}
          className={compact ? `chip ${goal === c.value ? 'is-on' : ''}` : goal === c.value ? 'is-on' : ''}
          onClick={() => updateSettings({ dailyGoal: c.value })}
          onKeyDown={(e) => onKey(e, i)}
        >
          {compact ? (
            c.label
          ) : (
            <>
              <span className="seg-label">{c.label}</span>
              <small>{c.note}</small>
            </>
          )}
        </button>
      ))}
    </div>
  );
}

function BadgeCard({ s, onOpen }: { s: BadgeState; onOpen: (e: { currentTarget: HTMLElement }) => void }) {
  const tiered = s.def.tiers.length > 1;
  const look = s.tier ? lookOf(s.def, s.tier) : 'locked';
  const [one, many] = s.def.unit;
  return (
    <button type="button" id={`badge-${s.def.id}`} className="badge-card" onClick={onOpen}>
      <Seal look={look} glyph={s.def.glyph} num={tierNumber(s.def, s.tier)} size={72} />
      <span className="badge-card-text">
        <span className="badge-name">
          <Mixed text={s.def.name} />
        </span>
        <span className="badge-state">{stateLine(s)}</span>
        {tiered && s.next !== null && (
          <>
            <span className="ach-bar" aria-hidden="true">
              <span className="ach-bar-fill" style={{ width: `${Math.min(100, (100 * s.value) / s.next)}%` }} />
            </span>
            <span className="badge-progress">
              {Math.min(s.value, s.next).toLocaleString('en-US')} of {s.next.toLocaleString('en-US')} {s.next === 1 ? one : many}
            </span>
          </>
        )}
        {!tiered && !s.tier && <span className="badge-rule">{s.def.rule(s.def.tiers[0])}</span>}
      </span>
    </button>
  );
}

function BadgeDialog({ s, onClose }: { s: BadgeState; onClose: () => void }) {
  const h = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    h.current?.focus();
  }, []);
  const look = s.tier ? lookOf(s.def, s.tier) : 'locked';
  const nextRule = s.next !== null ? s.def.rule(s.next) : 'You have every level of this badge.';
  // Escape and Tab are heard on the document while the dialog is open, so they still work after a
  // tap on the dialog has moved focus to the page (IV&V UI F-2).
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab') {
        // One button: focus stays on it.
        e.preventDefault();
        box.current?.querySelector<HTMLButtonElement>('button')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="badge-dialog-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="badge-dialog" role="dialog" aria-modal="true" aria-labelledby="badge-dialog-h" ref={box}>
        <Seal look={look} glyph={s.def.glyph} num={tierNumber(s.def, s.tier)} size={160} />
        <h2 id="badge-dialog-h" tabIndex={-1} ref={h}>
          <Mixed text={s.def.name} />
        </h2>
        <p className="badge-dialog-rule">{nextRule}</p>
        <ol className="badge-tiers">
          {s.def.tiers.map((n, i) => (
            <li key={n} className={i < s.tier ? 'is-on' : ''}>
              <span>{s.def.tiers.length > 1 ? `Level ${i + 1}: ${s.def.rule(n)}` : s.def.rule(n)}</span>
              <span className="badge-tier-state">
                {i < s.tier ? `Earned ${dateOf(s.at[i])}` : `${(n - s.value).toLocaleString('en-US')} to go`}
              </span>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
