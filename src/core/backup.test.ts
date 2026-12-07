import { beforeEach, describe, expect, it } from 'vitest';
import { getClaude, updateClaude } from '../ai/claude';
import { loadProgress, recordPart, resetProgress } from '../course/progress';
import { loadReview, resetReview, saveReview } from '../course/review';
import { applyBackup, backupFileName, BACKUP_VERSION, countBackup, makeBackup, parseBackup, serializeBackup } from './backup';
import { DEFAULT_SETTINGS, getSettings, updateSettings } from './settings';

const KEY = 'sk-ant-api03-secret-test-key';

describe('progress backup', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetProgress();
    resetReview();
    updateSettings({ ...DEFAULT_SETTINGS });
    updateClaude({ apiKey: KEY, model: 'claude-opus-5-5', effort: 'high', workspaceId: 'wrkspc_1', remember: true });
  });

  it('holds progress, the review queue, and settings, but never the Claude key', () => {
    recordPart('m1-l1', 'words-1', 9, 12, new Date('2026-12-01T10:00:00Z'));
    recordPart('m1-l1', 'written', 4, 6, new Date('2026-12-01T10:05:00Z'));
    saveReview({ 'choose|meaning|book': { step: 2, due: 5, misses: 1 } });
    updateSettings({ nibSize: 12, penStyle: 'qalam' });
    const b = makeBackup(new Date('2026-12-06T12:00:00Z'));
    const text = serializeBackup(b);
    expect(text).not.toContain(KEY);
    expect(text).not.toContain('apiKey');
    expect(b.format).toBe('qalam-progress');
    expect(b.version).toBe(BACKUP_VERSION);
    expect(b.saved).toBe('2026-12-06T12:00:00.000Z');
    expect(b.progress['m1-l1']?.['words-1']).toEqual({ best: 9, total: 12, at: '2026-12-01T10:00:00.000Z' });
    expect(b.review).toEqual({ 'choose|meaning|book': { step: 2, due: 5, misses: 1 } });
    expect(b.settings.nibSize).toBe(12);
    expect(b.claude).toEqual({ model: 'claude-opus-5-5', effort: 'high', workspaceId: 'wrkspc_1' });
    expect(countBackup(b)).toEqual({ parts: 2, review: 1 });
  });

  it('round-trips: save, clear, load gives back the same progress, review, and settings', () => {
    recordPart('ak1-c1', 'words-2', 7, 10);
    saveReview({ 'build|بيت': { step: 1, due: 0, misses: 3 } });
    updateSettings({ passScore: 75, sounds: false });
    const text = serializeBackup(makeBackup());
    const before = { progress: loadProgress(), review: loadReview(), settings: { ...getSettings() } };

    resetProgress();
    resetReview();
    updateSettings({ ...DEFAULT_SETTINGS });
    const r = parseBackup(text);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    applyBackup(r.backup);
    expect({ progress: loadProgress(), review: loadReview(), settings: { ...getSettings() } }).toEqual(before);
    // The key on this device is untouched by a load.
    expect(getClaude().apiKey).toBe(KEY);
  });

  it('a key inside a file is ignored, and the device key stays', () => {
    const b = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    b.claude = { apiKey: 'sk-ant-api03-from-file', model: 'claude-haiku-5-5', effort: 'low', workspaceId: '' };
    const r = parseBackup(JSON.stringify(b));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(JSON.stringify(r.backup)).not.toContain('from-file');
    applyBackup(r.backup);
    expect(getClaude().apiKey).toBe(KEY);
    expect(getClaude().model).toBe('claude-haiku-5-5');
  });

  it('refuses files that are not progress files, newer versions, and damaged data, changing nothing', () => {
    const good = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    const bad = (patch: Record<string, unknown>) => parseBackup(JSON.stringify({ ...good, ...patch }));
    expect(parseBackup('not json')).toEqual({ ok: false, error: 'That file is not a Qalam progress file.' });
    expect(parseBackup('[]').ok).toBe(false);
    expect(bad({ format: 'something-else' }).ok).toBe(false);
    expect(bad({ version: BACKUP_VERSION + 1 })).toEqual({
      ok: false,
      error: 'That file was saved by a newer version of Qalam. Update Qalam, then load it again.',
    });
    expect(bad({ version: 'one' }).ok).toBe(false);
    expect(bad({ progress: { 'm1-l1': { nonsense: { best: 1, total: 2, at: 'x' } } } }).ok).toBe(false);
    expect(bad({ progress: { 'm1-l1': { written: { best: '1', total: 2, at: 'x' } } } }).ok).toBe(false);
    expect(bad({ review: { k: { step: 1 } } }).ok).toBe(false);
    expect(bad({ review: [] }).ok).toBe(false);
    expect(parseBackup('x'.repeat(5_000_001)).ok).toBe(false);
  });

  it('unknown or mistyped settings fall back to their defaults', () => {
    const good = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    const r = parseBackup(JSON.stringify({ ...good, settings: { nibSize: 'big', penStyle: 'brush', passScore: 70, extra: 1 } }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.backup.settings).toEqual({ ...DEFAULT_SETTINGS, passScore: 70 });
  });

  it('names the file by date', () => {
    expect(backupFileName(new Date(2026, 11, 6, 9, 30))).toBe('qalam-progress-2026-12-06.json');
    expect(backupFileName(new Date(2027, 0, 9))).toBe('qalam-progress-2027-01-09.json');
  });
});
