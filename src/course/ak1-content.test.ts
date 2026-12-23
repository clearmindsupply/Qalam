import { describe, expect, it } from 'vitest';
import type { Exercise, WordBankExercise, WriteExercise } from '../exercises/types';
import { MODULES, taughtWords } from '.';
import type { CourseLesson } from './types';
import { VOCAB, written } from './vocab';
import { normalize, sense } from './words';

/**
 * Al-Kitaab Part One against the independent walkthrough TO-40B (fixed in TO-41B). A learner is never
 * marked wrong for a right answer, never asked for a word before its chapter's New words part has
 * introduced it, and always told clearly what to write. Each block names its finding; the BLOCKER
 * blocks (40B-01, 40B-02) fail on the course as it stood at 4347342.
 */

const AK1 = MODULES.find((m) => m.id === 'ak1')!;
const AUTHORED = ['written', 'drag', 'listen', 'together'] as const;

/** Vocabulary keys taught by the end of each lesson, in course order (every module's New words). */
const TAUGHT = new Map<string, Set<string>>();
{
  const so_far = new Set<string>();
  for (const l of MODULES.flatMap((m) => m.lessons)) {
    for (const k of l.words) so_far.add(k);
    TAUGHT.set(l.id, new Set(so_far));
  }
}
const taught = (l: CourseLesson) => TAUGHT.get(l.id)!;
const taughtWritten = (l: CourseLesson) => new Set([...taught(l)].map(written));

const items = (l: CourseLesson) => AUTHORED.flatMap((p) => l.parts[p].map((ex, i) => ({ ex, where: `${l.id} ${p} ${i + 1}` })));
const lesson = (n: number) => AK1.lessons[n - 1];

const isDictation = (ex: WriteExercise) => ex.title === 'Listen and write';
const isRespond = (ex: WriteExercise) => ex.title === 'Listen and answer';
/** Write from memory: the English on screen, no model, no audio. */
const isRecall = (ex: Exercise): ex is WriteExercise => ex.kind === 'write' && ex.mode === 'recall' && !ex.audio;
const isArabicBank = (ex: Exercise): ex is WordBankExercise => ex.kind === 'wordbank' && ex.answerLang === 'ar' && ex.promptLang === 'en';

const tileTexts = (ex: WordBankExercise) => ex.tiles.map((t) => (typeof t === 'string' ? t : t.text));
const tileKeys = (ex: WordBankExercise) => ex.tiles.flatMap((t) => (typeof t === 'string' || !t.key ? [] : [t.key]));

/** Every accepted answer of an item asked from its English, word by word, with the English it must say. */
function accepted(ex: Exercise): { en: string; answers: string[][]; tiles?: string[] } | null {
  if (isRecall(ex))
    return { en: ex.en ?? ex.prompt, answers: [ex.text, ...(ex.answers ?? []).map((a) => a.text)].map((t) => t.split(' ')) };
  if (isArabicBank(ex)) return { en: ex.prompt, answers: ex.answers, tiles: tileTexts(ex) };
  return null;
}
const has = (answers: string[][], words: string[]) => answers.some((a) => a.join(' ') === words.join(' '));

