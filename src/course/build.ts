import type { BuildExercise, MatchExercise, WordBankExercise, WriteExercise } from '../exercises/types';
import { entry, written } from './vocab';

/**
 * Small helpers that turn vocabulary keys into exercises, so lesson files read like a
 * lesson plan and every Arabic string carries its vowelled form for speech.
 */

type Heard = string | { voc: string; en: string };
const heardOf = (h: Heard) => (typeof h === 'string' ? { voc: entry(h).voc, en: entry(h).en } : h);

export function trace(key: string): WriteExercise {
  const e = entry(key);
  return { kind: 'write', mode: 'trace', text: written(key), prompt: `Trace “${e.en}” (${e.tr}).`, say: e.voc };
}

export function copy(key: string, prompt?: string): WriteExercise {
  const e = entry(key);
  return { kind: 'write', mode: 'copy', text: written(key), prompt: prompt ?? `Copy “${e.en}” (${e.tr}).`, say: e.voc };
}

export function recall(key: string, prompt?: string): WriteExercise {
  const e = entry(key);
  return { kind: 'write', mode: 'recall', text: written(key), prompt: prompt ?? `Write the Arabic for “${e.en}”.`, say: e.voc };
}

/** Hear a word or phrase, write it down. */
export function dictate(key: string): WriteExercise {
  const e = entry(key);
  return {
    kind: 'write',
    mode: 'recall',
    title: 'Listen and write',
    text: written(key),
    prompt: 'Write what you hear.',
    audio: e.voc,
    say: e.voc,
    reveal: { ar: e.voc, en: e.en },
  };
}

/** Hear a question or remark, write your answer. The first answer key is the model; others also count. */
export function respond(heard: Heard, prompt: string, answerKeys: string[]): WriteExercise {
  const h = heardOf(heard);
  return {
    kind: 'write',
    mode: 'recall',
    title: 'Listen and answer',
    text: written(answerKeys[0]),
    answers: answerKeys.slice(1).map(written),
    prompt,
    audio: h.voc,
    say: entry(answerKeys[0]).voc,
    reveal: { ar: h.voc, en: h.en },
  };
}

/** Pairs of Arabic and English. Pass [key, english] to shorten a meaning. */
export function match(items: (string | [string, string])[], prompt = 'Match the Arabic to the English.'): MatchExercise {
  return {
    kind: 'match',
    prompt,
    aLang: 'ar',
    bLang: 'en',
    pairs: items.map((it) => {
      const [key, en] = typeof it === 'string' ? [it, entry(it).en] : it;
      return { a: written(key), b: en };
    }),
  };
}

const tile = (key: string) => ({ text: written(key), say: entry(key).voc });

/** English prompt, build the Arabic from word tiles. */
export function toArabic(english: string, answer: string[], distractors: string[]): WordBankExercise {
  return {
    kind: 'wordbank',
    prompt: english,
    promptLang: 'en',
    answerLang: 'ar',
    tiles: [...answer, ...distractors].map(tile),
    answers: [answer.map(written)],
    answerSay: answer.map((k) => entry(k).voc).join(' '),
  };
}

/** Arabic prompt (shown vowelled), build the English from word tiles. */
export function toEnglish(arabicVoc: string, answer: string[], distractors: string[]): WordBankExercise {
  return {
    kind: 'wordbank',
    prompt: arabicVoc,
    promptLang: 'ar',
    answerLang: 'en',
    tiles: [...answer, ...distractors],
    answers: [answer],
    promptSay: arabicVoc,
  };
}

export function buildWord(key: string, extra: string[]): BuildExercise {
  return { kind: 'build', word: written(key), gloss: entry(key).en, extra };
}
