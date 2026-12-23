import { describe, expect, it } from 'vitest';
import type { Exercise, WordBankExercise, WriteExercise } from '../exercises/types';
import { AS_WRITTEN, MODULES, partsOf } from '.';
import { joinArticle, vocOf } from './build';
import { describe as oldLetterWording, letterPhrase as letterPrompt } from './letters';
import type { CourseLesson, CourseModule } from './types';
import { itemKey } from './review';
import { entry, VOCAB } from './vocab';
import { distractors, lessonWords, taughtLetters, wordsParts } from './words';

/**
 * The content findings of the TO-40A walkthrough (Letters and sounds and First conversations), as
 * fixed by TO-41. Each block names its finding. The three BLOCKER blocks (40A-02, 40A-03, 40A-04)
 * fail on the course data of 4347342 and pass on TO-41's.
 */

const AB = MODULES.find((m) => m.id === 'ab')!;
const M1 = MODULES.find((m) => m.id === 'm1')!;
const BOTH: CourseModule[] = [AB, M1];

const lesson = (id: string): CourseLesson => BOTH.flatMap((m) => m.lessons).find((l) => l.id === id)!;
const partItems = (id: string, part: string): Exercise[] => (lesson(id).parts as Record<string, Exercise[]>)[part] ?? [];
const writes = (id: string, part: string) => partItems(id, part).filter((ex): ex is WriteExercise => ex.kind === 'write');
const banks = (id: string, part: string) => partItems(id, part).filter((ex): ex is WordBankExercise => ex.kind === 'wordbank');
const accepted = (ex: WriteExercise) => [ex.text, ...(ex.answers ?? []).map((a) => a.text)];
const isMemory = (ex: WriteExercise) => ex.mode === 'recall' && !ex.audio && [...ex.text].length > 1;

/** Every item of a module in the order a learner meets it: lesson by lesson, part by part. */
function inOrder(modules: CourseModule[]): { where: string; ex: Exercise }[] {
  return modules.flatMap((m) =>
    m.lessons.flatMap((l) => partsOf(l).flatMap((p) => (l.parts[p.id] ?? []).map((ex, i) => ({ where: `${l.id} ${p.id} ${i + 1}`, ex })))),
  );
}

describe('40A-02 (BLOCKER): "Hello, Layla." accepts the greetings the course teaches', () => {
  const hello = writes('ab-u10', 'together').find((ex) => ex.en === 'Hello, Layla.')!;

  it('accepts hello and hi in the words the course glosses that way, with or without يا', () => {
    for (const t of ['أهلا ليلى', 'مرحبا ليلى', 'السلام عليكم ليلى', 'أهلا يا ليلى', 'مرحبا يا ليلى', 'السلام عليكم يا ليلى'])
      expect(accepted(hello), t).toContain(t);
    // Each answer keeps the item's English, so a drill made from it keeps it too (R-70).
    expect(hello.answers!.every((a) => a.en === 'Hello, Layla.')).toBe(true);
  });

  it('teaches أهلا, its model word, in the unit New words, before All together', () => {
    expect(lessonWords(lesson('ab-u10'), AB)).toContain('أهلا');
  });
});

describe('40A-03 (BLOCKER): Write from memory accepts what the course accepts for the same English', () => {
  /** Every sentence the course accepts anywhere, by its English. */
  const byEnglish = new Map<string, Set<string>>();
  for (const { ex } of inOrder(MODULES))
    if (ex.kind === 'write')
      for (const a of [{ text: ex.text, en: ex.en }, ...(ex.answers ?? [])])
        if (a.en && [...a.text].length > 1) byEnglish.set(a.en, new Set([...(byEnglish.get(a.en) ?? []), a.text]));

  /** A prompt that spells out the form wanted ("Write fuṭūr: “breakfast”.") asks for that form, not any with the English. */
  const namesForm = (ex: WriteExercise) => !!ex.keys?.length && ex.prompt.includes(ex.keys.map((k) => entry(k).tr).join(' '));

  it('every Write from memory item in both modules that shows only English accepts every such sentence', () => {
    const missing: string[] = [];
    for (const { where, ex } of inOrder(BOTH))
      if (ex.kind === 'write' && isMemory(ex) && ex.en && !namesForm(ex))
        for (const t of byEnglish.get(ex.en) ?? []) if (!accepted(ex).includes(t)) missing.push(`${where} “${ex.en}” refuses ${t}`);
    expect(missing).toEqual([]);
  });

  it('covers the three items the walkthrough named', () => {
    const memory = (id: string, part: string, en: string) => writes(id, part).find((ex) => isMemory(ex) && ex.en === en)!;
    expect(accepted(memory('m1-l3', 'together', 'I speak Arabic a little.'))).toContain('أنا أتكلم العربية قليلا');
    expect(accepted(memory('m1-l3', 'written', "Excuse me, I don't understand."))).toContain('عفوا أنا لا أفهم');
    expect(accepted(memory('m1-l1', 'together', 'Fine, thank God.'))).toContain('الحمد لله بخير');
  });
});

