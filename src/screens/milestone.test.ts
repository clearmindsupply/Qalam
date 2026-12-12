import { describe, expect, it } from 'vitest';
import { findBadge, STREAK_TIERS } from '../course/badges';
import { emptyStats, saveStats, STREAK_MIN_XP } from '../course/stats';
import { isStreakMilestone, milestoneLine, weekOf } from './Celebrate';

describe('streak milestones (addendum 5.2)', () => {
  it('fall on 3, 7, 14, 30, 100 and 365 days, then every 365', () => {
    const hits = Array.from({ length: 1200 }, (_, i) => i + 1).filter(isStreakMilestone);
    expect(hits).toEqual([3, 7, 14, 30, 100, 365, 730, 1095]);
  });

  it('say their line in words, with no exclamation marks or em dashes', () => {
    expect([3, 7, 14, 30, 100, 365, 730].map(milestoneLine)).toEqual([
      'Three days of writing in a row.',
      'A full week of writing.',
      'Two full weeks of writing.',
      'A full month of writing.',
      'A hundred days of writing.',
      'A full year of writing.',
      '2 full years of writing.',
    ]);
  });
});

describe('the streak overlay follows the streak rules (TO-33 Q-04)', () => {
  it("throws confetti on the streak badge's own tiers", () => {
    expect(findBadge('streak')?.tiers).toBe(STREAK_TIERS);
    expect(STREAK_TIERS).toEqual([3, 7, 30, 100, 365]);
  });

  it("marks a day counted at the streak's own minimum XP, and not below it", () => {
    localStorage.clear();
    const day = (xp: number) => ({ xp, items: 1, pen: 0, goal: 60 as const });
    saveStats({ ...emptyStats(), days: { '2026-12-09': day(STREAK_MIN_XP - 1), '2026-12-10': day(STREAK_MIN_XP) } });
    const { week } = weekOf(new Date(2026, 11, 10, 12));
    expect(week.map((w) => w.state)).toEqual(['missed', 'missed', 'missed', 'missed', 'missed', 'missed', 'counted']);
    expect(week[6]).toMatchObject({ day: '2026-12-10', today: true });
    localStorage.clear();
  });
});
