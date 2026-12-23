import { describe, LETTER_SOUNDS } from '../course/letters';
import { entry, VOCAB, written, type VocabEntry } from '../course/vocab';
import { ARABIC_LETTER_NAMES } from '../script/arabicNames';
import type { ScriptConfig } from '../script/types';
import type { ScoreResult } from '../writing/scorer';
import { splitWords } from '../writing/sentence';
import { quoteEn, wordEntry } from './hint';
import type { BuildExercise, ChooseExercise, ChooseVariant, Exercise, MatchExercise, WordBankExercise, WriteExercise } from './types';

/**
 * Explanations for a wrong answer (gamify addendum 3.4 to 3.6), built only from course data: VOCAB,
 * the script's letter data, the item's own fields and the scorer's result. Never the Claude API:
 * this module imports nothing from src/ai and makes no request. Rows are plain data; ExplainSlip
 * renders them. A clause whose data is missing is left out; nothing is guessed.
 */

/** A piece of a line: text, an Arabic run (with what to speak), a transliteration, a line break, or the dot map. */
export type Bit =
  string | { ar: string; say?: string; speak?: boolean; slow?: boolean; tr?: string } | { tr: string } | { br: true } | { dotMap: Bit[] };

export interface ExplainRow {
  mark: 'answer' | 'yours' | 'why';
  label: 'Answer' | 'You chose' | 'You built' | 'You wrote' | 'Why';
  bits: Bit[];
}

export type Given =
  | { kind: 'choose'; picked: number; asked?: ChooseVariant }
  | { kind: 'wordbank'; tiles: string[] }
  | { kind: 'build'; letters: (string | null)[] }
  | {
      kind: 'write';
      result: ScoreResult;
      target: { text: string; say?: string; keys?: string[] };
      /** For a sentence word: its index, from 0 */
      word?: number;
      /** The retry has been used (W2): the closing advice drops "and try again" */
      retried?: boolean;
      passScore?: number;
      /**
       * The course word the recognizer named for the missed ink (src/writing/recognizeRun.ts), when it
       * was confident (AF-9). Adds the "You wrote" row; nothing, null or the missed target adds none.
       */
      wrote?: string | null;
      /**
       * The scorer accepted the ink, and the pad refused it because the recognizer named `wrote`, another
       * course word (gate G1, R-113). The Why row says which word the ink looks like.
       */
      refused?: boolean;
    };

/**
 * Names for letters ARABIC_LETTER_NAMES does not have (R-55, F-11). Only this module reads them, so
 * no prompt, describe() result or drill text changes.
 */
const EXPLAIN_LETTER_NAMES: Record<string, string> = {
  ة: 'tāʾ marbūṭa',
  ى: 'alif maqṣūra',
  ء: 'hamza',
  أ: 'alif with hamza',
  إ: 'alif with hamza below',
  آ: 'alif madda',
  ؤ: 'wāw with hamza',
  ئ: 'yāʾ with hamza',
};

export const letterName = (ch: string): string | undefined => ARABIC_LETTER_NAMES[ch] ?? EXPLAIN_LETTER_NAMES[ch];

const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
/** "first" to "tenth" for 1 to 10; nothing from 11. */
export const ordinal = (n: number): string | undefined => ORDINALS[n - 1];

const isLetter = (t: string) => [...t].length === 1;

const ar = (text: string, say?: string, tr?: string, slow = false): Bit => ({ ar: text, say, speak: true, tr, ...(slow ? { slow } : {}) });
const arPlain = (text: string): Bit => ({ ar: text });
const quoted = (en: string) => `“${en}”`;
/**
 * An item's own English (what is said or heard), quoted by the Hint's rule (R-104): a note at its end
 * goes after the closing quote, and a speaker tag the prompt covers is left out. A gloss from VOCAB keeps
 * its brackets inside, since there they are part of the meaning ("hello (peace be upon you)").
 */
const quotedSaid = (en: string, prompt: string) => quoteEn(en, prompt);

/** The first letter where two words differ, in reading order, spaces skipped; nothing when one runs out first. */
export function firstLetterDiff(a: string, b: string, script: ScriptConfig): { index: number; a: string; b: string } | null {
  const x = [...script.normalize(a).replace(/\s+/g, '')],
    y = [...script.normalize(b).replace(/\s+/g, '')];
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return { index: i, a: x[i], b: y[i] };
  return null;
}

