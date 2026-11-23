import { LETTER_NAMES_AR } from '../audio/speech';
import type { MatchExercise, WriteExercise } from '../exercises/types';
import { ARABIC_LETTER_NAMES } from '../script/arabicNames';

/**
 * Letter and numeral exercises for the alphabet module. A single letter is spoken by its
 * name (see audio/speech.ts), so the vowelled `say` for a letter is its name.
 */

/** What each letter sounds like, in plain English, for matching. */
export const LETTER_SOUNDS: Record<string, string> = {
  ا: 'long a',
  ب: 'b',
  ت: 't',
  ث: 'th as in think',
  ج: 'j',
  ح: 'breathy h',
  خ: 'kh',
  د: 'd',
  ذ: 'th as in this',
  ر: 'rolled r',
  ز: 'z',
  س: 's',
  ش: 'sh',
  ص: 'heavy s',
  ض: 'heavy d',
  ط: 'heavy t',
  ظ: 'heavy th',
  ع: 'ʿayn, from the throat',
  غ: 'gh, like a French r',
  ف: 'f',
  ق: 'q, deep in the throat',
  ك: 'k',
  ل: 'l',
  م: 'm',
  ن: 'n',
  ه: 'h',
  و: 'w or long u',
  ي: 'y or long i',
  ة: 'a at the end of a word',
  ى: 'long a at the end of a word',
  ء: 'a catch in the throat',
};

/** Eastern Arabic numerals with their English values. */
export const DIGITS: Record<string, string> = {
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

const NUMBER_WORDS: Record<string, string> = {
  '1': 'one',
  '2': 'two',
  '3': 'three',
  '4': 'four',
  '5': 'five',
  '6': 'six',
  '7': 'seven',
  '8': 'eight',
  '9': 'nine',
};

const nameOf = (ch: string) => ARABIC_LETTER_NAMES[ch] ?? (DIGITS[ch] ? `the number ${DIGITS[ch]}` : ch);
const soundOf = (ch: string) => LETTER_SOUNDS[ch] ?? '';
const spoken = (ch: string) => LETTER_NAMES_AR[ch];
export const describe = (ch: string) =>
  DIGITS[ch] ? `${NUMBER_WORDS[DIGITS[ch]]} (${DIGITS[ch]})` : `${nameOf(ch)}, the ${soundOf(ch)} sound`;

export function traceLetter(ch: string): WriteExercise {
  return { kind: 'write', mode: 'trace', text: ch, prompt: `Trace ${describe(ch)}.`, say: spoken(ch), en: describe(ch) };
}

export function copyLetter(ch: string): WriteExercise {
  return { kind: 'write', mode: 'copy', text: ch, prompt: `Copy ${describe(ch)}.`, say: spoken(ch), en: describe(ch) };
}

export function recallLetter(ch: string): WriteExercise {
  return { kind: 'write', mode: 'recall', text: ch, prompt: `Write ${describe(ch)}.`, say: spoken(ch), en: describe(ch) };
}

/** Hear a letter's name (or a number), write it. */
export function dictateLetter(ch: string): WriteExercise {
  const name = spoken(ch);
  return {
    kind: 'write',
    mode: 'recall',
    title: 'Listen and write',
    text: ch,
    prompt: DIGITS[ch] ? 'Write the number you hear.' : 'Write the letter you hear.',
    audio: name,
    say: name,
    en: describe(ch),
    reveal: { ar: name, en: describe(ch) },
  };
}

export function matchSounds(chars: string[], prompt = 'Match each letter to its sound.'): MatchExercise {
  return { kind: 'match', prompt, aLang: 'ar', bLang: 'en', pairs: chars.map((ch) => ({ a: ch, b: soundOf(ch) })) };
}

export function matchDigits(chars: string[]): MatchExercise {
  return {
    kind: 'match',
    prompt: 'Match each Arabic numeral to its value.',
    aLang: 'ar',
    bLang: 'en',
    pairs: chars.map((ch) => ({ a: ch, b: DIGITS[ch] })),
  };
}
