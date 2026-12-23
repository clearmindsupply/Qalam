import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { ComposeExercise, Exercise, WriteExercise } from '../exercises/types';
import { splitWords } from '../writing/sentence';
import { AS_WRITTEN, MODULES, partsOf } from '.';
import { isPresentVerb } from './build';
import { DRILLS, drillPool } from './drills';
import type { CourseLesson, CourseModule } from './types';
import { entry, VOCAB, written } from './vocab';
import { VOCAB_AK3A } from './vocab-ak3a';
import { VOCAB_AK3B } from './vocab-ak3b';
import { normalize } from './words';

/**
 * The Part Three content findings of the TO-40C walkthrough, as fixed by TO-41D. Each block names
 * its finding. The BLOCKER blocks for 40C-04, 40C-06 and 40C-07 fail on the course data of 2b74b7d
 * and pass on TO-41D's; 40C-05 was already met there (TO-44's answer pool) and is kept here.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const AK3 = MODULES.find((m) => m.id === 'ak3')!;
const lesson = (id: string): CourseLesson => AK3.lessons.find((l) => l.id === id)!;
const item = (id: string, part: string, n: number): Exercise => (lesson(id).parts as Record<string, Exercise[]>)[part][n - 1];
const write = (id: string, part: string, n: number): WriteExercise => {
  const ex = item(id, part, n);
  if (ex.kind !== 'write') throw new Error(`${id} ${part} ${n} is not a writing item`);
  return ex;
};
const accepted = (ex: WriteExercise) => [ex.text, ...(ex.answers ?? []).map((a) => a.text)];
const isDictation = (ex: WriteExercise) => ex.title === 'Listen and write';
const isRespond = (ex: WriteExercise) => ex.title === 'Listen and answer';
/** Write from memory or Listen and answer: the learner writes the sentence from what they know. */
const fromMemory = (ex: WriteExercise) => ex.mode === 'recall' && !isDictation(ex);

/** Every item of the given modules in course order, with where it is. */
function inOrder(modules: CourseModule[]): { where: string; lesson: CourseLesson; ex: Exercise }[] {
  return modules.flatMap((m) =>
    m.lessons.flatMap((l) =>
      partsOf(l).flatMap((p) => (l.parts[p.id] ?? []).map((ex, i) => ({ where: `${l.id} ${p.id} ${i + 1}`, lesson: l, ex }))),
    ),
  );
}
const ak3Writes = () =>
  inOrder([AK3]).flatMap(({ where, ex }) => (ex.kind === 'write' ? [{ where, ex }] : [])) as { where: string; ex: WriteExercise }[];

/** Each spoken sentence of an item with the VOCAB key of each word (the model, its answers, a word bank's answer). */
function spoken(ex: Exercise): { keys: string[]; say: string }[] {
  if (ex.kind === 'write')
    return [
      { keys: ex.keys ?? [], say: ex.say ?? '' },
      ...(isDictation(ex) ? [{ keys: ex.keys ?? [], say: ex.audio ?? '' }] : []),
      ...(ex.answers ?? []).map((a) => ({ keys: a.keys ?? [], say: a.say ?? '' })),
    ];
  if (ex.kind === 'wordbank' && ex.answerLang === 'ar') {
    const keys = ex.tiles.slice(0, ex.answers[0].length).map((t) => (typeof t === 'string' ? '' : (t.key ?? '')));
    return [{ keys, say: ex.answerSay ?? '' }];
  }
  if (ex.kind === 'compose') return ex.cues.map((c) => ({ keys: [], say: c.say ?? '' }));
  return [];
}

