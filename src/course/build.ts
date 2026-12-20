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
  /** Spoken with the joining vowel before the article (see joinArticle) */
  join?: boolean;
}

export const S = (en: string, ...keys: string[]): Sentence => ({ en, keys });

/**
 * The sentence with the joining vowel where a word meets the article, as full vowelling has it,
 * so the voice runs into the article instead of stopping on a bare consonant:
 * - a word ending in sukun takes the helping vowel: مِنْ ال becomes مِنَ ال, عَنْ ال becomes
 *   عَنِ ال, and a verb's -تْ ال becomes -تِ ال (R-45 O-1);
 * - a present-tense verb in its citation form, which drops its ending, gets that ending back:
 *   أَتَكَلَّم العَرَبِيَّة becomes أَتَكَلَّمُ العَرَبِيَّة, as the dialogue says it (TO-41, 40A-22).
 *   After لَنْ, أَنْ, كَيْ, لِكَيْ or حَتّى the ending is a fatha; after لَمْ the verb ends in sukun,
 *   so it takes the helping kasra.
 * Only the vowel at the junction changes, word for word, so each word can still be spoken on its
 * own. Used where a content order has approved it.
 */
export const joinArticle = (s: Sentence): Sentence => ({ ...s, join: true });

const SUKUN = '\u0652';
const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const MARKS = /[\u064B-\u0652\u0670]/g;

/**
 * A present-tense verb, by its gloss: "I speak", "you speak (to a man)", "he works". A gloss that
 * starts with a bracket, such as "(to) leave (I)", is left alone. The word before the verb decides
 * a fatha or kasra ending (see joinArticle).
 */
const PRESENT_GLOSS = /^(I|you|he|she|we|they) [a-z]/;
/** A final long vowel: the word already ends in a vowel. */
const LONG_END = /[اىوي]$/;
/** The dual and plural endings -ān, -ūn, -īn, whose nūn takes its own vowel: left as they are. */
const FIVE_VERB_END = /[اوي]ن$/;

function joined(vocs: string[], keys: string[]): string[] {
  return vocs.map((w, i) => {
    const next = vocs[i + 1]?.replace(MARKS, '');
    if (!next?.startsWith('ال')) return w;
    if (w.endsWith(SUKUN)) {
      const stem = w.slice(0, -1);
      return stem + (stem.replace(MARKS, '') === 'من' ? FATHA : KASRA);
    }
    // A bare final consonant (a shadda may sit on it): only a present-tense verb gets its ending back.
    const letters = w.replace(MARKS, '').replace(/\u0651/g, '');
    const bareEnd = !/[\u064B-\u0650\u0652]$/.test(w);
    if (!bareEnd || LONG_END.test(letters) || FIVE_VERB_END.test(letters) || !PRESENT_GLOSS.test(entry(keys[i]).en)) return w;
    const before = (vocs[i - 1] ?? '').replace(MARKS, '');
    const vowel = before === 'لم' ? KASRA : ['لن', 'أن', 'كي', 'لكي', 'حتى'].includes(before) ? FATHA : DAMMA;
    return w + vowel;
  });
}

const textOf = (s: Sentence) => s.keys.map(written).join(' ');
export const vocOf = (s: Sentence) => {
  const vocs = s.keys.map((k) => entry(k).voc);
  return (s.join ? joined(vocs, s.keys) : vocs).join(' ');
};
const trOf = (s: Sentence) => s.keys.map((k) => entry(k).tr).join(' ');

type Heard = Sentence | { voc: string; en: string };
const heardOf = (h: Heard) => ('keys' in h ? { voc: vocOf(h), en: h.en } : h);

export function trace(s: Sentence): WriteExercise {
  return { kind: 'write', mode: 'trace', text: textOf(s), prompt: `Trace “${s.en}” (${trOf(s)}).`, say: vocOf(s), en: s.en, keys: s.keys };
}

export function copy(s: Sentence): WriteExercise {
  return { kind: 'write', mode: 'copy', text: textOf(s), prompt: `Copy “${s.en}” (${trOf(s)}).`, say: vocOf(s), en: s.en, keys: s.keys };
}

export function recall(s: Sentence, prompt?: string): WriteExercise {
  return {
    kind: 'write',
    mode: 'recall',
    text: textOf(s),
    prompt: prompt ?? `Write in Arabic: “${s.en}”`,
    say: vocOf(s),
    en: s.en,
    keys: s.keys,
  };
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
    keys: s.keys,
  };
}

/**
 * Hear a question or remark, write your answer. The first answer is the model; the others also
 * count. The prompt says in English what to answer and as whom; the Hint button shows the model's
 * English, or `opts.hint` where that reads better.
 */
export function respond(heard: Heard, prompt: string, answers: Sentence[], opts?: { hint?: string }): WriteExercise {
  const h = heardOf(heard);
  const [model, ...others] = answers;
  return {
    kind: 'write',
    mode: 'recall',
    title: 'Listen and answer',
    text: textOf(model),
    answers: others.map((a) => ({ text: textOf(a), say: vocOf(a), keys: a.keys, en: a.en })),
    prompt,
    hint: opts?.hint ?? model.en,
    audio: h.voc,
    say: vocOf(model),
    en: model.en,
    reveal: { ar: h.voc, en: h.en },
    keys: model.keys,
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

const tile = (key: string) => ({ text: written(key), say: entry(key).voc, key });

/** English prompt, build the Arabic from word tiles. The answer is a list of keys, or a sentence. */
export function toArabic(english: string, answer: string[] | Sentence, distractors: string[]): WordBankExercise {
  const sentence = Array.isArray(answer) ? { en: english, keys: answer } : answer;
  return {
    kind: 'wordbank',
    prompt: english,
    promptLang: 'en',
    answerLang: 'ar',
    tiles: [...sentence.keys, ...distractors].map(tile),
    answers: [sentence.keys.map(written)],
    answerSay: vocOf(sentence),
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
  return { kind: 'build', word: written(key), say: entry(key).voc, gloss: entry(key).en, extra, key, tr: entry(key).tr };
}
