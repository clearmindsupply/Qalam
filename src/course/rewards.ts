import type { Exercise } from '../exercises/types';
import { syncBadges } from './badges';
import { COMPOSE_SENTENCE_XP, FINISH_XP, grantXp, itemXp, PERFECT_XP, type GrantResult } from './stats';

/**
 * Where XP is granted (gamify spec 3.1, 3.5): one place for the App, Write about it and Keep
 * writing, so every grant also checks badges.
 */

/** Grant XP to today, then store any badge tier newly reached and queue its overlay. */
export function grant(xp: number, counts: { items: number; pen: number }, now = new Date()): GrantResult {
  const r = grantXp(xp, counts, now);
  syncBadges(now);
  return r;
}

/** A first answer, at its check (addendum 4.1): its item XP when right, nothing when wrong. Returns the XP and the grant. */
export function rewardAnswer(ex: Exercise, ok: boolean, now = new Date()): { xp: number; grant: GrantResult } {
  const xp = ok ? itemXp(ex) : 0;
  return { xp, grant: grant(xp, { items: 1, pen: ok && ex.kind === 'write' ? 1 : 0 }, now) };
}

/**
 * What a finished set earns: +5, and +5 more for a course part with every answer right the first time.
 * A set with graded items where nothing was answered (every item skipped) earns nothing (cold run
 * TO-51 item 12). `answered` counts the learner's answers, right or wrong; it defaults to the total.
 */
export const finishXp = (kind: 'part' | 'round', firstTry: number, total: number, answered = total) =>
  total > 0 && answered <= 0 ? 0 : FINISH_XP + (kind === 'part' && total > 0 && firstTry === total ? PERFECT_XP : 0);

/** A finished part, drill round, review round or Today session. Returns the XP granted. */
export function rewardFinish(kind: 'part' | 'round', firstTry: number, total: number, now = new Date(), answered = total): number {
  const xp = finishXp(kind, firstTry, total, answered);
  grant(xp, { items: 0, pen: 0 }, now);
  return xp;
}

/** Write about it: +5, plus 3 for each sentence marked "I wrote this". Returns the grant. */
export function rewardCompose(sentences: number, now = new Date()): { xp: number; grant: GrantResult } {
  const xp = FINISH_XP + COMPOSE_SENTENCE_XP * sentences;
  return { xp, grant: grant(xp, { items: 0, pen: 0 }, now) };
}
