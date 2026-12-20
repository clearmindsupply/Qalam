import { describe, expect, it } from 'vitest';
import { isGraded } from '../exercises/run';
import type { ComposeExercise } from '../exercises/types';
import { ALL_LESSONS, MODULES, partsOf } from '.';
import { joinArticle, S, vocOf } from './build';
import { composeOf, cueOf, MAX_CUES, MIN_CUES, topicOf } from './compose';
import { isKnownItem, itemKey, loadReview, recordResult } from './review';
import type { CourseLesson } from './types';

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