describe('40C-04 (BLOCKER): Write from memory accepts the words the course teaches as equal', () => {
  /**
   * Words the course teaches as equal, by key: صار and أصبح "he became", صارت and أصبحت "she became"
   * (ak2-l9), بدأ, أخذ and شرع "he began" (ak3-l9), أحسن and أفضل "better" (the ak3-l5 dialogue).
   */
  const EQUAL = [
    ['صارت', 'أصبحت'],
    ['صار', 'أصبح'],
    ['بدأ', 'أخذ', 'شرع'],
    ['أحسن', 'أفضل|better'],
  ];
  /** Each sentence an item accepts, by its keys, with one equal word swapped for another, as written. */
  const swaps = (keys: string[]): string[] =>
    keys.flatMap((k, i) =>
      (EQUAL.find((set) => set.includes(k)) ?? [])
        .filter((o) => o !== k)
        .map((o) => [...keys.slice(0, i), o, ...keys.slice(i + 1)].map(written).join(' ')),
    );

  it('every Part Three sentence written from memory takes each sentence with an equal word swapped', () => {
    const refused: string[] = [];
    const covered: string[] = [];
    for (const { where, ex } of ak3Writes()) {
      // Sentences: a New words item asks for one word by its own gloss.
      if (!fromMemory(ex) || splitWords(ex.text).length < 2) continue;
      const all = new Set(accepted(ex));
      for (const keys of [ex.keys ?? [], ...(ex.answers ?? []).map((a) => a.keys ?? [])])
        for (const s of swaps(keys)) {
          covered.push(where);
          if (!all.has(s)) refused.push(`${where}: ${s}`);
        }
    }
    expect(refused).toEqual([]);
    // The items the walkthrough named, and the others of the same kind.
    for (const w of [
      'ak3-l4 written 7',
      'ak3-l9 written 6',
      'ak3-l9 written 7',
      'ak3-l10 together 6',
      'ak3-l5 written 6',
      'ak3-l5 together 4',
      'ak3-l3 listen 5',
      'ak3-l9 listen 6',
      'ak3-l8 together 2',
    ])
      expect(covered, w).toContain(w);
  });

  it('names the forms the walkthrough wrote', () => {
    expect(accepted(write('ak3-l4', 'written', 7))).toContain('أصبحت المدرسة القديمة متحفا');
    expect(accepted(write('ak3-l9', 'written', 6))).toContain('بدأ الناس يتعاونون أكثر');
    expect(accepted(write('ak3-l5', 'written', 6))).toContain('ننتظر مستقبلا أفضل');
    // أفضل here is the comparative of the dialogue (مُسْتَقْبَلًا أَفْضَل), not أُفَضِّل "I prefer".
    const better = write('ak3-l5', 'written', 6).answers!.find((a) => a.text === 'ننتظر مستقبلا أفضل')!;
    expect(better.say).toBe('نَنْتَظِر مُسْتَقْبَلًا أَفْضَل');
    expect(better.en).toBe(write('ak3-l5', 'written', 6).en);
  });
});

describe('40C-05 (BLOCKER): what the course accepts for the same English, every item accepts', () => {
  /** English as TO-40C compared it: case, a final mark and a speaker note aside. */
  const meaning = (en?: string) =>
    (en ?? '')
      .replace(/\s*\((a man|a woman) speaking\)/, '')
      .trim()
      .replace(/[.!?]$/, '')
      .toLowerCase();

  it('no Part Three item but a dictation refuses a sentence the course accepts for its English', () => {
    const byMeaning = new Map<string, Set<string>>();
    for (const { ex } of inOrder(MODULES))
      if (ex.kind === 'write')
        for (const [t, en] of [[ex.text, ex.en], ...(ex.answers ?? []).map((a) => [a.text, a.en])])
          if (en) byMeaning.set(meaning(en), new Set([...(byMeaning.get(meaning(en)) ?? []), t!]));
    const refused: string[] = [];
    for (const { where, ex } of ak3Writes()) {
      if (isDictation(ex) || splitWords(ex.text).length < 2) continue;
      const own = new Set(accepted(ex));
      for (const t of byMeaning.get(meaning(ex.en)) ?? []) if (!own.has(t)) refused.push(`${where}: ${t}`);
    }
    expect(refused).toEqual([]);
  });
});

