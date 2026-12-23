import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe as group, expect, it } from 'vitest';
import { makePracticeSet } from '../ai/practice';
import { dictate, S } from '../course/build';
import { describe } from '../course/letters';
import { entry } from '../course/vocab';
import { chooseOf, recallOf } from '../course/words';
import { arabic } from '../script/arabic';
import { ARABIC_LETTER_NAMES } from '../script/arabicNames';
import type { ScoreResult } from '../writing/scorer';
import {
  bitsText,
  dotMap,
  oneStop,
  explain,
  explainText,
  firstLetterDiff,
  letterDiff,
  matchNote,
  ordinal,
  tileDiff,
  type ExplainRow,
} from './explain';
import { ExplainSlip } from './ExplainSlip';
import type { ChooseExercise, Exercise, WriteExercise } from './types';

/** Gamify addendum 3.5 and 3.6: one fixture per template row, from real course data. */

const text = (rows: ExplainRow[], mark: ExplainRow['mark']) => {
  const r = rows.find((x) => x.mark === mark);
  return r ? bitsText(r.bits) : undefined;
};
const result = (over: Partial<ScoreResult> = {}): ScoreResult =>
  ({
    score: 30,
    precision: 0,
    recall: 0,
    refToInk: null,
    missed: [],
    hints: [],
    confusedWith: null,
    dots: null,
    ...over,
  }) as unknown as ScoreResult;
const tiers = [['السلام عليكم', 'الحمد لله', 'شكرا', 'كيف حالك', 'بيت', 'كتاب', 'باب', 'قلم']];
const pickOf = (ex: ChooseExercise, key: string) => ex.options.findIndex((o) => o.key === key);

group('choose templates', () => {
  it('meaning: the answer and what the pick means', () => {
    const ex = chooseOf('السلام عليكم', 'meaning', tiers, 't');
    const pick = ex.options.findIndex((o) => o.key && o.key !== 'السلام عليكم');
    const p = entry(ex.options[pick].key!);
    const rows = explain(ex, { kind: 'choose', picked: pick }, arabic);
    expect(text(rows, 'answer')).toBe(`السَّلامُ عَلَيْكُم (as-salāmu ʿalaykum) means “hello (peace be upon you)”.`);
    expect(text(rows, 'yours')).toBe(`“${p.en}” is ${p.voc} (${p.tr}).`);
    expect(text(rows, 'why')).toBeUndefined();
  });

  it('arabic and heard, with the first different letter for heard', () => {
    const ex = chooseOf('كتاب', 'arabic', [['كتاب', 'كلب', 'باب', 'بيت', 'قلم', 'شكرا']], 'x');
    const rows = explain(ex, { kind: 'choose', picked: ex.options.findIndex((o) => o.key !== 'كتاب') }, arabic);
    expect(text(rows, 'answer')).toBe(`“${entry('كتاب').en}” is ${entry('كتاب').voc} (${entry('كتاب').tr}).`);
    expect(text(rows, 'yours')).toMatch(/ means “.+”\.$/);
    const heard: ChooseExercise = { ...ex, variant: 'heard', ask: entry('كتاب').voc };
    const kalb = pickOf(heard, 'كلب');
    if (kalb >= 0) {
      const h = explain(heard, { kind: 'choose', picked: kalb }, arabic);
      expect(text(h, 'answer')).toBe(`You heard ${entry('كتاب').voc} (${entry('كتاب').tr}), “${entry('كتاب').en}”.`);
      expect(text(h, 'why')).toBe('Listen for the second letter: ت (tāʾ), not ل (lām).');
    }
  });

  it('firstLetterDiff counts the article and skips spaces', () => {
    expect(firstLetterDiff('كتاب', 'كلب', arabic)).toEqual({ index: 1, a: 'ت', b: 'ل' });
    expect(firstLetterDiff('السلام عليكم', 'السكر', arabic)?.index).toBe(3);
    expect(firstLetterDiff('باب', 'بابا', arabic)).toBeNull();
    expect(ordinal(2)).toBe('second');
    expect(ordinal(11)).toBeUndefined();
  });
});

