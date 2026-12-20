import { useRef, useState } from 'react';
import { MODELS, useClaude } from '../ai/claude';
import { sayNow } from '../audio/speech';
import { findLesson, nextAfter, partLabel, partTitle, unitLabelOf } from '../course';
import { getSettings } from '../core/settings';
import { recordPart } from '../course/progress';
import { rewardCompose } from '../course/rewards';
import { CompleteScreen, formatTime } from '../exercises/CompleteScreen';
import { markJustDone } from './path';
import type { ComposeExercise } from '../exercises/types';
import { Icon, Mixed } from '../exercises/ui';
import { InkPad, type InkPadHandle } from '../ink/InkPad';
import { StatsBar } from './StatsBar';
import { ErrorPanel, LoadingPanel, PageTools, ReviewPanel, useClaudeCheck, useRuledPage } from './writingPage';

type Mark = 'yes' | 'no';

/**
 * Write about it: the last part of a conversation lesson. The learner writes 3 or 4 sentences of
 * their own on the ruled free-write page, guided by cues from the lesson. With a Claude key,
 * Claude reads and corrects the page, as in Free write. Then, key or not, the lesson's own
 * sentence for each cue is shown and the learner marks each one "I wrote this" or "Not yet".
 * The part is recorded as done with that count; nothing goes to review.
 */
export function Compose({ lessonId, go }: { lessonId: string; go: (route: string) => void }) {
  const [round, setRound] = useState(0);
  /** What the finished round earned, for the complete screen */
  const [done, setDone] = useState<{ wrote: number; xp: number; before: number; after: number; ms: number } | null>(null);
  const started = useRef(Date.now());
  const found = findLesson(lessonId);
  const task = found?.lesson.parts.compose?.[0];
  if (!found || task?.kind !== 'compose') return null;
  const { lesson } = found;
  const back = () => go(`course/${lessonId}`);
  const title = partTitle(lesson, 'compose');

  if (done !== null) {
    const next = nextAfter(lessonId, 'compose');
    const nextModule = next ? findLesson(next.lessonId)?.module : undefined;
    return (
      <div className="runner compose">
        <header className="runner-top">
          <button type="button" className="icon-btn" onClick={back} aria-label="Close lesson">
            {Icon.close()}
          </button>
          <span className="tool-grow" />
          <StatsBar mode="compact" />
        </header>
        <CompleteScreen
          title={`${title} complete`}
          perfect={done.wrote === task.cues.length}
          tiles={[
            { kind: 'xp', label: 'XP earned', value: done.xp, format: (n) => `+${n}` },
            { kind: 'count', label: 'Sentences', value: done.wrote, format: String },
            { kind: 'time', label: 'Time', value: done.ms, format: formatTime },
          ]}
          note={`You wrote ${done.wrote} of the lesson's ${task.cues.length} sentences.`}
          goal={{ before: done.before, after: done.after, goal: getSettings().dailyGoal }}
          back={{ label: 'Back to lesson', run: back }}
          again={{
            label: 'Write again',
            run: () => {
              setDone(null);
              started.current = Date.now();
              setRound((r) => r + 1);
            },
          }}
          primary={
            next
              ? {
                  // "Next chapter" in Al-Kitaab Part One: the next lesson named as its module names it (40B-14).
                  label:
                    next.lessonId === lessonId
                      ? `Next: ${partLabel(lesson, next.part)}`
                      : `Next ${nextModule ? unitLabelOf(nextModule).toLowerCase() : 'lesson'}`,
                  run: () => go(next.lessonId === lessonId ? `course/${lessonId}/${next.part}` : `course/${next.lessonId}`),
                }
              : { label: 'Continue', run: back }
          }
        />
      </div>
    );
  }

  return (
    <ComposePage
      key={round}
      task={task}
      onExit={back}
      go={go}
      onFinish={(n) => {
        recordPart(lessonId, 'compose', n, task.cues.length);
        markJustDone(lessonId, 'compose');
        // Write about it: +5, plus 3 for each sentence marked "I wrote this" (gamify spec 3.1).
        const { xp, grant } = rewardCompose(n);
        setDone({ wrote: n, xp, before: grant.dayBefore, after: grant.dayAfter, ms: Date.now() - started.current });
      }}
    />
  );
}