describe('40A-04 (BLOCKER): Build a sentence accepts every correct English order its tiles allow', () => {
  /** Every English word bank of both modules, by its Arabic prompt, with each order judged correct English. */
  const ORDERS: Record<string, string[]> = {
    'الكِتابُ جَدِيد': ['the book is new'],
    'هٰذِهِ مَدِينَةٌ جَمِيلَة': ['this is a beautiful city'],
    'بِخَيْر، الحَمْدُ لِلّه': ['fine thank god', 'thank god fine'],
    'أَنا طالِبٌ أَيْضًا': ['i am a student too', 'i too am a student'],
    'اِسْمي سامِي': ['my name is sami', 'sami is my name'],
    'هَلْ تَتَكَلَّمُ العَرَبِيَّة؟': ['do you speak arabic'],
    'أَتَكَلَّمُ العَرَبِيَّة قَلِيلًا': ['i speak arabic a little', 'i speak a little arabic'],
    'أَنا مِنْ أَمْرِيكا': ['i am from america'],
    'مِنْ أَيْنَ أَنْتِ؟': ['where are you from'],
    'هَلْ هٰذَا بَيْت؟': ['is this a house'],
    'اِسْمي لَيْلى. أَنا مِنْ مِصْر.': [
      'my name is layla i am from egypt',
      'layla is my name i am from egypt',
      'i am from egypt my name is layla',
      'i am from egypt layla is my name',
    ],
  };
  const english = inOrder(BOTH)
    .map(({ ex }) => ex)
    .filter((ex): ex is WordBankExercise => ex.kind === 'wordbank' && ex.answerLang === 'en');
  const orders = (ex: WordBankExercise) => ex.answers.map((a) => a.join(' ').toLowerCase());

  it('accepts "I speak a little Arabic" for أَتَكَلَّمُ العَرَبِيَّة قَلِيلًا', () => {
    const ex = banks('m1-l3', 'together').find((b) => b.promptLang === 'ar')!;
    expect(orders(ex)).toContain('i speak a little arabic');
  });

  it('every English word bank accepts exactly the orders judged correct, the first one still the model', () => {
    expect(english.map((ex) => ex.prompt).sort()).toEqual(Object.keys(ORDERS).sort());
    for (const ex of english) {
      expect(orders(ex), ex.prompt).toEqual(ORDERS[ex.prompt]);
      // Every accepted order uses only tiles on offer.
      for (const a of ex.answers) for (const w of a) expect(ex.tiles, `${ex.prompt}: ${w}`).toContain(w);
    }
  });
});

describe('40A-06: شكرا جزيلا is taught and is the form asked for', () => {
  it('unit 10 teaches it in New words and writes and dictates it', () => {
    expect(lessonWords(lesson('ab-u10'), AB)).toContain('شكرا جزيلا');
    const thanks = [...writes('ab-u10', 'written'), ...writes('ab-u10', 'listen')].filter((ex) => ex.en === 'Thanks very much.');
    expect(thanks.map((ex) => ex.text)).toEqual(['شكرا جزيلا', 'شكرا جزيلا']);
    expect(inOrder(BOTH).filter(({ ex }) => ex.kind === 'write' && accepted(ex).includes('شكرا جدا'))).toEqual([]);
  });
});

