import { describe, expect, it } from 'vitest';
import { isGraded } from '../exercises/run';
import type { ComposeExercise } from '../exercises/types';
import { ALL_LESSONS, MODULES, partsOf } from '.';
import { joinArticle, S, vocOf } from './build';
import { composeOf, cueOf, lessonLine, MAX_CUES, MIN_CUES, plainLine, plainTask, topicOf } from './compose';
import { isKnownItem, itemKey, loadReview, recordResult } from './review';
import type { CourseLesson } from './types';
import { normalize } from './words';

const conversation = MODULES.filter((m) => m.focus === 'conversation').flatMap((m) => m.lessons);
const letters = MODULES.filter((m) => m.focus === 'letters').flatMap((m) => m.lessons);
const taskOf = (l: CourseLesson) => l.parts.compose?.[0] as ComposeExercise | undefined;

describe('Write about it', () => {
  it('closes every conversation lesson, and no letters lesson', () => {
    expect(conversation.length).toBeGreaterThan(30);
    for (const l of conversation) {
      expect(partsOf(l).at(-1), l.id).toEqual({ id: 'compose', label: 'Write about it', note: expect.any(String) });
      expect(l.parts.compose, l.id).toHaveLength(1);
      expect(taskOf(l)?.kind, l.id).toBe('compose');
    }
    for (const l of letters) {
      expect(l.parts.compose, l.id).toBeUndefined();
      expect(
        partsOf(l).map((p) => p.id),
        l.id,
      ).not.toContain('compose');
    }
  });

  it('asks for 3 or 4 sentences, from the lesson goal turned into an instruction', () => {
    for (const l of conversation) {
      const t = taskOf(l)!;
      expect(t.prompt, l.id).toMatch(/^Write 3 or 4 sentences in Arabic: [a-z].*\.$/);
      expect(t.prompt, l.id).not.toMatch(/—|\.\.$/);
      expect(t.cues.length, l.id).toBeGreaterThanOrEqual(MIN_CUES);
      expect(t.cues.length, l.id).toBeLessThanOrEqual(MAX_CUES);
    }
    expect(taskOf(ALL_LESSONS.find((l) => l.id === 'm1-l1')!)!.prompt).toBe(
      'Write 3 or 4 sentences in Arabic: greet someone, ask how they are, and answer.',
    );
  });

  it('takes every cue from the lesson’s own full sentences, never one All together brings back from an earlier lesson', () => {
    const earlier = new Set<string>();
    for (const l of ALL_LESSONS) {
      const own = (['written', 'drag', 'listen', 'together'] as const).flatMap((p) =>
        l.parts[p].filter((ex) => ex.kind === 'write').map((ex) => ({ ex, part: p })),
      );
      const t = taskOf(l);
      for (const c of t?.cues ?? []) {
        const from = own.filter(({ ex }) => ex.kind === 'write' && ex.text === c.ar && ex.en === c.en && ex.say === c.say);
        expect(from.length, `${l.id} ${c.en}`).toBeGreaterThan(0);
        expect(from.some(({ part }) => part !== 'together') || !earlier.has(c.ar), `${l.id} ${c.en} comes from an earlier lesson`).toBe(
          true,
        );
        expect(c.ar.split(' ').length, `${l.id} ${c.en}`).toBeGreaterThanOrEqual(2);
      }
      // No two cues say the same thing.
      const ars = (t?.cues ?? []).map((c) => c.ar);
      expect(new Set(ars).size, l.id).toBe(ars.length);
      for (const { ex } of own) if (ex.kind === 'write') earlier.add(ex.text);
    }
  });

  it('words each cue as an instruction to the learner, in plain sentence case with no em dash', () => {
    for (const l of conversation)
      for (const c of taskOf(l)!.cues) {
        expect(c.cue, l.id).toMatch(/^(Say|Ask) /);
        expect(c.cue, l.id).not.toContain('—');
        // A statement about yourself is said back to you: no "I" or "my" left outside quotes.
        if (!c.cue.includes('“')) expect(c.cue, `${l.id} ${c.cue}`).not.toMatch(/\b(I|my|My|me)\b/);
      }
  });

  it('gives a goal that asks the learner to ask something a question cue', () => {
    // ak2-l1's goal says "ask about the rent", but the lesson writes no question, so it has none to draw on.
    for (const id of ['m1-l1', 'm1-l2', 'm1-l4', 'm1-l5', 'ak1-c6', 'ak2-l3'])
      expect(
        taskOf(ALL_LESSONS.find((l) => l.id === id)!)!.cues.some((c) => c.cue.startsWith('Ask ')),
        id,
      ).toBe(true);
  });

  it('quotes reported speech and sentences with we, us, or our instead of saying them back (TO-18 F-2)', () => {
    expect(cueOf('I said that the museum is old.')).toBe('Say “I said that the museum is old.”');
    expect(cueOf('I told him the news.')).toBe('Say “I told him the news.”');
    expect(cueOf('I asked where the station is.')).toBe('Say “I asked where the station is.”');
    expect(cueOf('My grandmother used to tell us a story every night.')).toBe('Say “My grandmother used to tell us a story every night.”');
    expect(cueOf('I want us to do an episode on the endowment.')).toBe('Say “I want us to do an episode on the endowment.”');
    expect(cueOf('I live with our family.')).toBe('Say “I live with our family.”');
    expect(cueOf('I live in Chicago.')).toBe('Say you live in Chicago.');
    for (const l of conversation)
      for (const c of taskOf(l)!.cues) expect(c.cue, `${l.id}`).not.toMatch(/^Say you (said|told|asked)\b|^Say you\b.*\b(we|us|our)\b/);
  });

  it('never cues two sentences that differ only by a leading نعم or لا (TO-18 F-2)', () => {
    const bare = (ar: string) => ar.replace(/^(نعم|لا) /, '');
    for (const l of conversation) {
      const cues = taskOf(l)!.cues.map((c) => bare(c.ar));
      expect(new Set(cues).size, l.id).toBe(cues.length);
    }
    // m1-l5's goal asks to confirm or correct: the correcting sentence is its cue, and the confirming one is left out (TO-41, 40A-18).
    const m1l5 = taskOf(ALL_LESSONS.find((l) => l.id === 'm1-l5')!)!.cues.map((c) => c.ar);
    expect(m1l5).toContain('لا هذا كتاب');
    expect(m1l5).not.toContain('نعم هذا كتاب');
  });

  it('shows every model sentence with the joining vowel before the article, never a sukun (R-45 O-1)', () => {
    for (const l of conversation) for (const c of taskOf(l)!.cues) expect(c.say ?? '', `${l.id} ${c.ar}`).not.toMatch(/\u0652 ال/);
    const says = conversation.flatMap((l) => taskOf(l)!.cues.map((c) => c.say));
    for (const j of ['مِنَ القاهِرَة', 'عَنِ الوَقْف', 'حَكَتِ الحِكايَة', 'تَغَيَّرَتِ اللُّغَة'])
      expect(
        says.some((s) => s?.includes(j)),
        j,
      ).toBe(true);
    expect(vocOf(joinArticle(S('from the university', 'من', 'الجامعة')))).toBe('مِنَ الجامِعَة');
    // Only sentences a content order approved take it; the rest are left as written.
    expect(vocOf(S('from the university', 'من', 'الجامعة'))).toBe('مِنْ الجامِعَة');
  });

  it('is built the same way every time', () => {
    for (const l of conversation.slice(0, 8)) expect(composeOf(l)).toEqual(composeOf(l));
  });

  it('is not graded and never goes to review', () => {
    localStorage.clear();
    const t = taskOf(conversation[0])!;
    expect(isGraded(t)).toBe(false);
    expect(isKnownItem(itemKey(t))).toBe(false);
    recordResult(t, false);
    expect(loadReview()).toEqual({});
  });
});

