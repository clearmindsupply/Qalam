import { gradedCount } from '../exercises/run';
import type { Exercise, WriteExercise } from '../exercises/types';
import { lessonPart, partsOf } from '.';
import type { CourseLesson } from './types';
import { isWordsPartId } from './words';

/**
 * What one part of a lesson does, in a line built from its own items (40A-14), and how many items it
 * holds. The lesson page shows these under each part. No line names anything the part does not have:
 * unit 1's Drag and drop says it matches and builds words, not that it builds sentences.
 */

type Size = 'letter' | 'word' | 'sentence';
const SIZES: Size[] = ['letter', 'word', 'sentence'];
const NOUNS: Record<Size, [string, string]> = {
  letter: ['a letter', 'letters'],
  word: ['a word', 'words'],
  sentence: ['a sentence', 'sentences'],
};

/** A single letter, one word, or more than one word. */
const sizeOf = (text: string): Size => ([...text.trim()].length === 1 ? 'letter' : /\s/.test(text.trim()) ? 'sentence' : 'word');

/** "2 letters and a word", from how many of each size. */
function sized(texts: string[]): string {
  const n = (s: Size) => texts.filter((t) => sizeOf(t) === s).length;
  return join(SIZES.filter((s) => n(s) > 0).map((s) => (n(s) === 1 ? NOUNS[s][0] : `${n(s)} ${NOUNS[s][1]}`)));
}

/** "a and b", "a, b, and c"; two clauses that hold an "and" of their own take a comma too. */
const join = (xs: string[]) =>
  xs.length < 3 ? xs.join(xs.some((x) => x.includes(' and ')) ? ', and ' : ' and ') : `${xs.slice(0, -1).join(', ')}, and ${xs.at(-1)}`;

const count = (n: number, one: string, many = `${one}s`) => `${n === 1 ? (/^[aeiou]/i.test(one) ? 'an' : 'a') : n} ${n === 1 ? one : many}`;

const times = (n: number) => (n === 1 ? '' : n === 2 ? ' twice' : ` ${n} times`);

const sentence = (clauses: string[]) => {
  const s = join(clauses);
  return s ? `${s[0].toUpperCase()}${s.slice(1)}.` : '';
};

const writes = (exercises: Exercise[]) => exercises.filter((ex): ex is WriteExercise => ex.kind === 'write');
/** Listen and write, or Listen and answer: the Arabic plays and the written form is hidden. */
const isHeard = (ex: WriteExercise) => !!ex.audio && !!ex.title;

/** The generic match prompt says nothing a clause would not; any other names what is matched. */
const GENERIC_MATCH = 'Match the Arabic to the English.';

function matchClause(prompts: string[]): string | null {
  if (!prompts.length) return null;
  const kinds = [...new Set(prompts)];
  const rounds = times(prompts.length);
  if (kinds.length > 1) return `match pairs${rounds}`;
  if (kinds[0] === GENERIC_MATCH) return `match Arabic to English${rounds}`;
  // The prompt's first sentence: "Match each long vowel to its sound."
  const first = kinds[0].split(/(?<=\.)\s/)[0].replace(/\.$/, '');
  return /^match /i.test(first) ? `${first[0].toLowerCase()}${first.slice(1)}${rounds}` : `match pairs${rounds}`;
}

