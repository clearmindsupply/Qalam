import { describe, expect, it, vi } from 'vitest';
import type { Exercise } from '../exercises/types';
import { ALL_LESSONS, MODULES, partsOf } from '../course';
import type { CourseLesson, CourseModule, PartId } from '../course/types';
import {
  FOCUS_KEY,
  loadOpen,
  nextNode,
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
    for (const id of ['ak2', 'ak3']) expect(shortOf({ ...MODULES[0], id } as CourseModule), id).toBe(SHORT[id]);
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