group('word bank, letter builder, match', () => {
  it('tileDiff finds an extra, a missing, and an out-of-place tile against the closest answer', () => {
    expect(tileDiff(['أنا', 'من', 'بيت'], [['أنا', 'من', 'أمريكا']])).toEqual({ type: 'extra', tile: 'بيت' });
    expect(tileDiff(['أنا', 'من'], [['أنا', 'من', 'أمريكا']])).toEqual({ type: 'missing', tile: 'أمريكا' });
    expect(tileDiff(['من', 'أنا', 'أمريكا'], [['أنا', 'من', 'أمريكا']])).toEqual({ type: 'order', word: 1, expected: 'أنا', got: 'من' });
    expect(
      tileDiff(
        ['I', 'am', 'here'],
        [
          ['Here', 'I', 'am'],
          ['I', 'am', 'here.'],
        ],
      ),
    ).toBeNull();
  });

  it('word bank rows in Arabic and in English', () => {
    const ar: Exercise = {
      kind: 'wordbank',
      prompt: 'I am fine.',
      promptLang: 'en',
      answerLang: 'ar',
      tiles: [
        { text: 'أنا', say: 'أَنا', key: 'أنا' },
        { text: 'بخير', say: 'بِخَيْر', key: 'بخير' },
        { text: 'بيت', say: 'بَيْت', key: 'بيت' },
      ],
      answers: [['أنا', 'بخير']],
      answerSay: 'أَنا بِخَيْر',
    };
    const rows = explain(ar, { kind: 'wordbank', tiles: ['أنا', 'بيت'] }, arabic);
    expect(text(rows, 'answer')).toBe(`أنا بخير (${entry('أنا').tr} ${entry('بخير').tr}) means “I am fine.”`);
    expect(text(rows, 'yours')).toBe('أنا بيت');
    expect(text(rows, 'why')).toBe(`بيت is not in this sentence. It means “${entry('بيت').en}”.`);
    const en: Exercise = {
      kind: 'wordbank',
      prompt: 'أَنا بِخَيْر',
      promptLang: 'ar',
      answerLang: 'en',
      tiles: ['I', 'am', 'fine', 'house'],
      answers: [['I', 'am', 'fine']],
    };
    const e = explain(en, { kind: 'wordbank', tiles: ['am', 'I', 'fine'] }, arabic);
    expect(text(e, 'answer')).toBe('أَنا بِخَيْر means “I am fine”.');
    expect(text(e, 'why')).toBe('The words are right. Word 1 is “I”, not “am”.');
  });

  it('letter builder: the letter in the wrong place, or one not in the word', () => {
    const ex: Exercise = { kind: 'build', word: 'كتاب', say: 'كِتاب', gloss: 'book', extra: ['ث'], key: 'كتاب', tr: 'kitāb' };
    expect(letterDiff(['ك', 'ث', 'ا', 'ب'], 'كتاب')).toEqual({ slot: 2, want: 'ت', got: 'ث', extra: true });
    const rows = explain(ex, { kind: 'build', letters: ['ك', 'ب', 'ا', 'ت'] }, arabic);
    expect(text(rows, 'answer')).toBe('كِتاب (kitāb) means “book”.');
    expect(text(rows, 'why')).toBe('Letter 2 is ت (tāʾ), not ب (bāʾ).');
    expect(text(explain(ex, { kind: 'build', letters: ['ك', 'ث', 'ا', 'ب'] }, arabic), 'why')).toBe('ث (thāʾ) is not in this word.');
  });

  it('match note names both pairs', () => {
    const m: Exercise = {
      kind: 'match',
      prompt: '',
      aLang: 'ar',
      bLang: 'en',
      pairs: [
        { a: 'باب', b: 'door', say: 'بَاب' },
        { a: 'بيت', b: 'house', say: 'بَيْت' },
      ],
    };
    expect(bitsText(matchNote(m, 0, 1))).toBe('Not a pair. بَاب is “door”. “house” is بَيْت.');
  });
});

