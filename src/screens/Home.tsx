import { SAMPLE_SETS } from '../content/sample';
import { MODULES } from '../course';
import { partsDone, useProgress } from '../course/progress';
import { PARTS } from '../course/types';
import { Icon } from '../exercises/ui';

const GLYPH: Record<string, string> = {
  trace: 'ب',
  copy: 'باب',
  recall: 'ت',
  wordbank: 'أنا',
  match: 'ج',
  build: 'كتاب',
  mixed: 'قلم',
};

const NOTE: Record<string, string> = {
  trace: 'Follow the faint model with the pen.',
  copy: 'Look at the model, then write it on the line.',
  recall: 'Hear or read the prompt, then write it with no model.',
  wordbank: 'Tap or drag word tiles into order.',
  match: 'Pair letters with sounds and words with meanings.',
  build: 'Drag letters into place and watch them join.',
  mixed: 'One of each, the way a real lesson will flow.',
};

export function Home({ go }: { go: (route: string) => void }) {
  const progress = useProgress();
  const groups = [
    { label: 'Writing', ids: ['trace', 'copy', 'recall'] },
    { label: 'Free writing', ids: ['free'] },
    { label: 'Arranging', ids: ['wordbank', 'match', 'build'] },
    { label: 'Together', ids: ['mixed'] },
  ];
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

      {MODULES.map((m) => (
        <section key={m.id} className="home-group module" aria-labelledby={`mod-${m.id}`}>
          <h2 id={`mod-${m.id}`}>
            Module {m.number}: {m.title}
          </h2>
          <p className="module-summary">{m.summary}</p>
          <ul className="set-list">
            {m.lessons.map((l) => {
              const n = partsDone(progress, l.id);
              return (
                <li key={l.id}>
                  <button type="button" className="set-row lesson-row" onClick={() => go(`course/${l.id}`)}>
                    <span className="lesson-num" aria-hidden="true">
                      {l.number}
                    </span>
                    <span className="set-text">
                      <span className="set-title">{l.title}</span>
                      <span className="set-note">
                        {l.goal}{' '}
                        <span className={`lesson-progress ${n === PARTS.length ? 'is-done' : ''}`}>
                          {n === PARTS.length ? 'All four parts done.' : n ? `${n} of ${PARTS.length} parts done.` : ''}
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

      <h2 className="home-section">Practice the mechanics</h2>
      <p className="home-intro">Sample letters and words for trying each kind of exercise on its own.</p>

      {groups.map((g) => (
        <section key={g.label} className="home-group" aria-labelledby={`g-${g.label}`}>
          <h2 id={`g-${g.label}`}>{g.label}</h2>
          <ul className="set-list">
            {g.ids.map((id) => {
              if (id === 'free')
                return (
                  <li key={id}>
                    <button type="button" className="set-row" onClick={() => go('free')}>
                      <span className="set-text">
                        <span className="set-title">Free write with Claude</span>
                        <span className="set-note">
                          Write anything. Claude reads it, corrects it, marks each mistake, and keeps track of what you repeat.
                        </span>
                      </span>
                      <span className="set-glyph" lang="ar" aria-hidden="true">
                        اكتب
                      </span>
                    </button>
                  </li>
                );
              const s = SAMPLE_SETS.find((x) => x.id === id)!;
              return (
                <li key={id}>
                  <button type="button" className="set-row" onClick={() => go(`run/${id}`)}>
                    <span className="set-text">
                      <span className="set-title">{s.title}</span>
                      <span className="set-note">
                        {NOTE[id]} {s.exercises.length} items.
                      </span>
                    </span>
                    <span className="set-glyph" lang="ar" aria-hidden="true">
                      {GLYPH[id]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
