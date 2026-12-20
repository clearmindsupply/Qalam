import { useEffect, useRef, useState } from 'react';
import { sayNow } from '../audio/speech';
import { speakAsync, stopSpeaking, useVoices } from '../audio/tts';
import { findLesson, partsOf, taughtWords, unitLabelOf } from '../course';
import { lessonLine } from '../course/compose';
import { countText, partCount, partNote } from '../course/notes';
import { useProgress } from '../course/progress';
import { entry, written } from '../course/vocab';
import { StatsBar } from './StatsBar';
import { Icon, Mixed } from '../exercises/ui';

/**
 * A lesson's start page: the conversation it teaches, the new words, and its parts (New words
 * first, then Write, Drag and drop, Listen and write, All together, and Write about it).
 */
export function LessonOverview({ lessonId, go }: { lessonId: string; go: (route: string) => void }) {
  const found = findLesson(lessonId);
  const progress = useProgress();
  const voices = useVoices('ar');
  const [showTr, setShowTr] = useState(true);
  const [showEn, setShowEn] = useState(true);
  const [playing, setPlaying] = useState<number | null>(null);
  const run = useRef(0);

  const stop = () => {
    run.current++;
    stopSpeaking();
    setPlaying(null);
  };
  useEffect(
    () => () => {
      run.current++;
      stopSpeaking();
    },
    [],
  );

  if (!found) {
    return (
      <div className="lesson">
        <p>That lesson does not exist.</p>
        <button type="button" className="btn btn-secondary" onClick={() => go('')}>
          Back to the course
        </button>
      </div>
    );
  }
  const { module, lesson } = found;
  const done = progress[lesson.id] ?? {};
  const noVoice = voices.length === 0;

  const playAll = async () => {
    stop();
    const token = ++run.current;
    for (let i = 0; i < lesson.dialogue.length; i++) {
      if (run.current !== token) return;
      setPlaying(i);
      const line = lesson.dialogue[i];
      await speakAsync(line.voc, 'ar', { gender: line.gender });
      await new Promise((r) => setTimeout(r, 450));
    }
    if (run.current === token) setPlaying(null);
  };

  const playLine = (i: number) => {
    stop();
    const line = lesson.dialogue[i];
    sayNow(line.voc, line.voc, { gender: line.gender });
  };

  const index = module.lessons.indexOf(lesson);
  const nextLesson = module.lessons[index + 1];
  // What the module calls a lesson, from its own data: "unit" in Alif Baa, "chapter" in Al-Kitaab Part One (40B-14).
  const unit = unitLabelOf(module).toLowerCase();
  // Only the words this lesson's New words parts teach; none, and the section is left out (40A-14).
  const words = taughtWords(lesson);

  return (
    <div className="lesson">
      <header className="lesson-top">
        <button type="button" className="btn btn-quiet" onClick={() => go('')}>
          {Icon.close()} Course
        </button>
        <span className="lesson-where">
          Module {module.number}, {unit} {lesson.number} of {module.lessons.length}
        </span>
        <StatsBar mode="auto" />
      </header>

      <div className="lesson-head">
        <div>
          <h1 className="lesson-title">
            <Mixed text={lesson.title} />
          </h1>
          <p className="lesson-goal">
            <Mixed text={lessonLine(lesson)} />
          </p>
        </div>
        <p className="lesson-title-ar" lang="ar" dir="rtl">
          {lesson.titleAr}
        </p>
      </div>

      <section className="lesson-sec" aria-labelledby="conv-h">
        <div className="sec-head">
          <h2 id="conv-h">Conversation</h2>
          <div className="sec-tools">
            <button type="button" className={`chip ${showTr ? 'is-on' : ''}`} aria-pressed={showTr} onClick={() => setShowTr((v) => !v)}>
              Transliteration
            </button>
            <button type="button" className={`chip ${showEn ? 'is-on' : ''}`} aria-pressed={showEn} onClick={() => setShowEn((v) => !v)}>
              English
            </button>
            {playing === null ? (
              <button type="button" className="btn btn-secondary play-all" onClick={() => void playAll()} disabled={noVoice}>
                {Icon.play()} Play conversation
              </button>
            ) : (
              <button type="button" className="btn btn-secondary play-all" onClick={stop}>
                Stop
              </button>
            )}
          </div>
        </div>
        {noVoice && <p className="voice-note">No Arabic voice found on this device. Settings lists the voices Edge can use.</p>}
        <ol className="dialogue">
          {lesson.dialogue.map((line, i) => (
            <li key={i} className={`line line-${line.gender} ${playing === i ? 'is-playing' : ''}`}>
              <span className="line-who">{line.speaker}</span>
              <div className="line-body">
                <p className="line-ar" lang="ar" dir="rtl">
                  {line.voc}
                </p>
                {showTr && <p className="line-tr">{line.tr}</p>}
                {showEn && <p className="line-en">{line.en}</p>}
              </div>
              <button
                type="button"
                className="icon-btn speak"
                onClick={() => playLine(i)}
                disabled={noVoice}
                aria-label={`Play line ${i + 1}, ${line.speaker}`}
              >
                {Icon.speaker()}
              </button>
            </li>
          ))}
        </ol>
      </section>

      {words.length > 0 && (
        <section className="lesson-sec" aria-labelledby="words-h">
          <div className="sec-head">
            <h2 id="words-h">New words</h2>
          </div>
          <ul className="words">
            {words.map((key) => {
              const e = entry(key);
              return (
                <li key={key} className="word">
                  <button
                    type="button"
                    className="word-btn"
                    onClick={() => sayNow(written(key), e.voc)}
                    disabled={noVoice}
                    aria-label={`Hear ${e.tr}, ${e.en}`}
                  >
                    <span className="word-ar" lang="ar" dir="rtl">
                      {e.voc}
                    </span>
                    <span className="word-tr">{e.tr}</span>
                    <span className="word-en">{e.en}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="lesson-sec" aria-labelledby="parts-h">
        <div className="sec-head">
          <h2 id="parts-h">Practice</h2>
        </div>
        <ol className="parts">
          {partsOf(lesson).map((p) => {
            const r = done[p.id];
            // Write about it is marked by the learner, sentence by sentence; every other part counts its items.
            const compose = p.id === 'compose';
            // What this part does (40A-14), and its items counted as the item counter in the part counts
            // them, word cards included; "to answer" is the total of "Best: N of M".
            const note = partNote(lesson, p.id);
            const status = !r
              ? 'Not started'
              : compose
                ? `Wrote ${r.best} of ${r.total} sentences`
                : `Best: ${r.best} of ${r.total} first try`;
            return (
              <li key={p.id}>
                <button type="button" className={`part-row ${r ? 'is-done' : ''}`} onClick={() => go(`course/${lesson.id}/${p.id}`)}>
                  <span className="part-mark" aria-hidden="true">
                    {r ? Icon.check() : null}
                  </span>
                  <span className="set-text">
                    <span className="set-title">{p.label}</span>
                    <span className="set-note">
                      <Mixed text={compose ? note : `${note} ${countText(partCount(lesson, p.id))}`} />
                    </span>
                  </span>
                  <span className="part-status">{status}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {nextLesson && (
        <footer className="lesson-foot">
          <button type="button" className="btn btn-quiet" onClick={() => go(`course/${nextLesson.id}`)}>
            Next: {unit} {nextLesson.number}, <Mixed text={nextLesson.title} />
          </button>
        </footer>
      )}
    </div>
  );
}