/** "ب 1 below, ي 2 below, ت 2 above": every letter of the text that has dots, in reading order. */
export function dotMap(text: string, script: ScriptConfig): Bit[] {
  const out: Bit[] = [];
  for (const ch of text) {
    const d = script.letterDots[ch];
    if (!d) continue;
    if (out.length) out.push(', ');
    out.push(arPlain(ch), ` ${d[0]} ${d[1]}`);
  }
  return out;
}

/** "1 dot above", "3 dots above", "no dots" */
export function dotsShort(ch: string, script: ScriptConfig): string {
  const d = script.letterDots[ch];
  return d ? `${d[0]} ${d[0] === 1 ? 'dot' : 'dots'} ${d[1]}` : 'no dots';
}
/** "It has 1 dot below.", "It has no dots." */
export const dotsSentence = (ch: string, script: ScriptConfig) => `It has ${dotsShort(ch, script)}.`;

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.,!?؟،]/g, '')
    .trim();

export type TileDiff =
  { type: 'extra'; tile: string } | { type: 'missing'; tile: string } | { type: 'order'; word: number; expected: string; got: string };

/**
 * What is wrong with a built sentence (addendum 3.5): against the accepted answer that shares the
 * longest start with it, the first tile that does not belong, else the first missing one, else the
 * first word out of place. Word numbers count from 1.
 */
export function tileDiff(got: string[], answers: string[][]): TileDiff | null {
  if (!answers.length) return null;
  const g = got.map(norm);
  const prefix = (a: string[]) => {
    let n = 0;
    while (n < a.length && n < g.length && norm(a[n]) === g[n]) n++;
    return n;
  };
  let target = answers[0];
  for (const a of answers) if (prefix(a) > prefix(target)) target = a;
  const t = target.map(norm);
  const left = [...t];
  for (let i = 0; i < g.length; i++) {
    const k = left.indexOf(g[i]);
    if (k < 0) return { type: 'extra', tile: got[i] };
    left.splice(k, 1);
  }
  const have = [...g];
  for (let i = 0; i < t.length; i++) {
    const k = have.indexOf(t[i]);
    if (k < 0) return { type: 'missing', tile: target[i] };
    have.splice(k, 1);
  }
  for (let i = 0; i < t.length; i++) if (t[i] !== g[i]) return { type: 'order', word: i + 1, expected: target[i], got: got[i] };
  return null;
}

/** The first slot, in reading order, holding the wrong letter: a letter of another place, or one not in the word. Letters count from 1. */
export function letterDiff(
  slots: (string | null)[],
  word: string,
): { slot: number; want: string; got: string | null; extra: boolean } | null {
  const want = [...word];
  for (let i = 0; i < want.length; i++) {
    const got = slots[i] ?? null;
    if (got === want[i]) continue;
    return { slot: i + 1, want: want[i], got, extra: got !== null && !want.includes(got) };
  }
  return null;
}

/** The transliteration of a whole item from its keys, when there is one key per word. */
function trOf(text: string, keys?: string[]): string | undefined {
  if (!keys?.length || keys.some((k) => !(k in VOCAB))) return undefined;
  if (keys.length !== splitWords(text).length) return undefined;
  return keys.map((k) => entry(k).tr).join(' ');
}

const keyEntry = (key?: string) => (key && key in VOCAB ? entry(key) : undefined);

/** The item's phrase key (a key of several words) that covers this word, when the word has no entry of its own. */
function phraseOf(ex: WriteExercise, word: string): VocabEntry | undefined {
  for (const c of [ex, ...(ex.answers ?? [])]) {
    if (!c.keys?.length) continue;
    const words = splitWords(c.text);
    let i = 0;
    for (const k of c.keys) {
      const n = splitWords(written(k)).length;
      if (n > 1 && words.slice(i, i + n).join(' ') === written(k) && words.slice(i, i + n).includes(word) && k in VOCAB) return entry(k);
      i += n;
    }
  }
  return undefined;
}
const named = (ch: string) => letterName(ch);

