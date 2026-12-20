import { describe, expect, it, vi } from 'vitest';
import type { Exercise } from '../exercises/types';
import { ALL_LESSONS, MODULES, partsOf } from '../course';
import type { Progress } from '../course/progress';
import type { CourseLesson, CourseModule, PartId } from '../course/types';
import {
  FOCUS_KEY,
  lastDone,
  loadOpen,
  nextNode,
  resumeLesson,
  resumeLessons,
  resumeNode,
  nodeAriaLabel,
  OPEN_KEY,
  pathNodes,
  rememberFocus,
  saveOpen,
  shortOf,
  takeFocus,
  trackLabel,
  unitLabelOf,
  unitName,
} from './path';

// A lesson with New words parts, the shape TO-05 gives partsOf, so the labels can be checked now.
vi.mock('../course', async (orig) => {
  const real = await orig<typeof import('../course')>();
  return {
    ...real,
    partsOf: (l: CourseLesson) =>
      l.id.startsWith('fake-') ? (Object.keys(l.parts) as PartId[]).map((id) => ({ id, label: id, note: '' })) : real.partsOf(l),
  };
});

const fake = (id: string, parts: string[]): CourseLesson =>
  ({
    id,
    number: 4,
    title: 'Food and drink',
    titleAr: 'الدرس الرابع',
    goal: '',
    dialogue: [],
    words: [],
    parts: Object.fromEntries(parts.map((p) => [p, [{} as Exercise]])),
  }) as unknown as CourseLesson;

const chapters = { ...MODULES[2], unitLabel: 'Chapter' } as CourseModule;

describe('path nodes', () => {
  it('has one node per part, in partsOf order', () => {
    for (const l of ALL_LESSONS) expect(pathNodes(l).map((n) => n.part)).toEqual(partsOf(l).map((p) => p.id));
  });

  it('ends every conversation lesson with a Write about it node, and no letters unit', () => {
    for (const m of MODULES)
      for (const l of m.lessons) {
        const last = pathNodes(l).at(-1)!;
        if (m.focus === 'conversation')
          expect([last.part, last.label, last.spoken, last.icon], l.id).toEqual(['compose', 'Write about it', 'Write about it', 'page']);
        else
          expect(
            pathNodes(l).some((n) => n.part === 'compose'),
            l.id,
          ).toBe(false);
      }
  });

  it('fits every unit on one row at 1440: at most 10 nodes (R-39)', () => {
    for (const l of ALL_LESSONS) expect(pathNodes(l).length, l.id).toBeLessThanOrEqual(10);
  });

  it('numbers New words nodes only when a unit has more than one', () => {
    const three = pathNodes(fake('fake-3', ['words-1', 'words-2', 'words-3', 'written', 'drag', 'listen', 'together']));
    expect(three.map((n) => n.label)).toEqual(['New words 1', 'New words 2', 'New words 3', 'written', 'drag', 'listen', 'together']);
    expect(three[1].spoken).toBe('New words 2 of 3');
    expect(three[0].icon).toBe('book');
    const one = pathNodes(fake('fake-1', ['words-1', 'written']));
    expect(one.map((n) => [n.label, n.spoken])).toEqual([
      ['New words', 'New words'],
      ['written', 'written'],
    ]);
  });

  it('names a node by unit, part, and state', () => {
    const l = fake('fake-3', ['words-1', 'words-2', 'words-3', 'written']);
    const [, second, , write] = pathNodes(l);
    expect(nodeAriaLabel(chapters, l, second, 'next')).toBe('Part One, Chapter 4, New words 2 of 3, up next');
    expect(nodeAriaLabel(chapters, l, write, 'not started')).toBe('Part One, Chapter 4, written, not started');
    expect(nodeAriaLabel(chapters, l, write, 'done')).toBe('Part One, Chapter 4, written, done');
    expect(trackLabel(chapters, l)).toBe('Part One, Chapter 4 parts');
  });

  it('gives every node and every row in the course a name of its own', () => {
    const nodes = ALL_LESSONS.flatMap((l) => {
      const m = MODULES.find((x) => x.lessons.includes(l))!;
      return pathNodes(l).map((n) => nodeAriaLabel(m, l, n, 'not started'));
    });
    expect(new Set(nodes).size).toBe(nodes.length);
    const rows = MODULES.flatMap((m) => m.lessons.map((l) => trackLabel(m, l)));
    expect(new Set(rows).size).toBe(rows.length);
  });
});

