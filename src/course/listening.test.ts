import { describe, expect, it } from 'vitest';
import { LETTER_NAMES_AR } from '../audio/speech';
import type { ChooseExercise, Exercise, WriteExercise } from '../exercises/types';
import { splitWords } from '../writing/sentence';
import { MODULES } from '.';
import { dictate, joinArticle, respond, S, saidForms, vocOf } from './build';
import { asMode, sameEn, writablesOf } from './drills';
import { VOCAB, written } from './vocab';

/**
 * The listening audit (TO-29, Charter amendment A-3: AF-6, AF-7, AF-8). Five checks, each a pure
 * function that lists what is wrong with one item, run over every item of the course and over every
 * dictation asMode makes (drills, Today and Keep writing all ask through asMode). The last block
 * breaks a copy of real items and shows each check fails on it.
 *
 * 1. A dictation, or any item that plays its own text, says exactly that text: its audio's words,
 *    vowel marks removed, are the text's words; where the item has VOCAB keys, the audio is the keys'
 *    vowelled forms, with or without the joining vowel before the article (joinArticle), or a form
 *    said() checked word by word, with the endings connected speech gives (TO-41C). A single
 *    letter or numeral plays its name.
 * 2. A dictation (Listen and write) carries no other answers: it accepts only what it plays.
 * 3. A Listen and answer item has a Hint, a prompt, no em dash, and a prompt that says what to answer:
 *    it gives the instruction and names something the Hint says, in sentence case, and says as whom
 *    when the question is put to a woman or the answer is a man's or a woman's words.
 * 4. Every accepted answer of every write item is made of VOCAB words, and its vowelled form has as
 *    many words as its text.
 * 5. A 'heard' check's right option is the word it plays.
 * 6. A trace, copy or recall item that asMode makes (drills, Today, Keep writing) accepts only answers
 *    that say its English: its prompt states one sentence, and a short or yes-or-no answer to a
 *    Listen and answer question (في واشنطن for "I live in Washington.") is not that sentence (R-70).
 *    A final full stop does not change the English: "I don't understand" is "I don't understand." (sameEn).
 */

// ---------- helpers ----------