/** `({tr})` with its space, or nothing. */
const trBits = (tr?: string): Bit[] => (tr ? [' (', { tr }, ')'] : []);

function chooseRows(ex: ChooseExercise, picked: number, asked: ChooseVariant, script: ScriptConfig): ExplainRow[] {
  const a = keyEntry(ex.key);
  const answerOpt = ex.options.find((o) => o.text === ex.answer);
  const aVoc = asked === 'meaning' ? ex.ask : (a?.voc ?? answerOpt?.say ?? ex.answer);
  const aEn = ex.en ?? a?.en;
  const p = ex.options[picked];
  const pe = keyEntry(p?.key);
  const rows: ExplainRow[] = [];
  const enRun = (en?: string) => (en ? [quoted(en)] : []);
  if (asked === 'meaning') {
    rows.push({
      mark: 'answer',
      label: 'Answer',
      bits: [ar(aVoc, aVoc, a?.tr), ...trBits(a?.tr), ...(aEn ? [' means ', ...enRun(aEn), '.'] : ['.'])],
    });
    if (p)
      rows.push({
        mark: 'yours',
        label: 'You chose',
        bits: pe ? [quoted(pe.en), ' is ', ar(pe.voc, pe.voc, pe.tr), ...trBits(pe.tr), '.'] : [`${quoted(p.text)}.`],
      });
  } else if (asked === 'arabic') {
    rows.push({
      mark: 'answer',
      label: 'Answer',
      bits: [...(aEn ? [quoted(aEn), ' is '] : []), ar(aVoc, aVoc, a?.tr), ...trBits(a?.tr), '.'],
    });
    if (p)
      rows.push({
        mark: 'yours',
        label: 'You chose',
        bits: pe ? [ar(pe.voc, pe.voc, pe.tr), ...trBits(pe.tr), ' means ', quoted(pe.en), '.'] : [ar(p.text, p.say)],
      });
  } else {
    rows.push({
      mark: 'answer',
      label: 'Answer',
      bits: ['You heard ', ar(aVoc, aVoc, a?.tr), ...trBits(a?.tr), ...(aEn ? [', ', quoted(aEn)] : []), '.'],
    });
    if (p)
      rows.push({
        mark: 'yours',
        label: 'You chose',
        bits: pe ? [ar(pe.voc, pe.voc, pe.tr), ...trBits(pe.tr), ', ', quoted(pe.en), '.'] : [ar(p.text, p.say)],
      });
    const d = p?.key && ex.key ? firstLetterDiff(written(ex.key), written(p.key), script) : null;
    if (d && named(d.a) && named(d.b)) {
      const n = d.index + 1;
      const head = ordinal(n) ? `Listen for the ${ordinal(n)} letter: ` : `Listen for letter ${n}: `;
      rows.push({ mark: 'why', label: 'Why', bits: [head, arPlain(d.a), ` (${named(d.a)}), not `, arPlain(d.b), ` (${named(d.b)}).`] });
    }
  }
  return rows;
}