describe('module labels', () => {
  it('reads the unit label from the module', () => {
    expect(unitLabelOf(chapters)).toBe('Chapter');
    for (const m of MODULES) expect(unitLabelOf(m), m.id).toBe(m.unitLabel);
    expect(unitName(chapters, fake('fake-1', []))).toBe('Chapter 4');
  });

  it('gives each module short chip text', () => {
    const SHORT: Record<string, string> = { ab: 'Letters', m1: 'Conversations', ak1: 'Part One', ak2: 'Part Two', ak3: 'Part Three' };
    for (const m of MODULES) expect(shortOf(m), m.id).toBe(SHORT[m.id]);
    for (const id of ['ak2', 'ak3']) expect(shortOf({ ...MODULES[0], id }), id).toBe(SHORT[id]);
  });
});

describe('next node', () => {
  const done = { best: 1, total: 1, at: '2026-12-01T00:00:00.000Z' };

  it('is the first part of the course when nothing is done', () => {
    const n = nextNode({})!;
    expect([n.lesson.id, n.node.part]).toEqual([ALL_LESSONS[0].id, partsOf(ALL_LESSONS[0])[0].id]);
  });

  it('is the first part not done, in course order, skipping done parts', () => {
    const [a, b] = ALL_LESSONS;
    const pa = partsOf(a).map((p) => p.id);
    const progress = { [a.id]: Object.fromEntries(pa.map((p) => [p, done])), [b.id]: { [partsOf(b)[0].id]: done } };
    const n = nextNode(progress)!;
    expect([n.lesson.id, n.node.part]).toEqual([b.id, partsOf(b)[1].id]);
  });

  it('is nothing when every part is done', () => {
    const all = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, Object.fromEntries(partsOf(l).map((p) => [p.id, done]))]));
    expect(nextNode(all)).toBeNull();
  });
});