describe('40A-07: nothing asks for a word the course has not shown first', () => {
  const H = /[\u064B-\u0652\u0670\u0640]/g;
  const norm = (s: string) => s.replace(H, '').replace(/[أإآ]/g, 'ا');
  const split = (s: string) =>
    s
      .replace(/[.,!?؟،"“”()]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .map(norm);

  it('every written answer from memory or from sound has one accepted form made of words already on screen', () => {
    const seen = new Set<string>();
    const show = (t: string) => split(t).forEach((w) => seen.add(w));
    const unseen: string[] = [];
    for (const { where, ex } of inOrder(BOTH)) {
      if (ex.kind === 'intro') show(ex.word);
      else if (ex.kind === 'match') ex.pairs.forEach((p) => show(p.a));
      else if (ex.kind === 'build') show(ex.word);
      else if (ex.kind === 'wordbank') (ex.answerLang === 'ar' ? ex.answers.map((a) => a.join(' ')) : [ex.prompt]).forEach(show);
      else if (ex.kind === 'write') {
        if (ex.mode === 'recall' && [...ex.text].length > 1 && !accepted(ex).some((t) => split(t).every((w) => seen.has(w))))
          unseen.push(`${where} ${ex.text}`);
        show(ex.text);
      }
    }
    expect(unseen).toEqual([]);
  });
});

describe('40A-08: unit 7 practises lām-alif', () => {
  it('traces لا, copies and dictates a word with it, and teaches لا in New words', () => {
    const u7 = [...writes('ab-u7', 'written'), ...writes('ab-u7', 'listen')];
    expect(u7.some((ex) => ex.mode === 'trace' && ex.text === 'لا')).toBe(true);
    expect(u7.filter((ex) => ex.text === 'طلاب').map((ex) => ex.title ?? ex.mode)).toEqual(['copy', 'Listen and write']);
    expect(lessonWords(lesson('ab-u7'), AB)).toEqual(expect.arrayContaining(['لا', 'طلاب']));
  });
});

/** Every vowelled string the learner hears in a module's items. */
function spoken(modules: CourseModule[]): { where: string; voc: string }[] {
  const out: { where: string; voc: string }[] = [];
  for (const { where, ex } of inOrder(modules)) {
    if (ex.kind === 'write')
      for (const v of [ex.say, ex.audio, ...(ex.answers ?? []).map((a) => a.say)]) if (v) out.push({ where, voc: v });
    if (ex.kind === 'wordbank') for (const v of [ex.answerSay, ex.promptSay]) if (v) out.push({ where, voc: v });
    if (ex.kind === 'intro' && ex.example?.say) out.push({ where, voc: ex.example.say });
    if (ex.kind === 'compose') for (const c of ex.cues) if (c.say) out.push({ where, voc: c.say });
  }
  return out;
}

describe('40A-09: أين and كيف keep their fatha inside a sentence', () => {
  it('no First conversations item says أَيْن or كَيْف before another word', () => {
    expect(spoken([M1]).filter(({ voc }) => /(أَيْن|كَيْف)\s/.test(voc))).toEqual([]);
    expect(writes('m1-l4', 'written').find((ex) => ex.mode === 'copy' && ex.text === 'من أين أنت')!.prompt).toContain('(min ayna anta)');
  });
});

describe('40A-10: English that gives no gender accepts both, or says which', () => {
  it('a student who is a woman counts where the English does not say', () => {
    expect(accepted(writes('ab-u9', 'written').find((ex) => ex.en === 'The student is tall.')!)).toContain('الطالبة طويلة');
    expect(accepted(writes('m1-l2', 'written').find((ex) => ex.en === "I'm a student too.")!)).toContain('أنا طالبة أيضا');
  });

  it('a man described or speaking is tagged where only his form counts', () => {
    const ens = inOrder(BOTH).flatMap(({ ex }) => (ex.kind === 'write' ? [ex.en ?? ''] : []));
    expect(ens).toEqual(expect.arrayContaining(['a tall student (a man)', 'a new friend (a man)', "Yes, I'm a student. (a man speaking)"]));
    expect(ens).not.toEqual(expect.arrayContaining(['a tall student', 'a new friend', "Yes, I'm a student."]));
  });
});

describe('40A-11: the letter and the word with the same sound are told apart', () => {
  it('unit 1 Listen and write items that sound alike say different things to write', () => {
    const listen = writes('ab-u1', 'listen');
    const prompt = (text: string) => listen.find((ex) => ex.text === text)!.prompt;
    expect(listen.find((ex) => ex.text === 'و')!.audio).toBe(listen.find((ex) => ex.text === 'واو')!.audio);
    expect(prompt('و')).not.toBe(prompt('واو'));
    expect(prompt('ي')).not.toBe(prompt('يا'));
    expect(prompt('واو')).toMatch(/name/);
    expect(prompt('يا')).toMatch(/word/);
  });
});

describe('40A-12: letter prompts read as plain sentences', () => {
  it('every letter has a name and no prompt doubles the sound', () => {
    for (const ch of 'ابتثجحخدذرزسشصضطظعغفقكلمنهويةىء') {
      const p = letterPrompt(ch);
      expect(p, ch).not.toMatch(/,.*,.* sound$|, the .*, /);
      expect(p.startsWith(ch), ch).toBe(false);
    }
    expect(letterPrompt('ع')).toBe('ʿayn, a sound from the throat');
    // The letter items use the new wording; describe() keeps the old one for explain.ts (R-55 F-11).
    const u6 = writes('ab-u6', 'written').find((ex) => ex.text === 'ع')!;
    expect(u6.prompt).toBe('Trace ʿayn, a sound from the throat.');
    expect(oldLetterWording('ى')).toBe('ى, the long a at the end of a word sound');
    expect(letterPrompt('ى')).toBe('alif maqṣūra, long a at the end of a word');
  });
});

describe('40A-13: titles and goals are practised', () => {
  const matchesIn = (id: string) => (['drag', 'together'] as const).flatMap((p) => partItems(id, p)).filter((ex) => ex.kind === 'match');
  const shown = (id: string) => matchesIn(id).flatMap((ex) => (ex.kind === 'match' ? ex.pairs.map((p) => p.a) : []));

  it('unit 4 shows every numeral it teaches', () => {
    const digits = new Set(
      [...partsOf(lesson('ab-u4'))].flatMap((p) =>
        (lesson('ab-u4').parts[p.id] ?? []).flatMap((ex) =>
          ex.kind === 'match' ? ex.pairs.map((x) => x.a) : ex.kind === 'write' ? [ex.text] : [],
        ),
      ),
    );
    for (const d of '١٢٣٤٥٦٧٨٩') expect(digits.has(d), d).toBe(true);
  });

  it('units 5, 9 and 10 match words written with shadda, a sun letter and tanwīn to their sound', () => {
    expect(shown('ab-u5')).toEqual(expect.arrayContaining(['جَدّ', 'حُبّ']));
    expect(shown('ab-u9')).toEqual(expect.arrayContaining(['الشَّمْس', 'القَمَر']));
    expect(shown('ab-u10')).toEqual(expect.arrayContaining(['شُكْرًا', 'أَهْلًا']));
    expect(lesson('ab-u1').goal).not.toMatch(/give your name/);
  });
});

describe('40A-14 (data): a unit lists only words it teaches', () => {
  it('every word of a letters unit is written in letters taught by then', () => {
    for (const l of AB.lessons) {
      const taught = taughtLetters(l, AB)!;
      for (const k of l.words)
        for (const c of entry(k).voc.replace(/[\u064B-\u0652\u0670\s]/g, '')) expect(taught.has(c), `${l.id} ${k}: ${c}`).toBe(true);
    }
  });
});

describe('40A-16 and 40A-17: New words checks', () => {
  const sense = (en: string) => en.replace(/\s*\((?:feminine|masculine|man|woman|a man|a woman|men|women)\)\s*$/, '');

  it('no check in the course offers two words that mean the same, gender notes aside', () => {
    const twice: string[] = [];
    for (const m of MODULES)
      for (const l of m.lessons)
        for (const p of wordsParts(l, m))
          for (const ex of p.exercises) {
            if (ex.kind !== 'choose') continue;
            const senses = ex.options.map((o) => sense(VOCAB[o.key!].en));
            if (new Set(senses).size < senses.length) twice.push(`${l.id} ${p.id} ${ex.key}`);
          }
    expect(twice).toEqual([]);
  });

  it('a check offers a word from a later New words part only when the words met so far run out', () => {
    let ahead = 0;
    for (const m of MODULES)
      for (const l of m.lessons) {
        const parts = wordsParts(l, m);
        const i = m.lessons.indexOf(l);
        const earlier = [...new Set(m.lessons.slice(0, i).flatMap((x) => x.words.filter((k) => k in VOCAB)))];
        parts.forEach((p, pi) => {
          const met = parts.slice(0, pi + 1).flatMap((q) => q.words);
          const later = new Set(parts.slice(pi + 1).flatMap((q) => q.words));
          for (const ex of p.exercises)
            if (ex.kind === 'choose' && ex.options.some((o) => o.key !== ex.key && later.has(o.key!))) {
              ahead++;
              expect(() => distractors(ex.key, [met, earlier], 'x'), `${l.id} ${p.id} ${ex.key}`).toThrow();
            }
        });
      }
    // Down from 569 checks at 4347342: four in m1-l1 New words 1 (four words, two sharing a skeleton, and no earlier
    // lesson), and ak3-l1 New words 1's check of كاتب (كاتبة shares its meaning, الكتاب|writers its skeleton).
    expect(ahead).toBeLessThanOrEqual(5);
  });
});

describe('40A-19, 40A-20, 40A-21, 40A-26: wording, short answers, conversations, word lists', () => {
  it('the reply greeting is not called plain hello', () => {
    expect(writes('m1-l1', 'written').find((ex) => ex.mode === 'copy')!.en).toBe("And hello to you. I'm fine, thank God.");
  });

  it('a no answer says what this is, and هو answers count in both modules', () => {
    const no = writes('m1-l5', 'listen').find((ex) => ex.title === 'Listen and answer' && ex.prompt.startsWith('Answer no'))!;
    expect(accepted(no)).not.toContain('لا');
    expect(accepted(no)).toContain('لا هو كتاب');
    const u10 = writes('ab-u10', 'listen').find((ex) => ex.title === 'Listen and answer')!;
    expect(accepted(u10)).toContain('نعم هو كتاب جديد');
  });

  it('the unit conversations are fixed', () => {
    const lines = (id: string) => lesson(id).dialogue;
    expect(lines('ab-u1').at(-1)!.en).toBe('Thank God.');
    expect(
      lines('ab-u3')
        .map((d) => d.voc)
        .join(' '),
    ).not.toMatch(/الحالُ/);
    expect(
      lines('ab-u8')
        .map((d) => d.voc)
        .join(' '),
    ).toMatch(/جَوْعانُ/);
    expect(new Set(lines('ab-u4').map((d) => d.speaker))).toEqual(new Set(['Karim', 'Salma']));
    expect(new Set(lines('ab-u2').map((d) => d.speaker))).toEqual(new Set(['Karim', 'Nadia']));
    expect(
      lines('ab-u10')
        .map((d) => d.voc)
        .join(' '),
    ).not.toMatch(/\u0652[^\s\u064B-\u0652]*\u0652/);
  });

  it('no First conversations word list holds a sentence', () => {
    expect(lesson('m1-l4').words).not.toContain('أنا من أمريكا');
  });
});

describe('40A-22: a present-tense verb meets the article with its ending', () => {
  const MARKS = /[\u064B-\u0652\u0670]/g;
  /** The joining rule before TO-41: a final sukun only. */
  const before = (keys: string[]) =>
    keys
      .map((k) => entry(k).voc)
      .map((w, i, vocs) => {
        const next = vocs[i + 1]?.replace(MARKS, '');
        if (!next?.startsWith('ال') || !w.endsWith('\u0652')) return w;
        const stem = w.slice(0, -1);
        return stem + (stem.replace(MARKS, '') === 'من' ? '\u064E' : '\u0650');
      })
      .join(' ');

  it('m1-l3 says تَتَكَلَّمُ العَرَبِيَّة and أَتَكَلَّمُ الإِنْجِلِيزِيَّة, as its conversation does', () => {
    const dictated = writes('m1-l3', 'listen').find((ex) => ex.title === 'Listen and write' && ex.text === 'هل تتكلم العربية')!;
    expect(dictated.audio).toBe('هَلْ تَتَكَلَّمُ العَرَبِيَّة');
    expect(writes('m1-l3', 'written')[4].say).toBe('أَتَكَلَّمُ الإِنْجِلِيزِيَّة');
    expect(banks('m1-l3', 'drag').find((b) => b.prompt === 'I speak English.')!.answerSay).toBe('أَتَكَلَّمُ الإِنْجِلِيزِيَّة');
  });

  it('the rule gives the ending a verb takes after لن, أن and لم, and leaves other words alone', () => {
    expect(vocOf(joinArticle({ en: '', keys: ['لن', 'أتكلم', 'العربية'] }))).toBe('لَنْ أَتَكَلَّمَ العَرَبِيَّة');
    expect(vocOf(joinArticle({ en: '', keys: ['لم', 'أتكلم', 'العربية'] }))).toBe('لَمْ أَتَكَلَّمِ العَرَبِيَّة');
    expect(vocOf(joinArticle({ en: '', keys: ['كتاب', 'الطالب'] }))).toBe('كِتَاب الطّالِب');
    expect(vocOf(joinArticle({ en: '', keys: ['يسكنون', 'القاهرة'] }))).toBe(before(['يسكنون', 'القاهرة']));
    expect(vocOf({ en: '', keys: ['أتكلم', 'العربية'] })).toBe('أَتَكَلَّم العَرَبِيَّة');
  });

  it('across the course, audio changes only by a vowel at an article junction or by the subjunctive, and outside these modules in a known set', () => {
    const changed: string[] = [];
    const tileKeys = (ex: WordBankExercise) =>
      ex.tiles.slice(0, ex.answers[0].length).map((t) => (typeof t === 'string' ? '' : (t.key ?? '')));
    // The course as written: the answer pool (TO-44) carries a sentence's own vowels to other items.
    for (const m of AS_WRITTEN)
      for (const { where, ex } of inOrder([m])) {
        const said =
          ex.kind === 'write'
            ? [{ keys: ex.keys, say: ex.say }, ...(ex.answers ?? [])]
            : ex.kind === 'wordbank' && ex.answerLang === 'ar'
              ? [{ keys: tileKeys(ex), say: ex.answerSay }]
              : [];
        for (const a of said) {
          if (!a.keys?.length || !a.keys.every((k) => k in VOCAB) || !a.say) continue;
          const old = before(a.keys);
          const plain = a.keys.map((k) => entry(k).voc).join(' ');
          // Unchanged, or set by hand (40A-09's word banks): not the joining rule's doing.
          if (a.say === old || a.say === plain || a.say !== vocOf(joinArticle({ en: '', keys: a.keys }))) continue;
          // Changed: word for word, each new form differs by one short vowel at the end of a word, either
          // before ال (the junction), or on a verb after لَنْ or أَنْ inside the sentence (the subjunctive,
          // R-107, TO-41E), as a fatha.
          const [ow, nw] = [old.split(' '), a.say.split(' ')];
          expect(nw.length, where).toBe(ow.length);
          let junction = false;
          nw.forEach((w, i) => {
            if (w === ow[i]) return;
            expect(w.slice(0, -1), `${where} ${w}`).toBe(ow[i]);
            expect(w.at(-1), `${where} ${w}`).toMatch(/[\u064E-\u0650]/);
            if (nw[i + 1]?.replace(MARKS, '').startsWith('ال')) junction = true;
            else {
              expect(['أَنْ', 'لَنْ'], `${where} ${w}`).toContain(nw[i - 1]);
              expect(w.at(-1), `${where} ${w}`).toBe('\u064E');
              expect(i, `${where} ${w}`).toBeLessThan(nw.length - 1);
            }
          });
          if (junction) changed.push(`${m.id} ${where}`);
        }
      }
    expect(changed.length).toBeGreaterThan(5);
    // Outside Letters and sounds, First conversations and Part One (whose verb and article junctions TO-44
    // marked, R-95): exactly the items whose junctions TO-41C marked in Part Two from TO-44's list (ak2-l8's
    // يَصُومُ النّاس مِنَ الفَجْر ... among them), and the Part Three sentences where يستفيد and the verbs
    // TO-41C added to the list join the article (ak3-l4's يَسْتَفِيدُ الطُّلّاب), as of b79f34a (TO-41C IV&V
    // F-6). The subjunctive rule (TO-41E) adds none: a verb after أن before the article was joined already.
    const outside = [...new Set(changed.filter((c) => !/^(ab|m1|ak1) /.test(c)))];
    expect(outside).toEqual(
      [
        ...['l2 written 4', 'l2 listen 2', 'l2 listen 6', 'l2 together 5', 'l3 written 1', 'l3 written 6', 'l3 listen 6'],
        ...['l3 together 3', 'l4 together 7', 'l6 written 2', 'l6 together 9', 'l7 listen 3', 'l8 written 2', 'l8 written 6'],
        ...['l8 drag 3', 'l8 listen 4', 'l8 together 1', 'l8 together 5', 'l9 written 2', 'l9 written 6', 'l9 written 7'],
        ...['l9 drag 6', 'l9 listen 1', 'l9 listen 4', 'l9 together 1', 'l9 together 3', 'l9 together 4', 'l10 listen 1'],
        ...['l10 listen 2', 'l10 together 4', 'l10 together 8'],
      ]
        .map((c) => `ak2 ak2-${c}`)
        .concat(
          [
            ...['l1 drag 3', 'l1 listen 1', 'l1 listen 3', 'l2 written 5', 'l2 listen 6', 'l2 together 1', 'l2 together 8'],
            ...['l4 written 3', 'l4 drag 2', 'l4 listen 4', 'l4 listen 5', 'l4 listen 7', 'l4 together 2', 'l4 together 8'],
            ...['l5 drag 3', 'l5 listen 1', 'l5 listen 5', 'l5 together 3', 'l5 together 5', 'l6 written 4', 'l6 written 5'],
            ...['l6 written 6', 'l6 drag 6', 'l6 listen 3', 'l6 listen 5', 'l6 listen 7', 'l6 together 5', 'l6 together 8'],
            ...['l7 written 3', 'l7 written 7', 'l7 drag 6', 'l7 listen 1', 'l7 listen 4', 'l8 written 3', 'l8 drag 3'],
            ...['l8 listen 5', 'l8 together 7', 'l9 written 5', 'l9 drag 3', 'l9 listen 4', 'l9 together 4', 'l9 together 7'],
            ...['l10 written 3', 'l10 written 5', 'l10 drag 2', 'l10 drag 4', 'l10 listen 4', 'l10 listen 5', 'l10 listen 6'],
            ...['l10 together 4', 'l10 together 8'],
          ].map((c) => `ak3 ak3-${c}`),
        ),
    );
    expect(changed.filter((c) => /^ak1 /.test(c)).length).toBeGreaterThan(40);
  });
});

describe('R-93: vocab.ts fixes proposed by the Part One seat (TO-41B)', () => {
  it('full vowelling, one verb gloss style, distinct glosses', () => {
    expect(entry('قليلا').voc).toBe('قَلِيلًا');
    expect(entry('أفهم قليلا').voc).toBe('أَفْهَمُ قَلِيلًا');
    expect(entry('والسباحة').tr).toBe('wa-s-sibāḥa');
    for (const k of ['أزور', 'أبقى', 'أسافر', 'أدرس']) expect(entry(k).en, k).toMatch(/^I [a-z]+$/);
    expect(entry('الماضية').en).not.toMatch(/^last \(with a feminine word\)$/);
    expect(vocOf(joinArticle({ en: '', keys: ['لم', 'أدرس', 'الأدب'] }))).toBe('لَمْ أَدْرُسِ الأَدَب');
    expect(vocOf(joinArticle({ en: '', keys: ['أن', 'أدرس', 'العربية'] }))).toBe('أَنْ أَدْرُسَ العَرَبِيَّة');
  });
});

describe('Fix round 1, F-1: sentences keep their case vowel; a phrase on its own is said as R-111 rules', () => {
  /**
   * The vowelled phrase every sentence said at 4347342, and the form the phrase has on its own: on the
   * card and in its own items. R-111 F-3 (TO-41F) replaced TO-41's card ruling for an iḍāfa: on its own
   * it reads its first term with its case vowel (دَرَجَةُ الحَرارَة, وَقْتُ الفَراغ), card included, and a
   * sentence after في says وَقْتِ through the |gen twin. السنة القادمة is not an iḍāfa and keeps its card.
   */
  const PHRASES: Record<string, [string, string, string]> = {
    // key: [in sentences, on its own in items, on the card]
    'درجة الحرارة': ['دَرَجَةُ الحَرارَة', 'دَرَجَةُ الحَرارَة', 'دَرَجَةُ الحَرارَة'],
    'وقت الفراغ': ['وَقْتِ الفَراغ', 'وَقْتُ الفَراغ', 'وَقْتُ الفَراغ'],
    'السنة القادمة': ['السَّنَةَ القادِمَة', 'السَّنَةَ القادِمَة', 'السَّنَة القادِمَة'],
  };

  it('every spoken sentence with these phrases says them as at 4347342', () => {
    let seen = 0;
    for (const m of MODULES)
      for (const { where, ex } of inOrder([m])) {
        const said =
          ex.kind === 'write'
            ? [{ text: ex.text, say: ex.say }, { text: ex.text, say: ex.audio }, ...(ex.answers ?? [])]
            : ex.kind === 'wordbank' && ex.answerLang === 'ar'
              ? [{ text: ex.answers[0].join(' '), say: ex.answerSay }]
              : [];
        for (const a of said)
          for (const [k, [voc]] of Object.entries(PHRASES))
            if (a.say && a.text !== k && ` ${a.text} `.includes(` ${k} `)) {
              seen++;
              expect(a.say, `${where} ${a.text}`).toContain(voc);
            }
      }
    expect(seen).toBeGreaterThan(20);
  });

  it('the card and the phrase’s own items say it as it is said on its own', () => {
    for (const [k, [, alone, card]] of Object.entries(PHRASES)) {
      expect(entry(k).voc).toBe(alone);
      const cards = inOrder(MODULES).filter(({ ex }) => ex.kind === 'intro' && ex.word === k);
      expect(cards.length, k).toBe(1);
      expect(cards[0].ex.kind === 'intro' && cards[0].ex.say, k).toBe(card);
    }
  });

  it('the review keys R-93 changed are back to their 4347342 values, except the one R-111 changes', () => {
    const keys = new Set(inOrder(MODULES).map(({ ex }) => itemKey(ex)));
    for (const k of [
      'write|Listen and write|دَرَجَةُ الحَرارَة في الصَّحْراء خَمْسُون|درجة الحرارة في الصحراء خمسون',
      'write|Listen and write|دَرَجَةُ الحَرارَة في الشِّتاء إِحْدى عَشْرَة|درجة الحرارة في الشتاء إحدى عشرة',
      'write|Listen and write|دَرَجَةُ الحَرارَة في الرَّبِيع عِشْرُون|درجة الحرارة في الربيع عشرون',
      'write|recall|دَرَجَةُ الحَرارَة|درجة الحرارة',
      // TO-44 (R-95) marked this sentence's verb and article junction, so أحب now says أُحِبُّ; وَقْتِ keeps its kasra.
      'write|Listen and write|في وَقْتِ الفَراغ أُحِبُّ القِراءَة وَالسِّباحَة|في وقت الفراغ أحب القراءة والسباحة',
      // R-111 F-3: the phrase written from memory on its own is played وَقْتُ الفَراغ (it was وَقْتِ).
      'write|recall|وَقْتُ الفَراغ|وقت الفراغ',
      'write|Listen and write|السَّنَةَ القادِمَة سَأُسافِر إِلى مِصْر إِنْ شاءَ اللّٰه|السنة القادمة سأسافر إلى مصر إن شاء الله',
      'write|recall|السَّنَةَ القادِمَة|السنة القادمة',
      'write|Listen and write|تَرْتَفِع دَرَجَةُ الحَرارَة كُلّ سَنَة|ترتفع درجة الحرارة كل سنة',
    ])
      expect(keys.has(k), k).toBe(true);
  });
});

describe('Fix round 1, F-3: the joining rule knows a present verb from a list, not its gloss', () => {
  const join = (...keys: string[]) => vocOf(joinArticle({ en: '', keys }));
  const plain = (...keys: string[]) => vocOf({ en: '', keys });

  it('leaves a past verb, a verb with an object pronoun, and أَنَّ alone', () => {
    expect(join('استمر', 'العمل')).toBe(plain('استمر', 'العمل'));
    expect(join('أدعوك', 'اليوم')).toBe(plain('أدعوك', 'اليوم'));
    expect(join('عنده', 'الكتاب')).toBe(plain('عنده', 'الكتاب'));
    expect(join('أن|that', 'الحياة', 'جميلة')).toBe(plain('أن|that', 'الحياة', 'جميلة'));
    // أَنَّ is not the subjunctive أَنْ: a verb after it never gets the fatha.
    expect(join('أن|that', 'يدرس', 'العربية')).not.toMatch(/يَدْرُسَ/);
  });

  it('after لا, a verb to "you" may be a prohibition, so it is left; a verb to "I" takes its damma', () => {
    expect(join('لا', 'تشرب', 'القهوة')).toBe('لا تَشْرَب القَهْوَة');
    expect(join('لا', 'أشرب', 'القهوة')).toBe('لا أَشْرَبُ القَهْوَة');
  });

  it('a verb ending in shadda takes the vowel after it', () => {
    expect(join('أحب', 'القراءة')).toBe(`${entry('أحب').voc}\u064F القِراءَة`);
  });
});
