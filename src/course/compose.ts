import type { ComposeExercise, Exercise } from '../exercises/types';
import { splitWords } from '../writing/sentence';
import type { CourseLesson, FixedPartId } from './types';

/**
 * Write about it: the closing part of every conversation lesson. One task asks for 3 or 4
 * sentences of the learner's own on the lesson's topic, the way Al-Kitaab's written work ends
 * in a short paragraph. Everything comes from the lesson itself, so authors write nothing new:
 *
 * - the instruction is the lesson's goal, which is already a list of things to do ("Introduce
 *   yourself, say where you are from, ..., and use ... مصري"), without the clauses that are not
 *   about producing language ("hear case endings", "recognize verb forms", "notice nouns");
 * - the cues are 3 or 4 of the lesson's own full sentences, turned into "Say ..." and "Ask ..."
 *   instructions, and each keeps its sentence as the model the learner compares with.
 *
 * A lesson may word its own task and cues instead (CourseLesson.writeAbout, TO-44), where the goal
 * reads as a plan rather than a task or its first-person sentences do not cover the goal; its cues
 * then stand as written, each with one of the lesson's own sentences as the model.
 *
 * Letters modules get no Write about it part. Everything here is deterministic.
 */

/** The parts a lesson writes out by hand, where its own full sentences are. */
const AUTHORED: FixedPartId[] = ['written', 'drag', 'listen', 'together'];

/** At most this many cues, and at least MIN_CUES (fewer, and the lesson gets no part). */
export const MAX_CUES = 4;
export const MIN_CUES = 3;

/** Goal clauses about hearing or noticing, which a writing task leaves out. */
const NOT_WRITING = /^(and )?(hear|recognize|notice|read|compare form|reviewing)\b/i;

/**
 * A goal as an instruction to follow in writing: its clauses, minus those about hearing or
 * noticing, with the first letter in lower case. When a dropped clause carried the list's
 * closing "and", the new last clause takes it.
 */