function wordbankRows(ex: WordBankExercise, tiles: string[]): ExplainRow[] {
  const answer = ex.answers[0] ?? [];
  const keyOf = new Map<string, string>();
  for (const t of ex.tiles) if (typeof t !== 'string' && t.key) keyOf.set(t.text, t.key);
  const rows: ExplainRow[] = [];
  const diff = tileDiff(tiles, ex.answers);
  if (ex.answerLang === 'ar') {
    const keys = answer.map((w) => keyOf.get(w));
    const tr = keys.every(Boolean) ? keys.map((k) => entry(k!).tr).join(' ') : undefined;
    const sentence = answer.join(' ');
    rows.push({
      mark: 'answer',
      label: 'Answer',
      bits: [ar(sentence, ex.answerSay, tr), ...trBits(tr), ' means ', quoted(ex.prompt), '.'],
    });
    rows.push({ mark: 'yours', label: 'You built', bits: tiles.length ? [arPlain(tiles.join(' '))] : [] });
    if (diff?.type === 'extra') {
      const k = keyOf.get(diff.tile);
      rows.push({
        mark: 'why',
        label: 'Why',
        bits: [arPlain(diff.tile), ' is not in this sentence.', ...(k ? [' It means ', quoted(entry(k).en), '.'] : [])],
      });
    } else if (diff?.type === 'missing') rows.push({ mark: 'why', label: 'Why', bits: [arPlain(diff.tile), ' is missing.'] });
    else if (diff?.type === 'order')
      rows.push({
        mark: 'why',
        label: 'Why',
        bits: [`The words are right. Word ${diff.word} is `, arPlain(diff.expected), ', not ', arPlain(diff.got), '.'],
      });
  } else {
    rows.push({ mark: 'answer', label: 'Answer', bits: [ar(ex.prompt, ex.promptSay), ' means ', quoted(answer.join(' ')), '.'] });
    rows.push({ mark: 'yours', label: 'You built', bits: tiles.length ? [quoted(tiles.join(' '))] : [] });
    if (diff?.type === 'extra') rows.push({ mark: 'why', label: 'Why', bits: [`${quoted(diff.tile)} is not in this sentence.`] });
    else if (diff?.type === 'missing') rows.push({ mark: 'why', label: 'Why', bits: [`${quoted(diff.tile)} is missing.`] });
    else if (diff?.type === 'order')
      rows.push({
        mark: 'why',
        label: 'Why',
        bits: [`The words are right. Word ${diff.word} is ${quoted(diff.expected)}, not ${quoted(diff.got)}.`],
      });
  }
  return rows.filter((r) => r.bits.length);
}

function buildRows(ex: BuildExercise, letters: (string | null)[]): ExplainRow[] {
  const rows: ExplainRow[] = [];
  const say = ex.say ?? ex.word;
  rows.push({ mark: 'answer', label: 'Answer', bits: [ar(say, ex.say, ex.tr), ...trBits(ex.tr), ' means ', quoted(ex.gloss), '.'] });
  const joined = letters.map((l) => l ?? '◌').join('');
  rows.push({ mark: 'yours', label: 'You built', bits: [arPlain(joined)] });
  const d = letterDiff(letters, ex.word);
  if (d?.got) {
    const gn = named(d.got),
      wn = named(d.want);
    if (d.extra)
      rows.push({ mark: 'why', label: 'Why', bits: [arPlain(d.got), gn ? ` (${gn}) is not in this word.` : ' is not in this word.'] });
    else
      rows.push({
        mark: 'why',
        label: 'Why',
        bits: [`Letter ${d.slot} is `, arPlain(d.want), wn ? ` (${wn}), not ` : ', not ', arPlain(d.got), gn ? ` (${gn}).` : '.'],
      });
  }
  return rows;
}

/**
 * The scorer's dot count, worded for the slip: "This word has 1 dot. Your ink has 6 dots." rather than
 * "You wrote 6", which reads as a second You wrote row under the recognizer's (TO-32 IV&V F-1).
 */
export function inkDots(hint: string): string {
  return hint.replace(
    / You wrote (\d+)\.$/,
    (_, n: string) => ` Your ink has ${n === '0' ? 'no dots' : `${n} ${n === '1' ? 'dot' : 'dots'}`}.`,
  );
}

/**
 * Did the recognizer name the ink as another course word, for a word asked (40B-08, 40C-26)? A letter
 * named as another letter is not: look-alike letters differ only in their dots, so their dot advice stays.
 */
export const namedOtherWord = (target: string, wrote?: string | null): wrote is string =>
  !!wrote && wrote !== target && !isLetter(target) && !isLetter(wrote);

/** The bar's title for ink refused as another course word (G1): a letter named for a letter is a different letter. */
export const differentTitle = (target: string, named: string) =>
  isLetter(target) && isLetter(named) ? 'Different letter' : 'Different word';