describe('40B-01 (BLOCKER): a Write from memory English that fits two taught words names which, or both count', () => {
  const SIDE = /father's|mother's/;
  const WHO = /\(a (man|woman)\)|\ba (man|woman)\b/;
  /** Words a chapter teaches side by side, which the same English names unless it says which. */
  const GROUPS: { words: string[]; named: RegExp; when?: RegExp }[] = [
    { words: ['عمي', 'خالي'], named: SIDE },
    { words: ['عمتي', 'خالتي'], named: SIDE },
    // "my cousin" with no parent named is the child of any of the four
    { words: ['عمي', 'خالي', 'عمتي', 'خالتي'], named: /uncle|aunt|father's|mother's/, when: /cousin/ },
    { words: ['صديقي', 'صديقتي'], named: WHO },
    { words: ['الطالب', 'الطالبة'], named: WHO },
  ];

  /** Problems with one item: a group word in an answer whose taught partner no answer uses. */
  function problems(ex: Exercise, l: CourseLesson): string[] {
    const a = accepted(ex);
    if (!a) return [];
    const known = taughtWritten(l);
    const out: string[] = [];
    for (const g of GROUPS) {
      if (g.when && !g.when.test(a.en)) continue;
      if (g.named.test(a.en)) continue;
      const used = new Set(a.answers.flat());
      if (!g.words.some((w) => used.has(w))) continue;
      for (const w of g.words) {
        if (used.has(w) || !known.has(w)) continue;
        if (a.tiles && !a.tiles.includes(w)) continue; // a word bank without the tile cannot be built that way
        out.push(`“${a.en}” accepts ${g.words.filter((x) => used.has(x)).join('/')} but not ${w}`);
      }
    }
    return out;
  }

  it('every Part One recall and Arabic word bank passes', () => {
    const found = AK1.lessons.flatMap((l) => items(l).flatMap(({ ex, where }) => problems(ex, l).map((p) => `${where}: ${p}`)));
    expect(found).toEqual([]);
  });

  it('the check fails on the items the walkthrough refused (as at 4347342)', () => {
    const c3 = lesson(3);
    const c11 = lesson(11);
    const aunt: WriteExercise = { kind: 'write', mode: 'recall', text: 'بيت عمتي كبير', prompt: '', en: "My aunt's house is big." };
    const student: WriteExercise = {
      kind: 'write',
      mode: 'recall',
      text: 'الطالبة التي تسكن معي',
      prompt: '',
      en: 'the student who lives with me',
    };
    const friend: WriteExercise = { kind: 'write', mode: 'recall', text: 'يقول صديقي شكرا', prompt: '', en: 'My friend says thank you.' };
    expect(problems(aunt, c3)).not.toEqual([]);
    expect(problems(student, c11)).not.toEqual([]);
    expect(problems(friend, c11)).not.toEqual([]);
    expect(problems({ ...aunt, answers: [{ text: 'بيت خالتي كبير' }] }, c3)).toEqual([]);
    expect(problems({ ...friend, en: 'My friend (a man) says thank you.' }, c11)).toEqual([]);
  });
});

