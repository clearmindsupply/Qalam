import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice, sayNow } from '../audio/speech';
import { stopSpeaking, useVoices } from '../audio/tts';
import type { ChooseExercise as Choose, ChooseVariant } from './types';
import { CheckBar, Icon, SpeakButton, type CheckState } from './ui';

/**
 * Pick one of four: the meaning of an Arabic word, the Arabic for a meaning, or the word you
 * heard. Graded through the CheckBar; a wrong answer shows and speaks the right one.
 * Keyboard: arrows move and select, 1 to 4 select, Enter selects, then checks, then continues.
 */
export function ChooseExercise({ ex, onDone }: { ex: Choose; onDone: (ok: boolean) => void }) {
  const voices = useVoices('ar');
  // With no Arabic voice a hearing item cannot be heard, so it is asked by its meaning instead.
  const asked: ChooseVariant = ex.variant === 'heard' && voices.length === 0 && ex.en ? 'arabic' : ex.variant;
  const title = asked === ex.variant ? ex.prompt : `Which word means '${ex.en}'?`;
  const arabicOptions = ex.variant !== 'meaning';
  const right = ex.options.findIndex((o) => o.text === ex.answer);

  const [sel, setSel] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  const [result, setResult] = useState<CheckState>('idle');
  const opts = useRef<(HTMLButtonElement | null)[]>([]);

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
    const t = setTimeout(play, 350);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [asked, play]);

  const select = (i: number) => {
    if (result !== 'idle' || i < 0 || i >= ex.options.length) return;
    setSel(i);
    setFocus(i);
    opts.current[i]?.focus();
    // A hearing item checks that the word can be read, so its options stay silent until Check.
    if (ex.variant === 'arabic') sayChoice(ex.options[i].text, ex.options[i].say);
  };

  const check = () => {
    if (sel === null || result !== 'idle') return;
    const ok = sel === right;
    setResult(ok ? 'correct' : 'wrong');
    sfx(ok ? 'good' : 'bad');
    if (ok) sayChoice(wordAr, wordAr);
    else sayNow(wordAr, wordAr);
  };

  const finish = () => onDone(result === 'correct');

  // Number keys pick an option wherever the focus is (but not while typing somewhere).
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (result !== 'idle' || e.repeat || !/^[1-4]$/.test(e.key)) return;
      const a = document.activeElement as HTMLElement | null;
      if (a?.closest('input, select, textarea, .choose-grid')) return;
      setSel(Number(e.key) - 1);
      setFocus(Number(e.key) - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [result]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = ex.options.length;
    if (result !== 'idle') {
      if (e.key === 'Enter') {
        e.preventDefault();
        finish();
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

  const answerText = ex.options[right]?.text ?? ex.answer;
  const arabic = (t: string) => (
    <bdi className="ar-inline" lang="ar">
      {t}
    </bdi>
  );
  const asText = (t: string) => (arabicOptions ? arabic(t) : t);

  return (
    <div className="ex ex-choose">
      <div className="ex-body">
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
          {ex.options.map((o, i) => {
            const isRight = result !== 'idle' && i === right;
            const isWrong = result === 'wrong' && i === sel;
            const cls = [
              'choose-opt',
              arabicOptions ? 'is-ar' : '',
              sel === i && result === 'idle' ? 'is-selected' : '',
              isRight ? 'is-correct' : '',
              isWrong ? 'is-wrong' : '',
              result === 'wrong' && !isRight && !isWrong ? 'is-dim' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={i}
                ref={(el) => {
                  opts.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={sel === i}
                aria-disabled={result !== 'idle' || undefined}
                aria-label={isRight ? `${o.text}, correct answer` : isWrong ? `${o.text}, your answer, not correct` : undefined}
                tabIndex={i === (sel ?? focus) ? 0 : -1}
                className={cls}
                onClick={() => select(i)}
                onFocus={() => setFocus(i)}
              >
                <span className="choose-key" aria-hidden="true">
                  {i + 1}
                </span>
                {isRight && Icon.check()}
                {isWrong && Icon.cross()}
                <span className="choose-text" lang={arabicOptions ? 'ar' : 'en'} dir={arabicOptions ? 'rtl' : undefined}>
                  {o.text}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <CheckBar
        state={result}
        canCheck={sel !== null}
        checkLabel="Check"
        onCheck={check}
        onContinue={finish}
        onSkip={() => onDone(false)}
        wrongPrimary="continue"
        title={result === 'correct' ? 'Correct' : 'Not quite'}
        detail={
          result === 'correct' ? (
            <span className="choose-feedback">
              {arabic(wordAr)} means {wordEn}. <SpeakButton text={wordAr} vocalized={wordAr} />
            </span>
          ) : result === 'wrong' ? (
            <span className="choose-feedback">
              The answer is {asText(answerText)}.{' '}
              {wordEn && (
                <>
                  {arabic(wordAr)} means {wordEn}.
                </>
              )}{' '}
              <SpeakButton text={wordAr} vocalized={wordAr} />
            </span>
          ) : undefined
        }
      />
    </div>
  );
}