describe('Write about it as a lesson words it (TO-44)', () => {
  // TO-41C adds ak1-c3 (R-101 F-5) and every Part Two lesson (40C-20).
  const PART_TWO = ['ak2-l1', 'ak2-l2', 'ak2-l3', 'ak2-l4', 'ak2-l5', 'ak2-l6', 'ak2-l7', 'ak2-l8', 'ak2-l9', 'ak2-l10'];
  // TO-41D gives ak3-l8 and ak3-l9 their own Write about it (R-102), and TO-41E ak3-l7 (TO-41D IV&V F3).
  const PART_THREE = ['ak3-l7', 'ak3-l8', 'ak3-l9'];
  const AUTHORED = [
    'm1-l2',
    'm1-l4',
    'ak1-c2',
    'ak1-c3',
    'ak1-c5',
    'ak1-c6',
    'ak1-c8',
    'ak1-c9',
    'ak1-c10',
    'ak1-c11',
    'ak1-c12',
    ...PART_TWO,
    ...PART_THREE,
  ];
  const lesson = (id: string) => ALL_LESSONS.find((l) => l.id === id)!;
  const arabicWords = (s: string) => (s.match(/[\u0621-\u064A\u0640]+/g) ?? []).map((w) => normalize(w));

  it('ak3-l7 cues are about the learner, not a character: Lina’s job is no longer handed over (TO-41D IV&V F3)', () => {
    const cues = taskOf(lesson('ak3-l7'))!.cues;
    expect(cues.map((c) => c.ar)).not.toContain('عملي أن أصف المواقف');
    expect(cues.map((c) => c.cue)).toEqual([
      'Say what some people want, without taking a side.',
      'Say how often elections are held where you live, with تقام.',
      'Say a topic is not easy, with ليس.',
      'Say there is no doubt about something, with لا شك.',
    ]);
  });

  it('uses the cues and task a lesson sets, for each lesson the walkthroughs named (40A-10, 40A-18, 40B-13, TO-41B F-2)', () => {
    expect(ALL_LESSONS.filter((l) => l.writeAbout).map((l) => l.id)).toEqual(AUTHORED);
    for (const id of AUTHORED) {
      const l = lesson(id);
      const t = taskOf(l)!;
      expect(t.cues, id).toEqual(l.writeAbout!.cues);
      expect(t.prompt, id).toBe(`Write 3 or 4 sentences in Arabic: ${plainTask(l.writeAbout!.task ?? topicOf(l.goal))}.`);
      // A task the lesson words itself is already plain: it stands as written.
      if (l.writeAbout!.task) expect(t.prompt, id).toBe(`Write 3 or 4 sentences in Arabic: ${l.writeAbout!.task}.`);
    }
    // A lesson without its own keeps the cues compose.ts chooses.
    const m1l1 = lesson('m1-l1');
    expect(m1l1.writeAbout).toBeUndefined();
    expect(taskOf(m1l1)).toEqual(composeOf({ ...m1l1, parts: { ...m1l1.parts, compose: undefined } }, new Set()));
  });

  it('words each cue plainly, for anyone to say about themself, and names every Arabic form the task asks for', () => {
    for (const id of AUTHORED) {
      const t = taskOf(lesson(id))!;
      expect(t.cues.length, id).toBeGreaterThanOrEqual(MIN_CUES);
      expect(t.cues.length, id).toBeLessThanOrEqual(MAX_CUES);
      for (const c of t.cues) {
        expect(c.cue, `${id} ${c.cue}`).toMatch(/^(Say|Ask) [^—–]*\.$/);
        // No fixed speaker: the learner writes as themself (40A-10).
        expect(c.cue, `${id} ${c.cue}`).not.toMatch(/speaking\)|\bSami\b|\bAdam\b|\bEgypt\b|\bCairo\b/);
      }
      // Each Arabic form the instruction names is in a cue, written or in its model.
      const said = new Set(t.cues.flatMap((c) => [...arabicWords(c.cue), ...arabicWords(c.ar)]));
      for (const w of arabicWords(t.prompt)) expect(said.has(w), `${id}: ${w}`).toBe(true);
      // Every cue's model is spoken from its own words.
      for (const c of t.cues) expect(c.say, `${id} ${c.ar}`).toBeTruthy();
    }
    // The two walkthrough lessons whose cues named three places or a woman's sentence (40A-18, 40A-10).
    expect(taskOf(lesson('m1-l4'))!.cues.map((c) => c.cue)).toEqual([
      'Say hi and give your name.',
      'Say which country you are from.',
      'Say which city you are from.',
      'Ask a man where he is from.',
    ]);
    expect(taskOf(lesson('m1-l2'))!.cues.map((c) => c.en)).not.toContain("Yes, I'm a student. (a woman speaking)");
    // ak1-c11's goal names الذي and التي: one cue asks for التي, with the chapter's own التي sentence (TO-44 IV&V F3),
    // a full sentence since TO-41C (R-102).
    const c11 = taskOf(lesson('ak1-c11'))!.cues;
    expect(c11.map((c) => c.cue)).toContain('Say who a woman you know is, with التي.');
    expect(c11.find((c) => c.cue.includes('التي'))!.ar).toBe('هي الطالبة التي تسكن معي');
    expect(c11.find((c) => c.cue.includes('الذي'))!.ar).toContain('الذي');
  });
});

