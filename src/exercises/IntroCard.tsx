import { useEffect, useRef } from 'react';
import { sayNow } from '../audio/speech';
import { stopSpeaking } from '../audio/tts';
import type { IntroExercise } from './types';
import { CheckBar, SpeakButton } from './ui';

/** What follows the card: another card ("Next"), writing the word ("Write it"), or a check ("Start the check"). */
export type IntroNext = 'card' | 'write' | 'check';

const BUTTON: Record<IntroNext, string> = { card: 'Next', write: 'Write it', check: 'Start the check' };

/**
 * A new word before it is checked: the word, its vowelled form, the transliteration, the
 * meaning, and a sentence from the lesson that uses it. The word is spoken as the card opens.
 * Not graded: Next moves on.
 */
export function IntroCard({
  ex,
  index,
  count,
  next,
  onDone,
  title,
}: {
  ex: IntroExercise;
  /** 1-based place among this part's intro cards */
  index: number;
  count: number;
  /** What comes next, which names the button */
  next: IntroNext;
  onDone: (ok: boolean) => void;
  /** A heading other than "New word 2 of 6" (Keep writing's single new word) */
  title?: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);

  // Focus the heading so a screen reader announces the new card, then say the word.
  useEffect(() => {
    heading.current?.focus();
    const t = setTimeout(() => sayNow(ex.word, ex.say), 350);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [ex.word, ex.say]);

  const voc = ex.say && ex.say !== ex.word ? ex.say : null;
  const eg = ex.example;

  return (
    <div className="ex ex-intro">
      <div className="ex-body">
        <h2 className="ex-title" id="intro-h" tabIndex={-1} ref={heading}>
          {title ?? `New word ${index} of ${count}`}
        </h2>
        <div className="intro-card" role="group" aria-labelledby="intro-h">
          <p className="intro-ar" lang="ar" dir="rtl">
            {ex.word}
          </p>
          {voc && (
            <p className="intro-voc" lang="ar" dir="rtl">
              {voc}
            </p>
          )}
          <div className="intro-say">
            <SpeakButton text={ex.word} vocalized={ex.say} />
            <span className="intro-tr" lang="ar-Latn">
              {ex.tr}
            </span>
          </div>
          <p className="intro-en">{ex.en}</p>
        </div>
        {eg && (
          <div className="intro-eg">
            <span className="intro-eg-label">Example</span>
            <p className="intro-eg-ar" lang="ar" dir="rtl">
              {eg.say ?? eg.ar}
            </p>
            <span className="intro-eg-play">
              <SpeakButton text={eg.ar} vocalized={eg.say} label="Play the example sentence" />
            </span>
            <p className="intro-eg-en">{eg.en}</p>
          </div>
        )}
      </div>
      <CheckBar state="idle" canCheck checkLabel={BUTTON[next]} onCheck={() => onDone(true)} onContinue={() => onDone(true)} />
    </div>
  );
}
