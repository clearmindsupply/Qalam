import { loadPracticeSet } from '../ai/practice';
import type { BuildExercise, Exercise, ExerciseSet, MatchExercise, WordBankExercise, WriteExercise } from '../exercises/types';

/**
 * Sample items for exercising the mechanics. Not a curriculum: the real course content
 * will live in language packs and plug into the same exercise types.
 */

const trace = (text: string, name: string, say: string): WriteExercise => ({
  kind: 'write',
  mode: 'trace',
  text,
  prompt: `Trace ${name}.`,
  say,
});
const copy = (text: string, name: string, say: string): WriteExercise => ({
  kind: 'write',
  mode: 'copy',
  text,
  prompt: `Copy ${name} onto the line.`,
  say,
});
const recall = (text: string, prompt: string, say: string): WriteExercise => ({
  kind: 'write',
  mode: 'recall',
  text,
  prompt,
  say,
});

const W = {
  traceBa: trace('ب', 'the letter bāʾ', 'باء'),
  traceAlif: trace('ا', 'the letter alif', 'ألف'),
  traceJim: trace('ج', 'the letter jīm', 'جيم'),
  traceSin: trace('س', 'the letter sīn', 'سين'),
  traceBab: trace('باب', 'the word for door', 'باب'),
  copyTha: copy('ث', 'the letter thāʾ', 'ثاء'),
  copyNun: copy('ن', 'the letter nūn', 'نون'),
  copyKha: copy('خ', 'the letter khāʾ', 'خاء'),
  copyBab: copy('باب', 'the word for door', 'باب'),
  copyBayt: copy('بيت', 'the word for house', 'بيت'),
  recallBa: recall('ب', 'Write bāʾ: the b sound, one dot below.', 'باء'),
  recallTa: recall('ت', 'Write tāʾ: the t sound, two dots above.', 'تاء'),
  recallTha: recall('ث', 'Write thāʾ: th as in think, three dots above.', 'ثاء'),
  recallKha: recall('خ', 'Write khāʾ: the kh sound, one dot above.', 'خاء'),
};

const B: Record<string, WordBankExercise> = {
  student: {
    kind: 'wordbank',
    prompt: 'I am a student.',
    promptLang: 'en',
    answerLang: 'ar',
    tiles: ['أنا', 'طالب', 'هو', 'بيت', 'كتاب'],
    answers: [['أنا', 'طالب']],
  },
  bigBook: {
    kind: 'wordbank',
    prompt: 'هذا كتاب كبير',
    promptLang: 'ar',
    answerLang: 'en',
    tiles: ['This', 'is', 'a', 'big', 'book', 'house', 'small', 'the'],
    answers: [['This', 'is', 'a', 'big', 'book']],
  },
  house: {
    kind: 'wordbank',
    prompt: 'The house is beautiful.',
    promptLang: 'en',
    answerLang: 'ar',
    tiles: ['البيت', 'جميل', 'الكتاب', 'كبير', 'هذا'],
    answers: [['البيت', 'جميل']],
  },
  name: {
    kind: 'wordbank',
    prompt: 'اسمي سارة',
    promptLang: 'ar',
    answerLang: 'en',
    tiles: ['My', 'name', 'is', 'Sara', 'Her', 'house', 'am'],
    answers: [['My', 'name', 'is', 'Sara']],
  },
};

const M: Record<string, MatchExercise> = {
  sounds: {
    kind: 'match',
    prompt: 'Match each letter to its sound.',
    aLang: 'ar',
    bLang: 'en',
    pairs: [
      { a: 'ب', b: 'b' },
      { a: 'ت', b: 't' },
      { a: 'ث', b: 'th' },
      { a: 'ج', b: 'j' },
      { a: 'خ', b: 'kh' },
    ],
  },
  words: {
    kind: 'match',
    prompt: 'Match the words.',
    aLang: 'ar',
    bLang: 'en',
    pairs: [
      { a: 'باب', b: 'door' },
      { a: 'بيت', b: 'house' },
      { a: 'كتاب', b: 'book' },
      { a: 'قلم', b: 'pen' },
      { a: 'ولد', b: 'boy' },
    ],
  },
};

const K: Record<string, BuildExercise> = {
  book: { kind: 'build', word: 'كتاب', gloss: 'book', extra: ['ث', 'ن'] },
  pen: { kind: 'build', word: 'قلم', gloss: 'pen', extra: ['ف', 'ك'] },
  house: { kind: 'build', word: 'بيت', gloss: 'house', extra: ['ن', 'ث'] },
  door: { kind: 'build', word: 'باب', gloss: 'door', extra: ['ت', 'ي'] },
};

const set = (id: string, title: string, exercises: Exercise[]): ExerciseSet => ({ id, title, exercises });

export const SAMPLE_SETS: ExerciseSet[] = [
  set('trace', 'Trace letters', [W.traceBa, W.traceAlif, W.traceJim, W.traceSin, W.traceBab]),
  set('copy', 'Copy letters and words', [W.copyTha, W.copyNun, W.copyKha, W.copyBab, W.copyBayt]),
  set('recall', 'Write from memory', [W.recallBa, W.recallTa, W.recallTha, W.recallKha]),
  set('wordbank', 'Build a sentence', [B.student, B.bigBook, B.house, B.name]),
  set('match', 'Match pairs', [M.sounds, M.words]),
  set('build', 'Build a word from letters', [K.book, copy('كتاب', 'the word for book', 'كتاب'), K.pen, K.house]),
  set('mixed', 'Mixed lesson', [W.traceBa, M.sounds, K.door, W.copyBab, B.student, W.recallTa]),
];

export const findSet = (id: string) => (id === 'practice' ? loadPracticeSet() : SAMPLE_SETS.find((s) => s.id === id));
