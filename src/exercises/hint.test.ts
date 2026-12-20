import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../course';
import { hintText } from './hint';

describe('hintText', () => {
  it('quotes a hint with no note as it is', () => {
    expect(hintText('Fine, thank God.', 'Answer that you are fine.')).toBe('“Fine, thank God.”');
  });

  it('drops the speaker tag when the prompt already says who answers', () => {
    expect(hintText("Yes, I'm a student. (a man speaking)", 'Answer as a man, yes: you are a student.')).toBe("“Yes, I'm a student.”");
    expect(hintText("I'm fasting today. (a man speaking)", 'Answer yes as a man, in a full sentence: you are fasting today.')).toBe(
      "“I'm fasting today.”",
    );
    expect(hintText("Yes, I'm a student. (a woman speaking)", 'Answer as Mona, yes: you are a student.')).toBe("“Yes, I'm a student.”");
  });

  it('puts any other note after the closing quote', () => {
    expect(hintText('And upon you peace. (the reply to hello)', 'Reply to the greeting: and upon you peace.')).toBe(
      '“And upon you peace.” (the reply to hello)',
    );
    expect(hintText('Same to you! (to a man)', 'Answer the wish: wish him the same back.')).toBe('“Same to you!” (to a man)');
    // A speaker tag the prompt does not cover stays, outside the quotes.
    expect(hintText("I'm tired. (a man speaking)", 'Answer: you are tired.')).toBe("“I'm tired.” (a man speaking)");
  });

  it('leaves a bracket inside the sentence where it is', () => {
    expect(hintText('Is it (really) late?', 'Answer.')).toBe('“Is it (really) late?”');
    expect(hintText('(the reply to hello)', 'Reply.')).toBe('“(the reply to hello)”');
  });

  it('never shows a note inside the quotes for any hint in the course', () => {
    const inside: string[] = [];
    for (const l of ALL_LESSONS)
      for (const exs of Object.values(l.parts))
        for (const ex of exs ?? [])
          if (ex.kind === 'write' && ex.hint) {
            const quoted = hintText(ex.hint, ex.prompt).match(/“([^”]*)”/)?.[1] ?? '';
            if (/\([^()]*\)\s*$/.test(quoted)) inside.push(`${l.id}: ${ex.prompt}`);
          }
    expect(inside).toEqual([]);
  });
});