/** The clauses for what a part asks, in the order a learner meets the skills. */
function clauses(exercises: Exercise[]): string[] {
  const w = writes(exercises);
  const texts = (f: (ex: WriteExercise) => boolean) => w.filter(f).map((ex) => ex.text);
  const trace = texts((ex) => ex.mode === 'trace');
  const copy = texts((ex) => ex.mode === 'copy');
  const memory = texts((ex) => ex.mode === 'recall' && !isHeard(ex));
  const heard = texts((ex) => ex.mode === 'recall' && isHeard(ex) && !ex.hint);
  const answers = w.filter((ex) => ex.mode === 'recall' && isHeard(ex) && !!ex.hint).length;
  const banks = exercises.flatMap((ex) => (ex.kind === 'wordbank' ? [ex] : []));
  const toArabic = banks.filter((ex) => ex.answerLang === 'ar').map((ex) => (ex.answers[0] ?? []).join(' '));
  const toEnglish = banks.filter((ex) => ex.answerLang === 'en').length;
  const builds = exercises.filter((ex) => ex.kind === 'build').length;
  const checks = exercises.filter((ex) => ex.kind === 'choose').length;
  const matches = exercises.flatMap((ex) => (ex.kind === 'match' ? [ex.prompt] : []));

  const out: string[] = [];
  if (trace.length && copy.length && sized(trace) === sized(copy)) out.push(`trace and copy ${sized(trace)}`);
  else {
    if (trace.length) out.push(`trace ${sized(trace)}`);
    if (copy.length) out.push(`copy ${sized(copy)}`);
  }
  if (memory.length) out.push(`write ${sized(memory)} from memory`);
  if (heard.length) out.push(`write ${sized(heard)} you hear`);
  if (answers) out.push(`answer ${answers === 1 ? 'one thing' : `${answers} things`} you hear`);
  if (checks) out.push(`pick the meaning of ${count(checks, 'word')}`);
  const m = matchClause(matches);
  if (m) out.push(m);
  const english = toEnglish === 1 ? 'one' : String(toEnglish);
  if (toArabic.length && toEnglish) out.push(`build ${sized(toArabic)} in Arabic and ${english} in English from word tiles`);
  else if (toArabic.length) out.push(`build ${sized(toArabic)} in Arabic from word tiles`);
  else if (toEnglish) out.push(`build the English for ${count(toEnglish, 'Arabic sentence')} from word tiles`);
  if (builds) out.push(`build ${count(builds, 'word')} from letter tiles`);
  return out;
}

/** A New words part: the words it brings, then what is done with them. */
function wordsNote(exercises: Exercise[]): string {
  // Vowelled, as the cards show them, so two forms of one phrase (كَيْفَ حالُكَ, كَيْفَ حالُكِ) read apart.
  const words = exercises.flatMap((ex) => (ex.kind === 'intro' ? [ex.say ?? ex.word] : []));
  const n = words.length;
  const copies = writes(exercises).filter((ex) => ex.mode === 'copy').length;
  const recalls = writes(exercises).filter((ex) => ex.mode === 'recall').length;
  const list = `${count(n, 'new word')}: ${words.join('، ')}.`;
  const meet = copies === n ? `Meet and copy ${list}` : copies ? `Meet ${list} Copy the ${copies} you can write.` : `Meet ${list}`;
  const what = n === 1 ? 'what it means' : 'what they mean';
  const last = !recalls
    ? ''
    : recalls === n
      ? n === 1
        ? ', then write it from memory'
        : ', then write each from memory'
      : `, then write those ${recalls} from memory`;
  return `${meet} Check ${what}${last}.`;
}

/**
 * The line under a part on the lesson page: what this part of this lesson does. Write about it uses
 * the lesson's own task line. A part with nothing to describe keeps its general line.
 */
export function partNote(lesson: CourseLesson, part: string): string {
  const p = partsOf(lesson).find((x) => x.id === part);
  const exercises = lessonPart(lesson, part) ?? [];
  if (!p) return '';
  if (isWordsPartId(p.id)) return exercises.some((ex) => ex.kind === 'intro') ? wordsNote(exercises) : p.note;
  if (p.id === 'compose') {
    const task = exercises.find((ex) => ex.kind === 'compose');
    return task?.kind === 'compose' ? task.prompt : p.note;
  }
  const line = sentence(clauses(exercises));
  if (!line) return p.note;
  return p.id === 'together' ? `A mixed round: ${line[0].toLowerCase()}${line.slice(1)}` : line;
}

/**
 * How many items a part holds, counted as the item counter in the part counts them (40A-14): every
 * card it shows, word cards included, so "25 items" here is the "0/25" at the top of the part.
 * `answered` is how many of them take an answer, the total of "Best: N of M first try".
 */
export function partCount(lesson: CourseLesson, part: string): { items: number; answered: number } {
  const exercises = lessonPart(lesson, part) ?? [];
  return { items: exercises.length, answered: gradedCount(exercises) };
}

/** "25 items, 19 to answer." or "7 items." */
export function countText({ items, answered }: { items: number; answered: number }): string {
  return answered < items ? `${items} items, ${answered} to answer.` : `${items} ${items === 1 ? 'item' : 'items'}.`;
}
