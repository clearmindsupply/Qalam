import { describe, expect, it } from 'vitest';
import { gradedCount } from '../exercises/run';
import { findLesson, MODULES } from '.';
import { dictate, recall, S } from './build';
import { asMode, defaultScope, DRILLS, drillPool, drillSet, isScope, sameEn, scopeLessons, studiedLessons, writablesOf } from './drills';
import { startKeep } from './keep';
import { todaySet } from './today';
import { PROGRESS_KEY } from './progress';
import type { WriteExercise } from '../exercises/types';
import type { CourseLesson } from './types';

describe('practice drills', () => {
  it('every drill has material in the whole course and in each module that teaches it', () => {
    for (const d of DRILLS) expect(drillPool(d.id, 'all').length, d.id).toBeGreaterThanOrEqual(d.size);
    for (const m of MODULES)
      for (const id of ['trace', 'copy', 'recall', 'dictation', 'match'] as const) {
        expect(drillPool(id, m.id).length, `${m.id} ${id}`).toBeGreaterThan(0);
      }
  });

  it('writing drills turn every course item into the drill mode, once each', () => {
    const trace = drillPool('trace', 'all');
    expect(trace.every((ex) => ex.kind === 'write' && ex.mode === 'trace')).toBe(true);
    const texts = trace.map((ex) => (ex.kind === 'write' ? ex.text : ''));
    expect(new Set(texts).size).toBe(texts.length);
    expect(texts).toContain('ب');
    expect(texts).toContain('أنا طالب مصري');
  });

  it('Recall accepts either word an English cue names: the drill item keeps the answers its New words recall lists (R-44 F3)', () => {
    const recall = drillPool('recall', 'all').filter((ex): ex is WriteExercise => ex.kind === 'write');
    const accepted = (text: string) => {
      const ex = recall.find((x) => x.text === text)!;
      expect(ex.prompt).toBe('Write in Arabic: “breakfast”');
      return [ex.text, ...(ex.answers ?? []).map((a) => a.text)].sort();
    };
    expect(accepted('فطور')).toEqual(['الفطور', 'فطور']);
    expect(accepted('الفطور')).toEqual(['الفطور', 'فطور']);
    // Every New words recall's other answers reach the drill item for its word, in every writing drill.
    const listed = new Map<string, string[]>();
    for (const m of MODULES)
      for (const l of m.lessons)
        for (const [part, exs] of Object.entries(l.parts))
          for (const ex of exs)
            if (part.startsWith('words-') && ex.kind === 'write' && ex.mode === 'recall' && ex.answers?.length && !listed.has(ex.text))
              listed.set(
                ex.text,
                ex.answers.map((a) => a.text),
              );
    expect(listed.size).toBeGreaterThan(10);
    for (const id of ['trace', 'copy', 'recall'] as const) {
      const pool = drillPool(id, 'all').filter((ex): ex is WriteExercise => ex.kind === 'write');
      for (const [text, answers] of listed)
        expect(
          pool.find((x) => x.text === text)?.answers?.map((a) => a.text),
          `${id} ${text}`,
        ).toEqual(answers);
    }
    // Dictation accepts only what it plays (A3.4 AF-7).
    for (const ex of drillPool('dictation', 'all'))
      expect(ex.kind === 'write' && ex.answers, ex.kind === 'write' ? ex.text : '').toBeFalsy();
  });

  it('bread, tea and bed accept both their forms once both are taught (R-50)', () => {
    const recall = drillPool('recall', 'all').filter((ex): ex is WriteExercise => ex.kind === 'write');
    const accepted = (text: string) => [text, ...(recall.find((x) => x.text === text)?.answers ?? []).map((a) => a.text)].sort();
    expect(accepted('خبز')).toEqual(['الخبز', 'خبز']);
    expect(accepted('الخبز')).toEqual(['الخبز', 'خبز']);
    expect(accepted('شاي')).toEqual(['الشاي', 'شاي']);
    expect(accepted('الشاي')).toEqual(['الشاي', 'شاي']);
    expect(accepted('سرير')).toEqual(['الفراش', 'سرير']);
    expect(accepted('الفراش')).toEqual(['الفراش', 'سرير']);
    // In Alif Baa alone, before the article's lām is taught, خبز is the only form (R-30).
    const ab = drillPool('recall', 'ab').filter((ex): ex is WriteExercise => ex.kind === 'write');
    expect(ab.find((x) => x.text === 'خبز')?.answers).toBeUndefined();
  });

  it('a Listen and answer item asked in another mode keeps no Hint, and only answers that say its English (R-70)', () => {
    const respond = drillPool('respond', 'all').filter((ex): ex is WriteExercise => ex.kind === 'write');
    const withMore = respond.filter((ex) => ex.answers?.length);
    expect(withMore.length).toBeGreaterThan(40);
    for (const ex of withMore)
      for (const id of ['trace', 'copy', 'recall', 'dictation'] as const) {
        const asked = asMode(ex, id);
        expect(asked.hint, `${id} ${ex.text}`).toBeUndefined();
        if (id === 'dictation') expect(asked.answers, `${id} ${ex.text}`).toBeUndefined();
        else for (const a of asked.answers ?? []) expect(a.en, `${id} ${ex.text}: ${a.text}`).toBe(ex.en);
      }
    // "I live in Washington." from memory: أنا أسكن في واشنطن says it too, في واشنطن does not.
    const live = respond.find((ex) => ex.text === 'أسكن في واشنطن')!;
    expect(live.answers!.map((a) => a.text)).toEqual(['أنا أسكن في واشنطن', 'في واشنطن']);
    expect(asMode(live, 'recall').answers?.map((a) => a.text)).toEqual(['أنا أسكن في واشنطن']);
    expect(asMode(live, 'copy').answers?.map((a) => a.text)).toEqual(['أنا أسكن في واشنطن']);
    expect(asMode(live, 'dictation').answers).toBeUndefined();
  });

  it('Practice, Today and Keep writing accept what the lessons accept for the same text (R-93)', () => {
    // A sentence first dictated, then asked from memory with its other forms: the drill item keeps the first
    // item and takes the later one's answers that say its English, and only those.
    const lesson = (id: string, parts: Partial<CourseLesson['parts']>): CourseLesson => ({
      id,
      number: 1,
      title: id,
      titleAr: '',
      goal: '',
      dialogue: [],
      words: [],
      parts: { written: [], drag: [], listen: [], together: [], ...parts },
    });
    const travel = S('I will travel to Egypt.', 'سأسافر', 'إلى', 'مصر');
    const asked = recall(travel);
    asked.answers = [
      { text: 'سوف أسافر إلى مصر', en: 'I will travel to Egypt.' },
      { text: 'إلى مصر', en: 'To Egypt.' },
    ];
    const [kept] = writablesOf([lesson('a', { listen: [dictate(travel)] }), lesson('b', { together: [asked] })]);
    expect(kept.title).toBe('Listen and write');
    expect(kept.answers?.map((a) => a.text)).toEqual(['سوف أسافر إلى مصر']);
    for (const id of ['trace', 'copy', 'recall'] as const)
      expect(asMode(kept, id).answers?.map((a) => a.text)).toEqual(['سوف أسافر إلى مصر']);
    expect(asMode(kept, 'dictation').answers).toBeUndefined();
    // In the course: every answer a lesson item gives for its English reaches the drill item for its text,
    // in the whole course, in each module, and in each lesson. A final full stop does not change the
    // English: the New words phrase لا أفهم says "I don't understand", its sentences "I don't understand." (F1).
    const scopes = [
      MODULES.flatMap((m) => m.lessons),
      ...MODULES.map((m) => m.lessons),
      ...MODULES.flatMap((m) => m.lessons.map((l) => [l])),
    ];
    for (const lessons of scopes) {
      const drills = new Map(writablesOf(lessons).map((ex) => [ex.text, ex]));
      for (const l of lessons)
        for (const exs of Object.values(l.parts))
          for (const ex of exs) {
            if (ex.kind !== 'write' || !ex.en) continue;
            const d = drills.get(ex.text)!;
            const has = asMode(d, 'recall').answers?.map((a) => a.text) ?? [];
            for (const a of ex.answers ?? []) if (sameEn(a.en, d.en)) expect(has, `${l.id} ${ex.text}: ${a.text}`).toContain(a.text);
          }
    }
    // The cases the Part One seat measured (TO-41B LIMITS): سوف, and the man's form where the English names neither.
    const all = writablesOf(MODULES.flatMap((m) => m.lessons));
    const recallOf = (text: string) =>
      asMode(
        all.find((x) => x.text === text)!,
        'recall',
      ).answers?.map((a) => a.text) ?? [];
    expect(recallOf('سأسافر إلى مصر')).toContain('سوف أسافر إلى مصر');
    expect(recallOf('الطالبة التي تسكن معي')).toContain('الطالب الذي يسكن معي');
    expect(recallOf('أشرب القهوة كل يوم')).toEqual(expect.arrayContaining(['أنا أشرب القهوة كل يوم', 'كل يوم أشرب القهوة']));
    // لا أفهم: the drill item is the New words phrase, "I don't understand" with no full stop; the lessons'
    // أنا لا أفهم says "I don't understand." (TO-44 IV&V F1). Practice, Today and Keep writing all take it.
    expect(recallOf('لا أفهم')).toEqual(['أنا لا أفهم']);
    const m1l3 = { 'm1-l3': { written: { best: 1, total: 1, at: '2026-12-01T00:00:00.000Z' } } };
    for (const scope of ['all', 'm1', 'm1-l3']) {
      const practice = drillPool('recall', scope).find((ex): ex is WriteExercise => ex.kind === 'write' && ex.text === 'لا أفهم')!;
      expect(practice.prompt, scope).toBe("Write in Arabic: “I don't understand”");
      expect(
        practice.answers?.map((a) => a.text),
        scope,
      ).toEqual(['أنا لا أفهم']);
    }
    // Today writes from the studied lessons through writablesOf and asMode: on a day its session asks لا أفهم
    // from memory, that item takes أنا لا أفهم. Keep writing draws from its studied pool the same way.
    const todayItem = Array.from({ length: 60 }, (_, d) => todaySet(m1l3, {}, new Date(2026, 11, 1 + d))?.exercises ?? [])
      .flat()
      .find((ex): ex is WriteExercise => ex.kind === 'write' && ex.text === 'لا أفهم' && ex.mode === 'recall' && !ex.title);
    expect(todayItem?.answers?.map((a) => a.text)).toEqual(['أنا لا أفهم']);
    const keep = startKeep({ progress: m1l3, review: {}, seen: [], day: '2026-12-07', sessions: 0, hasVoice: true }).studied;
    expect(asMode(keep.find((x) => x.ex.text === 'لا أفهم')!.ex, 'recall').answers?.map((a) => a.text)).toEqual(['أنا لا أفهم']);
  });

  it('a dictation drill keeps the wording that tells the letter و from the word واو (40A-11)', () => {
    const dictation = drillPool('dictation', 'ab').filter((ex): ex is WriteExercise => ex.kind === 'write');
    const ask = (text: string) => dictation.find((x) => x.text === text)!;
    expect(ask('و').audio).toBe(ask('واو').audio);
    expect(ask('و').prompt).toBe('Write the letter you hear.');
    expect(ask('واو').prompt).toBe("Write the letter's name you hear, spelled out as a word.");
    expect(ask('يا').prompt).toBe('Write the word you hear. It is said before a name to call someone.');
    expect(ask('٤').prompt).toBe('Write the number you hear.');
    // No two dictation drills play the same sound with the same words and want different things.
    const all = drillPool('dictation', 'all').filter((ex): ex is WriteExercise => ex.kind === 'write');
    const seen = new Map<string, string>();
    for (const ex of all) {
      const k = `${ex.audio}|${ex.prompt}`;
      expect(seen.get(k) ?? ex.text, k).toBe(ex.text);
      seen.set(k, ex.text);
    }
  });

  it('dictation plays the vowelled form and hides the text', () => {
    for (const ex of drillPool('dictation', 'ab')) {
      if (ex.kind !== 'write') continue;
      expect(ex.audio).toBeTruthy();
      expect(ex.prompt).not.toContain(ex.text);
    }
  });

  it('a module scope only draws from that module', () => {
    const ab = drillPool('copy', 'ab').map((ex) => (ex.kind === 'write' ? ex.text : ''));
    expect(ab).toContain('باب');
    expect(ab).not.toContain('أسكن في شيكاغو');
  });

  it('a round is a shuffled handful of the drill size', () => {
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const set = drillSet('copy', 'all', rand)!;
    expect(set.exercises).toHaveLength(DRILLS.find((d) => d.id === 'copy')!.size);
    expect(set.title).toBe('Copy');
    expect(drillSet('respond', 'nope')).toBeNull();
  });
});

