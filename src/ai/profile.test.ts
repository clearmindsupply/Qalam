import { beforeEach, describe, expect, it } from 'vitest';
import type { AuditIssue, AuditResult } from './audit';
import { clearProfile, recordAudit, recurringForPrompt, topPatterns } from './profile';

const issue = (category: AuditIssue['category'], letters: string[] = []): AuditIssue => ({
  category,
  severity: 'minor',
  written: '',
  expected: '',
  explanation: '',
  letters,
  box: [],
});

const audit = (issues: AuditIssue[], recurring: AuditResult['recurring'] = [], legible = true): AuditResult => ({
  legible,
  transcription: 'x',
  corrected: 'x',
  vocalized: '',
  translation: '',
  summary: '',
  strengths: [],
  issues,
  practice: { letters: [], words: [] },
  recurring,
});

describe('writing profile', () => {
  beforeEach(() => clearProfile());

  it('turns issues into named patterns and counts repeats', () => {
    recordAudit(audit([issue('dots', ['ت']), issue('spelling')]));
    recordAudit(audit([issue('dots', ['ت'])]));
    const top = topPatterns();
    expect(top[0]).toMatchObject({ key: 'dots:ت', label: 'dots on ت', count: 2, letter: 'ت' });
    expect(top.map((p) => p.label)).toContain('spelling');
  });

  it('counts a pattern once per page', () => {
    recordAudit(audit([issue('dots', ['ت']), issue('dots', ['ت'])]));
    expect(topPatterns()[0].count).toBe(1);
  });

  it('records what Claude says about earlier patterns', () => {
    recordAudit(audit([issue('joining', ['ه'])]));
    recordAudit(audit([], [{ pattern: 'joining ه', status: 'improved' }]));
    expect(topPatterns()[0]).toMatchObject({ label: 'joining ه', status: 'improved' });
  });

  it('sends the most frequent patterns with the next check', () => {
    recordAudit(audit([issue('dots', ['ث']), issue('grammar')]));
    recordAudit(audit([issue('dots', ['ث'])]));
    expect(recurringForPrompt()[0]).toBe('dots on ث');
  });

  it('ignores pages Claude could not read', () => {
    recordAudit(audit([issue('dots', ['ب'])], [], false));
    expect(topPatterns()).toEqual([]);
  });

  it('persists to local storage and can be cleared', () => {
    recordAudit(audit([issue('dots', ['ب'])]));
    expect(localStorage.getItem('qalam.writingProfile.v1')).toContain('dots:ب');
    clearProfile();
    expect(topPatterns()).toEqual([]);
  });
});