function ComposePage({
  task,
  onExit,
  go,
  onFinish,
}: {
  task: ComposeExercise;
  onExit: () => void;
  go: (route: string) => void;
  onFinish: (wrote: number) => void;
}) {
  const claude = useClaude();
  const pad = useRef<InkPadHandle>(null);
  const { baselines, drawBackground } = useRuledPage();
  const review = useClaudeCheck(pad, baselines);
  const [hasInk, setHasInk] = useState(false);
  const [tool, setTool] = useState<'ink' | 'erase'>('ink');
  const [compared, setCompared] = useState(false);
  const [marks, setMarks] = useState<(Mark | undefined)[]>(() => task.cues.map(() => undefined));
  const hasKey = !!claude.apiKey.trim();
  const modelLabel = MODELS.find((m) => m.id === claude.model)?.label ?? claude.model;
  const { phase, out } = review;

  // Claude is told the task, so it can tell what the learner meant from a slip of the pen.
  const intended = `My answer to this task. ${task.prompt} Cues: ${task.cues.map((c) => c.cue).join(' ')}`;
  // Not awaited: useClaudeCheck shows its own errors.
  const check = () => void review.check(intended);
  const showCompare = compared || (hasKey && phase === 'done' && !!out);

  const compare = (
    <section className="fw-block compose-compare" aria-labelledby="compose-compare-h">
      <h3 id="compose-compare-h">Compare with the lesson</h3>
      <p className="fw-muted">This is how the lesson says each one. Mark each one you wrote, in your own words or the lesson's.</p>
      <ol className="compose-models">
        {task.cues.map((c, i) => (
          <li key={i} className="compose-model">
            <span className="compose-model-cue">
              <Mixed text={c.cue} />
            </span>
            <div className="compose-model-ar">
              <p className="fw-ar" lang="ar" dir="rtl">
                {c.say ?? c.ar}
              </p>
              <button type="button" className="icon-btn" onClick={() => sayNow(c.ar, c.say)} aria-label={`Hear sentence ${i + 1}`}>
                {Icon.speaker()}
              </button>
            </div>
            <p className="compose-model-en">{c.en}</p>
            <div className="seg" role="radiogroup" aria-label={`Sentence ${i + 1}: did you write it?`}>
              {(['yes', 'no'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={marks[i] === m}
                  className={marks[i] === m ? 'is-on' : ''}
                  onClick={() => setMarks((all) => all.map((x, j) => (j === i ? m : x)))}
                >
                  {m === 'yes' ? 'I wrote this' : 'Not yet'}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="btn btn-primary"
        disabled={marks.some((m) => !m)}
        onClick={() => onFinish(marks.filter((m) => m === 'yes').length)}
      >
        Finish
      </button>
    </section>
  );

  let panel: React.ReactNode;
  if (phase === 'loading') panel = <LoadingPanel onStop={review.stop} />;
  else if (phase === 'error')
    panel = (
      <>
        <ErrorPanel error={review.error} onRetry={check} retryDisabled={!hasInk} onSettings={() => go('settings')} />
        {compared ? (
          compare
        ) : (
          <button type="button" className="btn btn-quiet" onClick={() => setCompared(true)}>
            Compare with the lesson instead
          </button>
        )}
      </>
    );
  else if (hasKey && phase === 'done' && out)
    panel = (
      <>
        <ReviewPanel out={out} stale={review.stale} active={review.active} setActive={review.setActive} modelLabel={modelLabel} />
        {compare}
      </>
    );
  else if (showCompare) panel = compare;
  else
    panel = (
      <section className="fw-block">
        <h3>Write about it</h3>
        {hasKey ? (
          <p>
            Write your sentences on the page, then tap Check with Claude. Claude reads them, corrects them, and marks each mistake. Then you
            compare them with the lesson's sentences.
          </p>
        ) : (
          <p>
            Write your sentences on the page, then tap Done to compare them with the lesson's sentences. With a Claude API key in Settings,
            Claude also reads and corrects your page.
          </p>
        )}
      </section>
    );

  return (
    <div className="free compose">
      <header className="runner-top">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Close lesson">
          {Icon.close()}
        </button>
        <h1 className="lab-title">Write about it</h1>
        <span className="tool-grow" />
        {hasKey && <span className="fw-model">{modelLabel}</span>}
        <StatsBar mode="compact" />
      </header>
      <div className="free-body">
        <section className="free-main">
          <div className="compose-task">
            <p className="compose-prompt">
              <Mixed text={task.prompt} />
            </p>
            <ul className="compose-cues">
              {task.cues.map((c, i) => (
                <li key={i}>
                  <Mixed text={c.cue} />
                </li>
              ))}
            </ul>
          </div>
          <InkPad
            ref={pad}
            className="pad free-pad"
            drawBackground={drawBackground}
            onChange={(s) => setHasInk(s.length > 0)}
            onStrokeStart={review.markStale}
            tool={tool}
            label="Writing page"
          />
          <PageTools pad={pad} tool={tool} setTool={setTool} hasInk={hasInk} onClear={review.markStale}>
            {hasKey ? (
              <button type="button" className="btn btn-primary" onClick={check} disabled={!hasInk || phase === 'loading'}>
                {phase === 'loading' ? 'Checking…' : 'Check with Claude'}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setCompared(true)} disabled={!hasInk}>
                Done
              </button>
            )}
          </PageTools>
        </section>
        <aside className="free-side" aria-live="polite">
          {panel}
        </aside>
      </div>
    </div>
  );
}