describe('40B-02 (BLOCKER): forms the chapter teaches as equal count everywhere in the chapter', () => {
  /** سـ + verb and the plain verb it takes after سوف */
  const FUTURE: Record<string, string> = { سأسافر: 'أسافر', سأدرس: 'أدرس', سأترك: 'أترك' };

  function sawfaProblems(ex: Exercise, l: CourseLesson): string[] {
    if (ex.kind !== 'write' || isDictation(ex) || ex.mode !== 'recall' || (ex.audio && !isRespond(ex))) return [];
    const known = taught(l);
    const all = [{ text: ex.text, keys: ex.keys ?? [] }, ...(ex.answers ?? []).map((a) => ({ text: a.text, keys: a.keys ?? [] }))];
    const texts = new Set(all.map((a) => a.text));
    const out: string[] = [];
    for (const a of all)
      a.keys.forEach((k, i) => {
        const plain = FUTURE[k];
        if (!plain || !known.has(plain) || !known.has('سوف')) return;
        const keys = [...a.keys.slice(0, i), 'سوف', plain, ...a.keys.slice(i + 1)];
        const want = keys.map(written).join(' ');
        if (!texts.has(want)) out.push(`accepts “${a.text}” but not “${want}”`);
      });
    return out;
  }

  /** A word bank with السنة القادمة at one end accepts it at the other, as the chapter's own sentences put it. */
  function nextYearProblems(ex: Exercise): string[] {
    if (!isArabicBank(ex)) return [];
    const NY = written('السنة القادمة');
    const out: string[] = [];
    for (const a of ex.answers) {
      const other = a[0] === NY ? [...a.slice(1), NY] : a.at(-1) === NY ? [NY, ...a.slice(0, -1)] : null;
      if (other && !has(ex.answers, other)) out.push(`“${ex.prompt}” takes “${a.join(' ')}” but not “${other.join(' ')}”`);
    }
    return out;
  }

  /**
   * صيفا and شتاء say "in summer", "in winter" as في الصيف and في الشتاء do, both ways: where one is
   * asked, the other counts once the learner has been taught it (chapter 5 teaches both).
   */
  function seasonProblems(ex: Exercise, l: CourseLesson): string[] {
    if (!isRecall(ex) || !ex.keys) return [];
    const known = taught(l);
    const keys = ex.keys;
    const out: string[] = [];
    const answers = [ex.text, ...(ex.answers ?? []).map((a) => a.text)].map((t) => t.split(' '));
    const need = (want: string[]) => {
      if (!has(answers, want)) out.push(`“${ex.en}” takes “${ex.text}” but not “${want.join(' ')}”`);
    };
    for (const [adverb, season] of [
      ['صيفا', 'الصيف'],
      ['شتاء', 'الشتاء'],
    ]) {
      if (ex.prompt.includes(adverb)) continue;
      const i = keys.indexOf(adverb);
      if (i >= 0 && known.has(season)) need([...keys.slice(0, i), 'في', season, ...keys.slice(i + 1)].map(written));
      const j = keys.findIndex((k, n) => k === 'في' && keys[n + 1] === season);
      if (j >= 0 && known.has(adverb)) need([...keys.slice(0, j), adverb, ...keys.slice(j + 2)].map(written));
    }
    return out;
  }

  it('chapters 12 and 13 accept سوف + verb wherever they accept سـ + verb', () => {
    const found = [lesson(12), lesson(13)].flatMap((l) =>
      items(l).flatMap(({ ex, where }) => sawfaProblems(ex, l).map((p) => `${where}: ${p}`)),
    );
    expect(found).toEqual([]);
  });

  it('word banks accept السنة القادمة first or last', () => {
    const found = AK1.lessons.flatMap((l) => items(l).flatMap(({ ex, where }) => nextYearProblems(ex).map((p) => `${where}: ${p}`)));
    expect(found).toEqual([]);
  });

  it('في الصيف and صيفا (في الشتاء and شتاء) count for each other wherever one is asked for "in summer" ("in winter")', () => {
    const found = AK1.lessons.flatMap((l) => items(l).flatMap(({ ex, where }) => seasonProblems(ex, l).map((p) => `${where}: ${p}`)));
    expect(found).toEqual([]);
  });

  it('each check fails on the items the walkthrough refused (as at 4347342)', () => {
    const travel: WriteExercise = {
      kind: 'write',
      mode: 'recall',
      text: 'سأسافر إلى مصر',
      prompt: '',
      en: 'I will travel to Egypt.',
      keys: ['سأسافر', 'إلى', 'مصر'],
    };
    expect(sawfaProblems(travel, lesson(12))).not.toEqual([]);
    expect(
      sawfaProblems({ ...travel, answers: [{ text: 'سوف أسافر إلى مصر', keys: ['سوف', 'أسافر', 'إلى', 'مصر'] }] }, lesson(12)),
    ).toEqual([]);
    const bank = lesson(12).parts.drag.find((ex): ex is WordBankExercise => isArabicBank(ex) && ex.prompt.includes('next year'))!;
    expect(nextYearProblems(bank)).toEqual([]);
    expect(nextYearProblems({ ...bank, answers: [bank.answers[0]] })).not.toEqual([]);
    const hot: WriteExercise = { kind: 'write', mode: 'recall', text: 'الجو حار صيفا', prompt: '', en: '', keys: ['الجو', 'حار', 'صيفا'] };
    expect(seasonProblems(hot, lesson(5))).not.toEqual([]);
    expect(seasonProblems({ ...hot, answers: [{ text: 'الجو حار في الصيف' }] }, lesson(5))).toEqual([]);
    // The other way (TO-41B IV&V F-1): "I won't travel in the summer." as it stood at ee37491.
    const summer: WriteExercise = {
      kind: 'write',
      mode: 'recall',
      text: 'لن أسافر في الصيف',
      prompt: '',
      en: "I won't travel in the summer.",
      keys: ['لن', 'أسافر', 'في', 'الصيف'],
      answers: [{ text: 'أنا لن أسافر في الصيف' }, { text: 'في الصيف لن أسافر' }],
    };
    expect(seasonProblems(summer, lesson(12))).not.toEqual([]);
    expect(seasonProblems({ ...summer, answers: [...summer.answers!, { text: 'لن أسافر صيفا' }] }, lesson(12))).toEqual([]);
  });
});