describe('40C-06 (BLOCKER): "She is younger than me." takes the complete shorter answer', () => {
  it('accepts هي أصغر مني, and the model with سنا still counts', () => {
    const ex = write('ak3-l1', 'written', 7);
    expect(ex.text).toBe('هي أصغر مني سنا');
    expect(accepted(ex)).toContain('هي أصغر مني');
    const short = ex.answers!.find((a) => a.text === 'هي أصغر مني')!;
    expect(short.en).toBe(ex.en);
    expect(short.say).toBe('هِيَ أَصْغَر مِنِّي');
  });
});

describe('40C-07 (BLOCKER): Listen and answer takes natural full-sentence answers', () => {
  it('ak3-l1 listen 6 takes the answer without قد, with لقد, and with the pronoun for the novel', () => {
    const ex = write('ak3-l1', 'listen', 6);
    for (const t of [
      'قرأت هذه الرواية مرتين',
      'نعم قرأت هذه الرواية مرتين',
      'لقد قرأت هذه الرواية مرتين',
      'نعم لقد قرأت هذه الرواية مرتين',
      'قرأتها مرتين',
      'نعم قرأتها مرتين',
    ])
      expect(accepted(ex), t).toContain(t);
  });

  it("takes the lesson's own dialogue wording and other natural answers in the other items", () => {
    expect(accepted(write('ak3-l1', 'listen', 7))).toContain('سأكتب لك ملخصا قصيرا لكل رواية');
    expect(accepted(write('ak3-l1', 'together', 3))).toEqual(expect.arrayContaining(['أسلوبها سهل', 'أسلوب الرواية سهل']));
    expect(accepted(write('ak3-l2', 'listen', 7))).toContain('يرى أن بعض القوانين يجب أن تتغير');
    expect(accepted(write('ak3-l3', 'together', 4))).toContain('كانت تحكي لنا حكاية ونحن في الفراش');
    // Each is a Listen and answer item whose answers keep their own English.
    for (const [id, part, n] of [
      ['ak3-l1', 'listen', 6],
      ['ak3-l1', 'listen', 7],
      ['ak3-l1', 'together', 3],
      ['ak3-l2', 'listen', 7],
      ['ak3-l3', 'together', 4],
    ] as const) {
      const ex = write(id, part, n);
      expect(isRespond(ex), `${id} ${part} ${n}`).toBe(true);
      for (const a of ex.answers ?? []) expect(a.en, `${id} ${a.text}`).toBeTruthy();
    }
  });
});

describe('40C-09: the tāʾ marbūṭa of an idafa is read', () => {
  const PAUSAL = [
    'بِجائِزَة نُوبِل',
    'حَلْقَة اليَوْم',
    'بَطَلَة القَرْيَة',
    'قَطْرَة مَاء',
    'لِخِدْمَة النّاس',
    'كُرَة القَدَم',
    'سَهْلَة الأُسْلُوب',
    'عَمِيقَة الأَفْكار',
    'عِدَّة سَنَوات',
  ];
  const READ = [
    'بِجائِزَةِ نُوبِل',
    'حَلْقَةِ اليَوْم',
    'بَطَلَةَ القَرْيَة',
    'قَطْرَةِ مَاء',
    'لِخِدْمَةِ النّاس',
    'كُرَةَ القَدَم',
    'سَهْلَةُ الأُسْلُوب',
    'عَمِيقَةُ الأَفْكار',
    'عِدَّةِ سَنَوات',
  ];

  it('no Part Three sentence says these phrases in pause, and each is said with its vowel', () => {
    const said = inOrder([AK3]).flatMap(({ ex }) => spoken(ex).map((s) => s.say));
    for (const p of PAUSAL)
      expect(
        said.filter((s) => s.includes(p)),
        p,
      ).toEqual([]);
    for (const r of READ)
      expect(
        said.some((s) => s.includes(r)),
        r,
      ).toBe(true);
  });
});

