import { ALL_LESSONS, MODULES, partsOf, unitLabelOf } from '../course';
import { isWordsPartId } from '../course/words';
import { firstFinish, type Progress } from '../course/progress';
import type { CourseLesson, CourseModule, PartId } from '../course/types';

/**
 * The Course tab path as data: which nodes a unit has, what each is called, and which one is next.
 * No React here, so unit tests and browser tests can use the same rules as the screen.
 */

/** "Unit", "Lesson" or "Chapter": the module's own `unitLabel`, which assembling MODULES sets on every module. */
export { unitLabelOf };

/** Chip text for each module, used until CourseModule carries its own `short` field. */
const SHORT: Record<string, string> = {
  ab: 'Letters',
  m1: 'Conversations',
  ak1: 'Part One',
  ak2: 'Part Two',
  ak3: 'Part Three',
};

export const shortOf = (m: CourseModule): string => (m as { short?: string }).short ?? SHORT[m.id] ?? m.title;

/** "Chapter 4": the unit's label and number, used in its header, the top card and node names. */
export const unitName = (m: CourseModule, l: CourseLesson) => `${unitLabelOf(m)} ${l.number}`;

export type NodeIcon = 'book' | 'pen' | 'grip' | 'speaker' | 'star' | 'page';

export interface PathNode {
  part: PartId;
  /** Under the node: "New words 2", "Write" */
  label: string;
  /** In the node's accessible name: "New words 2 of 3", "Write" */
  spoken: string;
  icon: NodeIcon;
}

const ICONS: Record<string, NodeIcon> = { written: 'pen', drag: 'grip', listen: 'speaker', together: 'star', compose: 'page' };

/**
 * One node per part, from partsOf: New words parts first (when the lesson has them), then the four
 * parts, then Write about it in conversation lessons.
 */
export function pathNodes(lesson: CourseLesson): PathNode[] {
  const parts = partsOf(lesson);
  const k = parts.filter((p) => isWordsPartId(p.id)).length;
  let i = 0;
  return parts.map((p) => {
    if (!isWordsPartId(p.id)) return { part: p.id, label: p.label, spoken: p.label, icon: ICONS[p.id] ?? 'star' };
    i++;
    return {
      part: p.id,
      label: k === 1 ? 'New words' : `New words ${i}`,
      spoken: k === 1 ? 'New words' : `New words ${i} of ${k}`,
      icon: 'book',
    };
  });
}

export const isDone = (progress: Progress, lessonId: string, part: PartId) => !!progress[lessonId]?.[part];

/** Parts of this lesson that are done, counting only parts the lesson still has. */
export const doneIn = (progress: Progress, lesson: CourseLesson) =>
  pathNodes(lesson).filter((n) => isDone(progress, lesson.id, n.part)).length;

export interface NextNode {
  module: CourseModule;
  lesson: CourseLesson;
  node: PathNode;
}

/** The first part not yet done, in course order. Only one node in the course is next. */
export function nextNode(progress: Progress): NextNode | null {
  for (const module of MODULES)
    for (const lesson of module.lessons) {
      const node = pathNodes(lesson).find((n) => !isDone(progress, lesson.id, n.part));
      if (node) return { module, lesson, node };
    }
  return null;
}

/** The first part not done in this lesson, among these nodes, or null. */
const firstOpen = (progress: Progress, module: CourseModule, lesson: CourseLesson, nodes = pathNodes(lesson)): NextNode | null => {
  const node = nodes.find((n) => !isDone(progress, lesson.id, n.part));
  return node ? { module, lesson, node } : null;
};

/**
 * The learner's frontier: the part whose first finish is the latest, among parts the course still
 * has, the later part in course order on a tie. Null when nothing is done. A replay keeps a part's
 * first finish (R-101 F-2), so practising an old part does not move it; a record saved before first
 * finishes were kept counts from its last finish.
 */
export function lastDone(progress: Progress): NextNode | null {
  let best: NextNode | null = null;
  let at = -Infinity;
  for (const module of MODULES)
    for (const lesson of module.lessons)
      for (const node of pathNodes(lesson)) {
        const r = progress[lesson.id]?.[node.part];
        // Compared as times, not strings, so a stored date in another ISO form still sorts right.
        const t = r ? Date.parse(firstFinish(r)) : NaN;
        if (t >= at) {
          at = t;
          best = { module, lesson, node };
        }
      }
  return best;
}

export interface ModuleLesson {
  module: CourseModule;
  lesson: CourseLesson;
}

/**
 * The units in the order "where to go next" looks through them (40B-09, R-100): the unit of the
 * frontier part (`lastDone`), the units after it in its module, then the units before it, then the
 * modules after it, then the course from the start. With nothing done, course order. Continue,
 * Today's new words and Keep writing's new words all follow this order.
 */
export function resumeLessons(progress: Progress, last = lastDone(progress)): ModuleLesson[] {
  const all = MODULES.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson })));
  if (!last) return all;
  const { module, lesson } = last;
  const k = module.lessons.indexOf(lesson);
  const j = MODULES.indexOf(module);
  const inModule = [...module.lessons.slice(k), ...module.lessons.slice(0, k)].map((l) => ({ module, lesson: l }));
  const others = [...MODULES.slice(j + 1), ...MODULES.slice(0, j)].flatMap((m) => m.lessons.map((l) => ({ module: m, lesson: l })));
  return [...inModule, ...others];
}

