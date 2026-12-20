import { describe, expect, it } from 'vitest';
import { gradedCount } from '../exercises/run';
import { answer, reported, retry, startTries } from '../exercises/tries';
import type { WriteExercise } from '../exercises/types';
import { findLesson, MODULES, partsOf, taughtWords } from '.';
import { writablesOf } from './drills';
import { lessonWords } from './words';
import {
  answerKeep,
  COOLDOWN,
  MAX_DUE,
  meterOf,
  missesOf,
  NEW_EVERY,
  newWordPool,
  nextSlot,
  RECALL_GAP,
  RETRY_GAP,
  startKeep,
  weightOf,
  type KeepInput,
  type KeepSlot,
  type KeepState,
} from './keep';
import type { Progress } from './progress';
import { exerciseFor, itemKey, type ReviewState } from './review';

const AT = '2026-12-01T10:00:00.000Z';
const done = (id: string, parts?: string[]) => {
  const l = findLesson(id)!.lesson;
  return Object.fromEntries(
    partsOf(l)
      .filter((p) => !parts || parts.includes(p.id))
      .map((p) => [p.id, { best: 1, total: gradedCount(l.parts[p.id] ?? []) || 1, at: AT }]),
  );
};
const input = (progress: Progress, more: Partial<KeepInput> = {}): KeepInput => ({
  progress,
  review: {},
  seen: [],
  day: '2026-12-07',
  sessions: 0,
  hasVoice: true,
  now: Date.parse('2026-12-07T12:00:00Z'),
  ...more,
});
const run = (s: KeepState, n: number, answer?: (slot: KeepSlot) => boolean): KeepSlot[] => {
  const out: KeepSlot[] = [];
  for (let i = 0; i < n; i++) {
    const slot = nextSlot(s);
    out.push(slot);
    const ok = answer ? answer(slot) : true;
    for (const ex of slot.items) answerKeep(s, slot, ex, ok);
  }
  return out;
};