describe('40C-10: no bare verb after أن, لن or كي inside a Part Three sentence', () => {
  const AFTER = new Set(['أَنْ', 'لَنْ', 'كَيْ']);
  const FATHA = '\u064E';

  it('the verb takes the subjunctive fatha or ends in a long vowel, and is said in pause at the end', () => {
    const bare: string[] = [];
    for (const { where, ex } of inOrder([AK3]))
      for (const { say } of spoken(ex)) {
        const words = splitWords(say);
        words.forEach((w, i) => {
          if (!AFTER.has(w) || !words[i + 1]) return;
          const verb = words[i + 1];
          // A verb ending in a long vowel (يُحِبُّوا, يَبْقَوْا) has no short vowel to show.
          if (/[اىو]$/.test(verb.replace(/[\u064B-\u0652\u0670]/g, ''))) return;
          const last = i + 1 === words.length - 1;
          if (last ? verb.endsWith(FATHA) : !verb.endsWith(FATHA)) bare.push(`${where}: ${say}`);
        });
      }
    expect(bare).toEqual([]);
  });

  it('includes the forms the walkthrough heard bare', () => {
    expect(write('ak3-l2', 'written', 6).say).toBe('أُرِيد أَنْ أُصْبِحَ مُحامِيًا');
    expect(write('ak3-l5', 'written', 7).say).toBe('لَنْ أَتْرُكَ بَلَدِي');
    expect(write('ak3-l4', 'together', 1).audio).toBe('أُرِيد أَنْ نُقَدِّمَ حَلْقَة عَنِ الوَقْف');
    expect(write('ak3-l2', 'listen', 1).audio).toBe('دَوْر القاضِي أَنْ يُطَبِّقَ القانُون');
  });
});

describe('40C-11: the object of يستخدم is accusative', () => {
  it('drag 3 and listen 1 of ak3-l5 say وَسائِلَ التَّواصُل, and the card keeps the citation form', () => {
    const bank = item('ak3-l5', 'drag', 3);
    expect(bank.kind === 'wordbank' && bank.answerSay).toContain('وَسائِلَ التَّواصُل');
    expect(write('ak3-l5', 'listen', 1).audio).toContain('وَسائِلَ التَّواصُل');
    expect(entry('وسائل التواصل').voc).toBe('وَسائِلُ التَّواصُل');
  });
});

describe('40C-16 and 40C-18: glosses', () => {
  it('no Part Three gloss reads "(to) ..."; قليلا in ak3-l2 written 2 is glossed few', () => {
    for (const [k, e] of Object.entries({ ...VOCAB_AK3A, ...VOCAB_AK3B })) expect(e.en, k).not.toMatch(/^\(to\)/);
    const few = write('ak3-l2', 'written', 2);
    const k = few.keys!.at(-1)!;
    expect(written(k)).toBe('قليلا');
    expect(entry(k).en).toMatch(/\bfew\b/);
    expect(entry(k).voc).toBe('قَلِيلًا');
  });
});