group('pen templates and the Why row', () => {
  it('a New words recall (audio, no reveal) is Recall, never "You heard" (F-2)', () => {
    const ex = recallOf('بيت');
    expect(ex.audio).toBeTruthy();
    expect(ex.reveal).toBeUndefined();
    const dots = { expected: 5, got: 3, ok: false, hint: 'This word has 5 dots. You wrote 3.' };
    const rows = explain(
      ex,
      { kind: 'write', result: result({ dots, hints: [dots.hint] }), target: { text: ex.text, say: ex.say, keys: ex.keys } },
      arabic,
    );
    expect(text(rows, 'answer')).toBe('“house” is بَيْت (bayt).');
    expect(text(rows, 'why')).toBe('This word has 5 dots. Your ink has 3 dots. Dots: ب 1 below, ي 2 below, ت 2 above.');
    expect(explainText(rows)).not.toMatch(/You heard/);
    expect(bitsText(dotMap('بيت', arabic))).toBe('ب 1 below, ي 2 below, ت 2 above');
  });

  it('a dictation is Listen and write', () => {
    const ex = dictate(S('A house.', 'بيت'));
    const rows = explain(ex, { kind: 'write', result: result(), target: { text: ex.text, say: ex.say, keys: ex.keys } }, arabic);
    expect(text(rows, 'answer')).toBe(`You heard ${ex.reveal!.ar}, “A house.”`);
    expect(text(rows, 'why')).toBe('Compare with the green model and try again.');
    expect(text(explain(ex, { kind: 'write', result: result(), target: { text: ex.text }, retried: true }, arabic), 'why')).toBe(
      'Compare with the green model.',
    );
  });

  it('a confused letter names what the ink looks like, with its dots', () => {
    const ex: WriteExercise = { kind: 'write', mode: 'copy', text: 'ب', prompt: '', en: describe('ب') };
    const rows = explain(
      ex,
      {
        kind: 'write',
        result: result({ confusedWith: 'ث', hints: ['This looks more like ث (thāʾ). Check the dots.'] }),
        target: { text: 'ب' },
      },
      arabic,
    );
    expect(text(rows, 'answer')).toBe('ب is bāʾ, the b sound. It has 1 dot below.');
    expect(text(rows, 'why')).toBe('Yours looks more like ث (thāʾ, th as in think), with 3 dots above.');
  });

  it('a sentence word has its own Answer row, counted from 1', () => {
    const ex: WriteExercise = {
      kind: 'write',
      mode: 'recall',
      text: 'البيت كبير',
      prompt: '',
      en: 'The house is big.',
      keys: ['البيت', 'كبير'],
    };
    const rows = explain(
      ex,
      { kind: 'write', result: result(), target: { text: 'كبير', say: entry('كبير').voc, keys: ['كبير'] }, word: 1 },
      arabic,
    );
    expect(text(rows, 'answer')).toBe(`Word 2 is ${entry('كبير').voc} (${entry('كبير').tr}), “${entry('كبير').en}”.`);
  });

  it('missing fields drop their clause, never "undefined" (F-6)', () => {
    const set = makePracticeSet(['ب'], []);
    for (const ex of set.exercises.filter((x): x is WriteExercise => x.kind === 'write')) {
      const rows = explain(ex, { kind: 'write', result: result(), target: { text: ex.text } }, arabic);
      expect(text(rows, 'answer')).toBe('ب is bāʾ, the b sound. It has 1 dot below.');
      expect(explainText(rows)).not.toMatch(/undefined/);
    }
    const noKeys: WriteExercise = { kind: 'write', mode: 'copy', text: 'بيت كبير', prompt: '', en: 'A big house.' };
    expect(text(explain(noKeys, { kind: 'write', result: result(), target: { text: noKeys.text } }, arabic), 'answer')).toBe(
      'بيت كبير means “A big house.”',
    );
  });
});