/** The Why row of a pen item, from the scorer's flags (addendum 3.6). */
function penWhy(given: Extract<Given, { kind: 'write' }>, script: ScriptConfig): Bit[] {
  const r = given.result;
  const bits: Bit[] = [];
  const again = given.retried ? 'Compare it with the green model.' : 'Compare it with the green model and try again.';
  // G1 (R-113): the shape passed, but the ink reads as another course word. The look-alike line, for a word.
  if (given.refused && given.wrote && given.wrote !== given.target.text) {
    const kind = differentTitle(given.target.text, given.wrote) === 'Different letter' ? 'letter' : 'word';
    return ['Yours looks more like ', arPlain(given.wrote), `, a different ${kind}. ${again}`];
  }
  // Ink the recognizer names as another course word is a different word, not a dot slip (40B-08, 40C-26):
  // no dot count, no dot map, no stroke hints.
  if (namedOtherWord(given.target.text, given.wrote)) return [`That is a different word. ${again}`];
  /** After the dot map the next hint starts its own line too (run on at 760 px and under). */
  let afterMap = false;
  const add = (...b: Bit[]) => {
    if (bits.length) bits.push(...(afterMap ? [' ', { br: true } as Bit] : [' ']));
    afterMap = false;
    bits.push(...b);
  };
  for (const h of r.hints) {
    if (r.confusedWith && h.startsWith('This looks more like')) {
      const c = r.confusedWith;
      const sound = LETTER_SOUNDS[c];
      const name = named(c);
      add('Yours looks more like ', arPlain(c), ` (${[name, sound].filter(Boolean).join(', ')}), with ${dotsShort(c, script)}.`);
    } else if (r.dots && !r.dots.ok && h === r.dots.hint && h.startsWith('This word has')) {
      const map = dotMap(given.target.text, script);
      add(inkDots(h));
      if (map.length) {
        bits.push(' ', { br: true }, { dotMap: ['Dots: ', ...map, '.'] });
        afterMap = true;
      }
    } else add(inkDots(h));
  }
  if (!bits.length && r.score < (given.passScore ?? 60))
    add(given.retried ? 'Compare with the green model.' : 'Compare with the green model and try again.');
  return bits;
}

/** A word of the item's own text or answers, with its vowelled form and VOCAB key when the item has them. */
function itemWord(ex: WriteExercise, word: string): { say?: string; key?: string } | undefined {
  for (const c of [ex, ...(ex.answers ?? [])]) {
    const words = splitWords(c.text);
    const i = words.indexOf(word);
    if (i < 0) continue;
    const says = c.say ? splitWords(c.say) : [];
    return { say: says.length === words.length ? says[i] : undefined, key: c.keys?.length === words.length ? c.keys[i] : undefined };
  }
  return undefined;
}

/**
 * The "You wrote" row (AF-9): the course word the recognizer named, shown and spoken from its
 * vowelled form, with its transliteration and meaning when VOCAB has them. A letter is shown
 * with its name, as the Why rows show letters, and spoken by name.
 */
function wroteRow(ex: WriteExercise, word: string): ExplainRow {
  if (isLetter(word)) {
    const name = named(word);
    return { mark: 'yours', label: 'You wrote', bits: [ar(word), name ? ` (${name}).` : '.'] };
  }
  const own = itemWord(ex, word);
  const e = keyEntry(own?.key) ?? keyEntry(word);
  const say = own?.say ?? e?.voc;
  return {
    mark: 'yours',
    label: 'You wrote',
    bits: [ar(say ?? word, say, e?.tr), ...trBits(e?.tr), ...(e ? [', ', quoted(e.en)] : []), '.'],
  };
}