describe('40C-19 and 40C-25: nothing is asked before it is taught or met', () => {
  const H = /[\u064B-\u0652\u0670\u0640]/g;
  const norm = (s: string) => s.replace(H, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
  const tokens = (s: string) => (s.match(/[\u0621-\u0652\u0670]+/g) ?? []).map(norm);

  it('every Part Three sentence asked from memory or by ear is made of words the learner has met: cards, dialogues, items', () => {
    const met = new Set<string>();
    const unseen: string[] = [];
    for (const m of MODULES)
      for (const l of m.lessons) {
        for (const k of l.words) [norm(written(k)), ...tokens(written(k))].forEach((w) => met.add(w));
        for (const d of l.dialogue) tokens(d.voc).forEach((w) => met.add(w));
        for (const p of partsOf(l))
          for (const [i, ex] of (l.parts[p.id] ?? []).entries()) {
            if (m.id === 'ak3' && ex.kind === 'write' && ex.mode === 'recall') {
              const miss = tokens(ex.text).filter((w) => !met.has(w));
              if (miss.length) unseen.push(`${l.id} ${p.id} ${i + 1}: ${miss.join(' ')}`);
            }
            if (ex.kind === 'write') [ex.text, ex.say, ex.audio].forEach((s) => s && tokens(s).forEach((w) => met.add(w)));
            if (ex.kind === 'wordbank') ex.tiles.forEach((t) => tokens(typeof t === 'string' ? t : t.text).forEach((w) => met.add(w)));
            if (ex.kind === 'choose') ex.options.forEach((o) => tokens(o.text).forEach((w) => met.add(w)));
            if (ex.kind === 'match') ex.pairs.forEach((pr) => tokens(pr.a).forEach((w) => met.add(w)));
            if (ex.kind === 'intro') [ex.word, ex.example?.ar].forEach((s) => s && tokens(s).forEach((w) => met.add(w)));
          }
      }
    expect(unseen).toEqual([]);
  });

  it('no Part Three item asks for a word a later lesson teaches, and no word is taught twice as new in Part Three', () => {
    const firstTaught = new Map<string, number>();
    const order = MODULES.flatMap((m) => m.lessons);
    order.forEach((l, i) => l.words.forEach((k) => firstTaught.has(norm(written(k))) || firstTaught.set(norm(written(k)), i)));
    const early: string[] = [];
    for (const { where, lesson: l, ex } of inOrder([AK3])) {
      const keys = ex.kind === 'write' ? (ex.keys ?? []) : [];
      for (const k of keys) {
        const at = firstTaught.get(norm(written(k)));
        if (at !== undefined && at > order.indexOf(l)) early.push(`${where}: ${k}`);
      }
    }
    expect(early).toEqual([]);
    const words = AK3.lessons.flatMap((l) => l.words.map((k) => norm(written(k))));
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });

  it('ak3-l8 listen 6 asks Lina for a job her own dialogue line gives her', () => {
    expect(write('ak3-l8', 'listen', 6).prompt).toMatch(/^Answer as Lina/);
    expect(lesson('ak3-l8').dialogue.some((d) => d.speaker === 'Lina' && d.voc.includes('أُتَرْجِمُ مَقالاتٍ مِنَ الفَرَنْسِيَّةِ'))).toBe(true);
  });
});

describe('40C-20 and R-101 F-5: Write about it in ak3-l7, ak3-l8 and ak3-l9', () => {
  const taskOf = (id: string) => lesson(id).parts.compose![0] as ComposeExercise;
  const arabicWords = (s: string) => (s.match(/[\u0621-\u064A\u0640]+/g) ?? []).map((w) => normalize(w));

  it('ak3-l9 says the task in plain words and keeps the words to use, each in a cue', () => {
    const t = taskOf('ak3-l9');
    expect(t.prompt).toBe(
      'Write 3 or 4 sentences in Arabic: talk about citizenship, its rights and duties and your neighborhood, give a reason with رغبة, احتراما or حرصا, and say what people began to do with بدأ, أخذ or شرع.',
    );
    const said = new Set(t.cues.flatMap((c) => [...arabicWords(c.cue), ...arabicWords(c.ar)]));
    for (const w of arabicWords(t.prompt)) expect(said.has(w), w).toBe(true);
  });

  it("every authored cue is plain, one idea, for anyone to say, with one of the lesson's own sentences as its model", () => {
    for (const id of ['ak3-l7', 'ak3-l8', 'ak3-l9']) {
      const l = lesson(id);
      const own = new Set(
        Object.values(l.parts)
          .flat()
          .flatMap((ex) => (ex?.kind === 'write' ? [ex.text] : [])),
      );
      const t = taskOf(id);
      expect(t.cues.length, id).toBeGreaterThanOrEqual(3);
      expect(t.cues.length, id).toBeLessThanOrEqual(4);
      for (const c of t.cues) {
        expect(c.cue, c.cue).toMatch(/^(Say|Ask) [^—–]*\.$/);
        expect(c.cue, c.cue).not.toMatch(/speaking\)|Lina|Faris/);
        expect(own.has(c.ar), `${id} ${c.ar}`).toBe(true);
        expect(c.say, c.ar).toBeTruthy();
      }
    }
    // Lina's brother once, not twice (40C-20).
    expect(taskOf('ak3-l8').cues.filter((c) => c.ar.includes('أخي'))).toHaveLength(1);
  });
});

