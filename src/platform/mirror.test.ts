import { describe, expect, it } from 'vitest';
import { isMirroredKey, MIRROR_EXCLUDED, MIRROR_PREFIX } from './mirror';

describe('the storage mirror rule', () => {
  it('mirrors every key the app keeps in localStorage today', () => {
    // The nine localStorage keys in src/ at this commit (TO-35 findings 02).
    const keys = [
      'qalam.settings.v1',
      'qalam.course.v1',
      'qalam.review.v1',
      'qalam.stats.v1',
      'qalam.badges.v1',
      'qalam.path.open',
      'qalam.practice.v1',
      'qalam.writingProfile.v1',
      'qalam.claude.v1',
    ];
    for (const k of keys) expect(isMirroredKey(k), k).toBe(true);
  });

  it('never mirrors the old Claude key', () => {
    expect(MIRROR_EXCLUDED).toEqual(['qalam.claude.key']);
    expect(isMirroredKey('qalam.claude.key')).toBe(false);
  });

  it('mirrors only keys under the prefix', () => {
    expect(MIRROR_PREFIX).toBe('qalam.');
    expect(isMirroredKey('qalam.someFutureKey.v1')).toBe(true);
    expect(isMirroredKey('qalam')).toBe(false);
    expect(isMirroredKey('Qalam.settings.v1')).toBe(false);
    expect(isMirroredKey('other-app.settings')).toBe(false);
    expect(isMirroredKey('')).toBe(false);
  });
});
