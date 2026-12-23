import { describe, expect, it } from 'vitest';
import { speechFor } from '../audio/speech';
import { splitWords } from '../writing/sentence';
import type { Exercise } from '../exercises/types';
import { ALL_LESSONS, findLesson, MODULES, nextAfter, partSet, partsOf } from '.';
import { MODULE_AK1 } from './alkitaab1';
import { MODULE_AK2 } from './alkitaab2';
import { MODULE_AK3 } from './alkitaab3';
import { PARTS as ALL_PARTS } from './types';

/** The parts lesson authors write; Write about it is generated (compose.test.ts covers it). */
const PARTS = ALL_PARTS.filter((p) => p.id !== 'compose') as { id: 'written' | 'drag' | 'listen' | 'together' }[];
import { VOCAB, written } from './vocab';

const HARAKAT = /[ً-ْٰ]/g;
const HAS_HARAKAT = /[ً-ْٰ]/;
const ARABIC = /[؀-ۿ]/;
const bare = (s: string) => s.replace(HARAKAT, '');
const letters = (w: string) => [...bare(w)].filter((c) => /[ء-ي]/.test(c)).length;

/** Each word of three or more letters carries vowel marks, so the voice cannot misread it. */
function expectVowelled(voc: string, where: string) {
  for (const w of voc.split(/[\s،.؟!]+/).filter(Boolean)) {
    if (letters(w) >= 3) expect(HAS_HARAKAT.test(w), `${where}: ${w}`).toBe(true);
  }
}

function arabicStrings(ex: Exercise): { text: string; say?: string }[] {
  switch (ex.kind) {
    case 'write':
      return [{ text: ex.text, say: ex.say }, ...(ex.answers ?? [])];
    case 'wordbank':
      return ex.tiles
        .map((t) => (typeof t === 'string' ? { text: t } : t))
        .filter((t) => ARABIC.test(t.text))
        .concat(ex.promptLang === 'ar' ? [{ text: ex.prompt, say: ex.promptSay }] : []);
    case 'match':
      return ex.pairs.map((p) => ({ text: p.a, say: p.say }));
    case 'build':
      return [{ text: ex.word, say: ex.say }];
    case 'intro':
      return [{ text: ex.word, say: ex.say }, ...(ex.example ? [{ text: ex.example.ar, say: ex.example.say }] : [])];
    case 'choose':
      return [
        ...(ex.variant === 'arabic' ? [] : [{ text: ex.ask, say: ex.ask }]),
        ...(ex.variant === 'meaning' ? [] : ex.options.map((o) => ({ text: o.text, say: o.say }))),
      ];
    case 'compose':
      return ex.cues.map((c) => ({ text: c.ar, say: c.say }));
  }
}

describe('course vocabulary', () => {
  it('vowelled forms spell the same word as their key', () => {
    for (const [key, e] of Object.entries(VOCAB)) expect(bare(e.voc), key).toBe(written(key));
  });

  it('vowelled forms carry vowel marks', () => {
    for (const [key, e] of Object.entries(VOCAB)) expectVowelled(e.voc, key);
  });

  it('every entry has a transliteration and a meaning', () => {
    for (const [key, e] of Object.entries(VOCAB)) {
      expect(e.tr.trim(), key).not.toBe('');
      expect(e.en.trim(), key).not.toBe('');
    }
  });
});