export function topicOf(goal: string): string {
  const pieces = goal
    .trim()
    .replace(/\.$/, '')
    .split(/(;\s+|,\s+)/);
  const kept: string[] = [];
  let lostAnd = false;
  for (let i = 0; i < pieces.length; i += 2) {
    const clause = pieces[i];
    if (NOT_WRITING.test(clause)) {
      lostAnd ||= /^and /i.test(clause);
      continue;
    }
    if (kept.length) kept.push(pieces[i - 1]);
    kept.push(clause);
  }
  const last = kept.length - 1;
  if (lostAnd && last > 0 && !/^and /i.test(kept[last])) kept[last] = `and ${kept[last]}`;
  const text = kept.join('');
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/**
 * Grammar terms a goal uses to plan the lesson, which a learner's task line leaves out (40B-13):
 * "use plurals such as ...", "with the passive", "verbs of forms III and VI", "nisba adjectives".
 */
const GRAMMAR =
  /\b(plurals?|nouns?|verbs?|participles?|tenses?|passive|dual|subjunctive|imperative|idafa|case endings?|nisba|adjectives?|pronouns?|suffix(es)?|negations?|defective|hollow|doubled|four-letter|sisters|number forms?|circumstance|subject|masculine|feminine|roots?|forms? [IVX]+|a whole kind|phrases)\b/i;

/** A clause that only tells the learner which grammar to use: "use ...", "review ...". */
const GRAMMAR_ONLY = /^(and |then )?(use|review)\b/i;

/** A piece of a split list that goes on the clause before it: an Arabic word, or "and" or "then" and one. */
const CONTINUES = /^((and|or|then)\s+)?[\u0600-\u06FF]/;

/** The verbs a goal's clauses open with: a piece that opens with none goes on the clause before it. */
const OPENS =
  /^((and|then)\s+)?(say|talk|describe|ask|name|give|tell|compare|explain|weigh|report|invite|plan|wish|open|narrate|add|shop|greet|introduce|handle|confirm|answer|count|write|use|review|match|deny|stress)\b/i;

/** Words a kept clause may not end on, since what they introduce has gone ("say whose"). */
const DANGLING = /\b(whose|what|who|which|how|why|where|when|to|a|an|the|and|or|with)$/i;

/** The head of a clause before a "with ...", "such as ..." or "by ..." tail that names grammar or Arabic forms. */
const TAIL = /\s+(with|such as|by|after|like)\s+/i;

const ARABIC = /[\u0600-\u06FF]/;

/**
 * One clause of a task, in plain words: the clause as it is when it names no grammar; its head
 * when only a tail ("with the dual", "with أن and a verb") does and the head says something on its
 * own; else nothing.
 */
function plainClause(clause: string): string {
  if (GRAMMAR_ONLY.test(clause)) return '';
  if (!GRAMMAR.test(clause)) return clause;
  const m = TAIL.exec(clause);
  if (!m) return '';
  const head = clause.slice(0, m.index);
  const tail = clause.slice(m.index);
  const words = head.replace(/^(and|then)\s+/i, '').split(/\s+/);
  if (GRAMMAR.test(head) || !(GRAMMAR.test(tail) || ARABIC.test(tail)) || words.length < 4 || DANGLING.test(head)) return '';
  return head;
}

/**
 * A task as a learner reads it (40B-13): its clauses without the grammar terms the lesson plan uses.
 * An Arabic example after a colon goes ("say what you have with عندي: عندي امتحان"); a clause that
 * names grammar goes, or keeps only what it asks the learner to say; the list keeps its closing
 * "and". Arabic words the learner is asked to use ("with لأن") stay.
 */
export function plainTask(task: string): string {
  const text = task.replace(/:\s+[\u0600-\u06FF][^;:]*$/, '');
  const raw = text.split(/(;\s+|,\s+)/);
  // Pieces that carry on an Arabic list ("مثل, كـ and كما") join the clause they belong to.
  const clauses: { sep: string; text: string }[] = [];
  for (let i = 0; i < raw.length; i += 2) {
    const piece = raw[i];
    const sep = i ? raw[i - 1] : '';
    if (clauses.length && CONTINUES.test(piece)) clauses[clauses.length - 1].text += sep + piece;
    else clauses.push({ sep, text: piece });
  }
  // A dropped clause takes the pieces of its own list with it: those with no verb of their own
  // ("a negation", "and “what”", "after لن").
  const kept: { sep: string; text: string }[] = [];
  let dropped = false;
  let lostAnd = false;
  for (const c of clauses) {
    if (dropped && !OPENS.test(c.text)) {
      lostAnd ||= /^and /i.test(c.text);
      continue;
    }
    const plain = plainClause(c.text);
    dropped = !plain;
    if (dropped) {
      lostAnd ||= /^and /i.test(c.text);
      continue;
    }
    kept.push({ sep: c.sep, text: plain });
  }
  // The closing "and" moves to the new last clause when that clause is one of the list's own tasks.
  const last = kept.length - 1;
  if (lostAnd && last > 0 && OPENS.test(kept[last].text) && !/^and /i.test(kept[last].text)) kept[last].text = `and ${kept[last].text}`;
  const out = kept.map((c, i) => (i ? c.sep : '') + c.text).join('');
  return out.charAt(0).toLowerCase() + out.slice(1);
}

/** What a lesson's Write about it asks for, in plain words (40B-13): its own task or its goal, without the grammar terms. */
export const plainLine = (lesson: Pick<CourseLesson, 'goal' | 'writeAbout'>) => plainTask(lesson.writeAbout?.task ?? topicOf(lesson.goal));

/** The instruction for a lesson's Write about it: "Write 3 or 4 sentences in Arabic: <plainLine>." */
export const composePrompt = (lesson: Pick<CourseLesson, 'goal' | 'writeAbout'>) =>
  `Write 3 or 4 sentences in Arabic: ${plainLine(lesson)}.`;

/**
 * The line under a lesson's title on its page (TO-49 D). A lesson with Write about it shows that part's
 * own line as a sentence ("Tell the story of a trip, ..."), so the page and Write about it say the same
 * thing and the page shows none of the goal's grammar terms. A letters unit has no Write about it, and
 * its goal, which names the letters it teaches, is shown as written.
 */
export function lessonLine(lesson: CourseLesson): string {
  if (!lesson.parts.compose?.length) return lesson.goal;
  const line = plainLine(lesson).replace(/\.$/, '');
  return `${line.charAt(0).toUpperCase()}${line.slice(1)}.`;
}

/** A trailing note such as "(to a man)" or "(a woman speaking)", kept apart so it stays at the end. */
function splitHint(en: string): [string, string] {
  const m = en.match(/^(.*?)\s*(\([^()]*\))\s*$/);
  return m ? [m[1], m[2]] : [en, ''];
}

const FIRST_PERSON = /^(I|I'm|I've|I'll|I'd|My)\b/;

/** "I'm from Cairo." to "you're from Cairo.": the learner's own words, said back as an instruction. */
function toSecondPerson(s: string): string {
  return s
    .replace(/\bI'm\b/g, "you're")
    .replace(/\bI am\b/g, 'you are')
    .replace(/\bI was\b/g, 'you were')
    .replace(/\bI've\b/g, "you've")
    .replace(/\bI'll\b/g, "you'll")
    .replace(/\bI'd\b/g, "you'd")
    .replace(/\bI\b/g, 'you')
    .replace(/\bmyself\b/gi, 'yourself')
    .replace(/\bmine\b/gi, 'yours')
    .replace(/\bmy\b/gi, 'your')
    .replace(/\bme\b/g, 'you');
}

/** Sentences that read wrong said back as "Say you ...": reported speech, and anything with we, us, or our. */
const QUOTE_AS_IS = /^I (said|told|asked)\b|\b(we|us|our)\b/i;

/**
 * The cue for one of the lesson's sentences. A statement about yourself becomes "Say you live in
 * Chicago."; a question becomes "Ask “Where do you live?” (to a man)"; anything else is quoted:
 * "Say “This city is beautiful.”". Reported speech ("I said ...") and sentences with we, us, or
 * our are quoted too, since "Say you said ..." and "Say you ... us" read wrong (TO-18 F-2).
 */
export function cueOf(en: string): string {
  const [body, hint] = splitHint(en.trim());
  const tail = hint ? ` ${hint}` : '';
  // One sentence about yourself, with no "you" in it to collide with the shift.
  if (FIRST_PERSON.test(body) && !/\byou\b/i.test(body) && !/[.?!]\s/.test(body) && !QUOTE_AS_IS.test(body)) {
    const said = toSecondPerson(body).replace(/[.!]$/, '');
    return `Say ${said}${tail}.`;
  }
  if (/\?$/.test(body)) return `Ask “${body}”${tail}`;
  return `Say “${body}”${tail}`;
}

interface Candidate {
  ar: string;
  say?: string;
  en: string;
  words: number;
  order: number;
}

/**
 * The lesson's own full sentences, in lesson order: every distinct written item of two words or
 * more. All together mixes in earlier lessons, so there a sentence written before is not the
 * lesson's own.
 */
function sentencesOf(lesson: CourseLesson, earlier: ReadonlySet<string>): Candidate[] {
  const out: Candidate[] = [];
  const seen = new Set<string>();
  for (const p of AUTHORED)
    for (const ex of lesson.parts[p] ?? []) {
      if (ex.kind !== 'write' || !ex.en || seen.has(ex.text)) continue;
      if (p === 'together' && earlier.has(ex.text)) continue;
      const words = splitWords(ex.text).length;
      if (words < 2) continue;
      seen.add(ex.text);
      out.push({ ar: ex.text, say: ex.say, en: ex.en, words, order: out.length });
    }
  return out;
}

/** Whether one sentence holds the other word for word, so the two would be one cue twice. */
function overlaps(a: string, b: string): boolean {
  const pad = (s: string) => ` ${splitWords(s).join(' ')} `;
  return pad(a).includes(pad(b)) || pad(b).includes(pad(a));
}

/** The sentence without a leading نعم or لا, so "Yes, this is a book." and "No, this is a book." compare equal. */
const withoutYesNo = (ar: string) => {
  const words = splitWords(ar);
  return (/^(نعم|لا)$/.test(words[0] ?? '') ? words.slice(1) : words).join(' ');
};

/**
 * Two sentences that hold one another, differ only in the note ("(a woman speaking)"), or differ
 * only by a leading نعم or لا (TO-18 F-2), make one cue.
 */
const clash = (a: Candidate, b: Candidate) =>
  overlaps(a.ar, b.ar) || splitHint(a.en)[0] === splitHint(b.en)[0] || withoutYesNo(a.ar) === withoutYesNo(b.ar);

const isQuestion = (c: Candidate) => /\?/.test(splitHint(c.en)[0]);

/** Statements about yourself first, then other statements, then questions; longer before shorter. */
function rank(c: Candidate): number {
  const [body] = splitHint(c.en);
  const self = FIRST_PERSON.test(body) || /^(Hi|Hello|Yes|No)\b.*\b(I|I'm|my)\b/i.test(body);
  return (self ? 0 : 10) + (isQuestion(c) ? 20 : 0) - Math.min(c.words, 6);
}

/**
 * The Write about it task for a conversation lesson, or null when the lesson has fewer than three
 * sentences of its own. `earlier` holds every sentence written in earlier lessons, so a sentence
 * that All together brings back from an earlier lesson is never a cue here.
 */
export function composeOf(lesson: CourseLesson, earlier: ReadonlySet<string> = new Set()): ComposeExercise | null {
  const own = lesson.writeAbout;
  const prompt = composePrompt(lesson);
  if (own?.cues) return { kind: 'compose', prompt, cues: own.cues };
  const ranked = sentencesOf(lesson, earlier).sort((a, b) => rank(a) - rank(b) || a.order - b.order);
  const picked: Candidate[] = [];
  for (const c of ranked) {
    if (picked.length === MAX_CUES) break;
    if (!picked.some((p) => clash(p, c))) picked.push(c);
  }
  // A goal that asks the learner to ask something gets a question among the cues, in place of the last statement.
  if (/\bask\b/i.test(topicOf(lesson.goal)) && !picked.some(isQuestion)) {
    const keep = picked.length === MAX_CUES ? picked.slice(0, -1) : picked.slice();
    const q = ranked.find((c) => isQuestion(c) && !keep.some((p) => clash(p, c)));
    if (q) picked.splice(0, picked.length, ...keep, q);
  }
  if (picked.length < MIN_CUES) return null;
  picked.sort((a, b) => a.order - b.order);
  return {
    kind: 'compose',
    prompt,
    cues: picked.map((c) => (c.say ? { cue: cueOf(c.en), ar: c.ar, say: c.say, en: c.en } : { cue: cueOf(c.en), ar: c.ar, en: c.en })),
  };
}

/** Every Arabic sentence a lesson writes, to pass on as `earlier` for the lessons after it. */
export function writtenIn(lesson: CourseLesson): string[] {
  const out: string[] = [];
  for (const p of AUTHORED) for (const ex of lesson.parts[p] ?? []) if (ex.kind === 'write') out.push(ex.text);
  return out;
}

/** The lesson with its Write about it part added, when it has one. */
export function withCompose(lesson: CourseLesson, earlier: ReadonlySet<string>): CourseLesson {
  const task = composeOf(lesson, earlier);
  if (!task) return lesson;
  const compose: Exercise[] = [task];
  return { ...lesson, parts: { ...lesson.parts, compose } };
}
