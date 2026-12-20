import type { BuildExercise, ComposeExercise, MatchExercise, WordBankExercise, WriteExercise } from '../exercises/types';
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
  /** The whole sentence as connected speech vowels it, one word for each written word (see said) */
  voc?: string;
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
 *   so it takes the helping kasra. A verb addressed to "you" after لا is left as it is: it can be a
 *   prohibition or a plain no. The verbs are listed by key (PRESENT_VERBS).
 * Only the vowel at the junction changes, word for word, so each word can still be spoken on its
 * own. Used where a content order has approved it.
 */
export const joinArticle = (s: Sentence): Sentence => ({ ...s, join: true });

const SUKUN = '\u0652';
const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const SHADDA = '\u0651';
const MARKS = /[\u064B-\u0652\u0670]/g;

/**
 * The present-tense verbs whose citation form drops the ending, by VOCAB key: an explicit list, so a
 * past verb (استمر), a verb with an object pronoun (أدعوك), a word that only looks like a verb
 * (عنده) or a particle (أنّ) is never given a verb ending (TO-41 fix round 1, F-3). Add a key here
 * when a joinArticle sentence puts a new present verb before the article.
 */
const PRESENT_VERBS = new Set(
  (
    'أفهم تفهم أتكلم تتكلم يتكلم أريد يريد أسكن تسكن يسكن نسكن تسكن|she أعمل يعمل آكل تأكل يأكل أشرب تشرب أحب نحب ' +
    'أدرس تدرس يدرس تدرس|she أذاكر أستيقظ أذهب نذهب أتناول نتناول أزور أسافر سأسافر سأدرس سأترك سأكتب سنسمع سيتزوج ' +
    'يقول أشعر أعرف أظن ألعب أشاهد أقرأ يقرأ أستعمل أنام أعود أفضل أفكر يفكر نفكر أجد يجد أشتاق أعتقد أنظف أغسل ' +
    'أطبخ أتذكر يسمح أحتاج نحتاج ألبس يرد تتصل يهاجر يصوم يحتفل نتبادل أساعد يشارك يصل يكتب أتطوع أتواصل يتعلم ' +
    'يختار|pass يبرمج أترجم ندفع يركز نحضر نركب أفصل نزرع يستفيد ' +
    // TO-44's Parts Two and Three list (TO-41C): none ends in a long vowel and none is a dual, which the rule would get wrong.
    'تختلف تدرس|pass تسيطر تقام تقلق تكون تنتشر نرسل يزور يستخدم يطبق يقرأ|pass يمول'
  ).split(' '),
);
/** Whether a VOCAB key is a present-tense verb the joining rule gives its ending before the article. */
export const isPresentVerb = (key: string) => PRESENT_VERBS.has(key);
/** Those addressed to "you": after لا they can be a prohibition (لا تَشْرَبْ) or a plain no (لا تَشْرَبُ), so they are left as they are. */
const SECOND_PERSON = new Set(['تفهم', 'تتكلم', 'تسكن', 'تأكل', 'تشرب', 'تدرس', 'تتصل']);
/** The particles, by key, before which a present verb takes the subjunctive fatha; after لم it ends in sukun. */
const SUBJUNCTIVE_AFTER = new Set(['لن', 'أن', 'كي', 'لكي', 'حتى']);

/** Whether a vowelled word ends in a bare consonant: no short vowel, tanwīn or sukun after its last letter (a shadda may be there). */
const endsBare = (w: string) => !/[\u064B-\u0650\u0652]/.test(/[\u064B-\u0652]*$/.exec(w)![0]);