describe('Keep writing picker (spec 6.2)', () => {
  const progress: Progress = { 'm1-l1': done('m1-l1'), 'm1-l2': done('m1-l2', ['written', 'drag']) };

  it('never runs out, and only asks pen items', () => {
    const s = startKeep(input(progress));
    const slots = run(s, 300);
    expect(slots).toHaveLength(300);
    for (const slot of slots) {
      expect(slot.items.length).toBeGreaterThan(0);
      expect(slot.items.at(-1)!.kind).toBe('write');
    }
  });

  it('never asks a text again inside its cooldown, except a retry or a new word recall', () => {
    const s = startKeep(input(progress));
    const slots = run(s, 200);
    slots.forEach((slot, i) => {
      if (slot.kind === 'retry' || slot.kind === 'recall') return;
      const before = slots.slice(Math.max(0, i - COOLDOWN), i).map((x) => x.text);
      expect(before, `slot ${i} (${slot.kind})`).not.toContain(slot.text);
    });
  });

  it('falls back to the least recently asked when every item is cooling down (a pool of 8 or fewer)', () => {
    const s = startKeep(input({}));
    // Before any progress the pool is the lesson holding the next node.
    s.studied = s.studied.slice(0, 3);
    s.newWords = [];
    const texts = run(s, 9).map((x) => x.text);
    expect(new Set(texts).size).toBe(3);
    expect(texts.slice(3, 6)).toEqual(texts.slice(0, 3));
  });

  it('brings a missed item back once, after 3 other items, in the same mode', () => {
    const s = startKeep(input(progress));
    s.newWords = [];
    let missed: KeepSlot | null = null;
    const slots = run(s, 12, (slot) => {
      if (slot.index === 1) {
        missed = slot;
        return false;
      }
      return true;
    });
    const back = slots.filter((x) => x.kind === 'retry');
    expect(back).toHaveLength(1);
    expect(back[0].index).toBe(1 + RETRY_GAP + 1);
    expect(back[0].items[0]).toBe(missed!.items[0]);
    // A retry missed again does not come back a second time.
    const s2 = startKeep(input(progress));
    s2.newWords = [];
    const again = run(s2, 14, (slot) => !(slot.index === 0 || slot.kind === 'retry'));
    expect(again.filter((x) => x.kind === 'retry')).toHaveLength(1);
  });

  it('brings a new word every 8th slot: its card and a copy, then its recall 4 items later', () => {
    const s = startKeep(input(progress));
    const slots = run(s, 40);
    const news = slots.filter((x) => x.kind === 'new');
    expect(news.map((x) => x.index)).toEqual([7, 15, 23, 31, 39]);
    for (const n of news) {
      expect(n.items.map((e) => e.kind)).toEqual(['intro', 'write']);
      expect((n.items[1] as WriteExercise).mode).toBe('copy');
      expect(n.newKey).toBeTruthy();
      const recall = slots.find((x) => x.kind === 'recall' && x.text === n.text);
      if (n.index + RECALL_GAP < 40) expect(recall?.index).toBe(n.index + RECALL_GAP);
    }
    expect(NEW_EVERY).toBe(8);
  });

  it('fills the meter with practice items since the last new word', () => {
    const s = startKeep(input(progress));
    expect(meterOf(s)).toBe(0);
    run(s, 3);
    expect(meterOf(s)).toBe(3);
    run(s, 4);
    // Seven practice items: the new word is next.
    expect(meterOf(s)).toBe(7);
    run(s, 1);
    expect(meterOf(s)).toBe(0);
  });

  it('skips new words already met, in Keep writing or a finished New words part, and new words start where Continue points', () => {
    const pool = newWordPool(progress, []);
    expect(pool.length).toBeGreaterThan(0);
    const met = pool.slice(0, 2).map((w) => w.key);
    expect(newWordPool(progress, met).map((w) => w.key)).not.toContain(met[0]);
    // m1-l1 is fully done, so none of its words are new.
    const l1 = (findLesson('m1-l1')!.lesson.parts['words-1'] ?? []).flatMap((e) => (e.kind === 'choose' ? [e.key] : []));
    for (const k of l1) expect(pool.map((w) => w.key)).not.toContain(k);
  });

  it("takes new words from where Continue points: an Al-Kitaab learner's chapter, an Alif Baa learner's unit (R-100)", () => {
    // Words the three Al-Kitaab modules list. A word First conversations also teaches (هذه) can come back here.
    const alKitaab = new Set(MODULES.slice(2).flatMap((m) => m.lessons.flatMap((l) => lessonWords(l, m))));
    // Al-Kitaab: chapter 1 done, then chapter 2's first New words part, with all of Alif Baa still open.
    const ak: Progress = { 'ak1-c1': done('ak1-c1'), 'ak1-c2': done('ak1-c2', ['words-1']) };
    const pool = newWordPool(ak, []).map((w) => w.key);
    const c2 = taughtWords(findLesson('ak1-c2')!.lesson);
    const c2Words1 = (findLesson('ak1-c2')!.lesson.parts['words-1'] ?? []).flatMap((e) => (e.kind === 'choose' ? [e.key] : []));
    expect(c2.includes(pool[0]), pool[0]).toBe(true);
    expect(c2Words1).not.toContain(pool[0]);
    // Never a word only Letters and sounds or First conversations teach, however long the pool runs.
    expect(pool.filter((k) => !alKitaab.has(k))).toEqual([]);
    expect(pool.length).toBeGreaterThan(100);
    // The session's first new word, at slot 8, is from chapter 2 too (the first one not just practised).
    const first = run(startKeep(input(ak)), 8).find((x) => x.kind === 'new')?.newKey;
    expect(c2.includes(first!), first).toBe(true);
    expect(c2Words1).not.toContain(first);
    // A replay of an Alif Baa unit keeps its first finish, so nothing changes (R-101 F-2).
    const replayed: Progress = {
      ...ak,
      'ab-u1': { written: { best: 1, total: 1, at: '2026-12-07T09:00:00.000Z', first: '2026-11-01T00:00:00.000Z' } },
    };
    expect(newWordPool(replayed, []).map((w) => w.key)).toEqual(pool);
    // Alif Baa: unit 1 done, then unit 2's Write: the new words start with unit 2's.
    const ab: Progress = { 'ab-u1': done('ab-u1'), 'ab-u2': done('ab-u2', ['written']) };
    const abPool = newWordPool(ab, []).map((w) => w.key);
    expect(taughtWords(findLesson('ab-u2')!.lesson)).toContain(abPool[0]);
  });

  it('asks due review writing first, at most 10, soonest first', () => {
    const now = Date.parse('2026-12-07T12:00:00Z');
    const writes = writablesOf([findLesson('m1-l1')!.lesson]).slice(0, 12);
    const review: ReviewState = Object.fromEntries(
      writes.map((ex, i) => [itemKey(ex), { step: 1, due: now - 1000 * (20 - i), misses: 1 }]),
    );
    for (const k of Object.keys(review)) expect(exerciseFor(k)).toBeDefined();
    const s = startKeep(input(progress, { review }));
    expect(s.due).toHaveLength(MAX_DUE);
    const first = run(s, 3);
    expect(first.map((x) => x.kind)).toEqual(['due', 'due', 'due']);
    expect(first[0].text).toBe(writes[0].text);
  });

  it('weighs recent misses, misses this session, recent lessons and the lesson it started from', () => {
    const t = writablesOf([findLesson('m1-l1')!.lesson])[0];
    const review: ReviewState = {
      [`write|recall||${t.text}`]: { step: 1, due: 0, misses: 1 },
      [`write|Listen and write|x|${t.text}`]: { step: 4, due: 0, misses: 5 },
    };
    // Summed misses capped at 3, doubled while recently missed.
    expect(missesOf(review).get(t.text)).toBe(6);
    expect(missesOf({ [`write|recall||${t.text}`]: { step: 3, due: 0, misses: 2 } }).get(t.text)).toBe(2);
    const s = startKeep(input(progress, { focus: 'm1-l2', review }));
    const x = s.studied.find((e) => e.ex.text === t.text)!;
    expect(x.lessonId).toBe('m1-l1');
    // m1-l1 and m1-l2 both finished parts at the same time: recency 3 and 2.
    const base = weightOf(s, x);
    expect(base).toBeGreaterThanOrEqual(1 + 6 + 2);
    s.missed.add(t.text);
    expect(weightOf(s, x)).toBe(base + 4);
    const y = s.studied.find((e) => e.lessonId === 'm1-l2')!;
    expect(weightOf(s, y)).toBeGreaterThanOrEqual(1 + 3);
  });

  it('alternates recall and dictation for studied picks, recall only without a voice', () => {
    const s = startKeep(input(progress));
    s.newWords = [];
    const picks = run(s, 6).map((x) => x.items[0] as WriteExercise);
    const said = picks.filter((p, i) => i % 2 === 1 && [...p.text].length > 1);
    expect(picks[0].mode).toBe('recall');
    expect(picks[0].title).toBeUndefined();
    for (const p of said) expect(p.title).toBe('Listen and write');
    const quiet = startKeep(input(progress, { hasVoice: false }));
    quiet.newWords = [];
    for (const slot of run(quiet, 6)) expect((slot.items[0] as WriteExercise).title).toBeUndefined();
  });

  it('is seeded: the same day and session count give the same session', () => {
    const a = run(startKeep(input(progress)), 30).map((x) => x.text);
    const b = run(startKeep(input(progress)), 30).map((x) => x.text);
    const c = run(startKeep(input(progress, { sessions: 1 })), 30).map((x) => x.text);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });
});

describe('Keep writing and the immediate retry (RT-11)', () => {
  it('an item missed then right on its retry still comes back after RETRY_GAP items, keyed on the first answer', () => {
    const progress: Progress = { 'm1-l1': done('m1-l1') };
    const s = startKeep(input(progress));
    s.newWords = [];
    const first = nextSlot(s);
    // The first answer was wrong; the retry's right answer is not what Keep writing records.
    answerKeep(s, first, first.items[0], reported(answer(retry(answer(startTries(), false)), true)));
    const later = [1, 2, 3, 4].map(() => nextSlot(s));
    expect(later[3]).toMatchObject({ kind: 'retry', text: first.text });
  });
});
