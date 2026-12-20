import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { sfx } from '../audio/sfx';
import { afterClosing, sayChoice, sayNow, stopItemSpeech } from '../audio/speech';
import { useVoices } from '../audio/tts';
import { reducedMotion } from '../core/motion';
import { arabic as script } from '../script/arabic';
import { explain, explainText } from './explain';
import { ExplainSlip } from './ExplainSlip';
import { answer, canRetry, reported, retry, rotate, showAnswer, showsAnswerRow, startTries, type Reward, type Tries } from './tries';
import type { ChooseExercise as Choose, ChooseVariant } from './types';
import { CheckBar, Icon, SpeakButton, type BarAction } from './ui';
import { RetryBanner, rewardWords, XpPop } from './XpPop';

/**
 * Pick one of four: the meaning of an Arabic word, the Arabic for a meaning, or the word you
 * heard. Graded through the CheckBar. A wrong first answer explains both the answer and the pick,
 * and offers one retry that earns nothing (gamify addendum 3); the options come back rotated.
 * Keyboard: arrows move and select, 1 to 4 select, Enter selects, then checks, then continues.
 */
export function ChooseExercise({
  ex,
  onDone,
  onAnswer,
}: {
  ex: Choose;
  onDone: (ok: boolean) => void;
  /** Called once, at the first answer: returns what it earned */
  onAnswer?: (ok: boolean) => Reward | null;
}) {
  const voices = useVoices('ar');
  // With no Arabic voice a hearing item cannot be heard, so it is asked by its meaning instead.
  const asked: ChooseVariant = ex.variant === 'heard' && voices.length === 0 && ex.en ? 'arabic' : ex.variant;
  const title = asked === ex.variant ? ex.prompt : `Which word means '${ex.en}'?`;
  const arabicOptions = ex.variant !== 'meaning';
  const right = ex.options.findIndex((o) => o.text === ex.answer);

  /** Option indices in the order shown: a retry rotates them by one place (RT-9). */
  const [order, setOrder] = useState(() => ex.options.map((_, i) => i));
  /** The option picked (its index in ex.options) */
  const [sel, setSel] = useState<number | null>(null);
  /** The place focused (0 to 3) */
  const [focus, setFocus] = useState(0);
  const [tries, setTries] = useState<Tries>(startTries);
  const [reward, setReward] = useState<Reward | null>(null);
  const [pop, setPop] = useState(false);
  const [retried, setRetried] = useState(false);
  const opts = useRef<(HTMLButtonElement | null)[]>([]);

  const phase = tries.phase;
  const idle = phase === 'answering';
  const firstRight = phase === 'right' && tries.n === 1;
  const w1 = phase === 'wrong' && canRetry(tries);
  const shown = phase === 'wrong' && tries.shown;
  const w2 = phase === 'wrong' && !w1 && !shown;

  // The word being checked, in Arabic and in English, for the feedback line.
  const wordAr = ex.variant === 'meaning' ? ex.ask : ex.answer;
  const wordEn = ex.variant === 'meaning' ? ex.answer : ex.variant === 'arabic' ? ex.ask : (ex.en ?? '');

  const play = useCallback(() => sayNow(ex.ask, ex.ask), [ex.ask]);

  useEffect(() => {
    opts.current[0]?.focus();
  }, []);

  // A hearing item plays as it opens, or as soon as a voice turns up.
  useEffect(() => {
    if (asked !== 'heard') return;
    const stop = afterClosing(play, 350);
    return () => {
      stop();
      stopItemSpeech();
    };
  }, [asked, play]);

  // At the first miss and after Show answer, the right option is brought into view above the bar.
  const placeOfRight = order.indexOf(right);
  useEffect(() => {
    if (w1 || shown) opts.current[placeOfRight]?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'instant' : 'auto' });
  }, [w1, shown, placeOfRight]);

  const select = (place: number) => {
    if (!idle || place < 0 || place >= order.length) return;
    const i = order[place];
    setSel(i);
    setFocus(place);
    opts.current[place]?.focus();
    // A hearing item checks that the word can be read, so its options stay silent until Check.
    if (ex.variant === 'arabic') sayChoice(ex.options[i].text, ex.options[i].say);
  };

  const check = () => {
    if (sel === null || !idle) return;
    const ok = sel === right;
    const t = answer(tries, ok);
    setTries(t);
    sfx(ok ? 'good' : 'bad');
    if (tries.n === 0) {
      const r = onAnswer?.(ok) ?? null;
      setReward(r);
      if (ok && r && r.xp > 0 && r.pop !== false) setPop(true);
    }
    if (ok) sayChoice(wordAr, wordAr);
    else sayNow(wordAr, wordAr);
  };

  const finish = () => onDone(reported(tries));
  const tryAgain = () => {
    setTries((t) => retry(t));
    setOrder((o) => rotate(o));
    setSel(null);
    setFocus(0);
    setRetried(true);
    setTimeout(() => opts.current[0]?.focus(), 0);
  };
  const show = () => {
    setTries((t) => showAnswer(t));
    sayNow(wordAr, wordAr);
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
  const primaryRun = actions.find((a) => a.kind === 'primary')!.run;

  // Number keys pick an option wherever the focus is (but not while typing somewhere).
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!idle || e.repeat || !/^[1-4]$/.test(e.key)) return;
      const a = document.activeElement as HTMLElement | null;
      if (a?.closest('input, select, textarea, .choose-grid')) return;
      const place = Number(e.key) - 1;
      setSel(order[place]);
      setFocus(place);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [idle, order]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = order.length;
    if (!idle) {
      if (e.key === 'Enter') {
        e.preventDefault();
        primaryRun();
      } else if (e.key === ' ') e.preventDefault();
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      select((focus + 1) % n);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      select((focus + n - 1) % n);
    } else if (/^[1-4]$/.test(e.key)) {
      e.preventDefault();
      select(Number(e.key) - 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      select(focus);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (sel === null) select(focus);
      else check();
    }
  };

  const rows = useMemo(
    () => (phase === 'wrong' && sel !== null ? explain(ex, { kind: 'choose', picked: sel, asked }, script) : []),
    [ex, phase, sel, asked],
  );
  const shownRows = rows.filter((r) => r.mark !== 'answer' || showsAnswerRow(tries));

  const answerText = ex.options[right]?.text ?? ex.answer;
  const arabic = (t: string) => (
    <bdi className="ar-inline" lang="ar">
      {t}
    </bdi>
  );
  const rightDetail = (
    <span className="choose-feedback">
      {arabic(wordAr)} means {wordEn}. <SpeakButton text={wordAr} vocalized={wordAr} />
    </span>
  );

  return (
    <div className="ex ex-choose">
      <div className={`ex-body ${idle ? '' : 'is-result'}`}>
        {retried && <RetryBanner />}
        <h2 className="ex-title" id="choose-q">
          {title}
        </h2>
        <div className="choose-prompt">
          {asked === 'meaning' && (
            <>
              <p className="choose-prompt-ar" lang="ar" dir="rtl">
                {ex.ask}
              </p>
              <SpeakButton text={ex.ask} vocalized={ex.ask} />
            </>
          )}
          {asked === 'arabic' && <p className="choose-prompt-en">{ex.variant === 'arabic' ? ex.ask : ex.en}</p>}
          {asked === 'heard' && (
            <>
              <span className="sr-only">Audio question</span>
              <button type="button" className="icon-btn speak is-big" onClick={play} aria-label="Play audio">
                {Icon.speaker()}
              </button>
            </>
          )}
        </div>
        <div className="choose-grid" role="radiogroup" aria-labelledby="choose-q" onKeyDown={onKey}>
          {order.map((i, place) => {
            const o = ex.options[i];
            const isRight = (phase === 'right' || w1) && i === right;
            const isShown = shown && i === right;
            const isWrong = phase === 'wrong' && i === sel;
            const cls = [
              'choose-opt',
              arabicOptions ? 'is-ar' : '',
              sel === i && idle ? 'is-selected' : '',
              isRight ? 'is-correct' : '',
              isShown ? 'is-shown' : '',
              isWrong ? 'is-wrong' : '',
              w1 && !isRight && !isWrong ? 'is-dim' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={i}
                ref={(el) => {
                  opts.current[place] = el;
                }}
                type="button"
                role="radio"
                aria-checked={sel === i}
                aria-disabled={!idle || undefined}
                aria-label={
                  isShown
                    ? `${o.text}, correct answer, shown`
                    : isRight
                      ? `${o.text}, correct answer`
                      : isWrong
                        ? `${o.text}, your answer, not correct`
                        : undefined
                }
                tabIndex={place === (sel !== null ? order.indexOf(sel) : focus) ? 0 : -1}
                className={cls}
                onClick={() => select(place)}
                onFocus={() => setFocus(place)}
              >
                <span className="choose-key" aria-hidden="true">
                  {place + 1}
                </span>
                {(isRight || isShown) && Icon.check()}
                {isWrong && Icon.cross()}
                <span className="choose-text" lang={arabicOptions ? 'ar' : 'en'} dir={arabicOptions ? 'rtl' : undefined}>
                  {o.text}
                </span>
              </button>
            );
          })}
        </div>
        {pop && reward && (
          <XpPop reward={reward} at={{ kind: 'corner', el: opts.current[placeOfRight] ?? null }} onGone={() => setPop(false)} />
        )}
      </div>
      <CheckBar
        state={idle ? 'idle' : phase === 'right' ? 'correct' : 'wrong'}
        canCheck={sel !== null}
        checkLabel="Check"
        onCheck={check}
        onContinue={finish}
        onSkip={() => onDone(false)}
        actions={actions}
        title={phase === 'right' ? (firstRight ? 'Correct' : 'Right on the retry') : 'Not quite'}
        detail={
          phase === 'right' ? (
            <>
              {rightDetail}
              {firstRight ? <span className="sr-only"> {rewardWords(reward)}</span> : ' Retries earn no XP.'}
            </>
          ) : phase === 'wrong' && !shownRows.length ? (
            <span className="choose-feedback">The answer is {arabicOptions ? arabic(answerText) : answerText}.</span>
          ) : undefined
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
