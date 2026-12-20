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
const DIGITS: Record<string, string> = {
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

/** Names ARABIC_LETTER_NAMES does not have, for the prompts here (spoken as LETTER_NAMES_AR says). */
const MORE_NAMES: Record<string, string> = {
  ة: 'tāʾ marbūṭa',
  ى: 'alif maqṣūra',
  ء: 'hamza',
};

/**
 * How a letter's sound reads after its name in a prompt: "Trace ʿayn, a sound from the throat."
 * LETTER_SOUNDS stays as the match labels have it (a match's pairs name it in review), so the
 * prompts take their own wording (TO-41, 40A-12).
 */
const SOUND_PHRASES: Record<string, string> = {
  ث: 'th as in think',
  ح: 'a breathy h',
  ذ: 'th as in this',
  ر: 'a rolled r',
  ص: 'a heavy s',
  ض: 'a heavy d',
  ط: 'a heavy t',
  ظ: 'a heavy th',
  ع: 'a sound from the throat',
  غ: 'a gh like a French r',
  ق: 'a q from deep in the throat',
  و: 'w or long u',
  ي: 'y or long i',
  ة: 'a at the end of a word',
  ى: 'long a at the end of a word',
  ء: 'a catch in the throat',
};

const nameOf = (ch: string) => ARABIC_LETTER_NAMES[ch] ?? (DIGITS[ch] ? `the number ${DIGITS[ch]}` : ch);
const soundOf = (ch: string) => LETTER_SOUNDS[ch] ?? '';
const spoken = (ch: string) => LETTER_NAMES_AR[ch];

/**
 * The older wording, "ʿayn, the ʿayn, from the throat sound". Kept as it was: explain.ts falls back
 * to it for an item with no English, and explain.test.ts holds it fixed (R-55 F-11). Letter items
 * use letterPhrase.
 */
export const describe = (ch: string) =>
  DIGITS[ch] ? `${NUMBER_WORDS[DIGITS[ch]]} (${DIGITS[ch]})` : `${nameOf(ch)}, the ${soundOf(ch)} sound`;

/**
 * A letter's name and sound as a plain phrase for prompts and English: "ʿayn, a sound from the
 * throat", "alif maqṣūra, long a at the end of a word", "five (5)" (TO-41, 40A-12).
 */
export const letterPhrase = (ch: string) =>
  DIGITS[ch]
    ? `${NUMBER_WORDS[DIGITS[ch]]} (${DIGITS[ch]})`
    : `${ARABIC_LETTER_NAMES[ch] ?? MORE_NAMES[ch] ?? ch}, ${SOUND_PHRASES[ch] ?? `the ${soundOf(ch)} sound`}`;

export function traceLetter(ch: string): WriteExercise {
  return { kind: 'write', mode: 'trace', text: ch, prompt: `Trace ${letterPhrase(ch)}.`, say: spoken(ch), en: letterPhrase(ch) };
}

export function copyLetter(ch: string): WriteExercise {
  return { kind: 'write', mode: 'copy', text: ch, prompt: `Copy ${letterPhrase(ch)}.`, say: spoken(ch), en: letterPhrase(ch) };
}

export function recallLetter(ch: string): WriteExercise {
  return { kind: 'write', mode: 'recall', text: ch, prompt: `Write ${letterPhrase(ch)}.`, say: spoken(ch), en: letterPhrase(ch) };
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
    en: letterPhrase(ch),
    reveal: { ar: name, en: letterPhrase(ch) },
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
