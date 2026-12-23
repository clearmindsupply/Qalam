import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { voicesFor } from '../audio/tts';
import { takeCelebrations } from '../course/celebrations';
import { answerKeep, hasNewWords, meterOf, NEW_EVERY, nextSlot, startKeep, type KeepSlot, type KeepState } from '../course/keep';
import { loadProgress } from '../course/progress';
import { loadReview, recordResult } from '../course/review';
import { grant } from '../course/rewards';
import { COMBO_XP, itemXp, loadStats, streakOf, updateKeep, wordCount } from '../course/stats';
import { dayKey } from '../course/today';
import { getSettings } from '../core/settings';
import { Drop, StatsBar, type DrawerEvent } from '../screens/StatsBar';
import { CompleteScreen } from './CompleteScreen';
import { passedWithPen } from './run';
import { NOTHING_ANSWERED } from './Runner';
import { IntroCard } from './IntroCard';
import type { Reward } from './tries';
import type { WriteExercise } from './types';
import { SpeakButton } from './ui';
import { WritingExercise } from './WritingExercise';
import { ComboChip } from './XpPop';

/**
 * Keep writing (gamify spec 6.3, 6.4): an endless session of pen items from course/keep.ts, played
 * with the same exercise screens and CheckBar as a lesson. Only the top bar differs: Finish, the
 * new-word meter, the run of right answers, and the session's XP. Nothing interrupts writing: the
 * streak shows as a toast, and level and badge overlays wait for the summary.
 */

const MILESTONES = [10, 25, 50, 100];
const SHOWN_MISSES = 8;

interface Toast {
  id: number;
  text: string;
  drop?: boolean;
}

interface Session {
  xp: number;
  /** Answers the learner gave (a check); a Skip is not one */
  answered: number;
  /** Items ended, skipped ones too: what "Right first try" is out of */
  ended: number;
  /** Items written with the pen and passed (TO-52 A): what "N written" counts */
  written: number;
  right: number;
  run: number;
  best: number;
  dayStart: number;
  /** Missed items, newest last, for "To practice again" */
  missed: WriteExercise[];
}

const dayXp = () => loadStats().days[dayKey()]?.xp ?? 0;

