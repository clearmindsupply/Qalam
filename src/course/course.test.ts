import { describe, expect, it } from 'vitest';
import { speechFor } from '../audio/speech';
import { splitWords } from '../writing/sentence';
import type { Exercise } from '../exercises/types';
import { ALL_LESSONS, findLesson, MODULES, nextAfter, partSet } from '.';
import type { CourseLesson } from './types';
import { PARTS } from './types';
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
      return ex.pairs.map((p) => ({ text: p.a }));
    case 'build':
      return [{ text: ex.word }];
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

  it('every Arabic item can be spoken from a vowelled form', () => {
    for (const l of ALL_LESSONS) {
      for (const p of PARTS) {
        for (const ex of l.parts[p.id]) {
          for (const { text, say } of arabicStrings(ex)) {
            const u = speechFor(text, say);
            expect(u?.lang, `${l.id} ${p.id} ${text}`).toBe('ar');
            expectVowelled(u!.text, `${l.id} ${p.id} ${text}`);
          }
        }
      }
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
    expect(nextAfter('m1-l1', 'together')).toEqual({ lessonId: 'm1-l2', part: 'written' });
    expect(nextAfter('ab-u10', 'together')).toEqual({ lessonId: 'm1-l1', part: 'written' });
    expect(nextAfter('m1-l5', 'together')).toEqual({ lessonId: 'ak1-c1', part: 'written' });
    expect(nextAfter(ALL_LESSONS.at(-1)!.id, 'together')).toBeNull();
    expect(partSet(findLesson('m1-l1')!.lesson, 'listen').title).toBe('Greetings: Listen and write');
  });

  it('modules are numbered in study order', () => {
    expect(MODULES.map((m) => m.number)).toEqual(MODULES.map((_, i) => i + 1));
  });

  it('the letters module only asks for letters already taught', () => {
    const allowed = new Set<string>([' ']);
    for (const l of MODULES.find((m) => m.focus === 'letters')!.lessons as CourseLesson[]) {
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