function joined(vocs: string[], keys: string[]): string[] {
  return vocs.map((w, i) => {
    const next = vocs[i + 1]?.replace(MARKS, '');
    if (!next?.startsWith('ال')) return w;
    if (w.endsWith(SUKUN)) {
      const stem = w.slice(0, -1);
      return stem + (stem.replace(MARKS, '') === 'من' ? FATHA : KASRA);
    }
    // A present verb in its citation form gets its ending back; nothing else with a bare end changes.
    if (!PRESENT_VERBS.has(keys[i]) || !endsBare(w)) return w;
    const before = keys[i - 1];
    if (before === 'لا' && SECOND_PERSON.has(keys[i])) return w;
    return w + (before === 'لم' ? KASRA : SUBJUNCTIVE_AFTER.has(before) ? FATHA : DAMMA);
  });
}

const textOf = (s: Sentence) => s.keys.map(written).join(' ');

/** A vowelled word split at its end: the letters and marks before its last vowel, whether it ends in a shadda, and that last vowel (or ''). */
function endOf(w: string): { core: string; shadda: boolean; vowel: string } {
  const tail = /[\u064B-\u0652]*$/.exec(w)![0];
  return { core: w.slice(0, w.length - tail.length), shadda: tail.includes(SHADDA), vowel: tail.replace(SHADDA, '') };
}

/**
 * Whether `final` is the vowelled word `cite` as a sentence can say it: the same letters and marks,
 * with only the vowel on its last letter changed or added (a case or mood ending, the joining vowel).
 * A word that ends in a long vowel takes no ending.
 */
export function sameWord(cite: string, final: string): boolean {
  if (cite === final) return true;
  const [c, f] = [endOf(cite), endOf(final)];
  return c.core === f.core && c.shadda === f.shadda && f.vowel.length <= 1 && !/[اى]$/.test(c.core);
}

/**
 * The sentence as connected speech says it, where the citation forms joined word by word would
 * not (TO-41C): the first term of an idafa with its case vowel, so its tāʾ marbūṭa is heard as t
 * (مَكْتَبَةُ الجامِعَة, 40C-09); the case endings of a lesson that teaches them (40C-10); an
 * object in the accusative (40C-11). `voc` has one word for each written word, each its key's own
 * vowelled form with at most the vowel on its last letter changed or added (sameWord), so a word
 * can still be spoken on its own and the transliteration follows. Checked here: a mismatch throws.
 */
export function said(s: Sentence, voc: string): Sentence {
  const finals = voc.trim().split(/\s+/);
  if (!fits(s.keys, finals)) throw new Error(`said(): "${voc}" does not match ${s.keys.join(' ')}`);
  SAID.add(finals.join(' '));
  return { ...s, voc: finals.join(' ') };
}

const SAID = new Set<string>();
/** Every sentence form said() has checked, so the listening audit can tell a set ending from a wrong vowel. */
export const saidForms = (): ReadonlySet<string> => SAID;

/** Whether these vowelled words say these keys word for word (sameWord). */
function fits(keys: string[], finals: string[]): boolean {
  const cites = keys.flatMap((k) => entry(k).voc.split(' '));
  return finals.length === cites.length && finals.every((w, i) => sameWord(cites[i], w));
}

/**
 * Each key's vowelled form as the sentence says it: as given (said), joined at the article
 * (joinArticle), or as cited. A sentence whose keys were changed after said() (another word order
 * of the same English) no longer fits its `voc`, and is joined or cited instead.
 */
function vocsOf(s: Sentence): string[] {
  const vocs = s.keys.map((k) => entry(k).voc);
  const words = s.voc?.split(' ');
  if (words && fits(s.keys, words)) {
    let at = 0;
    return vocs.map((v) => {
      const n = v.split(' ').length;
      at += n;
      return words.slice(at - n, at).join(' ');
    });
  }
  return s.join ? joined(vocs, s.keys) : vocs;
}

export const vocOf = (s: Sentence) => vocsOf(s).join(' ');

/** How a last vowel sounds in transliteration. */
const SOUND: Record<string, string> = { [FATHA]: 'a', [DAMMA]: 'u', [KASRA]: 'i', '\u064B': 'an', '\u064C': 'un', '\u064D': 'in' };