describe('practice scopes', () => {
  const done = { best: 1, total: 1, at: '2026-12-01T00:00:00.000Z' };
  const progress = { 'm1-l2': { written: done }, 'ak1-c3': { 'words-1': done }, 'no-such-lesson': { written: done } };

  it('"What I have studied" is every lesson with a finished part, and the default once there is progress', () => {
    expect(studiedLessons(progress).map((l) => l.id)).toEqual(['m1-l2', 'ak1-c3']);
    expect(studiedLessons({ 'm1-l2': { 'words-9': done } })).toEqual([]);
    expect(defaultScope(progress)).toBe('studied');
    expect(defaultScope({})).toBe('all');
    expect(isScope('studied', progress)).toBe(true);
    expect(isScope('studied', {})).toBe(false);
  });

  it('draws only from the studied lessons', () => {
    const studied = drillPool('copy', 'studied', progress).map((ex) => (ex.kind === 'write' ? ex.text : ''));
    const own = [...drillPool('copy', 'm1-l2'), ...drillPool('copy', 'ak1-c3')].map((ex) => (ex.kind === 'write' ? ex.text : ''));
    expect(studied.length).toBeGreaterThan(0);
    expect(new Set(studied)).toEqual(new Set(own));
    expect(drillPool('words', 'studied', progress).length).toBeGreaterThan(0);
  });

  it('reads saved progress when none is given', () => {
    // A stored New words record must carry the part's current total, or it is dropped on load (R-44 F6).
    const total = gradedCount(findLesson('ak1-c3')!.lesson.parts['words-1']);
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ ...progress, 'ak1-c3': { 'words-1': { ...done, total } } }));
    expect(scopeLessons('studied').map((l) => l.id)).toEqual(['m1-l2', 'ak1-c3']);
    localStorage.clear();
    expect(scopeLessons('studied')).toEqual([]);
  });

  it('a lesson scope draws from that lesson only, a part of its module', () => {
    for (const m of MODULES)
      for (const l of m.lessons) {
        expect(isScope(l.id), l.id).toBe(true);
        expect(scopeLessons(l.id), l.id).toEqual([l]);
        const lesson = drillPool('copy', l.id).map((ex) => (ex.kind === 'write' ? ex.text : ''));
        const module = new Set(drillPool('copy', m.id).map((ex) => (ex.kind === 'write' ? ex.text : '')));
        expect(lesson.length, l.id).toBeGreaterThan(0);
        for (const t of lesson) expect(module.has(t), `${l.id} ${t}`).toBe(true);
      }
    expect(drillPool('copy', 'm1-l1').map((ex) => (ex.kind === 'write' ? ex.text : ''))).not.toContain('أسكن في شيكاغو');
  });

  it('keeps the whole course and module scopes, and rejects unknown ones', () => {
    expect(isScope('all')).toBe(true);
    for (const m of MODULES) expect(isScope(m.id), m.id).toBe(true);
    expect(isScope('nope')).toBe(false);
    expect(scopeLessons('all')).toHaveLength(MODULES.reduce((n, m) => n + m.lessons.length, 0));
  });
});
