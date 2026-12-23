import { describe, expect, it } from 'vitest';
import { MODULES } from '../course';
import { LETTER_SOUNDS, matchSounds } from '../course/letters';
import { speechFor } from '../audio/speech';
import { isSoundCard } from './match';
import type { MatchExercise } from './types';

/** Cold run TO-51 item 16 (TO-52 G): "th as in think" was read aloud when its Match card was tapped. */
describe('Match cards that say how a letter or word sounds are not spoken', () => {
  const matches = MODULES.flatMap((m) => m.lessons.flatMap((l) => Object.values(l.parts).flat())).filter(
    (ex): ex is MatchExercise => ex.kind === 'match',
  );

  it('a letter sound card is a sound card, whatever the letter', () => {
    const ex = matchSounds(['ب', 'ت', 'ث', 'ذ', 'ح']);
    expect(ex.pairs.map((_, i) => isSoundCard(ex, i))).toEqual([true, true, true, true, true]);
    // "th as in think" is one an English voice would read; the fix keeps it silent.
    expect(speechFor(LETTER_SOUNDS['ث'])).not.toBeNull();
  });

  it('in the course, every letter sound and transliteration card is silent, and meanings still speak', () => {
    let sounds = 0,
      meanings = 0;
    for (const ex of matches) {
      const sound = /to its sound|transliteration/.test(ex.prompt);
      ex.pairs.forEach((p, i) => {
        expect(isSoundCard(ex, i), `${ex.prompt}: ${p.a} = ${p.b}`).toBe(sound);
        if (sound) sounds++;
        else if (speechFor(p.b)) meanings++;
      });
    }
    expect(sounds).toBeGreaterThan(20);
    expect(meanings).toBeGreaterThan(100);
  });
});
