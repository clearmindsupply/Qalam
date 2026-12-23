import { useMemo, useRef, type KeyboardEvent } from 'react';
import { MODULES } from '../course';
import { defaultScope, DRILLS, drillPool, isScope, studiedLessons, type Drill } from '../course/drills';
import { useProgress } from '../course/progress';
import { dueKeys, nextDue, useReview, whenFrom } from '../course/review';
import { todayText } from '../course/today';
import { todayFor, useToday } from '../course/todayStore';
import { Icon } from '../exercises/ui';
import { CoursePath } from './CoursePath';
import { useFlushOnMount } from './Celebrate';
import { StatsBar } from './StatsBar';
import { unitName } from './path';

export type HomeTab = 'course' | 'practice';

const TABS: { id: HomeTab; label: string; ar: string; route: string }[] = [
  { id: 'course', label: 'Course', ar: 'الدروس', route: '' },
  { id: 'practice', label: 'Practice', ar: 'تمرين', route: 'practice' },
];

/** `scope` is the practice scope in the route; without one, Practice opens on its default. */
export function Home({ go, tab, scope }: { go: (route: string) => void; tab: HomeTab; scope?: string }) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Anything queued elsewhere (Write about it, a loaded file) plays when Home opens.
  useFlushOnMount();

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const j = (i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
    tabRefs.current[j]?.focus();
    go(TABS[j].route);
  };

  return (
    <div className="home">
      <header className="home-head">
        <h1 className="brand">
          <span className="brand-ar" lang="ar" aria-hidden="true">
            قلم
          </span>
          <span className="brand-en">Qalam</span>
        </h1>
        <nav className="home-nav">
          <button type="button" className="btn btn-quiet" onClick={() => go('pen')}>
            {Icon.pen()} Pen check
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => go('settings')}>
            {Icon.gear()} Settings
          </button>
        </nav>
      </header>

      <StatsBar className="home-stats-narrow" />
      <div className="tabs-row">
        <div className="tabs" role="tablist" aria-label="Home">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              className={`tab ${tab === t.id ? 'is-on' : ''}`}
              onClick={() => go(t.route)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <span className="tab-ar" lang="ar" aria-hidden="true">
                {t.ar}
              </span>
              <span className="tab-en">{t.label}</span>
            </button>
          ))}
        </div>
        <StatsBar className="home-stats-wide" />
      </div>

      <section className="sheet" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        <TodayCard go={go} />
        {tab === 'practice' && <KeepCard go={go} />}
        {tab === 'course' ? <CoursePath go={go} review={<ReviewCard go={go} />} /> : <PracticeTab go={go} scope={scope} />}
      </section>
    </div>
  );
}

/**
 * Today: one tap starts the day's session, mostly writing (see course/today.ts). On top of both tabs.
 * The session is kept for the day (course/todayStore.ts), so the card's counts stay the same all day,
 * and once it is finished the card says so (cold run TO-51 item 7).
 */
function TodayCard({ go }: { go: (route: string) => void }) {
  const progress = useProgress();
  const review = useReview();
  // The stored day is read again when Today is finished and every minute, so the card follows the clock into a new day.
  const stored = useToday();
  const session = useMemo(() => todayFor(progress, review, new Date(), stored), [progress, review, stored]);
  if (!session) return null;
  const what = todayText(session, session.studied);
  return (
    <div className={`today-card ${session.done ? 'is-done' : ''}`}>
      <span className="today-glyph" lang="ar" aria-hidden="true">
        اليوم
      </span>
      <div className="today-text">
        <span className="today-label">{session.done ? 'Today: done' : 'Today'}</span>
        <span className="today-what">{session.done ? `Done for today. ${what}` : what}</span>
      </div>
      {session.done ? (
        <button type="button" className="btn btn-secondary" onClick={() => go('today')}>
          Practice again
        </button>
      ) : (
        <button type="button" className="btn btn-primary" onClick={() => go('today')}>
          Start today
        </button>
      )}
    </div>
  );
}

/** Keep writing (gamify spec 6.1): directly under Today on the Practice tab. */
function KeepCard({ go }: { go: (route: string) => void }) {
  return (
    <div className="keep-card">
      <span className="keep-glyph" lang="ar" aria-hidden="true">
        اكتب
      </span>
      <div className="keep-text">
        <span className="keep-label">Keep writing</span>
        <span className="keep-what">
          Write from memory for as long as you like. Mistakes come back, and a new word joins every 8 items.
        </span>
      </div>
      <button type="button" className="btn btn-primary" onClick={() => go('keep')}>
        Keep writing
      </button>
    </div>
  );
}

