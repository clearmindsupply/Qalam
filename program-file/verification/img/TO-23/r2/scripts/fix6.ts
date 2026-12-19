// IV&V TO-23 r2 (F-2, F-6, F-8, F-11 fixtures): check the facts the v2 test fixtures rest on, in TO-21's code.
import { describe as describeLetter } from './src/course/letters';
import { recallOf } from './src/course/words';
import { dictate, S } from './src/course/build';
import { entry } from './src/course/vocab';
import { ARABIC_LETTER_NAMES } from './src/script/arabicNames';
import { arabic } from './src/script/arabic';
(globalThis as any).localStorage = { setItem() {}, getItem() { return null; }, removeItem() {} };
const { makePracticeSet } = await import('./src/ai/practice');
const ps = makePracticeSet(['ب'], []);
console.log('F-6 practice items', JSON.stringify(ps.exercises));
console.log('F-6 describe(ب)', JSON.stringify(describeLetter('ب')), '-> letter row:', `ب is ${describeLetter('ب')}. It has 1 dot below.`);
const r = recallOf('بيت');
console.log('F-2 recallOf(بيت)', JSON.stringify({ mode: r.mode, audio: r.audio, say: r.say, en: r.en, reveal: r.reveal, prompt: r.prompt }), 'entry tr', entry('بيت').tr);
const d = dictate(S('The house is big.', 'البيت', 'كبير'));
console.log('F-2 dictate', JSON.stringify({ reveal: d.reveal, audioIsSay: d.audio === d.say }));
console.log('F-11 ARABIC_LETTER_NAMES size', Object.keys(ARABIC_LETTER_NAMES).length, 'has any of ة ى ء أ إ آ ؤ ئ:', ['ة', 'ى', 'ء', 'أ', 'إ', 'آ', 'ؤ', 'ئ'].filter((c) => c in ARABIC_LETTER_NAMES).length, "describe('ى')", JSON.stringify(describeLetter('ى')));
const n = (s: string) => arabic.normalize(s).replace(/\s+/g, '');
console.log('F-8 normalize', JSON.stringify(n('السلام عليكم')), 'letter 3 =', [...n('السلام عليكم')][2], '| كتاب vs كلب first diff at index', [...n('كتاب')].findIndex((c, i) => c !== [...n('كلب')][i]));
