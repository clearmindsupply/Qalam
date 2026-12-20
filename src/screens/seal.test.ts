import { describe, expect, it } from 'vitest';
import { formatTime } from '../exercises/CompleteScreen';
import { goalName, goalText, streakName } from './StatsBar';
import { LOOKS, sealPath } from './Seal';

describe('the seal (gamify spec 4.4)', () => {
  it('draws a closed scalloped stamp of 161 points within 5.5 percent of the radius', () => {
    const d = sealPath(60, 58, 50);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    const pts = [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(pts).toHaveLength(161);
    for (const [x, y] of pts) {
      const r = Math.hypot(x - 60, y - 58);
      expect(r).toBeGreaterThanOrEqual(50 * 0.945 - 0.01);
      expect(r).toBeLessThanOrEqual(50 * 1.055 + 0.01);
    }
    // Lobes: 16 outer points (cos = 1) at angles i / 16 of a turn.
    expect(pts[0]).toEqual([60, 58 - 52.75]);
  });

  it('gives every look a face, a lip, a ring, a glyph colour and a drop that shows on it (TO-20 F5)', () => {
    for (const [look, c] of Object.entries(LOOKS)) {
      expect(c.face, look).toMatch(/^#/);
      expect(c.drop.stroke, look).not.toBe(c.face);
      if (c.drop.fill !== 'none') expect(c.drop.fill, look).not.toBe(c.face);
    }
  });
});

describe('stats bar and complete screen words (gamify spec 3.7, 5.1)', () => {
  it('names the streak and goal pills', () => {
    const s = { current: 12, longest: 12, todayCounted: true, held: 0, rest: [], earnedRestToday: false };
    expect(streakName(s)).toBe('Streak: 12 days. Today counts.');
    expect(streakName({ ...s, todayCounted: false })).toBe('Streak: 12 days. Earn 10 XP today to keep it.');
    expect(streakName({ ...s, current: 1 })).toBe('Streak: 1 day. Today counts.');
    expect(streakName({ ...s, current: 0 })).toBe('No streak yet. Earn 10 XP today to start one.');
    expect(goalName(40, 60)).toBe('Daily goal: 40 of 60 XP today');
    // Past the goal the day's XP stands alone, never "72 of 60" (40B-15).
    expect(goalName(72, 60)).toBe('Daily goal met: 72 XP today');
    expect(goalName(60, 60)).toBe('Daily goal met: 60 XP today');
    expect(goalText(40, 60)).toBe('40 of 60 XP');
    expect(goalText(60, 60)).toBe('60 XP today');
    expect(goalText(247, 60)).toBe('247 XP today');
    for (const xp of [61, 120, 247, 999]) {
      expect(goalText(xp, 60)).not.toMatch(/ of 60/);
      expect(goalName(xp, 60)).not.toMatch(/ of 60/);
    }
  });

  it('formats time as m:ss, and h:mm:ss from an hour', () => {
    expect(formatTime(222_000)).toBe('3:42');
    expect(formatTime(5_000)).toBe('0:05');
    expect(formatTime(3_725_000)).toBe('1:02:05');
  });
});