export function KeepRunner({ focus, onExit }: { focus?: string; onExit: () => void }) {
  const state = useRef<KeepState | null>(null);
  if (!state.current) {
    const stats = loadStats();
    state.current = startKeep({
      progress: loadProgress(),
      review: loadReview(),
      seen: stats.keep.seen,
      focus,
      day: dayKey(),
      sessions: stats.keep.sessions,
      hasVoice: voicesFor('ar').length > 0,
    });
  }
  const serve = () => {
    const slot = nextSlot(state.current!);
    if (slot.newKey) {
      const key = slot.newKey;
      updateKeep((k) => ({ ...k, seen: k.seen.includes(key) ? k.seen : [...k.seen, key] }));
    }
    return slot;
  };
  const [slot, setSlot] = useState<KeepSlot>(serve);
  const [step, setStep] = useState(0);
  const [summary, setSummary] = useState(false);
  const [session, setSession] = useState<Session>(() => ({
    xp: 0,
    answered: 0,
    ended: 0,
    written: 0,
    right: 0,
    run: 0,
    best: 0,
    dayStart: dayXp(),
    missed: [],
  }));
  const [toast, setToast] = useState<Toast | null>(null);
  const [gain, setGain] = useState<{ id: number; xp: number } | null>(null);
  const [comboOut, setComboOut] = useState(0);
  const [drawer, setDrawer] = useState<DrawerEvent | null>(null);
  const counted = useRef(false);
  const ids = useRef(0);
  /** The item whose first answer has been granted */
  const answeredKey = useRef<string | null>(null);

  // At 760 px and under a toast sits below the exercise's head, not over its title (IV&V UI F-4).
  const root = useRef<HTMLDivElement>(null);
  const [toastTop, setToastTop] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (!toast || !window.matchMedia?.('(max-width: 760px)').matches) return setToastTop(undefined);
    const head = root.current?.querySelector('.write-head, .intro-head, .ex-title');
    const box = root.current?.getBoundingClientRect();
    if (!head || !box) return setToastTop(undefined);
    setToastTop(head.getBoundingClientRect().bottom - box.top + 8);
  }, [toast]);

  // Toasts and the XP float go on their own after a moment.
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!gain) return;
    const t = setTimeout(() => setGain(null), 750);
    return () => clearTimeout(t);
  }, [gain]);
  useEffect(() => {
    if (!comboOut) return;
    const t = setTimeout(() => setComboOut(0), 220);
    return () => clearTimeout(t);
  }, [comboOut]);

  const ex = slot.items[step];
  const retry = slot.kind === 'retry';
  const itemKey = `${slot.index}-${step}`;

  const next = () => {
    if (step + 1 < slot.items.length) {
      setStep(step + 1);
      return;
    }
    setSlot(serve());
    setStep(0);
  };

  /**
   * The first answer's check (addendum 4.1, F-10): XP is granted now, not at Continue, so the
   * session counter, the result line and the goal drawer move at the check. Once per item.
   */
  const answerNow = (ok: boolean): Reward | null => {
    const cur = slot.items[step];
    if (cur.kind !== 'write' || answeredKey.current === itemKey) return null;
    answeredKey.current = itemKey;
    const first = ok && !retry;
    const run = first ? session.run + 1 : retry && ok ? session.run : 0;
    const bonus = first && run % 5 === 0 ? COMBO_XP : 0;
    const xp = first ? itemXp(cur) + bonus : 0;
    const firstAnswer = !counted.current;
    counted.current = true;
    updateKeep((k) => ({
      ...k,
      // Written with the pen and passed (TO-52 A); a skip or a miss is not a written item.
      items: k.items + (ok ? 1 : 0),
      right: k.right + (first ? 1 : 0),
      sentences: k.sentences + (ok && wordCount(cur.text) >= 2 ? 1 : 0),
      words: k.words + (ok && slot.kind === 'recall' ? 1 : 0),
      sessions: k.sessions + (firstAnswer ? 1 : 0),
      bestCombo: Math.max(k.bestCombo, run),
    }));
    const g = grant(xp, { items: 1, pen: ok ? 1 : 0 });
    if (g.dayAfter > g.dayBefore) setDrawer({ before: g.dayBefore, after: g.dayAfter, goal: g.goal, at: Date.now() });
    // The streak moment is a toast here (spec 5.4); overlays wait for the summary.
    if (takeCelebrations('streak').length > 0)
      setToast({ id: ++ids.current, text: `${streakOf(loadStats().days, dayKey()).current} day streak`, drop: true });
    if (xp) setGain({ id: ++ids.current, xp });
    if (!first && session.run >= 3 && !(retry && ok)) setComboOut(session.run);
    setSession((p) => ({ ...p, xp: p.xp + xp, right: p.right + (first ? 1 : 0), run, best: Math.max(p.best, run) }));
    if (!first) return null;
    // The session counter's float is the pop here; the result line says what it earned.
    const note = ` +${itemXp(cur)} XP${bonus ? ` ${run} in a row, ${COMBO_XP} bonus XP` : ''}`;
    return { xp, combo: run, note, pop: false, goalMet: g.goalMet };
  };

  /** The exercise reports an answer the learner gave. */
  const given = (ok: boolean): Reward | null => {
    setSession((p) => ({ ...p, answered: p.answered + 1 }));
    return answerNow(ok);
  };

  const onDone = (ok: boolean) => {
    const cur = slot.items[step];
    if (cur.kind !== 'write') return next();
    // An item ended without an answer (Skip) is a miss, granted as one.
    if (answeredKey.current !== itemKey) answerNow(false);
    const s = state.current!;
    answerKeep(s, slot, cur, ok);
    // Only an item written with the pen and passed is written (cold run TO-51 item 1, TO-52 A).
    const written = session.written + (passedWithPen(cur, ok) ? 1 : 0);
    if (!retry) recordResult(cur, ok);
    if (written > session.written && MILESTONES.includes(written)) setToast({ id: ++ids.current, text: `${written} written` });
    setSession((p) => ({
      ...p,
      ended: p.ended + 1,
      written,
      missed: ok ? p.missed : [...p.missed.filter((m) => m.text !== cur.text), cur],
    }));
    next();
  };

  if (summary) {
    const toPractice = session.missed.slice(-SHOWN_MISSES).reverse();
    return (
      <div className="runner keep">
        <header className="runner-top keep-top">
          <span className="tool-grow" />
          <StatsBar mode="compact" className="keep-stats" />
        </header>
        <CompleteScreen
          title={`Keep writing: ${session.written} written`}
          perfect={session.ended > 0 && session.right === session.ended}
          praise={session.answered > 0}
          note={session.answered === 0 && session.ended > 0 ? NOTHING_ANSWERED : undefined}
          tiles={[
            { kind: 'xp', label: 'XP earned', value: session.xp, format: (n) => `+${n}` },
            ...(session.ended
              ? [
                  {
                    kind: 'first' as const,
                    label: 'Right first try',
                    value: Math.round((100 * session.right) / session.ended),
                    format: (n: number) => `${n}%`,
                  },
                ]
              : []),
            { kind: 'run', label: 'Best run', value: session.best, format: String },
          ]}
          goal={{ before: session.dayStart, after: dayXp(), goal: getSettings().dailyGoal }}
          extra={
            toPractice.length > 0 && (
              <section className="keep-missed" aria-labelledby="keep-missed-h">
                <h3 id="keep-missed-h">To practice again</h3>
                <ul>
                  {toPractice.map((m) => (
                    <li key={m.text}>
                      <span className="keep-missed-ar" lang="ar" dir="rtl">
                        {m.text}
                      </span>
                      <span className="keep-missed-en">{m.en}</span>
                      <SpeakButton text={m.text} vocalized={m.say} label={`Hear ${m.en ?? 'it'}`} />
                    </li>
                  ))}
                </ul>
              </section>
            )
          }
          secondary={{ label: 'Done', run: onExit }}
          primary={{ label: 'Keep going', run: () => setSummary(false) }}
        />
      </div>
    );
  }

  const s = state.current;
  const filled = meterOf(s);
  const left = NEW_EVERY - 1 - filled;
  const meterText = left <= 0 ? 'New word next' : `New word in ${left}`;
  return (
    <div className="runner keep" ref={root}>
      <header className="runner-top keep-top">
        <button type="button" className="btn btn-quiet keep-finish" onClick={() => setSummary(true)}>
          Finish
        </button>
        {hasNewWords(s) || slot.kind === 'new' ? (
          <span className="keep-meter" role="img" aria-label={meterText}>
            <span className="keep-meter-marks" aria-hidden="true">
              {Array.from({ length: NEW_EVERY - 1 }, (_, i) => (
                <i key={i} className={i < filled ? 'is-on' : ''} />
              ))}
            </span>
            <span className="keep-meter-text" aria-hidden="true">
              {meterText}
            </span>
          </span>
        ) : null}
        <span className="tool-grow" />
        {session.run >= 3 ? (
          <ComboChip key={session.run} n={session.run} />
        ) : comboOut ? (
          <span className="combo is-out" aria-hidden="true">
            {comboOut} in a row
          </span>
        ) : null}
        <span className="keep-xp">
          +{session.xp}
          <span className="keep-xp-unit"> XP</span>
          {gain && (
            <span key={gain.id} className="xp-float" aria-hidden="true">
              +{gain.xp}
            </span>
          )}
        </span>
        <StatsBar mode="compact" className="keep-stats" drawer={drawer} />
      </header>
      {toast && (
        <div key={toast.id} className="toast" role="status" style={toastTop !== undefined ? { top: toastTop } : undefined}>
          {toast.drop && <Drop counted size={20} />}
          {toast.text}
        </div>
      )}
      <main className="runner-main" key={`${slot.index}-${step}`} data-kind={slot.kind} data-text={slot.text} data-index={slot.index}>
        {retry && <p className="retry-note">Another try at one you missed.</p>}
        {ex.kind === 'intro' ? (
          <IntroCard ex={ex} index={1} count={1} next="write" title="New word" onDone={onDone} />
        ) : ex.kind === 'write' ? (
          <WritingExercise ex={ex} onDone={onDone} onAnswer={given} />
        ) : null}
      </main>
    </div>
  );
}