group('You wrote (AF-9)', () => {
  const sentence: WriteExercise = {
    kind: 'write',
    mode: 'recall',
    text: 'البيت كبير',
    say: 'اَلْبَيْتُ كَبِير',
    prompt: '',
    en: 'The house is big.',
    keys: ['البيت', 'كبير'],
  };
  const miss = (wrote?: string | null, target = { text: 'كبير', say: entry('كبير').voc, keys: ['كبير'] }) =>
    explain(sentence, { kind: 'write', result: result(), target, word: 1, wrote }, arabic);

  it('names the word the recognizer read, with its transliteration and meaning from VOCAB', () => {
    const rows = miss('كتاب');
    expect(rows.map((r) => r.label)).toEqual(['Answer', 'You wrote', 'Why']);
    expect(text(rows, 'yours')).toBe(`${entry('كتاب').voc} (kitāb), “book”.`);
    expect(explainText(rows)).toContain(`You wrote: ${entry('كتاب').voc} (kitāb), “book”.`);
  });

  it('a word of the item itself takes the item’s vowelled form and key', () => {
    const rows = miss('البيت');
    expect(text(rows, 'yours')).toBe(`اَلْبَيْتُ (${entry('البيت').tr}), “${entry('البيت').en}”.`);
  });

  it('a word VOCAB does not have is shown on its own, still with its speaker button', () => {
    const rows = miss('مكتبتنا');
    const r = rows.find((x) => x.mark === 'yours')!;
    expect(bitsText(r.bits)).toBe('مكتبتنا.');
    expect(r.bits[0]).toMatchObject({ ar: 'مكتبتنا', speak: true });
  });

  it('a letter is shown with its name and spoken by name', () => {
    const ex: WriteExercise = { kind: 'write', mode: 'recall', text: 'ب', prompt: '', en: describe('ب') };
    const rows = explain(ex, { kind: 'write', result: result(), target: { text: 'ب' }, wrote: 'ت' }, arabic);
    expect(text(rows, 'yours')).toBe('ت (tāʾ).');
    expect(rows.find((r) => r.mark === 'yours')!.bits[0]).toMatchObject({ ar: 'ت', speak: true });
    expect(text(explain(ex, { kind: 'write', result: result(), target: { text: 'ب' }, wrote: 'ة' }, arabic), 'yours')).toBe(
      'ة (tāʾ marbūṭa).',
    );
  });

  it('no row when nothing is named, and never the target the ink just missed', () => {
    for (const wrote of [undefined, null, '', 'كبير']) {
      const rows = miss(wrote);
      expect(rows.some((r) => r.label === 'You wrote')).toBe(false);
      expect(rows.map((r) => r.mark)).toEqual(['answer', 'why']);
    }
    // A single word item too.
    const ex = recallOf('بيت');
    const one = (wrote: string | null) =>
      explain(ex, { kind: 'write', result: result(), target: { text: ex.text, say: ex.say, keys: ex.keys }, wrote }, arabic);
    expect(one('بيت').some((r) => r.mark === 'yours')).toBe(false);
    expect(one(null).some((r) => r.mark === 'yours')).toBe(false);
    expect(text(one('باب'), 'yours')).toBe(`${entry('باب').voc} (${entry('باب').tr}), “${entry('باب').en}”.`);
  });

  it('the slip shows the row with a speaker button, as other Arabic in the slip has', () => {
    const html = renderToStaticMarkup(createElement(ExplainSlip, { rows: miss('كتاب'), note: true }));
    expect(html).toContain('<span class="slip-label">You wrote</span>');
    expect(html).toMatch(
      /class="slip-row is-yours".*<bdi lang="ar">كِتَاب<\/bdi><button[^>]*class="icon-btn speak"[^>]*aria-label="Hear kitāb"/,
    );
    const none = renderToStaticMarkup(createElement(ExplainSlip, { rows: miss(null), note: true }));
    expect(none).not.toContain('You wrote');
    expect(none).not.toContain('is-yours');
  });

  it('plain copy: no em dash, no exclamation mark', () => {
    for (const w of ['كتاب', 'البيت', 'مكتبتنا']) expect(explainText(miss(w))).not.toMatch(/[—–!]/);
  });
});

