import { entry, VOCAB, written, type VocabEntry } from '../course/vocab';
import { splitWords } from '../writing/sentence';

/**
 * The Hint line's answer (AF-6): the English of one accepted answer in quotes. A note at its end,
 * such as "(to a man)" or "(the reply to hello)", is not part of what is said, so it goes after the
 * closing quote. A speaker tag such as "(a man speaking)" is left out when the prompt already says
 * who answers ("Answer as a man, yes: ...", "Answer as Mona: ...").
 */
export function hintText(hint: string, prompt: string): string {
  return quoteEn(hint, prompt);
}

/**
 * English in quotes, by the Hint's rule: a note at its end goes after the closing quote, and a speaker
 * tag is left out when the prompt already says who answers. The explanation slip quotes English this
 * way too (R-104, TO-42A item F).
 */
export function quoteEn(en: string, prompt = ''): string {
  const m = en.trim().match(NOTE);
  if (!m) return `“${en.trim()}”`;
  const [, said, note] = m;
  if (SPEAKER.test(note) && SAYS_WHO.test(prompt)) return `“${said}”`;
  return `“${said}” ${note}`;
}

/** Words, then one bracketed note at the very end. */
const NOTE = /^(\S.*?)\s*(\([^()]*\))$/;
/** "(a man speaking)", "(a woman speaking)", "(Layla speaking)" */
const SPEAKER = /^\([^()]+ speaking\)$/;
/** The prompt names the speaker: "as a man", "as a woman", or "as" and a name. */
const SAYS_WHO = /\bas (?:a man|a woman|[A-Z][\p{L}'-]*)\b/u;

/** VOCAB keys by their written form, built once. */
let byWritten: Map<string, string[]> | null = null;
const keysWritten = (word: string) => {
  if (!byWritten) {
    byWritten = new Map();
    for (const k of Object.keys(VOCAB)) byWritten.set(written(k), [...(byWritten.get(written(k)) ?? []), k]);
  }
  return byWritten.get(word) ?? [];
};
/** Vowelled text without its last vowel mark (a case ending in a sentence), for comparing a word with its VOCAB form. */
const stem = (voc: string) => voc.trim().replace(/[\u064B-\u0652]+$/, '');

/**
 * The VOCAB entry of one word of a sentence (40A-24): its own key; else the one entry written as it;
 * else, of several (من "from" and "who"), the one whose vowelled form matches the sentence's. Phrase
 * keys (وعليكم السلام) do not describe one word, so they are not used here.
 */
export function wordEntry(word: string, key?: string, say?: string): VocabEntry | undefined {
  if (key && !written(key).includes(' ') && key in VOCAB) return entry(key);
  const keys = keysWritten(word);
  if (keys.length === 1) return entry(keys[0]);
  const same = say ? keys.filter((k) => stem(entry(k).voc) === stem(say)) : [];
  return same.length === 1 ? entry(same[0]) : undefined;
}

/** What the Hint shows of one accepted answer: its first word, vowelled, with its transliteration, and how many words follow. */
export interface HintStart {
  word: string;
  say?: string;
  tr?: string;
  /** Words after the first */
  more: number;
}

/**
 * The Hint (40A-15, 40C-24): help the prompt does not already give, never the prompt again in
 * English. It gives the first word of the model answer and the answer's length in words.
 */
export function hintStart(ex: { text: string; say?: string; keys?: string[] }): HintStart {
  const words = splitWords(ex.text);
  const says = ex.say ? splitWords(ex.say) : [];
  const say = says.length === words.length ? says[0] : undefined;
  const e = wordEntry(words[0], ex.keys?.length === words.length ? ex.keys[0] : undefined, say);
  return { word: words[0], say: say ?? e?.voc, tr: e?.tr, more: words.length - 1 };
}

/** " and 3 more words", " and 1 more word", or nothing. */
export const hintMore = (n: number) => (n > 0 ? ` and ${n} more ${n === 1 ? 'word' : 'words'}` : '');
