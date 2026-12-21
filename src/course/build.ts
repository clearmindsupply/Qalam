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
 *   After لَمْ the verb ends in sukun, so it takes the helping kasra. A verb addressed to "you" after
 *   لا is left as it is: it can be a prohibition or a plain no. The verbs are listed by key
 *   (PRESENT_VERBS). After لَنْ, أَنْ, كَيْ, لِكَيْ or حَتّى the verb already has its fatha, in every
 *   sentence, marked or not (see moods, R-107).
 * Only the vowel at the junction changes, word for word, so each word can still be spoken on its
 * own. Used where a content order has approved it. On a said() sentence it fills in the junctions
 * its own vowels leave bare, so the junction is never dropped.
 */
export const joinArticle = (s: Sentence): Sentence => ({ ...s, join: true });

const SUKUN = '\u0652';
const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const SHADDA = '\u0651';
const TANWIN_FATHA = '\u064B';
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
    'تختلف تدرس|pass تسيطر تقام تقلق تكون تنتشر نرسل يزور يستخدم يطبق يقرأ|pass يمول ' +
    // The verbs Parts One and Two put after لن and أن (R-107, TO-41E).
    'أترك أستأجر أخرج أدفع'
  ).split(' '),
);
/**
 * Present verbs that end in a long ī or ū. Before the article they take no ending (the damma of the
 * indicative is not heard on a long vowel), but after لن and أن the subjunctive fatha is heard on them:
 * أَنْ أَشْتَرِيَ (R-107). A verb that ends in ā (أَبْقى) shows no ending at all and is not listed.
 */
const LONG_PRESENT_VERBS = new Set(['أشتري']);
/** Whether a VOCAB key is a present-tense verb the joining rule gives its ending before the article. */
export const isPresentVerb = (key: string) => PRESENT_VERBS.has(key);
/** Those addressed to "you": after لا they can be a prohibition (لا تَشْرَبْ) or a plain no (لا تَشْرَبُ), so they are left as they are. */
const SECOND_PERSON = new Set(['تفهم', 'تتكلم', 'تسكن', 'تأكل', 'تشرب', 'تدرس', 'تتصل']);
/** The particles, by key, before which a present verb takes the subjunctive fatha; after لم it ends in sukun. */
const SUBJUNCTIVE_AFTER = new Set(['لن', 'أن', 'كي', 'لكي', 'حتى']);
/** The particles after which a verb is in the subjunctive or, after لم, the jussive: both drop the same final nūn. */
const MOOD_AFTER = new Set([...SUBJUNCTIVE_AFTER, 'لم']);

/**
 * Whether a verb's person and number, as its gloss names them, is one of the five forms whose
 * subjunctive and jussive drop the final nūn (R-111 F-2): "they ..." (men, or two), "you ... (to a
 * woman)", "you ... (to a group)", "you two ...". After أَنْ, لَنْ or لَمْ these are said يُصَوِّتُوا,
 * تَنْدَمِي, يَفْهَما, and written without the nūn, so the sentence needs that form's own key
 * (يهاجروا "they emigrate (after أن)"). A form for women keeps its nūn (أَنْ يَكْتُبْنَ), and a verb for I,
 * he, she, it or we keeps whatever its last letter is (أَنْ تَكُونَ, "it is"). Decided by the gloss, never
 * by the ending.
 */