describe('TO-44 list, Part Three: verb and article junctions', () => {
  /** The present verbs TO-41C adds to PRESENT_VERBS (TO-44's list), which the Part Three sentences below wait for. */
  const WAITING = new Set(['تختلف', 'تسيطر', 'تقام', 'تقلق', 'تكون', 'تنتشر', 'يزور', 'يستخدم', 'يطبق', 'يمول']);
  const MARKS = /[\u064B-\u0652\u0670]/g;
  const endsBare = (w: string) => !/[\u064B-\u0650\u0652]/.test(/[\u064B-\u0652]*$/.exec(w)![0]);

  it("a listed present verb never meets the article bare; the only bare ones wait for TO-41C's verbs", () => {
    const bare: { where: string; k: string }[] = [];
    for (const { where, ex } of inOrder(AS_WRITTEN.filter((m) => m.id === 'ak3')))
      for (const { keys, say } of spoken(ex)) {
        const words = splitWords(say);
        const owners = keys.flatMap((k) => splitWords(written(k)).map(() => k));
        if (!say || owners.length !== words.length) continue;
        words.forEach((w, j) => {
          const k = owners[j];
          if (owners[j + 1] === k || !words[j + 1]?.replace(MARKS, '').startsWith('ال') || !endsBare(w)) return;
          if (isPresentVerb(k) || WAITING.has(k)) bare.push({ where, k });
        });
      }
    expect(bare.filter(({ k }) => isPresentVerb(k))).toEqual([]);
    expect(bare.filter(({ k }) => !WAITING.has(k))).toEqual([]);
  });

  it('every sentence in the Part Three files where a present verb meets the article is marked joinArticle', () => {
    const verbs = (k: string) => isPresentVerb(k) || WAITING.has(k);
    const unmarked: string[] = [];
    for (const file of ['alkitaab3a.ts', 'alkitaab3b.ts']) {
      const source = readFileSync(join(HERE, file), 'utf8');
      // S('English', 'key', ...), alone or inside joinArticle(...); and word banks given as key lists.
      for (const m of source.matchAll(/(joinArticle\(\s*)?S\(\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")((?:\s*,\s*'[^']*')+)\s*,?\s*\)/g)) {
        const keys = [...m[2].matchAll(/'([^']*)'/g)].map((x) => x[1]);
        const meets = keys.some((k, i) => verbs(k) && keys[i + 1] && written(keys[i + 1]).startsWith('ال') && endsBare(entry(k).voc));
        if (meets && !m[1]) unmarked.push(`${file}: ${keys.join(' ')}`);
      }
      for (const m of source.matchAll(/toArabic\(\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*,\s*\[((?:'[^']*',?\s*)+)\]/g)) {
        const keys = [...m[1].matchAll(/'([^']*)'/g)].map((x) => x[1]);
        if (keys.some((k, i) => verbs(k) && keys[i + 1] && written(keys[i + 1]).startsWith('ال') && endsBare(entry(k).voc)))
          unmarked.push(`${file}: bank ${keys.join(' ')}`);
      }
    }
    expect(unmarked).toEqual([]);
  });

  it('every key the Part Three sentences use is in VOCAB', () => {
    for (const { where, ex } of inOrder([AK3]))
      for (const { keys } of spoken(ex)) for (const k of keys) expect(VOCAB[k], `${where} ${k}`).toBeTruthy();
  });
});

describe('R-121: أسلوبها on its own says its citation form, and each sentence the case its place needs', () => {
  const MARKS = /[\u064B-\u0652\u0670]/g;
  const bare = (w: string) => w.replace(/[.,!?؟،:]/g, '').replace(MARKS, '');
  const same = (a: string, b: string) => a.normalize('NFD') === b.normalize('NFD');
  /** Every vowelled string the course holds, with where: conversations, every item of both lesson sets, every Practice drill. */
  function everyVowelled(): { where: string; s: string }[] {
    const out: { where: string; s: string }[] = [];
    const walk = (where: string, o: unknown): void => {
      if (typeof o === 'string') {
        if (/[\u064B-\u0652]/.test(o)) out.push({ where, s: o });
      } else if (Array.isArray(o)) o.forEach((x) => walk(where, x));
      else if (o && typeof o === 'object') Object.values(o).forEach((x) => walk(where, x));
    };
    for (const [set, mods] of [
      ['', MODULES],
      ['as written ', AS_WRITTEN],
    ] as const)
      for (const m of mods)
        for (const l of m.lessons) {
          l.dialogue.forEach((d, i) => walk(`${set}${l.id} dialogue ${i + 1}`, d.voc));
          for (const p of partsOf(l)) (l.parts[p.id] ?? []).forEach((ex, i) => walk(`${set}${l.id} ${p.id} ${i + 1}`, ex));
        }
    for (const d of DRILLS) drillPool(d.id, 'all').forEach((ex, i) => walk(`${d.id} ${i + 1}`, ex));
    return out;
  }

  it('its entry says the nominative, and the |acc twin, the same word, the accusative', () => {
    expect(VOCAB['أسلوبها']).toEqual({ voc: 'أُسْلُوبُها', tr: 'uslūbuhā', en: 'her style' });
    expect(VOCAB['أسلوبها|acc']).toEqual({ voc: 'أُسْلُوبَها', tr: 'uslūbahā', en: 'her style' });
    expect(written('أسلوبها|acc')).toBe('أسلوبها');
  });

  it('ak3-l1 together 3 says أُسْلُوبُها سَهْل, and listen 3 keeps إِنَّ أُسْلُوبَها through the twin', () => {
    const answer = write('ak3-l1', 'together', 3).answers!.find((a) => a.text === 'أسلوبها سهل')!;
    expect(answer.keys).toEqual(['أسلوبها', 'سهل']);
    expect(answer.say).toBe('أُسْلُوبُها سَهْل');
    const critics = write('ak3-l1', 'listen', 3);
    expect(critics.keys).toEqual(['يقول', 'النقاد', 'إن', 'أسلوبها|acc', 'جميل']);
    expect(critics.audio).toBe('يَقُولُ النُّقّاد إِنَّ أُسْلُوبَها جَمِيل');
  });

  it('everywhere it is said, the word takes the case of its place: accusative after إنّ, genitive after في, else nominative', () => {
    const found: string[] = [];
    const wrong: string[] = [];
    for (const { where, s } of everyVowelled()) {
      const words = s.split(/\s+/);
      words.forEach((w, i) => {
        if (bare(w) !== 'أسلوبها') return;
        const before = i > 0 ? bare(words[i - 1]) : '';
        const want = before === 'إن' ? 'أُسْلُوبَها' : before === 'في' ? 'أُسْلُوبِها' : 'أُسْلُوبُها';
        found.push(where);
        if (!same(w.replace(/[.,!?؟،:]/g, ''), want)) wrong.push(`${where}: ${s}`);
      });
    }
    expect(wrong).toEqual([]);
    // The conversation, ak3-l1 listen 3 and together 3 in both lesson sets, and their Practice drills.
    expect(found.length).toBeGreaterThan(10);
  });
});