/** One word's transliteration as the sentence says it: the cited one, with its last vowel as said, and a tāʾ marbūṭa heard as t. */
function trWord(cite: string, final: string, tr: string): string {
  if (cite === final) return tr;
  const [c, f] = [endOf(cite), endOf(final)];
  let base = tr;
  const was = SOUND[c.vowel] ?? '';
  if (was && base.endsWith(was)) base = base.slice(0, -was.length);
  const now = SOUND[f.vowel] ?? '';
  if (now && c.core.endsWith('ة') && !base.endsWith('t')) base = base.replace(/h$/, '') + 't';
  return base + now;
}

/** The article's first letters in a transliteration: al-, ash-, aṭ-, ... */
const ARTICLE_TR = /^a(l|[^\s-]{1,2})-/;

/**
 * The transliteration of a sentence as it is said (40C-15): each word's own, with the vowel the
 * sentence gives its last letter, and the article's a dropped after a word that ends in a vowel,
 * as the conversations write it (mina l-jāmiʿa, fī sh-shaqqa); after a consonant the article keeps
 * its a, as the voice says it there.
 */
export function trOf(s: Sentence): string {
  const vocs = vocsOf(s);
  const words = s.keys.flatMap((k, i) => {
    const e = entry(k);
    const [cites, finals, trs] = [e.voc.split(' '), vocs[i].split(' '), e.tr.split(' ')];
    if (trs.length !== cites.length) return [{ voc: finals.join(' '), tr: e.tr }];
    return cites.map((c, j) => ({ voc: finals[j], tr: trWord(c, finals[j], trs[j]) }));
  });
  return words
    .map((w, i) => {
      const before = words[i - 1];
      const article = w.voc.replace(MARKS, '').startsWith('ال') && ARTICLE_TR.test(w.tr);
      return before && article && /[aiuāīū]$/.test(before.tr) ? w.tr.slice(1) : w.tr;
    })
    .join(' ');
}

type Heard = Sentence | { voc: string; en: string };
const heardOf = (h: Heard) => ('keys' in h ? { voc: vocOf(h), en: h.en } : h);

export function trace(s: Sentence): WriteExercise {
  return { kind: 'write', mode: 'trace', text: textOf(s), prompt: `Trace “${s.en}” (${trOf(s)}).`, say: vocOf(s), en: s.en, keys: s.keys };
}

export function copy(s: Sentence): WriteExercise {
  return { kind: 'write', mode: 'copy', text: textOf(s), prompt: `Copy “${s.en}” (${trOf(s)}).`, say: vocOf(s), en: s.en, keys: s.keys };
}

/** An accepted answer: its text, its vowelled form, its keys and the English it says (R-70). */
const answerOf = (a: Sentence) => ({ text: textOf(a), say: vocOf(a), keys: a.keys, en: a.en });

/**
 * Write from memory. `also` lists other sentences that say the same English with words the course
 * teaches as equal (أصبح and صار, لم and ما, 40C-04), so the item carries the answers it needs.
 */
export function recall(s: Sentence, prompt?: string, also: Sentence[] = []): WriteExercise {
  return {
    kind: 'write',
    mode: 'recall',
    text: textOf(s),
    prompt: prompt ?? `Write in Arabic: “${s.en}”`,
    say: vocOf(s),
    en: s.en,
    keys: s.keys,
    ...(also.length ? { answers: also.map(answerOf) } : {}),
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
    answers: others.map(answerOf),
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

/**
 * A Write about it cue an author writes (CourseLesson.writeAbout): the instruction, and the lesson's
 * own sentence as the model the learner compares with, shown and spoken as the lesson has it.
 */
export function cue(instruction: string, model: Sentence): ComposeExercise['cues'][number] {
  return { cue: instruction, ar: textOf(model), say: vocOf(model), en: model.en };
}