export function dropsNun(key: string): boolean {
  const en = VOCAB[key]?.en ?? '';
  if (/\((?:to )?women\)/.test(en)) return false;
  return /^\(?(they|you two)\b/.test(en) || (/^\(?you\b/.test(en) && /\(to (a woman|a group|two)\b/.test(en));
}

/** Keys a verb list must not hold: the joining and subjunctive rules would put a vowel on a nūn the form drops. */
export const verbListFaults = (keys: Iterable<string>): string[] => [...keys].filter(dropsNun);
{
  const faults = verbListFaults([...PRESENT_VERBS, ...LONG_PRESENT_VERBS]);
  if (faults.length) throw new Error(`PRESENT_VERBS: ${faults.join(', ')} drop their nūn after لن and أن; give each mood its own key`);
}

/** Whether a vowelled word ends in a bare consonant: no short vowel, tanwīn or sukun after its last letter (a shadda may be there). */
const endsBare = (w: string) => !/[\u064B-\u0650\u0652]/.test(/[\u064B-\u0652]*$/.exec(w)![0]);

/**
 * The subjunctive after لَنْ, أَنْ, كَيْ, لِكَيْ and حَتّى, in every sentence of every module (R-107): a
 * listed present verb in its citation form takes its fatha wherever it stands inside the sentence, so
 * لَنْ أُسافِر في الصَّيْف is said لَنْ أُسافِرَ في الصَّيْف and أُرِيد أَنْ أَزُور عائِلَتِي is said أُرِيد أَنْ
 * أَزُورَ عائِلَتِي, as Part Three's sentences say it. A verb that ends the sentence is said in pause,
 * as cited. Only that vowel changes, so the word can still be spoken on its own.
 *
 * Checked by the verb's person and number, not its last letter (R-111 F-2): after these particles or
 * لَمْ, a verb for they, you to a woman, you to a group or two that still has its nūn (يصوتون) is the
 * indicative, which no vowel can mend, so the sentence is refused where it is built.
 */
function moods(vocs: string[], keys: string[]): string[] {
  return vocs.map((w, i) => {
    const [before, key] = [keys[i - 1], keys[i]];
    if (MOOD_AFTER.has(before) && dropsNun(key) && written(key).endsWith('ن'))
      throw new Error(`After ${before}, "${key}" (${entry(key).en}) drops its final nūn: use that form's own key, as يهاجروا is`);
    if (i === vocs.length - 1 || !SUBJUNCTIVE_AFTER.has(before)) return w;
    if (PRESENT_VERBS.has(keys[i]) && endsBare(w)) return w + FATHA;
    if (LONG_PRESENT_VERBS.has(keys[i]) && /(\u0650ي|\u064Fو)$/.test(w)) return w + FATHA;
    return w;
  });
}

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
 * A word that ends in a long vowel takes no ending: ا or ى, or a final ي or و that is not a consonant
 * (أَبِي, أَبُو, في; a consonant is doubled, as in عَرَبِيّ, or follows a sukun or fatha, as in رَأْي). A tanwīn fatha needs the alif the written word does not
 * have, so only a word ending in ة or اء takes it (مَدِينَةً, مَساءً), never كِتابً (TO-41C IV&V F-4).
 */
export function sameWord(cite: string, final: string): boolean {
  if (cite === final) return true;
  const [c, f] = [endOf(cite), endOf(final)];
  if (c.core !== f.core || c.shadda !== f.shadda || f.vowel.length > 1) return false;
  const letters = c.core.replace(MARKS, '');
  if (/[اى]$/.test(letters) || (!c.shadda && /[يو]$/.test(c.core) && !/[\u064E\u0652][يو]$/.test(c.core))) return false;
  return f.vowel !== TANWIN_FATHA || /(ة|اء)$/.test(letters);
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
  return { ...s, voc: finals.join(' ') };
}

const SAID = new Set<string>();
/**
 * Every sentence form spoken from a said() form, as heard (its own vowels, then the subjunctive and
 * any junction it marks), so the listening audit can tell a set ending from a wrong vowel.
 */
export const saidForms = (): ReadonlySet<string> => SAID;

/**
 * The sentence with other keys that say the same English (another word order, the subject pronoun
 * added), each word keeping the vowel its said() form gives it, except a word that now ends the
 * sentence, which is said in pause: أَنا أَلْعَب كُرَةَ القَدَم beside أَلْعَب كُرَةَ القَدَم (TO-41E).
 * A key the sentence has twice, or not at all, is cited. Without a said() form, the keys alone.
 */
export function rekeyed(s: Sentence, keys: string[]): Sentence {
  const out: Sentence = { en: s.en, keys, ...(s.join ? { join: true } : {}) };
  const words = s.voc?.split(' ');
  if (!words || !fits(s.keys, words)) return out;
  const own = new Map<string, string>();
  groups(s.keys, words).forEach((v, i) => {
    const k = s.keys[i];
    if (s.keys.indexOf(k) === s.keys.lastIndexOf(k)) own.set(k, v);
  });
  const vocs = keys.map((k, i) => {
    const mine = own.get(k);
    if (!mine) return entry(k).voc;
    if (i < keys.length - 1) return mine;
    // At the end, the last word is said in pause; the words of a phrase before it keep their vowels (كُرَةَ القَدَم).
    return [...mine.split(' ').slice(0, -1), entry(k).voc.split(' ').at(-1)].join(' ');
  });
  return said(out, vocs.join(' '));
}

/** Whether these vowelled words say these keys word for word (sameWord). */
function fits(keys: string[], finals: string[]): boolean {
  const cites = keys.flatMap((k) => entry(k).voc.split(' '));
  return finals.length === cites.length && finals.every((w, i) => sameWord(cites[i], w));
}

/**
 * Each key's vowelled form as the sentence says it: as given (said) or as cited, with the subjunctive
 * after لن and أن (moods), and joined at the article where it is marked (joinArticle). A sentence
 * whose keys were changed after said() (another word order of the same English) no longer fits its
 * `voc`, and is cited instead; rekeyed() carries its vowels over.
 */
function vocsOf(s: Sentence): { vocs: string[]; isSaid: boolean } {
  const cited = s.keys.map((k) => entry(k).voc);
  const words = s.voc?.split(' ');
  const own = words && fits(s.keys, words) ? groups(s.keys, words) : undefined;
  const vocs = moods(own ?? cited, s.keys);
  return { vocs: s.join ? joined(vocs, s.keys) : vocs, isSaid: !!own };
}

/** Vowelled words, one for each word of the keys, put back together key by key. */
function groups(keys: string[], words: string[]): string[] {
  let at = 0;
  return keys.map((k) => {
    const n = entry(k).voc.split(' ').length;
    at += n;
    return words.slice(at - n, at).join(' ');
  });
}

export function vocOf(s: Sentence): string {
  const { vocs, isSaid } = vocsOf(s);
  const voc = vocs.join(' ');
  if (isSaid) SAID.add(voc);
  return voc;
}

/** How a last vowel sounds in transliteration. */
const SOUND: Record<string, string> = { [FATHA]: 'a', [DAMMA]: 'u', [KASRA]: 'i', '\u064B': 'an', '\u064C': 'un', '\u064D': 'in' };

/**
 * One word's transliteration as the sentence says it: the cited one, with its last vowel as said, a
 * tāʾ marbūṭa heard as t, and a long ī or ū that takes the subjunctive fatha heard as iya or uwa
 * (ashtariya).
 */
function trWord(cite: string, final: string, tr: string): string {
  if (cite === final) return tr;
  const [c, f] = [endOf(cite), endOf(final)];
  let base = tr;
  const was = SOUND[c.vowel] ?? '';
  if (was && base.endsWith(was)) base = base.slice(0, -was.length);
  const now = SOUND[f.vowel] ?? '';
  if (now && c.core.endsWith('ة') && !base.endsWith('t')) base = base.replace(/h$/, '') + 't';
  if (now && /(\u0650ي|\u064Fو)$/.test(c.core)) base = base.replace(/ī$/, c.shadda ? 'iyy' : 'iy').replace(/ū$/, c.shadda ? 'uww' : 'uw');
  return base + now;
}

/** The article's first letters in a transliteration: al-, ash-, aṭ-, ..., and the al of alladhī, allatī, alladhīna. */
const ARTICLE_TR = /^a(l|[^\s-]{1,2})-|^a(?=ll(adh|at))/;

/** Whether a vowelled word ends in a tāʾ marbūṭa said in pause, with no vowel after it: its a is not run into the next word. */
const pausalTa = (voc: string) => voc.endsWith('ة');

/**
 * The transliteration of a sentence as it is said (40C-15): each word's own, with the vowel the
 * sentence gives its last letter, and the article's a dropped after a word that ends in a vowel,
 * as the conversations write it (mina l-jāmiʿa, fī sh-shaqqa, ṣadīqī lladhī); after a consonant the
 * article keeps its a, as the voice says it there, and so it does after a tāʾ marbūṭa said in pause
 * (as-sāʿa as-sābiʿa, never a mixed as-sāʿa s-sābiʿa; TO-41C IV&V F-3).
 */
export function trOf(s: Sentence): string {
  const { vocs } = vocsOf(s);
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
      return before && article && /[aiuāīū]$/.test(before.tr) && !pausalTa(before.voc) ? w.tr.slice(1) : w.tr;
    })
    .join(' ');
}

/**
 * The transliteration of a word bank's Arabic answer as it is spoken after Check: its answer keys (the
 * tiles that build it, in order) read with the vowels of `answerSay`, so it follows what the learner
 * hears (qad yaktubu l-kātib), not each tile's own transliteration side by side (R-111). Undefined when
 * a tile has no key or the spoken sentence does not say those keys word for word.
 */
export function answerTr(ex: WordBankExercise): string | undefined {
  if (ex.answerLang !== 'ar' || !ex.answerSay) return undefined;
  const used = new Set<number>();
  const keys: string[] = [];
  for (const w of ex.answers[0] ?? []) {
    const i = ex.tiles.findIndex((t, j) => !used.has(j) && typeof t !== 'string' && t.text === w && !!t.key && t.key in VOCAB);
    if (i < 0) return undefined;
    used.add(i);
    keys.push((ex.tiles[i] as { key: string }).key);
  }
  const said = ex.answerSay.trim();
  // A sentence that is one phrase of the vocabulary, said as that phrase (ما اسْمُك): the phrase's own.
  const phrase = VOCAB[ex.answers[0].join(' ')];
  if (phrase?.voc === said) return phrase.tr;
  if (!keys.length) return undefined;
  if (fits(keys, said.split(/\s+/))) return trOf({ en: '', keys, voc: said });
  // A vowel said() cannot carry (the fatha on أَشْتَرِيَ) comes from the joining rules: read the keys as they do.
  const built = [
    { en: '', keys },
    { en: '', keys, join: true },
  ].find((s) => vocsOf(s).vocs.join(' ') === said);
  return built && trOf(built);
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
      const say = VOCAB[key] && alone(key);
      return say ? { a: written(key), b: en, say } : { a: written(key), b: en };
    }),
  };
}

