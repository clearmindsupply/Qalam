import { describe, expect, it } from 'vitest';
import { isStreakMilestone, milestoneLine } from './Celebrate';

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