describe('Al-Kitaab Parts One to Three (AC-3, AC-4; R-66, FINAL audit F-2)', () => {
  it('every lesson in Parts One, Two and Three lists at least 18 words', () => {
    for (const l of [MODULE_AK1, MODULE_AK2, MODULE_AK3].flatMap((m) => m.lessons)) expect(l.words.length, l.id).toBeGreaterThanOrEqual(18);
  });

  it('every lesson in Parts Two and Three has at least 6 dialogue lines', () => {
    for (const l of [MODULE_AK2, MODULE_AK3].flatMap((m) => m.lessons)) expect(l.dialogue.length, l.id).toBeGreaterThanOrEqual(6);
  });

  it('Parts Two and Three each have exactly 10 lessons, numbered 1 to 10 in order, one per map chapter', () => {
    for (const m of [MODULE_AK2, MODULE_AK3]) {
      expect(m.lessons, m.id).toHaveLength(10);
      expect(
        m.lessons.map((l) => l.number),
        m.id,
      ).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
  });
});

describe('course lessons', () => {
  it('have unique ids and numbers in order', () => {
    const ids = ALL_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of MODULES) m.lessons.forEach((l, i) => expect(l.number).toBe(i + 1));
  });

  it('every lesson has a conversation, words, and all four parts', () => {
    for (const l of ALL_LESSONS) {
      expect(l.dialogue.length, l.id).toBeGreaterThanOrEqual(4);
      expect(l.words.length, l.id).toBeGreaterThan(0);
      for (const p of PARTS) expect(l.parts[p.id].length, `${l.id} ${p.id}`).toBeGreaterThanOrEqual(4);
    }
  });

  it('conversation lines are fully vowelled and use two voices', () => {
    for (const l of ALL_LESSONS) {
      for (const line of l.dialogue) {
        expectVowelled(line.voc, `${l.id} ${line.speaker}`);
        expect(line.tr && line.en, l.id).toBeTruthy();
      }
      expect(new Set(l.dialogue.map((d) => d.gender)).size, l.id).toBe(2);
    }
  });

  it('no vowelled sentence has a sukun directly before a word starting with ال: it takes the joining vowel (R-45 O-1, R-50)', () => {
    const SUKUN_BEFORE_ARTICLE = /\u0652\s+ال/;
    const vowelled: [string, string][] = Object.entries(VOCAB).map(([k, e]) => [`VOCAB ${k}`, e.voc]);
    for (const l of ALL_LESSONS) {
      for (const d of l.dialogue) vowelled.push([`${l.id} dialogue`, d.voc]);
      for (const p of partsOf(l))
        for (const ex of l.parts[p.id] ?? []) {
          const where = `${l.id} ${p.id}`;
          for (const { text, say } of arabicStrings(ex)) vowelled.push([where, speechFor(text, say)?.text ?? '']);
          if (ex.kind === 'write') vowelled.push([where, ex.audio ?? ''], [where, ex.reveal?.ar ?? '']);
          if (ex.kind === 'wordbank') vowelled.push([where, ex.answerSay ?? '']);
        }
    }
    expect(vowelled.length).toBeGreaterThan(5000);
    for (const [where, voc] of vowelled) expect(voc, where).not.toMatch(SUKUN_BEFORE_ARTICLE);
  });

  it('every Arabic item can be spoken from a vowelled form, New words parts and Write about it included', () => {
    for (const l of ALL_LESSONS) {
      for (const p of partsOf(l)) {
        for (const ex of l.parts[p.id] ?? []) {
          for (const { text, say } of arabicStrings(ex)) {
            const u = speechFor(text, say);
            expect(u?.lang, `${l.id} ${p.id} ${text}`).toBe('ar');
            expectVowelled(u!.text, `${l.id} ${p.id} ${text}`);
          }
        }
      }
    }
  });

  // TO-53 item E (cold run item 10): Write starts with its easiest item, a Trace, then Copy, then Write
  // from memory, as docs/features.md says. Two Letters and sounds units trace a letter and copy its
  // look-alike pair by pair (unit 4, with its numerals copied last) or trace lām-alif after the letters
  // (unit 7); they still start with a Trace.
  it('every Write part starts with a Trace, and outside Letters and sounds runs Trace, Copy, then Write from memory', () => {
    const rank = { trace: 0, copy: 1, recall: 2 };
    const PAIRED = new Set(['ab-u4', 'ab-u7']);
    for (const m of MODULES)
      for (const l of m.lessons) {
        const modes = (l.parts.written ?? []).map((ex) => (ex.kind === 'write' ? ex.mode : ex.kind));
        expect(modes[0], `${l.id} Write starts with`).toBe('trace');
        if (m.id === 'ab' && PAIRED.has(l.id)) continue;
        const ranks = modes.map((x) => rank[x as keyof typeof rank] ?? 3);
        expect(ranks, `${l.id} Write: ${modes.join(' ')}`).toEqual([...ranks].sort((a, b) => a - b));
      }
  });

  it('every conversation lesson writes at least one sentence of five words or more', () => {
    for (const l of MODULES.filter((m) => m.focus === 'conversation').flatMap((m) => m.lessons)) {
      const longest = Math.max(...PARTS.flatMap((p) => l.parts[p.id]).map((ex) => (ex.kind === 'write' ? splitWords(ex.text).length : 0)));
      expect(longest, l.id).toBeGreaterThanOrEqual(5);
    }
  });

  it('writing items in conversation modules are full sentences', () => {
    for (const l of MODULES.filter((m) => m.focus === 'conversation').flatMap((m) => m.lessons))
      for (const p of PARTS)
        for (const ex of l.parts[p.id])
          if (ex.kind === 'write') expect(splitWords(ex.text).length, `${l.id} ${p.id} ${ex.text}`).toBeGreaterThanOrEqual(2);
  });

  it('writing items are one sentence: eight words at most, written one at a time', () => {
    for (const l of ALL_LESSONS)
      for (const p of PARTS)
        for (const ex of l.parts[p.id])
          if (ex.kind === 'write')
            for (const t of [ex.text, ...(ex.answers ?? []).map((a) => a.text)])
              expect(splitWords(t).length, `${l.id} ${p.id} ${t}`).toBeLessThanOrEqual(8);
  });

  it('each written word has its own vowelled form, so checking a word can speak it', () => {
    for (const l of ALL_LESSONS)
      for (const p of PARTS)
        for (const ex of l.parts[p.id]) {
          if (ex.kind !== 'write') continue;
          for (const { text, say } of [{ text: ex.text, say: ex.say }, ...(ex.answers ?? [])]) {
            if ([...text].length === 1) continue; // a single letter is spoken by its name
            const words = splitWords(text);
            const says = splitWords(say ?? '');
            expect(says.map(bare), `${l.id} ${text}`).toEqual(words);
          }
        }
  });

  it('listening items play vowelled audio and reveal what was said', () => {
    for (const l of ALL_LESSONS) {
      for (const ex of l.parts.listen) {
        if (ex.kind !== 'write') continue;
        expect(ex.audio, l.id).toBeTruthy();
        expectVowelled(ex.audio!, `${l.id} ${ex.text}`);
        expect(ex.reveal?.ar).toBe(ex.audio);
      }
      expect(
        l.parts.listen.every((ex) => ex.kind === 'write' && ex.audio),
        l.id,
      ).toBe(true);
    }
  });

  it('word bank answers can be built from the tiles on offer', () => {
    for (const l of ALL_LESSONS) {
      for (const p of PARTS) {
        for (const ex of l.parts[p.id]) {
          if (ex.kind !== 'wordbank') continue;
          const tiles = ex.tiles.map((t) => (typeof t === 'string' ? t : t.text));
          for (const ans of ex.answers) {
            const pool = [...tiles];
            for (const w of ans) {
              const i = pool.indexOf(w);
              expect(i, `${l.id} ${ex.prompt}: ${w}`).toBeGreaterThanOrEqual(0);
              pool.splice(i, 1);
            }
            expect(pool.length, `${l.id} ${ex.prompt} needs distractors`).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('match exercises pair distinct items', () => {
    for (const l of ALL_LESSONS) {
      for (const p of PARTS) {
        for (const ex of l.parts[p.id]) {
          if (ex.kind !== 'match') continue;
          expect(new Set(ex.pairs.map((x) => x.a)).size, l.id).toBe(ex.pairs.length);
          expect(new Set(ex.pairs.map((x) => x.b)).size, l.id).toBe(ex.pairs.length);
        }
      }
    }
  });

  it('finds lessons and walks parts in order, then on to the next lesson', () => {
    expect(findLesson('m1-l1')?.lesson.title).toBe('Greetings');
    expect(findLesson('nope')).toBeUndefined();
    expect(nextAfter('m1-l1', 'written')).toEqual({ lessonId: 'm1-l1', part: 'drag' });
    // A conversation lesson ends with Write about it; a letters unit ends with All together.
    expect(nextAfter('m1-l1', 'together')).toEqual({ lessonId: 'm1-l1', part: 'compose' });
    expect(nextAfter('m1-l1', 'compose')).toEqual({ lessonId: 'm1-l2', part: 'words-1' });
    expect(nextAfter('ab-u10', 'together')).toEqual({ lessonId: 'm1-l1', part: 'words-1' });
    expect(nextAfter('m1-l5', 'compose')).toEqual({ lessonId: 'ak1-c1', part: 'words-1' });
    // New words parts come first, then Write, however many New words parts the lesson has.
    const c1 = partsOf(findLesson('ak1-c1')!.lesson).map((p) => p.id);
    const k = c1.filter((id) => id.startsWith('words-')).length;
    expect(k, 'ak1-c1 has several New words parts').toBeGreaterThan(1);
    expect(c1.slice(0, k + 1)).toEqual([...Array.from({ length: k }, (_, i) => `words-${i + 1}`), 'written']);
    c1.slice(0, -1).forEach((id, i) => expect(nextAfter('ak1-c1', id), id).toEqual({ lessonId: 'ak1-c1', part: c1[i + 1] }));
    expect(nextAfter(ALL_LESSONS.at(-1)!.id, 'compose')).toBeNull();
    expect(partSet(findLesson('m1-l1')!.lesson, 'listen').title).toBe('Greetings: Listen and write');
    expect(partSet(findLesson('m1-l1')!.lesson, 'words-1').title).toBe('Greetings: New words 1');
    // A title that ends in "?" takes no colon (40A-27).
    expect(partSet(findLesson('m1-l5')!.lesson, 'words-1').title).toBe("What's this? New words");
  });

  it('a lesson number is the number in its Arabic title (Alif Baa and Al-Kitaab Part One only)', () => {
    // Only these two modules print an ordinal in titleAr (الوحدة الثالثة, الدرس الثالث عشر). The
    // other modules are exempt: First conversations titles name the topic (التحية), and Part Two
    // and Part Three are checked by their own content tests.
    const ONES = ['اول', 'ثاني', 'ثالث', 'رابع', 'خامس', 'سادس', 'سابع', 'ثامن', 'تاسع', 'عاشر'];
    const ordinal = (title: string): number => {
      const words = bare(title)
        .replace(/[أإآ]/g, 'ا')
        .split(/\s+/)
        .slice(1)
        .map((w) =>
          w
            .replace(/^ال/, '')
            .replace(/[ةى]$/, '')
            .replace(/^حادي$/, 'اول'),
        );
      const unit = ONES.indexOf(words[0]) + 1;
      return words[1]?.startsWith('عشر') ? 10 + unit : unit;
    };
    expect(ordinal('الوحدة الأولى')).toBe(1);
    expect(ordinal('الدرس الحادي عشر')).toBe(11);
    expect(ordinal('الدرس الثالث عشر')).toBe(13);
    const ak1 = MODULES.find((m) => m.id === 'ak1')!;
    for (const l of ak1.lessons) expect(l.number, `${l.id} ${l.titleAr}`).toBe(ordinal(l.titleAr));
    // Alif Baa numbers its lessons from 1 but starts at unit 2 until unit 1 is added (TO-09), so
    // its check turns on by itself once the first lesson is unit 1.
    const ab = MODULES.find((m) => m.id === 'ab')!;
    if (ordinal(ab.lessons[0].titleAr) === 1) for (const l of ab.lessons) expect(l.number, `${l.id} ${l.titleAr}`).toBe(ordinal(l.titleAr));
    else expect(ab.lessons.map((l) => ordinal(l.titleAr))).toEqual(ab.lessons.map((l) => l.number + 1));
  });

  it('modules are numbered in study order', () => {
    expect(MODULES.map((m) => m.number)).toEqual(MODULES.map((_, i) => i + 1));
  });

  it('the letters module only asks for letters already taught', () => {
    const allowed = new Set<string>([' ']);
    for (const l of MODULES.find((m) => m.focus === 'letters')!.lessons) {
      for (const ch of l.letters ?? []) allowed.add(ch);
      for (const p of PARTS)
        for (const ex of l.parts[p.id]) {
          const texts =
            ex.kind === 'write' ? [ex.text, ...(ex.answers ?? []).map((a) => a.text)] : ex.kind === 'build' ? [ex.word, ...ex.extra] : [];
          for (const t of texts) for (const ch of t) expect(allowed.has(ch), `${l.id} ${p.id} ${t}: ${ch} not taught yet`).toBe(true);
        }
    }
  });
});