/**
 * Twins that exist only for the vowel a sentence gives the word: a case ending (عدة|gen, بطلة|acc,
 * عميقة|nom), the subjunctive (يطبق|sub), the joining vowel (أسست|wasl), أَيْنَ inside a sentence (أين|q).
 */
const SENTENCE_VOWEL = /\|(gen|nom|acc|sub|wasl|q)$/;

/**
 * A word as it is said on its own, in its citation form: for a twin that exists only for a sentence
 * vowel, its base key's form, so a tile tapped alone says عِدَّة, not عِدَّةِ (R-109 F-A). The sentence
 * itself keeps the twin's vowel.
 */
function alone(key: string): string {
  const base = written(key);
  return SENTENCE_VOWEL.test(key) && VOCAB[base] ? VOCAB[base].voc : entry(key).voc;
}

const tile = (key: string) => ({ text: written(key), say: alone(key), key });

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
  return { kind: 'build', word: written(key), say: alone(key), gloss: entry(key).en, extra, key, tr: entry(key).tr };
}

/**
 * A Write about it cue an author writes (CourseLesson.writeAbout): the instruction, and the lesson's
 * own sentence as the model the learner compares with, shown and spoken as the lesson has it.
 */
export function cue(instruction: string, model: Sentence): ComposeExercise['cues'][number] {
  return { cue: instruction, ar: textOf(model), say: vocOf(model), en: model.en };
}