/**
 * Items missed on the first try come back here. On the course tab it shows only when
 * something is due; on the practice tab it always shows, so the learner knows it exists.
 */
function ReviewCard({ go, always = false }: { go: (route: string) => void; always?: boolean }) {
  const state = useReview();
  const due = dueKeys(state).length;
  if (!due && !always) return null;
  const later = nextDue(state);
  const text = due
    ? `${due} ${due === 1 ? 'item' : 'items'} you missed ${due === 1 ? 'is' : 'are'} due.`
    : later
      ? `Nothing due. The next review is ${whenFrom(later)}.`
      : 'Nothing to review yet. Anything you miss comes back here, spaced out over the next month.';
  return (
    <div className={`review-card ${due ? 'is-due' : ''}`}>
      <span className="review-glyph" lang="ar" aria-hidden="true">
        مراجعة
      </span>
      <div className="review-text">
        <span className="review-label">Review</span>
        <span className="review-what">{text}</span>
      </div>
      {due > 0 && (
        <button type="button" className="btn btn-primary" onClick={() => go('review')}>
          Review now
        </button>
      )}
    </div>
  );
}

const GROUPS: { id: Drill['group']; ar: string }[] = [
  { id: 'Writing', ar: 'كتابة' },
  { id: 'Listening', ar: 'استماع' },
  { id: 'Arranging', ar: 'ترتيب' },
];

/**
 * Practice scopes: what the learner has studied (the default once they have progress), the whole
 * course, a module, or one lesson of a module through the lesson picker.
 */
function PracticeTab({ go, scope }: { go: (route: string) => void; scope?: string }) {
  const progress = useProgress();
  const studied = studiedLessons(progress).length > 0;
  const active = scope && isScope(scope, progress) ? scope : defaultScope(progress);
  const module = MODULES.find((m) => m.id === active || m.lessons.some((l) => l.id === active));
  const scopes = [
    ...(studied ? [{ id: 'studied', label: 'What I have studied' }] : []),
    { id: 'all', label: 'Whole course' },
    ...MODULES.map((m) => ({ id: m.id, label: m.title })),
  ];
  const on = (id: string) => id === active || id === module?.id;
  return (
    <>
      <div className="practice-head">
        <p className="practice-intro">Drill one skill at a time. Each round picks items from the course at random.</p>
        <div className="scope" role="radiogroup" aria-label="Practice from">
          {scopes.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={on(s.id)}
              className={`chip ${on(s.id) ? 'is-on' : ''}`}
              onClick={() => go(`practice/${s.id}`)}
            >
              {s.label}
            </button>
          ))}
        </div>
        {module && (
          <label className="scope-lesson">
            <span>{module.unitLabel ?? 'Lesson'}</span>
            <select value={active === module.id ? '' : active} onChange={(e) => go(`practice/${e.target.value || module.id}`)}>
              <option value="">All of {module.title}</option>
              {module.lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {unitName(module, l)}: {l.title}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <ReviewCard go={go} always />

      {GROUPS.map((g) => (
        <section key={g.id} className="drill-group" aria-labelledby={`dg-${g.id}`}>
          <h2 id={`dg-${g.id}`}>
            {g.id}{' '}
            <span lang="ar" className="drill-group-ar" aria-hidden="true">
              {g.ar}
            </span>
          </h2>
          <div className="drill-grid">
            {DRILLS.filter((d) => d.group === g.id).map((d) => {
              const n = drillPool(d.id, active, progress).length;
              return (
                <button
                  key={d.id}
                  type="button"
                  className="drill"
                  disabled={!n}
                  onClick={() => go(`drill/${d.id}/${active}`)}
                  aria-label={`${d.label}. ${d.note} ${n} items to draw from.`}
                >
                  <span className="drill-glyph" lang="ar" aria-hidden="true">
                    {d.glyph}
                  </span>
                  <span className="drill-label">{d.label}</span>
                  <span className="drill-note">{d.note}</span>
                  <span className="drill-count">{n ? `${n} to draw from` : 'Nothing here yet'}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <section className="drill-group" aria-labelledby="dg-claude">
        <h2 id="dg-claude">
          With Claude{' '}
          <span lang="ar" className="drill-group-ar" aria-hidden="true">
            كتابة حرة
          </span>
        </h2>
        <div className="drill-grid">
          <button type="button" className="drill" onClick={() => go('free')}>
            <span className="drill-glyph" lang="ar" aria-hidden="true">
              اكتب
            </span>
            <span className="drill-label">Free write</span>
            <span className="drill-note">Write anything. Claude reads it, corrects it, and tracks the mistakes you repeat.</span>
            <span className="drill-count">Needs a Claude API key</span>
          </button>
        </div>
      </section>
    </>
  );
}