describe('the task line in plain words (40B-13)', () => {
  /** Grammar terms of the goals: none reaches a learner's task line. */
  const JARGON =
    /\b(plurals?|nouns?|verbs?|participles?|tenses?|passive|dual|subjunctive|imperative|idafa|case endings?|nisba|adjectives?|pronouns?|suffix(es)?|negations?|hollow|doubled|four-letter|sisters|number forms?|circumstance|masculine|feminine|roots?|forms? [IVX]+|phrases|use|review)\b/i;
  const prompts = conversation.map((l) => [l.id, taskOf(l)!.prompt] as const);

  it('names no grammar in any lesson, and reads as one sentence', () => {
    for (const [id, p] of prompts) {
      expect(p, id).not.toMatch(JARGON);
      expect(p, id).toMatch(/^Write 3 or 4 sentences in Arabic: [a-z][^:]*?(: [a-z][^:]*)?\.$/);
      // No list left hanging: no doubled separators, no clause ending in "with", "whose" or "and".
      expect(p, id).not.toMatch(/,\s*,|;\s*;|\b(with|whose|and|or|the|a)\.$/);
    }
  });

  it("puts the same line under the lesson page's title, as a sentence, with no grammar (TO-49 D)", () => {
    for (const l of conversation) {
      const line = lessonLine(l);
      expect(line, l.id).not.toMatch(JARGON);
      expect(line, l.id).toMatch(/^[A-Z][^:]*?(: [a-z][^:]*)?\.$/);
      // The same words as Write about it's instruction, from its first letter on.
      const task = taskOf(l)!.prompt.replace(/^Write 3 or 4 sentences in Arabic: /, '');
      expect(`${line.charAt(0).toLowerCase()}${line.slice(1)}`, l.id).toBe(task);
      expect(task, l.id).toBe(`${plainLine(l)}.`);
    }
    // The walkthrough's example: the goal plans the passive and feminine plurals; the page says what to write.
    const ak2l7 = ALL_LESSONS.find((x) => x.id === 'ak2-l7')!;
    expect(ak2l7.goal).toMatch(/with the passive/);
    expect(lessonLine(ak2l7)).toBe(
      'Tell the story of a trip, say where someone was born or where a book was written, and count things with ثلاث, أربع or عشر.',
    );
    // Letters units have no Write about it: their goal names the letters they teach, and stands as written.
    for (const l of letters) expect(lessonLine(l), l.id).toBe(l.goal);
  });

  it('a letters unit’s subtitle says what it does in plain words: no "adjectives" or "phrases" (R-114)', () => {
    // The marks a unit teaches (hamza, shadda, tanwīn) are its subject, not grammar, so they may be named.
    const TERMS =
      /\b(plurals?|nouns?|verbs?|participles?|tenses?|passive|dual|subjunctive|imperative|idafa|case endings?|nisba|adjectives?|pronouns?|suffix(es)?|negations?|phrases?)\b/i;
    expect(letters.length).toBeGreaterThanOrEqual(10);
    for (const l of letters) expect(lessonLine(l), l.id).not.toMatch(TERMS);
    const line = (id: string) => lessonLine(letters.find((l) => l.id === id)!);
    expect(line('ab-u6')).toContain('describe people and things with words like سعيد and صغير');
    expect(line('ab-u7')).toContain('Put two words together, as in كتاب كبير, a big book');
  });

  it('keeps what the learner is to say, and drops the grammar the goal plans', () => {
    const line = (id: string) => prompts.find(([x]) => x === id)![1];
    // The walkthrough's chapter 7: the example after the colon goes; the word to use stays.
    expect(line('ak1-c7')).toBe(
      'Write 3 or 4 sentences in Arabic: say who is the oldest or youngest in your family with أكبر and أصغر, talk about exams and the final high school exam, and say what you have with عندي.',
    );
    // "use plurals such as أولاد and بنات" and "say whose by putting two nouns together" go from a goal; ak1-c3
    // words its own task line, so it keeps both (R-101 F-5).
    expect(plainTask(topicOf(ALL_LESSONS.find((x) => x.id === 'ak1-c3')!.goal))).toBe('name the people in your extended family');
    expect(line('ak1-c3')).toBe(
      'Write 3 or 4 sentences in Arabic: name the people in your extended family, say how many children someone has with أولاد or بنات, and say whose someone or something is, as in عائلة أبي.',
    );
    // A clause keeps what it asks for when only its tail names grammar.
    expect(line('ak1-c10')).toContain('say what you want or prefer to do with أن,');
    expect(line('ak2-l5')).toBe(
      'Write 3 or 4 sentences in Arabic: give your opinion, describe how someone looks, and talk about two people.',
    );
    // A dropped clause takes its own list with it ("a negation, and “what”").
    expect(line('ak2-l9')).not.toMatch(/negation|what"/);
    // Lessons whose goals name no grammar and give no example after a colon are unchanged.
    const plain = (x: CourseLesson) => !x.writeAbout?.task && !JARGON.test(topicOf(x.goal)) && !/:\s+[\u0600-\u06FF]/.test(topicOf(x.goal));
    expect(conversation.filter(plain).length).toBeGreaterThanOrEqual(12);
    for (const l of conversation.filter(plain))
      expect(taskOf(l)!.prompt, l.id).toBe(`Write 3 or 4 sentences in Arabic: ${topicOf(l.goal)}.`);
  });

  it('cleans a task clause by clause', () => {
    expect(plainTask('say what you eat, and use plurals such as أولاد and بنات')).toBe('say what you eat');
    expect(plainTask('talk about two people with the dual, and describe states with active participles such as حائر, غاضب and متأكد')).toBe(
      'talk about two people',
    );
    expect(plainTask('give your opinion, use verbs with و in the root, and say where you live')).toBe(
      'give your opinion, and say where you live',
    );
    expect(plainTask('say what you have with عندي: عندي امتحان')).toBe('say what you have with عندي');
    expect(
      plainTask(
        'talk about what young people worry about, do in their free time and hope for, and use the present tense after أن, after لن and after لم',
      ),
    ).toBe('talk about what young people worry about, do in their free time and hope for');
  });
});

describe('the instruction and the cues', () => {
  it('keeps the goal, minus clauses about hearing or noticing', () => {
    expect(topicOf('Greet someone, ask how they are, and answer.')).toBe('greet someone, ask how they are, and answer');
    expect(
      topicOf(
        'Invite someone and thank them for an invitation, plan a celebration by the month, wish someone well for a holiday, and hear case endings and pronoun suffixes in full sentences.',
      ),
    ).toBe('invite someone and thank them for an invitation, plan a celebration by the month, and wish someone well for a holiday');
    expect(topicOf('Talk about what young people worry about, recognize verb forms I to X, and use the present tense after لن.')).toBe(
      'talk about what young people worry about, and use the present tense after لن',
    );
    expect(
      topicOf('Talk about Arabic online; use the subjunctive; notice nouns like مدارس; and compare form VII (انقسم) with انكتب.'),
    ).toBe('talk about Arabic online; and use the subjunctive');
  });

  it('says a statement about yourself back to you, asks a question, and quotes anything else', () => {
    expect(cueOf('I live in Chicago.')).toBe('Say you live in Chicago.');
    expect(cueOf("I'm American. (a woman speaking)")).toBe("Say you're American (a woman speaking).");
    expect(cueOf("My father's family is big and my mother's family is small.")).toBe(
      "Say your father's family is big and your mother's family is small.",
    );
    expect(cueOf('My classmate asked me where I am from.')).toBe('Say your classmate asked you where you are from.');
    expect(cueOf('Where do you live? (to a man)')).toBe('Ask “Where do you live?” (to a man)');
    expect(cueOf('This city is beautiful.')).toBe('Say “This city is beautiful.”');
    // Two sentences, or "you" already in the sentence, are quoted rather than turned around.
    expect(cueOf("Hello. I'm fine, thank God.")).toBe("Say “Hello. I'm fine, thank God.”");
    expect(cueOf('I invite you to the wedding. (to a man)')).toBe('Say “I invite you to the wedding.” (to a man)');
  });
});