group('TO-42A: the slip under a named word, the dot count, sentence words and quoted English', () => {
  const sentence: WriteExercise = {
    kind: 'write',
    mode: 'recall',
    text: 'البيت كبير',
    say: 'اَلْبَيْتُ كَبِير',
    prompt: '',
    en: 'The house is big.',
    keys: ['البيت', 'كبير'],
  };
  const dots = { expected: 1, got: 6, ok: false, hint: 'This word has 1 dot. You wrote 6.' };
  const target = { text: 'كبير', say: entry('كبير').voc, keys: ['كبير'] };

  it('a dot count reads "Your ink has", never a second "You wrote" (TO-32 IV&V F-1)', () => {
    const rows = explain(sentence, { kind: 'write', result: result({ dots, hints: [dots.hint] }), target, word: 1 }, arabic);
    expect(text(rows, 'why')).toMatch(/^This word has 1 dot\. Your ink has 6 dots\. Dots: /);
    expect(explainText(rows)).not.toMatch(/You wrote \d/);
    const one = { ...dots, got: 1, hint: 'This letter has 2 dots above. You wrote 1.' };
    const none = { ...dots, got: 0, hint: 'This word has 1 dot. You wrote 0.' };
    expect(
      text(explain(sentence, { kind: 'write', result: result({ dots: one, hints: [one.hint] }), target, word: 1 }, arabic), 'why'),
    ).toBe('This letter has 2 dots above. Your ink has 1 dot.');
    expect(
      text(explain(sentence, { kind: 'write', result: result({ dots: none, hints: [none.hint] }), target, word: 1 }, arabic), 'why'),
    ).toMatch(/^This word has 1 dot\. Your ink has no dots\./);
  });

  it('ink named as another course word gets no dot coaching (40B-08, 40C-26)', () => {
    const r = result({ dots, hints: [dots.hint, 'Arabic is written right to left. Start this stroke on the right.'] });
    const rows = explain(sentence, { kind: 'write', result: r, target, word: 1, wrote: 'كتاب' }, arabic);
    expect(rows.map((x) => x.label)).toEqual(['Answer', 'You wrote', 'Why']);
    expect(text(rows, 'why')).toBe('That is a different word. Compare it with the green model and try again.');
    expect(explainText(rows)).not.toMatch(/dot/i);
    const w2 = explain(sentence, { kind: 'write', result: r, target, word: 1, wrote: 'كتاب', retried: true }, arabic);
    expect(text(w2, 'why')).toBe('That is a different word. Compare it with the green model.');
    // Not named, or named as the target itself: the dot count stays.
    for (const wrote of [null, 'كبير'])
      expect(text(explain(sentence, { kind: 'write', result: r, target, word: 1, wrote }, arabic), 'why')).toMatch(/^This word has 1 dot/);
    // A letter named as another letter keeps its look-alike advice: letters differ only in their dots.
    const letter: WriteExercise = { kind: 'write', mode: 'copy', text: 'ث', prompt: '', en: describe('ث') };
    const confused = result({ confusedWith: 'ت', hints: ['This looks more like ت (tāʾ). Check the dots.'] });
    expect(text(explain(letter, { kind: 'write', result: confused, target: { text: 'ث' }, wrote: 'ت' }, arabic), 'why')).toBe(
      'Yours looks more like ت (tāʾ, t), with 2 dots above.',
    );
  });

  it('ink the pad refused as another course word (G1, R-113) says which word it looks like, with no dot coaching', () => {
    const ex: WriteExercise = { kind: 'write', mode: 'copy', text: 'إلى', prompt: 'Copy this word.' };
    // The scorer passed the ink (88); G1 named على.
    const passed = result({ score: 88, precision: 0.9, recall: 0.9, hints: [] });
    const rows = explain(
      ex,
      { kind: 'write', result: passed, target: { text: 'إلى' }, wrote: 'على', refused: true, passScore: 60 },
      arabic,
    );
    expect(rows.map((x) => x.label)).toEqual(['Answer', 'You wrote', 'Why']);
    expect(text(rows, 'yours')).toBe(`${entry('على').voc} (${entry('على').tr}), “${entry('على').en}”.`);
    expect(text(rows, 'why')).toBe('Yours looks more like على, a different word. Compare it with the green model and try again.');
    const w2 = explain(ex, { kind: 'write', result: passed, target: { text: 'إلى' }, wrote: 'على', refused: true, retried: true }, arabic);
    expect(text(w2, 'why')).toBe('Yours looks more like على, a different word. Compare it with the green model.');
    // A letter refused as another letter is a different letter.
    const letter: WriteExercise = { kind: 'write', mode: 'copy', text: 'ي', prompt: '', en: describe('ي') };
    expect(text(explain(letter, { kind: 'write', result: passed, target: { text: 'ي' }, wrote: 'و', refused: true }, arabic), 'why')).toBe(
      'Yours looks more like و, a different letter. Compare it with the green model and try again.',
    );
    for (const r of [rows, w2]) expect(explainText(r)).not.toMatch(/[—–!]|dot/);
  });

  it('a sentence word without its own key gets its transliteration and meaning, or the phrase’s (40A-24)', () => {
    const ex: WriteExercise = {
      kind: 'write',
      mode: 'recall',
      text: 'وعليكم السلام أنا بخير الحمد لله',
      say: 'وَعَلَيْكُمُ السَّلام أَنا بِخَيْر الحَمْدُ لِلّه',
      prompt: 'Write what you hear.',
      en: 'And hello to you. I’m fine, thank God.',
      keys: ['وعليكم السلام', 'أنا', 'بخير', 'الحمد لله'],
    };
    const row = (word: number, text: string, say: string) =>
      bitsText(explain(ex, { kind: 'write', result: result(), target: { text, say }, word }, arabic)[0].bits);
    // وعليكم has its own entry: its transliteration and meaning.
    expect(row(0, 'وعليكم', 'وَعَلَيْكُمُ')).toBe(`Word 1 is وَعَلَيْكُمُ (${entry('وعليكم').tr}), “${entry('وعليكم').en}”.`);
    // الخير has none: the phrase it is part of.
    const morning: WriteExercise = { kind: 'write', mode: 'copy', text: 'صباح الخير', say: 'صَباحُ الخَيْر', prompt: '', keys: ['صباح الخير'] };
    const e = entry('صباح الخير');
    expect(
      bitsText(explain(morning, { kind: 'write', result: result(), target: { text: 'الخير', say: 'الخَيْر' }, word: 1 }, arabic)[0].bits),
    ).toBe(`Word 2 is الخَيْر, part of ${e.voc} (${e.tr}), “${e.en}”.`);
    // من is two words in VOCAB ("from", "who"): the sentence's vowels choose.
    const who = bitsText(
      explain(
        { kind: 'write', mode: 'recall', text: 'من أنت', prompt: '' },
        { kind: 'write', result: result(), target: { text: 'من', say: 'مَنْ' }, word: 0 },
        arabic,
      )[0].bits,
    );
    expect(who).toBe(`Word 1 is مَنْ (man), “who”.`);
  });

  it('the full stop follows the word, before its speaker button (40A-24)', () => {
    const ex: WriteExercise = { kind: 'write', mode: 'recall', text: 'مكتبتنا جميلة', prompt: '' };
    const rows = explain(ex, { kind: 'write', result: result(), target: { text: 'مكتبتنا' }, word: 0 }, arabic);
    const html = renderToStaticMarkup(createElement(ExplainSlip, { rows }));
    expect(html).toMatch(/<bdi lang="ar">مكتبتنا<\/bdi>\.<button/);
    expect(html).not.toMatch(/<\/button>\./);
  });

  it('English is quoted with its note after the closing quote, and a speaker tag the prompt covers is left out (R-104)', () => {
    const ex: WriteExercise = {
      kind: 'write',
      mode: 'recall',
      text: 'نعم أنا طالب',
      prompt: 'Answer as a man, yes: you are a student.',
      audio: 'هَلْ أَنْتَ طالِب',
      say: 'نَعَم أَنا طالِب',
      en: "Yes, I'm a student. (a man speaking)",
      reveal: { ar: 'هَلْ أَنْتَ طالِب', en: 'Are you a student? (to a man)' },
    };
    const rows = explain(ex, { kind: 'write', result: result(), target: { text: ex.text, say: ex.say } }, arabic);
    expect(text(rows, 'answer')).toBe(
      `You heard هَلْ أَنْتَ طالِب, “Are you a student?” (to a man). One answer is نَعَم أَنا طالِب, “Yes, I'm a student.”`,
    );
  });
});