const MARKS = /[ً-ْٰـ]/g;
const bare = (s: string) => s.replace(MARKS, '');
const words = (s: string) => splitWords(s.replace(/["“”«»()]/g, ' '));
const same = (a: string[], b: string[]) => a.length === b.length && a.every((w, i) => w === b[i]);

/** Written forms of every VOCAB key, word by word, so a text without keys can still be checked. */
const VOCAB_WORDS = new Set(Object.keys(VOCAB).flatMap((k) => words(written(k))));

const isLetter = (text: string) => [...text].length === 1;
const isDictation = (ex: WriteExercise) => ex.title === 'Listen and write';
const isRespond = (ex: WriteExercise) => ex.title === 'Listen and answer';
/** Plays its own text: dictation, and a New words recall that plays the word it asks for. */
const playsText = (ex: WriteExercise) => !!ex.audio && !isRespond(ex);

// ---------- the five checks ----------

/** Check 1: the audio says exactly the text. */
function audioProblems(ex: WriteExercise): string[] {
  if (!playsText(ex)) return [];
  const audio = ex.audio!;
  if (isLetter(ex.text)) return LETTER_NAMES_AR[ex.text] === audio ? [] : [`plays “${audio}” for the letter ${ex.text}`];
  const heard = words(audio);
  if (!same(heard.map(bare), words(ex.text))) return [`plays “${audio}” but asks for “${ex.text}”`];
  if (ex.keys?.length && ex.keys.every((k) => k in VOCAB)) {
    const plain = words(vocOf({ en: '', keys: ex.keys }));
    const joined = words(vocOf(joinArticle({ en: '', keys: ex.keys })));
    const connected = saidForms().has(heard.join(' '));
    if (!same(heard, plain) && !same(heard, joined) && !connected)
      return [`plays “${audio}”, not its words' vowelled forms “${plain.join(' ')}”`];
  }
  return [];
}

/** Check 2: a dictation accepts only the sentence it plays. */
function dictationAnswerProblems(ex: WriteExercise): string[] {
  return isDictation(ex) && ex.answers?.length
    ? [`dictation of “${ex.text}” also accepts ${ex.answers.map((a) => `“${a.text}”`).join(', ')}`]
    : [];
}

const STOP = new Set(
  'the and you your are was were his her its this that these with for from what who where when how why which not does did don dont will won wont have has had can about than then there here yes into also too'.split(
    ' ',
  ),
);
const contentWords = (en: string) =>
  en
    .replace(/\([^)]*\)/g, ' ')
    .toLowerCase()
    .replace(/[’']/g, '')
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 3 && !STOP.has(w));

/** Check 3: a Listen and answer item says what to answer, with a Hint to fall back on. */
function respondProblems(ex: WriteExercise): string[] {
  if (!isRespond(ex)) return [];
  const out: string[] = [];
  const prompt = ex.prompt.trim();
  const hint = ex.hint?.trim() ?? '';
  if (!hint) out.push('no hint');
  if (!prompt) out.push('empty prompt');
  if (/—/.test(prompt) || /—/.test(hint)) out.push('em dash');
  if (!prompt) return out;
  if (!/^[A-Z]/.test(prompt) || /\b[A-Z]{2,}\b/.test(prompt)) out.push(`prompt not in sentence case: “${prompt}”`);
  if (!/\b(answer|reply|respond|say|tell|write|give)\b/i.test(prompt)) out.push(`prompt gives no instruction: “${prompt}”`);
  const named = contentWords(hint);
  const said = new Set(contentWords(prompt));
  if (named.length && !named.some((w) => said.has(w))) out.push(`prompt names nothing the answer says: “${prompt}” (hint “${hint}”)`);
  const toWoman = /\(to a woman\)/.test(ex.reveal?.en ?? '');
  const voiced = /\(a (man|woman) speaking\)/.test(`${hint} ${ex.en ?? ''}`);
  if ((toWoman || voiced) && !/\bas\b/i.test(prompt)) out.push(`prompt does not say as whom: “${prompt}”`);
  return out;
}

/** Check 4: accepted answers are VOCAB words, with a vowelled form word for word. */
function answerProblems(ex: WriteExercise): string[] {
  const out: string[] = [];
  for (const a of [{ text: ex.text, say: ex.say, keys: ex.keys }, ...(ex.answers ?? [])]) {
    if (isLetter(a.text)) continue;
    if (a.keys?.length) {
      const missing = a.keys.filter((k) => !(k in VOCAB));
      if (missing.length) out.push(`“${a.text}”: ${missing.join(', ')} not in VOCAB`);
      else if (a.keys.map(written).join(' ') !== a.text) out.push(`“${a.text}”: keys spell “${a.keys.map(written).join(' ')}”`);
    } else {
      const missing = words(a.text).filter((w) => !VOCAB_WORDS.has(w));
      if (missing.length) out.push(`“${a.text}”: ${missing.join(', ')} not in VOCAB`);
    }
    if (!a.say) out.push(`“${a.text}” has no vowelled form`);
    else if (words(a.say).length !== words(a.text).length)
      out.push(`“${a.text}” is vowelled “${a.say}”, ${words(a.say).length} words for ${words(a.text).length}`);
  }
  return out;
}

/** Check 5: a 'heard' check's right option is what it plays. */
function heardProblems(ex: ChooseExercise): string[] {
  if (ex.variant !== 'heard') return [];
  const right = ex.options.find((o) => o.text === ex.answer);
  if (!right) return [`no option is the answer “${ex.answer}”`];
  if (ex.answer !== ex.ask || (right.say ?? right.text) !== ex.ask)
    return [`plays “${ex.ask}” but the right option is “${right.say ?? right.text}”`];
  if (right.key !== ex.key || VOCAB[ex.key]?.voc !== ex.ask)
    return [`plays “${ex.ask}” for ${ex.key}, whose vowelled form is “${VOCAB[ex.key]?.voc}”`];
  return [];
}

/** Check 6: an item asked from its English accepts only answers that say that English. */
function englishProblems(ex: WriteExercise): string[] {
  if (isDictation(ex) || isRespond(ex) || ex.audio) return [];
  return (ex.answers ?? [])
    .filter((a) => !sameEn(a.en, ex.en))
    .map((a) => `“${ex.en}” also accepts “${a.text}” (“${a.en ?? 'no English'}”)`);
}

function problems(ex: Exercise): string[][] {
  if (ex.kind === 'choose') return [[], [], [], [], heardProblems(ex), []];
  if (ex.kind !== 'write') return [[], [], [], [], [], []];
  return [audioProblems(ex), dictationAnswerProblems(ex), respondProblems(ex), answerProblems(ex), [], englishProblems(ex)];
}

// ---------- the course ----------

interface Item {
  where: string;
  module: string;
  ex: Exercise;
}

const LESSON_ITEMS: Item[] = MODULES.flatMap((m) =>
  m.lessons.flatMap((l) =>
    Object.entries(l.parts).flatMap(([part, exs]) => exs.map((ex) => ({ where: `${l.id} ${part}`, module: m.id, ex }))),
  ),
);
const MADE_ITEMS: Item[] = MODULES.flatMap((m) =>
  m.lessons.flatMap((l) =>
    writablesOf([l]).flatMap((ex) =>
      (['trace', 'copy', 'recall', 'dictation'] as const).map((id) => ({
        where: `${l.id} asMode ${id}`,
        module: m.id,
        ex: asMode(ex, id),
      })),
    ),
  ),
);

function failures(items: Item[], check: number) {
  return items.flatMap(({ where, module, ex }) =>
    problems(ex)[check - 1].map((p) => ({ where, module, text: ex.kind === 'write' ? ex.text : ex.kind === 'choose' ? ex.ask : '', p })),
  );
}

describe('listening audit (TO-29)', () => {
  it('finds every kind of listening item in the course', () => {
    const writes = LESSON_ITEMS.map((i) => i.ex).filter((ex): ex is WriteExercise => ex.kind === 'write');
    expect(writes.filter(isDictation).length).toBeGreaterThan(250);
    expect(writes.filter(isRespond).length).toBeGreaterThan(150);
    expect(writes.filter((ex) => playsText(ex) && !isDictation(ex)).length).toBeGreaterThan(800);
    expect(LESSON_ITEMS.filter((i) => i.ex.kind === 'choose' && i.ex.variant === 'heard').length).toBeGreaterThan(200);
    expect(MADE_ITEMS.filter((i) => i.ex.kind === 'write' && isDictation(i.ex)).length).toBeGreaterThan(1000);
  });

  it('1. every dictation, in lessons or made by asMode, plays exactly its text', () => {
    expect(failures([...LESSON_ITEMS, ...MADE_ITEMS], 1)).toEqual([]);
  });

  it('2. no dictation, in lessons or made by asMode, accepts anything it does not play', () => {
    expect(failures([...LESSON_ITEMS, ...MADE_ITEMS], 2)).toEqual([]);
  });

  it('3. every Listen and answer item has a Hint and a prompt that says what to answer', () => {
    expect(failures(LESSON_ITEMS, 3)).toEqual([]);
  });

  it('4. every accepted answer of every write item is VOCAB words with a matching vowelled form', () => {
    expect(failures([...LESSON_ITEMS, ...MADE_ITEMS], 4)).toEqual([]);
  });

  it('5. every heard check plays its right option', () => {
    expect(failures(LESSON_ITEMS, 5)).toEqual([]);
  });

  it('6. every trace, copy and recall item made by asMode accepts only answers that say its English (R-70)', () => {
    const made = MADE_ITEMS.filter((i) => i.ex.kind === 'write' && !isDictation(i.ex));
    expect(made.filter((i) => i.ex.kind === 'write' && i.ex.answers?.length).length).toBeGreaterThan(50);
    expect(failures(made, 6)).toEqual([]);
  });
});

// ---------- each check fails on a broken copy ----------

const write = (where: string, pick: (ex: WriteExercise) => boolean): WriteExercise => {
  const found = LESSON_ITEMS.find((i) => i.where.startsWith(where) && i.ex.kind === 'write' && pick(i.ex))?.ex;
  if (found?.kind !== 'write') throw new Error(`no item in ${where}`);
  return found;
};

describe('each listening check fails on a broken copy', () => {
  it('1. a dictation whose audio is another sentence, or is vowelled wrong, or a letter that plays another name', () => {
    const ex = write('ak1-c1 listen', isDictation);
    expect(audioProblems(ex)).toEqual([]);
    expect(audioProblems({ ...ex, audio: 'أَسْكُنُ في شِيكاغُو' })).not.toEqual([]);
    // Same letters, other vowels: only the keys catch it.
    expect(audioProblems({ ...ex, audio: ex.audio!.replace('َ', 'ُ') })).not.toEqual([]);
    // The joining vowel is allowed where joinArticle puts it, and its absence is too.
    const fromAlex = dictate(joinArticle(S("I'm from Alexandria.", 'أنا', 'من', 'الإسكندرية')));
    expect(fromAlex.audio).toContain('مِنَ ال');
    expect(audioProblems(fromAlex)).toEqual([]);
    expect(audioProblems({ ...fromAlex, audio: fromAlex.audio!.replace('مِنَ', 'مِنِ') })).not.toEqual([]);
    // A sentence said with its case endings (TO-41C, ak2-l4) passes as said() checked it; another ending fails.
    const cased = write('ak2-l4 listen', isDictation);
    expect(cased.audio).toBe('نُرْسِلُ الدَّعْوَةَ في شَهْرِ مايُو');
    expect(audioProblems(cased)).toEqual([]);
    expect(audioProblems({ ...cased, audio: cased.audio!.replace('نُرْسِلُ', 'نُرْسِلَ') })).not.toEqual([]);
    const letter = write('ab-u2 listen', (x) => isDictation(x) && isLetter(x.text));
    expect(audioProblems(letter)).toEqual([]);
    expect(
      audioProblems({ ...letter, audio: LETTER_NAMES_AR['ت'] === letter.audio ? LETTER_NAMES_AR['ب'] : LETTER_NAMES_AR['ت'] }),
    ).not.toEqual([]);
    // A dictation made from a Listen and answer item plays its model, so it passes; swap the model and it fails.
    const r = write('ak1-c1 listen', isRespond);
    const made = asMode(r, 'dictation');
    expect(audioProblems(made)).toEqual([]);
    expect(audioProblems({ ...made, audio: r.audio })).not.toEqual([]);
  });

  it('2. a dictation that keeps other answers, as asMode did before TO-29', () => {
    const r = write('ak1-c1 listen', (x) => isRespond(x) && !!x.answers?.length);
    const made = asMode(r, 'dictation');
    expect(dictationAnswerProblems(made)).toEqual([]);
    expect(dictationAnswerProblems({ ...made, answers: r.answers })).not.toEqual([]);
    const d = write('m1-l1 listen', isDictation);
    expect(dictationAnswerProblems({ ...d, answers: [{ text: 'شكرا', say: 'شُكْرًا' }] })).not.toEqual([]);
  });

  it('3. a Listen and answer item with no hint, no prompt, an em dash, or a prompt that does not say what to answer', () => {
    const r = write('ak1-c1 listen', isRespond);
    expect(respondProblems(r)).toEqual([]);
    expect(respondProblems({ ...r, hint: undefined })).not.toEqual([]);
    expect(respondProblems({ ...r, prompt: '' })).not.toEqual([]);
    expect(respondProblems({ ...r, prompt: `${r.prompt.replace(':', ' —')}` })).not.toEqual([]);
    expect(respondProblems({ ...r, prompt: 'Write your answer.' })).not.toEqual([]);
    expect(respondProblems({ ...r, prompt: 'Answer.' })).not.toEqual([]);
    expect(respondProblems({ ...r, prompt: r.prompt.toUpperCase() })).not.toEqual([]);
    // A build 4 prompt (ak1-c4): "Do you drink coffee?" with only "Answer: you don't."
    const asked = respond({ voc: 'هَلْ تَشْرَبُ القَهْوَة؟', en: 'Do you drink coffee? (to a man)' }, "Answer: you don't.", [
      S("I don't drink coffee.", 'لا', 'أشرب', 'القهوة'),
    ]);
    expect(respondProblems(asked)).not.toEqual([]);
    // Put to a woman, the prompt must say as whom.
    const mona = write('ak1-c1 listen', (x) => isRespond(x) && /to a woman/.test(x.reveal?.en ?? ''));
    expect(respondProblems(mona)).toEqual([]);
    expect(respondProblems({ ...mona, prompt: mona.prompt.replace(/as Mona,? ?/, '') })).not.toEqual([]);
    // respond() always sets a Hint: the model's English, or the one passed in.
    expect(respond({ voc: 'مَرْحَبًا', en: 'Hi.' }, 'Answer hi.', [S('Hi.', 'مرحبا')]).hint).toBe('Hi.');
    expect(respond({ voc: 'مَرْحَبًا', en: 'Hi.' }, 'Answer hi.', [S('Hi.', 'مرحبا')], { hint: 'Hello.' }).hint).toBe('Hello.');
  });

  it('4. an accepted answer with a word missing from VOCAB, or a vowelled form with another word count', () => {
    const r = write('ak1-c1 listen', (x) => isRespond(x) && !!x.answers?.length);
    expect(answerProblems(r)).toEqual([]);
    const a = r.answers![0];
    expect(answerProblems({ ...r, answers: [{ ...a, keys: [...a.keys!, 'كلمة ليست هنا'] }] })).not.toEqual([]);
    expect(answerProblems({ ...r, answers: [{ text: `${a.text} زززز`, say: `${a.say} زَزْزْز` }] })).not.toEqual([]);
    expect(answerProblems({ ...r, answers: [{ ...a, say: a.say!.split(' ').slice(1).join(' ') }] })).not.toEqual([]);
    expect(answerProblems({ ...r, answers: [{ text: a.text }] })).not.toEqual([]);
  });

  it('6. a recall, trace or copy item that keeps a short answer, or an answer with no English, as asMode did before R-70', () => {
    const r = write('ak1-c1 listen', (x) => isRespond(x) && x.text === 'أسكن في واشنطن');
    for (const id of ['trace', 'copy', 'recall'] as const) {
      const made = asMode(r, id);
      expect(made.answers?.length, id).toBe(1);
      expect(englishProblems(made), id).toEqual([]);
      expect(englishProblems({ ...made, answers: r.answers }), id).not.toEqual([]);
      expect(englishProblems({ ...made, answers: made.answers!.map((a) => ({ text: a.text, say: a.say, keys: a.keys })) }), id).not.toEqual(
        [],
      );
    }
    // The same English with or without a final full stop says the same thing; any other change of words does not (F1).
    const made = asMode(r, 'recall');
    const [kept] = made.answers!;
    expect(englishProblems({ ...made, en: 'I live in Washington' })).toEqual([]);
    expect(englishProblems({ ...made, en: 'I live in Washington', answers: [{ ...kept, en: 'I live in Chicago.' }] })).not.toEqual([]);
  });

  it('5. a heard check whose right option is not what it plays', () => {
    const heard = LESSON_ITEMS.map((i) => i.ex).find((ex): ex is ChooseExercise => ex.kind === 'choose' && ex.variant === 'heard')!;
    expect(heardProblems(heard)).toEqual([]);
    const other = heard.options.find((o) => o.text !== heard.answer)!;
    expect(heardProblems({ ...heard, ask: other.say! })).not.toEqual([]);
    expect(
      heardProblems({ ...heard, options: heard.options.map((o) => (o.text === heard.answer ? { ...o, say: other.say } : o)) }),
    ).not.toEqual([]);
    expect(heardProblems({ ...heard, key: other.key! })).not.toEqual([]);
  });
});