function writeRows(ex: WriteExercise, given: Extract<Given, { kind: 'write' }>, script: ScriptConfig): ExplainRow[] {
  const rows: ExplainRow[] = [];
  const t = given.target;
  const why = penWhy(given, script);
  if (given.word !== undefined) {
    // A word of a sentence: its own Answer row, with the word's transliteration and meaning, or the
    // phrase's when only the phrase is in VOCAB (40A-24).
    const k = given.word;
    const e = wordEntry(t.text, t.keys?.[0], t.say);
    const phrase = e ? undefined : phraseOf(ex, t.text);
    const say = t.say ?? e?.voc ?? t.text;
    const vowelled = t.say ?? e?.voc;
    rows.push({
      mark: 'answer',
      label: 'Answer',
      bits: [
        `Word ${k + 1} is `,
        ar(say, vowelled, e?.tr),
        ...trBits(e?.tr),
        ...(e ? [', ', quoted(e.en)] : []),
        ...(phrase ? [', part of ', arPlain(phrase.voc), ...trBits(phrase.tr), ', ', quoted(phrase.en)] : []),
        '.',
      ],
    });
  } else {
    const letter = isLetter(t.text);
    const tr = trOf(t.text, t.keys);
    const en = ex.en ?? (letter ? describe(t.text) : undefined);
    const say = t.say ?? t.text;
    let bits: Bit[];
    if (ex.reveal) {
      const listenWrite = ex.audio === ex.say;
      bits = ['You heard ', ar(ex.reveal.ar, ex.reveal.ar, tr, listenWrite), `, ${quotedSaid(ex.reveal.en, ex.prompt)}.`];
      if (listenWrite && letter) bits.push(' It is written ', arPlain(t.text), '.');
      if (!listenWrite) bits.push(' One answer is ', arPlain(say), ...trBits(tr), ...(en ? [', ', quotedSaid(en, ex.prompt)] : []), '.');
    } else if (letter) {
      bits = [ar(t.text, t.say), ...(en ? [` is ${en}.`] : ['.']), ` ${dotsSentence(t.text, script)}`];
    } else if (ex.mode === 'recall') {
      bits = [...(en ? [quotedSaid(en, ex.prompt), ' is '] : []), ar(say, t.say, tr), ...trBits(tr), '.'];
    } else {
      bits = [ar(say, t.say, tr), ...trBits(tr), ...(en ? [' means ', quotedSaid(en, ex.prompt)] : []), '.'];
    }
    rows.push({ mark: 'answer', label: 'Answer', bits });
  }
  // Only a word the recognizer was confident about, and never the target the ink just missed.
  if (given.wrote && given.wrote !== t.text) rows.push(wroteRow(ex, given.wrote));
  if (why.length) rows.push({ mark: 'why', label: 'Why', bits: why });
  return rows;
}

/**
 * One full stop where a quote ends a sentence: a quoted English that ends in its own full stop, question
 * mark or exclamation mark takes no second one after the closing quote: means “I'm an Egyptian student.”
 * ends there (cold run TO-51 item 13).
 */
export function oneStop(bits: Bit[]): Bit[] {
  const out: Bit[] = [];
  for (const b of bits) {
    if (typeof b !== 'string') {
      out.push(b);
      continue;
    }
    let s = b.replace(/([.?!]”)\./g, '$1');
    const prev = out.at(-1);
    if (typeof prev === 'string' && /[.?!]”$/.test(prev) && s.startsWith('.')) s = s.slice(1);
    if (s) out.push(s);
  }
  return out;
}

const stopped = (rows: ExplainRow[]): ExplainRow[] => rows.map((r) => ({ ...r, bits: oneStop(r.bits) }));

/** The rows of an explanation, all of them; the slip shows the Answer row only at the first miss and after Show answer. */
export function explain(ex: Exercise, given: Given, script: ScriptConfig): ExplainRow[] {
  if (ex.kind === 'choose' && given.kind === 'choose') return stopped(chooseRows(ex, given.picked, given.asked ?? ex.variant, script));
  if (ex.kind === 'wordbank' && given.kind === 'wordbank') return stopped(wordbankRows(ex, given.tiles));
  if (ex.kind === 'build' && given.kind === 'build') return stopped(buildRows(ex, given.letters));
  if (ex.kind === 'write' && given.kind === 'write') return stopped(writeRows(ex, given, script));
  return [];
}

/** The match note for one mistake: "Not a pair. {a1} is “{b1}”. “{b2}” is {a2}." */
export function matchNote(ex: MatchExercise, a: number, b: number): Bit[] {
  const pa = ex.pairs[a],
    pb = ex.pairs[b];
  if (!pa || !pb) return ['Not a pair.'];
  return oneStop(['Not a pair. ', arPlain(pa.say ?? pa.a), ` is ${quoted(pa.b)}. ${quoted(pb.b)} is `, arPlain(pb.say ?? pb.a), '.']);
}

/** Plain text of bits (Arabic kept, buttons dropped), for the live region. */
export function bitsText(bits: Bit[]): string {
  return bits
    .map((b) => (typeof b === 'string' ? b : 'ar' in b ? b.ar : 'tr' in b ? b.tr : 'br' in b ? ' ' : bitsText(b.dotMap)))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Plain text of the rows for the live region: each row with its label. */
export function explainText(rows: ExplainRow[]): string {
  return rows.map((r) => `${r.label}: ${bitsText(r.bits)}`).join(' ');
}