group('copy rules', () => {
  it('uses no em dash and no exclamation mark, and leaves ARABIC_LETTER_NAMES and describe() as they were (F-11)', () => {
    const ex = recallOf('بيت');
    const all = explainText(
      explain(ex, { kind: 'write', result: result(), target: { text: ex.text, say: ex.say, keys: ex.keys } }, arabic),
    );
    expect(all).not.toMatch(/[—–!]/);
    expect(Object.keys(ARABIC_LETTER_NAMES)).toHaveLength(28);
    expect(describe('ى')).toBe('ى, the long a at the end of a word sound');
  });
});

group('one full stop after a quote (cold run TO-51 item 13, TO-52 G)', () => {
  it('drops the full stop after a quote that ends in its own mark, and keeps it after one that does not', () => {
    expect(bitsText(oneStop(['means ', '“I am fine.”', '.']))).toBe('means “I am fine.”');
    expect(bitsText(oneStop(['means “Are you a student?”.']))).toBe('means “Are you a student?”');
    expect(bitsText(oneStop(['means ', '“a house”', '.']))).toBe('means “a house”.');
    // A full stop after Arabic, or after a note that follows the quote, stays.
    expect(bitsText(oneStop(['“A house.” (to a man)', '.']))).toBe('“A house.” (to a man).');
    expect(bitsText(oneStop([{ ar: 'بيت' }, '.']))).toBe('بيت.');
  });

  it('a Build a sentence slip says what its English means with one full stop', () => {
    const ex: Exercise = {
      kind: 'wordbank',
      prompt: "I'm an Egyptian student.",
      promptLang: 'en',
      answerLang: 'ar',
      tiles: ['أنا', 'طالب', 'مصري', 'كبير'],
      answers: [['أنا', 'طالب', 'مصري']],
    };
    const rows = explain(ex, { kind: 'wordbank', tiles: ['أنا', 'كبير', 'مصري'] }, arabic);
    expect(text(rows, 'answer')).toBe("أنا طالب مصري means “I'm an Egyptian student.”");
    expect(explainText(rows)).not.toMatch(/[.?!]”\./);
  });
});
