import { useRef, type KeyboardEvent } from 'react';
import { ALL_LESSONS, MODULES, partsOf } from '../course';
import { DRILLS, drillPool, type Drill } from '../course/drills';
import { partsDone, useProgress, type Progress } from '../course/progress';
import { dueKeys, nextDue, useReview, whenFrom } from '../course/review';
import type { PartId } from '../course/types';
import { Icon, Mixed } from '../exercises/ui';

export type HomeTab = 'course' | 'practice';

const TABS: { id: HomeTab; label: string; ar: string; route: string }[] = [
  { id: 'course', label: 'Course', ar: 'الدروس', route: '' },
  { id: 'practice', label: 'Practice', ar: 'تمرين', route: 'practice' },
];

/** The first part not yet finished, in course order. */
function nextUp(progress: Progress): { lessonId: string; title: string; part: PartId; partLabel: string } | null {
  for (const l of ALL_LESSONS) {
    const p = partsOf(l).find((x) => !progress[l.id]?.[x.id]);
    if (p) return { lessonId: l.id, title: l.title, part: p.id, partLabel: p.label };
  }
  return null;
}

export function Home({ go, tab, scope = 'all' }: { go: (route: string) => void; tab: HomeTab; scope?: string }) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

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
        <div className="brand">
          <span className="brand-ar" lang="ar">
            قلم
          </span>
          <span className="brand-en">Qalam</span>
        </div>
        <nav className="home-nav">
          <button type="button" className="btn btn-quiet" onClick={() => go('pen')}>
            {Icon.pen()} Pen check
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => go('settings')}>
            {Icon.gear()} Settings
          </button>
        </nav>
      </header>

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

      <section className="sheet" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'course' ? <CourseTab go={go} /> : <PracticeTab go={go} scope={scope} />}
      </section>
    </div>
  );
}

function CourseTab({ go }: { go: (route: string) => void }) {
  const progress = useProgress();
  const next = nextUp(progress);
  return (
    <>
      {next && (
        <div className="continue">
          <div className="continue-text">
            <span className="continue-label">{Object.keys(progress).length ? 'Pick up where you left off' : 'Start here'}</span>
            <span className="continue-what">
              <Mixed text={`${next.title}: ${next.partLabel}`} />
            </span>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => go(`course/${next.lessonId}/${next.part}`)}>
            {Object.keys(progress).length ? 'Continue' : 'Start'}
          </button>
        </div>
      )}
      <ReviewCard go={go} />

      {MODULES.map((m) => (
        <section key={m.id} className="module" aria-labelledby={`mod-${m.id}`}>
          <div className="module-head">
            <h2 id={`mod-${m.id}`}>
              Module {m.number}: {m.title}
            </h2>
            {m.follows && <p className="module-follows">{m.follows}</p>}
            <p className="module-summary">{m.summary}</p>
          </div>
          <ul className="set-list">
            {m.lessons.map((l) => {
              const ids = partsOf(l).map((p) => p.id);
              const n = partsDone(progress, l.id, ids);
              const all = n === ids.length;
              return (
                <li key={l.id}>
                  <button type="button" className="set-row lesson-row" onClick={() => go(`course/${l.id}`)}>
                    <span className={`lesson-num ${all ? 'is-done' : ''}`} aria-hidden="true">
                      {all ? Icon.check() : l.number}
                    </span>
                    <span className="set-text">
                      <span className="set-title">
                        <Mixed text={l.title} />
                      </span>
                      <span className="set-note">
                        {l.goal}{' '}
                        <span className={`lesson-progress ${all ? 'is-done' : ''}`}>
                          {all ? `All ${ids.length} parts done.` : n ? `${n} of ${ids.length} parts done.` : ''}
                        </span>
                      </span>
                    </span>
                    <span className="set-glyph" lang="ar" aria-hidden="true">
                      {l.titleAr}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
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

function PracticeTab({ go, scope }: { go: (route: string) => void; scope: string }) {
  const scopes = [{ id: 'all', label: 'Whole course' }, ...MODULES.map((m) => ({ id: m.id, label: m.title }))];
  const active = scopes.some((s) => s.id === scope) ? scope : 'all';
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
              aria-checked={active === s.id}
              className={`chip ${active === s.id ? 'is-on' : ''}`}
              onClick={() => go(s.id === 'all' ? 'practice' : `practice/${s.id}`)}
            >
              {s.label}
            </button>
          ))}
        </div>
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
              const n = drillPool(d.id, active).length;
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
