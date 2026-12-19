import { useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice } from '../audio/speech';
import { shuffle } from '../core/geom';
import { reducedMotion } from '../core/motion';
import { useDragEngine } from '../dnd/useDragEngine';
import { useFlip } from '../dnd/useFlip';
import { arabic as script } from '../script/arabic';
import { explain, explainText } from './explain';
import { ExplainSlip } from './ExplainSlip';
import { useLater } from './later';
import { answer, canRetry, reported, retry, showAnswer, showsAnswerRow, startTries, type Reward, type Tries } from './tries';
import type { BuildExercise } from './types';
import { CheckBar, SpeakButton, type BarAction } from './ui';
import { RetryBanner, rewardWords, XpPop } from './XpPop';

const EMPTY = '◌'; // dotted circle: also breaks joining, so placed runs show their joined shapes

/**
 * Assemble a word from separate letter tiles. Slots run right to left, and the line above
 * shows the letters as they actually join, so the learner sees each letter change shape.
 * A wrong first build explains itself and offers one retry that earns nothing (gamify addendum 3);
 * the item reports its first check, so a build fixed by Try again counts as a miss (R-52).
 */
export function LetterBuilder({
  ex,
  onDone,
  onAnswer,
}: {
  ex: BuildExercise;
  onDone: (ok: boolean) => void;
  /** Called once, at the first answer: returns what it earned */
  onAnswer?: (ok: boolean) => Reward | null;
}) {
  const letters = useMemo(() => Array.from(ex.word), [ex]);
  const all = useMemo(() => [...letters, ...ex.extra].map((ch, i) => ({ id: `l${i}`, ch })), [ex, letters]);
  const [tiles, setTiles] = useState(() => shuffle(all));
  const byId = useMemo(() => new Map(all.map((t) => [t.id, t])), [all]);
  const [slots, setSlots] = useState<(string | null)[]>(() => letters.map(() => null));
  const [hover, setHover] = useState<number | null>(null);
  const [tries, setTries] = useState<Tries>(startTries);
  /** The slot letters checked, for the explanation */
  const [given, setGiven] = useState<(string | null)[]>([]);
  const [reward, setReward] = useState<Reward | null>(null);
  const [pop, setPop] = useState(false);
  const [retried, setRetried] = useState(false);
  const later = useLater();
  const root = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const flip = useFlip(root);
  const phase = tries.phase;
  const idle = phase === 'answering';
  const w1 = phase === 'wrong' && canRetry(tries);
  const shownAnswer = phase === 'wrong' && tries.shown;
  const w2 = phase === 'wrong' && !w1 && !shownAnswer;

  const place = (id: string, k: number) => {
    sayChoice(byId.get(id)!.ch);
    setSlots((s) => {
      const next = s.slice();
      const from = next.indexOf(id);
      if (from >= 0) next[from] = next[k]; // swap when moving between slots
      next[k] = id;
      return next;
    });
  };

  const dnd = useDragEngine({
    disabled: !idle,
    onTap: (id) => {
      const k = slots.indexOf(id);
      if (k >= 0) setSlots((s) => s.map((x) => (x === id ? null : x)));
      else {
        const free = slots.indexOf(null);
        if (free < 0) return;
        place(id, free);
      }
      sfx('pop');
    },
    onHover: (e) => {
      const k = e.zone?.startsWith('slot-') ? Number(e.zone.slice(5)) : null;
      setHover((h) => (h === k ? h : k));
    },
    onDrop: (e) => {
      flip.setOrigin(e.id, e.rect);
      setHover(null);
      if (e.zone?.startsWith('slot-')) {
        place(e.id, Number(e.zone.slice(5)));
        sfx('pop');
      } else setSlots((s) => s.map((x) => (x === e.id ? null : x)));
    },
    onCancel: () => setHover(null),
  });

  const filled = slots.every(Boolean);
  const preview = slots.map((id) => (id ? byId.get(id)!.ch : EMPTY)).join('');

  const check = () => {
    if (!idle) return;
    const ok = filled && slots.map((id) => byId.get(id!)!.ch).join('') === ex.word;
    setGiven(slots.map((id) => (id ? byId.get(id)!.ch : null)));
    setTries(answer(tries, ok));
    sfx(ok ? 'good' : 'bad');
    if (tries.n === 0) {
      const r = onAnswer?.(ok) ?? null;
      setReward(r);
      if (ok && r && r.xp > 0 && r.pop !== false) setPop(true);
    }
    later(() => sayChoice(ex.word, ex.say), 400);
  };

  const finish = () => onDone(reported(tries));
  const tryAgain = () => {
    setTries((t) => retry(t));
    setSlots(letters.map(() => null));
    setTiles((t) => shuffle(t));
    setRetried(true);
    setTimeout(() => root.current?.querySelector<HTMLElement>('.bank button.tile')?.focus(), 0);
  };
  /** Show answer: the slots take the word's letters, in order. */
  const show = () => {
    const used = new Set<string>();
    setSlots(
      letters.map((ch) => {
        const t = all.find((x) => !used.has(x.id) && x.ch === ch);
        if (!t) return null;
        used.add(t.id);
        return t.id;
      }),
    );
    setTries((t) => showAnswer(t));
    later(() => sayChoice(ex.word, ex.say), 300);
  };

  const actions: BarAction[] = w1
    ? [
        { label: 'Continue', run: finish, kind: 'secondary' },
        { label: 'Try again', run: tryAgain, kind: 'primary' },
      ]
    : w2
      ? [
          { label: 'Show answer', run: show, kind: 'secondary' },
          { label: 'Continue', run: finish, kind: 'primary' },
        ]
      : [{ label: 'Continue', run: finish, kind: 'primary' }];

  useEffect(() => {
    if (w1 || shownAnswer) lineRef.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'instant' : 'auto' });
  }, [w1, shownAnswer]);

  const rows = useMemo(() => (phase === 'wrong' ? explain(ex, { kind: 'build', letters: given }, script) : []), [ex, phase, given]);
  const shownRows = rows.filter((r) => r.mark !== 'answer' || showsAnswerRow(tries));

  const tile = (id: string, inSlot = false) => (
    <button
      key={id}
      type="button"
      className={`tile tile-ar tile-letter ${inSlot && shownAnswer ? 'is-shown' : ''}`}
      lang="ar"
      data-flip={id}
      aria-disabled={!idle || undefined}
      {...dnd.bind(id)}
    >
      {byId.get(id)!.ch}
    </button>
  );

  return (
    <div className="ex ex-build" ref={root}>
      <div className={`ex-body ${idle ? '' : 'is-result'}`}>
        {retried && <RetryBanner />}
        <h2 className="ex-title">Build the word for “{ex.gloss}”</h2>
        <p className="ex-sub">Letters change shape when they join. The line shows the word as it is written.</p>

        <div className="build-preview" ref={lineRef}>
          <SpeakButton text={ex.word} vocalized={ex.say} label="Hear the word" />
          <div className="build-line" lang="ar" dir="rtl" aria-live="polite" aria-label="Joined word">
            {preview}
          </div>
        </div>

        <div className="slots" dir="rtl">
          {slots.map((id, k) => (
            <div key={k} className={`slot ${hover === k ? 'is-target' : ''}`} {...dnd.zone(`slot-${k}`)} aria-label={`Position ${k + 1}`}>
              {id && dnd.dragging !== id ? tile(id, true) : null}
            </div>
          ))}
        </div>

        <div className="bank" dir="rtl" aria-label="Letters">
          {tiles.map((t) =>
            slots.includes(t.id) || dnd.dragging === t.id ? (
              <span key={t.id} className="tile tile-ar tile-letter tile-slot" aria-hidden="true">
                {t.ch}
              </span>
            ) : (
              tile(t.id)
            ),
          )}
        </div>
        {pop && reward && <XpPop reward={reward} at={{ kind: 'corner', el: lineRef.current }} onGone={() => setPop(false)} />}
      </div>

      <CheckBar
        state={idle ? 'idle' : phase === 'right' ? 'correct' : 'wrong'}
        canCheck={filled}
        onCheck={check}
        onSkip={() => onDone(false)}
        onContinue={finish}
        actions={actions}
        title={phase === 'right' ? (tries.n === 1 ? 'Correct' : 'Right on the retry') : 'Not quite'}
        detail={
          phase === 'wrong' ? (
            shownRows.length ? undefined : (
              <>
                The word is{' '}
                <span className="ar" lang="ar">
                  {ex.word}
                </span>
                . Start from the right.
              </>
            )
          ) : (
            <>
              <span className="ar" lang="ar">
                {ex.word}
              </span>{' '}
              means {ex.gloss}.{tries.n === 1 ? <span className="sr-only"> {rewardWords(reward)}</span> : ' Retries earn no XP.'}
            </>
          )
        }
        explain={phase === 'wrong' ? <ExplainSlip rows={shownRows} note={w1} /> : undefined}
        actionsNote={w1 ? 'Retries earn no XP.' : undefined}
        liveText={
          phase === 'wrong'
            ? `Not quite. ${explainText(shownRows)}${w1 ? ' Retries earn no XP. Try again, or continue.' : w2 ? ' Show answer, or continue.' : ''}`
            : undefined
        }
      />
    </div>
  );
}