/**
 * Where "Pick up where you left off" goes (40B-09): the first part not done after the frontier part,
 * in its own unit, then the rest of that unit, then the units after it in the same module, then the
 * units before it. A learner who works in Al-Kitaab stays in Al-Kitaab, however much of Alif Baa is
 * left, and replaying an Alif Baa part does not take Continue there (R-101 F-2). Only when that
 * module is complete does it move on: to the modules after it, then the course from the start. With
 * nothing done, the first part of the course.
 */
export function resumeNode(progress: Progress): NextNode | null {
  const last = lastDone(progress);
  if (!last) return nextNode(progress);
  const nodes = pathNodes(last.lesson);
  const i = nodes.findIndex((n) => n.part === last.node.part);
  const [own, ...rest] = resumeLessons(progress, last);
  const inUnit = firstOpen(progress, own.module, own.lesson, [...nodes.slice(i + 1), ...nodes.slice(0, i)]);
  if (inUnit) return inUnit;
  for (const { module, lesson } of rest) {
    const n = firstOpen(progress, module, lesson);
    if (n) return n;
  }
  return null;
}

/** The unit Continue points into, or null when every part is done. Today and Keep writing take new words from here (R-100). */
export const resumeLesson = (progress: Progress): CourseLesson | null => resumeNode(progress)?.lesson ?? null;

/** True when any part of any lesson is done. */
export const anyDone = (progress: Progress) => ALL_LESSONS.some((l) => doneIn(progress, l) > 0);

export type NodeState = 'done' | 'next' | 'not started';

const STATE_WORDS: Record<NodeState, string> = { done: 'done', next: 'up next', 'not started': 'not started' };

/** "Part One, Chapter 4, New words 2 of 3, up next". The module comes first so names never repeat across modules. */
export const nodeAriaLabel = (m: CourseModule, l: CourseLesson, n: PathNode, state: NodeState) =>
  `${shortOf(m)}, ${unitName(m, l)}, ${n.spoken}, ${STATE_WORDS[state]}`;

/** "Part One, Chapter 4 parts" */
export const trackLabel = (m: CourseModule, l: CourseLesson) => `${shortOf(m)}, ${unitName(m, l)} parts`;

/** Which modules are open on the path. Absent means the default: the module holding the next node. */
export const OPEN_KEY = 'qalam.path.open';
/** Written when a node or unit title is activated, read once when the Course tab comes back. */
export const FOCUS_KEY = 'qalam.path.focus';

export function loadOpen(): string[] | null {
  try {
    const raw = localStorage.getItem(OPEN_KEY);
    const v = raw ? (JSON.parse(raw) as unknown) : null;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : null;
  } catch {
    return null;
  }
}

export function saveOpen(ids: string[]) {
  try {
    localStorage.setItem(OPEN_KEY, JSON.stringify(ids));
  } catch {
    // storage blocked: the open modules reset next time
  }
}

export function rememberFocus(lessonId: string, part?: PartId) {
  try {
    sessionStorage.setItem(FOCUS_KEY, `${lessonId}:${part ?? ''}`);
  } catch {
    // storage blocked: focus is not restored
  }
}

/** Reads and clears the focus to restore: a lesson, and a part when a node (not the title) was opened. */
export function takeFocus(): { lessonId: string; part: string } | null {
  try {
    const v = sessionStorage.getItem(FOCUS_KEY);
    if (!v) return null;
    sessionStorage.removeItem(FOCUS_KEY);
    const i = v.indexOf(':');
    return i < 0 ? { lessonId: v, part: '' } : { lessonId: v.slice(0, i), part: v.slice(i + 1) };
  } catch {
    return null;
  }
}

/** Written when a course part finishes; the path animates that node once when it next opens (gamify spec 5.5). */
const JUST_DONE_KEY = 'qalam.path.justDone';

export function markJustDone(lessonId: string, part: string) {
  try {
    sessionStorage.setItem(JUST_DONE_KEY, `${lessonId}:${part}`);
  } catch {
    // storage blocked: the node just does not animate
  }
}

/** Reads and clears the part just finished, if any. */
export function takeJustDone(): { lessonId: string; part: string } | null {
  try {
    const v = sessionStorage.getItem(JUST_DONE_KEY);
    if (!v) return null;
    sessionStorage.removeItem(JUST_DONE_KEY);
    const i = v.indexOf(':');
    return i < 0 ? null : { lessonId: v.slice(0, i), part: v.slice(i + 1) };
  } catch {
    return null;
  }
}

/** DOM ids, so the top card, chips and focus return can reach the path's buttons. */
export const nodeId = (lessonId: string, part: string) => `node-${lessonId}-${part}`;
export const unitBtnId = (lessonId: string) => `unit-${lessonId}`;
export const toggleId = (moduleId: string) => `mod-${moduleId}-toggle`;