describe('40B-04: Write from memory and word banks take the optional pronoun, as Listen and answer does (R-70)', () => {
  const PERSON: Record<string, RegExp> = {
    أنا: /(^|\()I\b|\(I\)$/,
    هو: /^he\b/,
    هي: /^she\b/,
    نحن: /^we\b/,
    هم: /^they\b/,
  };
  const NEGATION = new Set(['لا', 'لن', 'لم', 'ما|not']);
  /** The verb a sentence starts with, after a negation, or null. */
  const verbAt = (keys: string[], i: number) => (NEGATION.has(keys[i]) ? keys[i + 1] : keys[i]);
  const isVerbOf = (key: string | undefined, pronoun: string) =>
    !!key && key !== 'عندي' && key in VOCAB && PERSON[pronoun].test(VOCAB[key].en) && !(key in PERSON);

  function problems(ex: Exercise): string[] {
    let keys: string[];
    let answers: string[][];
    let canAddAna = true;
    if (isRecall(ex) && ex.keys) {
      keys = ex.keys;
      answers = [ex.text, ...(ex.answers ?? []).map((a) => a.text)].map((t) => t.split(' '));
    } else if (isArabicBank(ex)) {
      const byText = new Map(tileKeys(ex).map((k) => [written(k), k]));
      keys = ex.answers[0].map((w) => byText.get(w) ?? w);
      answers = ex.answers;
      canAddAna = tileTexts(ex).includes('أنا');
    } else return [];
    const words = keys.map(written);
    const p = keys[0];
    if (p in PERSON && isVerbOf(verbAt(keys, 1), p) && !has(answers, words.slice(1))) return [`“${words.join(' ')}” without ${p}`];
    if (canAddAna && !keys.includes('أنا') && isVerbOf(verbAt(keys, 0), 'أنا') && !has(answers, ['أنا', ...words]))
      return [`“${words.join(' ')}” with أنا`];
    return [];
  }

  it('every Part One recall and Arabic word bank accepts the sentence with and without the subject pronoun', () => {
    const found = AK1.lessons.flatMap((l) => items(l).flatMap(({ ex, where }) => problems(ex).map((p) => `${where}: ${p}`)));
    expect(found).toEqual([]);
  });

  it('the check fails on the walkthrough probes (as at 4347342)', () => {
    const they: WriteExercise = {
      kind: 'write',
      mode: 'recall',
      text: 'هم يسكنون في كاليفورنيا',
      prompt: '',
      keys: ['هم', 'يسكنون', 'في', 'كاليفورنيا'],
    };
    const chicago: WriteExercise = { kind: 'write', mode: 'recall', text: 'أسكن في شيكاغو', prompt: '', keys: ['أسكن', 'في', 'شيكاغو'] };
    expect(problems(they)).not.toEqual([]);
    expect(problems(chicago)).not.toEqual([]);
    expect(problems({ ...chicago, answers: [{ text: 'أنا أسكن في شيكاغو' }] })).toEqual([]);
  });

  it('the other natural word order counts where the walkthrough wrote it', () => {
    const accepts = (n: number, en: string, text: string) => {
      const ex = items(lesson(n)).find(({ ex }) => isRecall(ex) && ex.en === en)?.ex as WriteExercise | undefined;
      expect(ex, en).toBeDefined();
      expect([ex!.text, ...(ex!.answers ?? []).map((a) => a.text)], en).toContain(text);
    };
    accepts(8, 'My cousin studied engineering.', 'ابن عمي درس الهندسة');
    accepts(9, "I'm always hungry in the morning. (a man speaking)", 'أنا دائما جائع صباحا');
    accepts(11, 'My friend (a man) says thank you.', 'صديقي يقول شكرا');
  });
});

describe('40B-05: no word is asked from memory or by ear before New words introduces it', () => {
  const NAMES = new Set(['واشنطن', 'شيكاغو', 'كاليفورنيا', 'سامي', 'ليلى', 'القاهرة', 'مصر', 'فرنسا', 'أمريكا']);

  function untaught(ex: Exercise, l: CourseLesson): string[] {
    const known = taught(l);
    const knownWritten = taughtWritten(l);
    const ok = (w: string) => NAMES.has(w) || knownWritten.has(w) || (w.startsWith('و') && knownWritten.has(w.slice(1)));
    // A twin that means the same is the same word in a sentence: أين|q is أين with its fatha (TO-44, R-95).
    const twin = (k: string) => [...known].some((t) => written(t) === written(k) && VOCAB[t]?.en === VOCAB[k]?.en);
    const okKey = (k: string) =>
      known.has(k) || twin(k) || NAMES.has(written(k)) || (written(k).startsWith('و') && knownWritten.has(written(k).slice(1)));
    switch (ex.kind) {
      case 'write':
        // Copy and trace show the model; a Listen and answer item asks only for its model.
        if (ex.mode !== 'recall') return [];
        return (ex.keys ?? []).filter((k) => !okKey(k));
      case 'wordbank':
        return ex.answerLang === 'ar' ? tileKeys(ex).filter((k) => !okKey(k)) : [];
      case 'match':
        return ex.aLang === 'ar' ? ex.pairs.map((p) => p.a).filter((w) => !ok(w)) : [];
      case 'build':
        return ex.key && !okKey(ex.key) ? [ex.key] : [];
      case 'choose':
      case 'intro':
      case 'compose':
        return [];
    }
  }

  it('every word a Part One item asks for is in its chapter’s New words or an earlier lesson’s', () => {
    const found = AK1.lessons.flatMap((l) => items(l).flatMap(({ ex, where }) => untaught(ex, l).map((k) => `${where}: ${k}`)));
    expect(found).toEqual([]);
  });
});

describe('40B-06: a New words card shows an example with its own word', () => {
  const MARKS = /[\u064B-\u0652\u0670\u0640]/g;
  const tokens = (s: string) =>
    ` ${s
      .replace(/[.,!?؟،"“”()]/g, ' ')
      .replace(MARKS, '')
      .split(/\s+/)
      .filter(Boolean)
      .join(' ')} `;

  it('every Part One card’s example holds the word as written, hamza and all (إن is not أن)', () => {
    const wrong: string[] = [];
    for (const l of AK1.lessons)
      for (const [part, exs] of Object.entries(l.parts))
        if (part.startsWith('words-'))
          for (const ex of exs)
            if (ex.kind === 'intro' && ex.example && !tokens(ex.example.ar).includes(tokens(ex.word)))
              wrong.push(`${l.id} ${ex.word}: ${ex.example.ar}`);
    expect(wrong).toEqual([]);
  });

  it('the card for إن in chapter 13 shows قال إن الجو بارد', () => {
    const card = Object.entries(lesson(13).parts)
      .filter(([p]) => p.startsWith('words-'))
      .flatMap(([, exs]) => exs)
      .find((ex) => ex.kind === 'intro' && ex.word === 'إن');
    expect(card?.kind === 'intro' && card.example?.ar).toBe('قال إن الجو بارد');
  });
});

describe('40B-07: الأخيرة and الماضية are taught apart', () => {
  it('they have different glosses: الأخيرة is final, الماضية is last', () => {
    expect(VOCAB['الأخيرة'].en).not.toBe(VOCAB['الماضية'].en);
    expect(VOCAB['الأخيرة'].en).toMatch(/^final\b/);
  });

  it('a word bank asks for الأخيرة with "final" and for الماضية with "last", and offers the other as the wrong tile', () => {
    const banks = AK1.lessons.flatMap((l) => items(l).map((i) => i.ex)).filter(isArabicBank);
    const final = banks.filter((b) => b.answers[0].includes('الأخيرة'));
    const last = banks.filter((b) => b.answers[0].includes('الماضية'));
    expect(final.length).toBeGreaterThan(0);
    expect(last.length).toBeGreaterThan(0);
    for (const b of final) expect(b.prompt).toMatch(/\bfinal\b/);
    for (const b of last) expect(b.prompt).toMatch(/\blast\b/);
    expect(last.some((b) => tileTexts(b).includes('الأخيرة'))).toBe(true);
  });
});

describe('TO-41E: Part One teaches each word once, and reads the tāʾ marbūṭa of an idafa (as TO-41C and TO-41D did)', () => {
  it('no Part One chapter teaches as new a word an earlier lesson teaches, by key or by written form and meaning', () => {
    const first = new Map<string, string>();
    const forms = new Map<string, { id: string; sense: string }[]>();
    const twice: string[] = [];
    for (const l of MODULES.flatMap((m) => m.lessons)) {
      for (const k of taughtWords(l)) {
        const f = normalize(written(k));
        if (AK1.lessons.includes(l)) {
          if (first.has(k)) twice.push(`${l.id} ${k} (first in ${first.get(k)})`);
          else {
            const same = (forms.get(f) ?? []).find((x) => x.sense === sense(VOCAB[k].en));
            if (same) twice.push(`${l.id} ${k} (as written and meant, first in ${same.id})`);
          }
        }
        if (!first.has(k)) first.set(k, l.id);
        forms.set(f, [...(forms.get(f) ?? []), { id: l.id, sense: sense(VOCAB[k].en) }]);
      }
    }
    expect(twice).toEqual([]);
    // Each chapter still has the words a lesson needs (CONTENT-STANDARD: at least 18).
    for (const l of AK1.lessons) expect(l.words.length, l.id).toBeGreaterThanOrEqual(18);
  });

  /** Every sentence Part One shows or speaks: items, answers, word banks, card examples and cues, not a word said alone. */
  const sentences = AK1.lessons.flatMap((l) =>
    Object.values(l.parts)
      .flat()
      .flatMap((ex) =>
        ex.kind === 'write'
          ? [ex.say, ex.audio, ...(ex.answers ?? []).map((a) => a.say)]
          : ex.kind === 'wordbank'
            ? [ex.answerSay]
            : ex.kind === 'compose'
              ? ex.cues.map((c) => c.say)
              : ex.kind === 'intro'
                ? [ex.example?.say]
                : [],
      )
      .flatMap((s) => (s && !Object.values(VOCAB).some((e) => e.voc === s) ? [s] : [])),
  );

  it('says the first term of every idafa ending in ة with its case vowel, never in pause', () => {
    const PAUSAL = ['عائِلَة أَبِي', 'عائِلَة أُمِّي', 'جامِعَة القاهِرَة', 'كُرَة القَدَم', 'كُلِّيَّة التِّجارَة', 'سَبْعَة أَعْمام', 'خَمْسَة أَوْلاد'];
    const READ = [
      'عائِلَةُ أَبِي كَبِيرَة',
      'وَعائِلَةُ أُمِّي صَغِيرَة',
      'لا عائِلَةُ أُمِّي صَغِيرَة',
      'جامِعَةُ القاهِرَة كَبِيرَة',
      'في جامِعَةِ القاهِرَة',
      'أَلْعَب كُرَةَ القَدَم',
      'أَنا أَلْعَب كُرَةَ القَدَم',
      'في كُلِّيَّةِ التِّجارَة',
      'عِنْدِي سَبْعَةُ أَعْمام',
      'عِنْدَه خَمْسَةُ أَوْلاد',
    ];
    for (const p of PAUSAL)
      expect(
        sentences.filter((s) => ` ${s} `.includes(` ${p} `)),
        p,
      ).toEqual([]);
    for (const r of READ)
      expect(
        sentences.some((s) => s.includes(r)),
        r,
      ).toBe(true);
  });

  it('transliterates the t it says, and the reordered answers keep the vowel', () => {
    // The long Copy of each chapter's Write (its first Copy; Write starts with a Trace, TO-53 item E).
    const c3 = lesson(3).parts.written.find((ex) => ex.kind === 'write' && ex.mode === 'copy') as WriteExercise;
    expect(c3.prompt).toContain('(ʿāʾilatu abī kabīra wa-ʿāʾilatu ummī ṣaghīra)');
    const c8 = lesson(8).parts.written.find((ex) => ex.kind === 'write' && ex.mode === 'copy') as WriteExercise;
    expect(c8.prompt).toContain('(darastu t-tijāra fī jāmiʿati l-qāhira as-sana al-māḍiya)');
    const soccer = lesson(6).parts.written.find((ex) => ex.kind === 'write' && ex.text === 'ألعب كرة القدم') as WriteExercise;
    expect(soccer.answers?.map((a) => [a.text, a.say])).toContainEqual(['أنا ألعب كرة القدم', 'أَنا أَلْعَب كُرَةَ القَدَم']);
  });
});

describe('R-110: Part One Copy and Trace items show only words taught by then, as Parts Two and Three do', () => {
  const NAMES = new Set(['واشنطن', 'شيكاغو', 'كاليفورنيا', 'سامي', 'ليلى', 'القاهرة', 'مصر', 'فرنسا', 'أمريكا']);
  /** Where each written form is first taught, in course order. */
  const firstTaught = new Map<string, number>();
  const ORDER = MODULES.flatMap((m) => m.lessons);
  ORDER.forEach((l, i) => l.words.forEach((k) => firstTaught.has(written(k)) || firstTaught.set(written(k), i)));
  /** Every Copy and Trace item of Part One, with the keys of the model it shows. */
  const models = AK1.lessons.flatMap((l) =>
    AUTHORED.flatMap((p) =>
      l.parts[p].flatMap((ex, i) =>
        ex.kind === 'write' && ex.mode !== 'recall' ? [{ l, where: `${l.id} ${p} ${i + 1}`, keys: ex.keys ?? [] }] : [],
      ),
    ),
  );

  it('every word a Copy or Trace item shows is taught by its chapter or before (the article on a taught word counts)', () => {
    const untaught: string[] = [];
    for (const { l, where, keys } of models) {
      const known = taught(l);
      const knownWritten = taughtWritten(l);
      const ok = (k: string) => {
        const w = written(k);
        if (known.has(k) || knownWritten.has(w) || NAMES.has(w)) return true;
        // و before a taught word, or the article on one (هذه المدينة after مدينة): Alif Baa teaches both.
        return (w.startsWith('و') && knownWritten.has(w.slice(1))) || (w.startsWith('ال') && knownWritten.has(w.slice(2)));
      };
      for (const k of keys) if (!ok(k)) untaught.push(`${where}: ${k}`);
    }
    expect(models.length).toBeGreaterThan(70);
    expect(untaught).toEqual([]);
  });

  it('no Part One writing item shows or asks for a word a later lesson teaches (the ak1-c11 هنا item R-110 named)', () => {
    // By the item's own model; an answer the course also accepts (لم beside ما, 40C-04) is never shown.
    const early: string[] = [];
    for (const l of AK1.lessons)
      for (const p of AUTHORED)
        l.parts[p].forEach((ex, i) => {
          if (ex.kind !== 'write') return;
          for (const k of ex.keys ?? []) {
            const at = firstTaught.get(written(k));
            if (at !== undefined && at > ORDER.indexOf(l)) early.push(`${l.id} ${p} ${i + 1}: ${k}`);
          }
        });
    expect(early).toEqual([]);
    expect(lesson(11).parts.written[2]).toMatchObject({ mode: 'copy', text: 'صديقي الذي يتكلم كثيرا' });
  });
});
