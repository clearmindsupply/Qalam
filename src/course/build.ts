import type { BuildExercise, MatchExercise, WordBankExercise, WriteExercise } from '../exercises/types';
import { entry, VOCAB, written } from './vocab';

/**
 * Small helpers that turn vocabulary keys into exercises, so lesson files read like a
 * lesson plan and every Arabic string carries its vowelled form for speech.
 */

/**
 * A sentence to write, built from vocabulary keys so its written and vowelled forms always
 * match word for word. `en` is how it reads in English.
 */
export interface Sentence {
  keys: string[];
  en: string;
}

export const S = (en: string, ...keys: string[]): Sentence => ({ en, keys });

export const textOf = (s: Sentence) => s.keys.map(written).join(' ');
export const vocOf = (s: Sentence) => s.keys.map((k) => entry(k).voc).join(' ');
const trOf = (s: Sentence) => s.keys.map((k) => entry(k).tr).join(' ');

type Heard = Sentence | { voc: string; en: string };
const heardOf = (h: Heard) => ('keys' in h ? { voc: vocOf(h), en: h.en } : h);

export function trace(s: Sentence): WriteExercise {
  return { kind: 'write', mode: 'trace', text: textOf(s), prompt: `Trace “${s.en}” (${trOf(s)}).`, say: vocOf(s), en: s.en };
}

export function copy(s: Sentence): WriteExercise {
  return { kind: 'write', mode: 'copy', text: textOf(s), prompt: `Copy “${s.en}” (${trOf(s)}).`, say: vocOf(s), en: s.en };
}

export function recall(s: Sentence, prompt?: string): WriteExercise {
  return { kind: 'write', mode: 'recall', text: textOf(s), prompt: prompt ?? `Write in Arabic: “${s.en}”`, say: vocOf(s), en: s.en };
}

/** Hear a sentence, write it down. */
export function dictate(s: Sentence): WriteExercise {
  const voc = vocOf(s);
  return {
    kind: 'write',
    mode: 'recall',
    title: 'Listen and write',
    text: textOf(s),
    prompt: 'Write what you hear.',
    audio: voc,
    say: voc,
    en: s.en,
    reveal: { ar: voc, en: s.en },
  };
}

/** Hear a question or remark, write your answer. The first answer is the model; the others also count. */
export function respond(heard: Heard, prompt: string, answers: Sentence[]): WriteExercise {
  const h = heardOf(heard);
  const [model, ...others] = answers;
  return {
    kind: 'write',
    mode: 'recall',
    title: 'Listen and answer',
    text: textOf(model),
    answers: others.map((a) => ({ text: textOf(a), say: vocOf(a) })),
    prompt,
    audio: h.voc,
    say: vocOf(model),
    en: model.en,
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
      // Speak a vocabulary word from its own entry: a marked key ("كتب|pass") is not in VOCALIZED.
      const say = VOCAB[key]?.voc;
      return say ? { a: written(key), b: en, say } : { a: written(key), b: en };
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
  return { kind: 'build', word: written(key), say: entry(key).voc, gloss: entry(key).en, extra };
}