describe('where Continue picks up (40B-09)', () => {
  const on = (day: number) => ({ best: 1, total: 1, at: `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z` });
  const unit = (id: string) => ALL_LESSONS.find((l) => l.id === id)!;
  const parts = (id: string) => pathNodes(unit(id)).map((n) => n.part);
  const allOf = (id: string, day: number) => Object.fromEntries(parts(id).map((p) => [p, on(day)]));
  const where = (p: Progress) => {
    const n = resumeNode(p);
    return n && [n.module.id, n.lesson.id, n.node.part];
  };

  it('keeps an Al-Kitaab learner in Al-Kitaab: chapter 1 done, then chapter 2 Drag and drop', () => {
    const p = { 'ak1-c1': allOf('ak1-c1', 18), 'ak1-c2': { drag: on(19) } };
    expect(where(p)).toEqual(['ak1', 'ak1-c2', 'listen']);
    // The first unfinished part of the course is still Alif Baa unit 1, which is what Continue used to open.
    expect(nextNode(p)!.lesson.id).toBe(ALL_LESSONS[0].id);
  });

  it('keeps an Alif Baa learner on the part after the one just finished', () => {
    const [first, second] = parts('ab-u2');
    expect(where({ 'ab-u1': allOf('ab-u1', 18), 'ab-u2': { [first]: on(19) } })).toEqual(['ab', 'ab-u2', second]);
  });

  it('keeps a First conversations learner in First conversations, skipping parts already done', () => {
    const p = { 'm1-l1': { written: on(18) }, 'm1-l2': { drag: on(19), listen: on(17) } };
    expect(where(p)).toEqual(['m1', 'm1-l2', 'together']);
  });

  it('goes back to the open parts of the same unit before leaving it', () => {
    expect(where({ 'ak1-c2': { compose: on(19) } })).toEqual(['ak1', 'ak1-c2', parts('ak1-c2')[0]]);
    const [w1, w2] = parts('m1-l3');
    expect(where({ 'm1-l3': { ...allOf('m1-l3', 18), [w2]: on(19), [w1]: undefined } })).toEqual(['m1', 'm1-l3', w1]);
  });

  it('moves on to the next unit of the module once a unit is done, then back to its earlier units', () => {
    expect(where({ 'ak1-c2': allOf('ak1-c2', 19) })).toEqual(['ak1', 'ak1-c3', parts('ak1-c3')[0]]);
    expect(where({ 'ak1-c13': allOf('ak1-c13', 19) })).toEqual(['ak1', 'ak1-c1', parts('ak1-c1')[0]]);
  });

  it('leaves a module only when it is complete: for the modules after it, then the course from the start', () => {
    const ak1 = Object.fromEntries(MODULES[2].lessons.map((l) => [l.id, allOf(l.id, 19)]));
    expect(where(ak1)).toEqual(['ak2', 'ak2-l1', parts('ak2-l1')[0]]);
    const last = MODULES.at(-1)!;
    const tail = Object.fromEntries(last.lessons.map((l) => [l.id, allOf(l.id, 19)]));
    expect(where(tail)).toEqual(['ab', ALL_LESSONS[0].id, parts(ALL_LESSONS[0].id)[0]]);
  });

  it('follows the latest finish, not course order; a tie goes to the later part; a part the unit lacks is ignored', () => {
    expect(where({ 'ak1-c5': { written: on(10) }, 'm1-l3': { drag: on(12) } })).toEqual(['m1', 'm1-l3', 'listen']);
    expect(where({ 'm1-l3': { drag: on(12) }, 'ak1-c5': { written: on(12) } })).toEqual(['ak1', 'ak1-c5', 'drag']);
    expect(where({ 'ak1-c4': { 'words-9': on(30) }, 'm1-l2': { written: on(5) } })).toEqual(['m1', 'm1-l2', 'drag']);
    expect(lastDone({ 'ak1-c4': { 'words-9': on(30) } })).toBeNull();
  });

  it('does not move when a finished part is replayed, in another module or an earlier unit (R-101 F-2)', () => {
    // IV&V's fixture: Alif Baa unit 1 first, then Al-Kitaab chapters 1 to 3, then chapter 4 Listen and write.
    const base = {
      'ab-u1': allOf('ab-u1', 1),
      'ak1-c1': allOf('ak1-c1', 10),
      'ak1-c2': allOf('ak1-c2', 11),
      'ak1-c3': allOf('ak1-c3', 12),
      'ak1-c4': Object.fromEntries(
        parts('ak1-c4')
          .map((p) => [p, on(13)])
          .filter(([p]) => p !== 'together' && p !== 'compose'),
      ),
    };
    expect(where(base)).toEqual(['ak1', 'ak1-c4', 'together']);
    // Replays rewrite `at` and keep `first`, as recordPart does.
    const replay = (day: number, from: number) => ({ best: 1, total: 1, at: on(day).at, first: on(from).at });
    const abReplay = { ...base, 'ab-u1': { ...base['ab-u1'], together: replay(20, 1) } };
    expect(where(abReplay)).toEqual(['ak1', 'ak1-c4', 'together']);
    expect(lastDone(abReplay)!.lesson.id).toBe('ak1-c4');
    // A replay of an earlier chapter does not move it back to chapter 4's first open part either.
    const akReplay = { ...base, 'ak1-c2': { ...base['ak1-c2'], written: replay(20, 11) } };
    expect(where(akReplay)).toEqual(['ak1', 'ak1-c4', 'together']);
    // A part finished for the first time does move it.
    expect(where({ ...abReplay, 'ak1-c4': { ...base['ak1-c4'], together: on(21) } })).toEqual(['ak1', 'ak1-c4', 'compose']);
  });

  it('resumes progress saved before first finishes were kept from its last finishes (R-101 F-2 migration)', () => {
    // Records with `at` only, as every saved file before TO-48 has: the same answers as before.
    expect(where({ 'ak1-c1': allOf('ak1-c1', 18), 'ak1-c2': { drag: on(19) } })).toEqual(['ak1', 'ak1-c2', 'listen']);
    // The first replay of such a record keeps its old finish as the first (recordPart), so Continue stays.
    const old = { 'ab-u1': allOf('ab-u1', 1), 'ak1-c2': { drag: on(19) } };
    expect(where(old)).toEqual(['ak1', 'ak1-c2', 'listen']);
    const replayed = { ...old, 'ab-u1': { ...old['ab-u1'], written: { ...on(20), first: on(1).at } } };
    expect(where(replayed)).toEqual(['ak1', 'ak1-c2', 'listen']);
    // A mixed file: an old record and a new one compare by first finish, old ones by their last.
    expect(where({ 'm1-l3': { drag: on(12) }, 'ak1-c5': { written: { ...on(20), first: on(10).at } } })).toEqual(['m1', 'm1-l3', 'listen']);
  });

  it('gives Today and Keep writing the same units, in the order Continue looks (R-100)', () => {
    const p = { 'ab-u1': allOf('ab-u1', 1), 'ak1-c1': allOf('ak1-c1', 18), 'ak1-c2': { drag: on(19) } };
    expect(resumeLesson(p)!.id).toBe('ak1-c2');
    const order = resumeLessons(p).map((x) => x.lesson.id);
    const ak1 = MODULES[2].lessons.map((l) => l.id);
    // Chapter 2, the chapters after it, chapter 1, then Part Two and Three, and only then the first two modules.
    expect(order.slice(0, ak1.length)).toEqual([...ak1.slice(1), ak1[0]]);
    expect(order.slice(ak1.length, ak1.length + 2)).toEqual(['ak2-l1', 'ak2-l2']);
    expect(order.at(-1)).toBe('m1-l5');
    expect(order).toHaveLength(ALL_LESSONS.length);
    expect(resumeLessons({}).map((x) => x.lesson.id)).toEqual(ALL_LESSONS.map((l) => l.id));
    const all = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, allOf(l.id, 1)]));
    expect(resumeLesson(all)).toBeNull();
  });

  it('starts at the first part of the course with nothing done, and is nothing with everything done', () => {
    expect(where({})).toEqual(['ab', ALL_LESSONS[0].id, parts(ALL_LESSONS[0].id)[0]]);
    const all = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, allOf(l.id, 1)]));
    expect(resumeNode(all)).toBeNull();
  });
});

describe('stored path state', () => {
  it('keeps the open modules in localStorage, absent until the learner changes them', () => {
    localStorage.removeItem(OPEN_KEY);
    expect(loadOpen()).toBeNull();
    saveOpen(['ak1', 'm1']);
    expect(loadOpen()).toEqual(['ak1', 'm1']);
    localStorage.setItem(OPEN_KEY, '{not json');
    expect(loadOpen()).toBeNull();
  });

  it('reads the focus to restore once, then clears it', () => {
    rememberFocus('ak1-c4', 'listen');
    expect(sessionStorage.getItem(FOCUS_KEY)).toBe('ak1-c4:listen');
    expect(takeFocus()).toEqual({ lessonId: 'ak1-c4', part: 'listen' });
    expect(takeFocus()).toBeNull();
    rememberFocus('ak1-c4');
    expect(takeFocus()).toEqual({ lessonId: 'ak1-c4', part: '' });
  });
});
