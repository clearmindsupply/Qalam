import { useSyncExternalStore } from 'react';
import type { AuditIssue, AuditResult } from './audit';

/**
 * What the app has learned about your writing: a local tally of recurring mistakes.
 * The top patterns go along with each free write check so Claude looks for them and
 * reports whether they improved. Nothing here leaves the device except that short list.
 */

export type PatternStatus = 'improved' | 'still_present' | 'not_tested';

export interface Pattern {
  key: string;
  label: string;
  letter: string | null;
  count: number;
  last: string;
  status?: PatternStatus;
}

export interface WritingProfile {
  sessions: number;
  patterns: Record<string, Pattern>;
  history: { at: string; transcription: string; corrected: string; issues: number }[];
}

const KEY = 'qalam.writingProfile.v1';
const EMPTY: WritingProfile = { sessions: 0, patterns: {}, history: [] };

function load(): WritingProfile {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

let profile = load();
const listeners = new Set<() => void>();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function useProfile(): WritingProfile {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => profile,
  );
}

const LABELS: Record<AuditIssue['category'], (l: string | null) => string> = {
  dots: (l) => (l ? `dots on ${l}` : 'dots'),
  letter_shape: (l) => (l ? `shape of ${l}` : 'letter shapes'),
  joining: (l) => (l ? `joining ${l}` : 'joining letters'),
  proportion: (l) => (l ? `size of ${l}` : 'letter size'),
  baseline: (l) => (l ? `${l} on the baseline` : 'staying on the baseline'),
  spacing: () => 'spacing between words',
  spelling: () => 'spelling',
  grammar: () => 'grammar',
  word_choice: () => 'word choice',
  other: () => 'other',
};

const LANGUAGE = new Set(['spacing', 'spelling', 'grammar', 'word_choice', 'other']);

function patternsOf(issue: AuditIssue): { key: string; label: string; letter: string | null }[] {
  if (LANGUAGE.has(issue.category) || !issue.letters.length)
    return [{ key: issue.category, label: LABELS[issue.category](null), letter: null }];
  return issue.letters.map((l) => ({ key: `${issue.category}:${l}`, label: LABELS[issue.category](l), letter: l }));
}

export function recordAudit(r: AuditResult) {
  if (!r.legible) return;
  const now = new Date().toISOString();
  const patterns = { ...profile.patterns };
  const seen = new Set<string>();
  for (const issue of r.issues)
    for (const p of patternsOf(issue)) {
      if (seen.has(p.key)) continue;
      seen.add(p.key);
      const prev = patterns[p.key];
      patterns[p.key] = { ...p, count: (prev?.count ?? 0) + 1, last: now, status: 'still_present' };
    }
  for (const rec of r.recurring) {
    const hit = Object.values(patterns).find((p) => p.label === rec.pattern);
    if (hit && !seen.has(hit.key)) patterns[hit.key] = { ...hit, status: rec.status };
  }
  profile = {
    sessions: profile.sessions + 1,
    patterns,
    history: [{ at: now, transcription: r.transcription, corrected: r.corrected, issues: r.issues.length }, ...profile.history].slice(
      0,
      30,
    ),
  };
  save();
}

/** Most frequent patterns first, then most recent. */
export function topPatterns(p: WritingProfile = profile, n = 6): Pattern[] {
  return Object.values(p.patterns)
    .sort((a, b) => b.count - a.count || b.last.localeCompare(a.last))
    .slice(0, n);
}

export function recurringForPrompt(): string[] {
  return topPatterns(profile, 6).map((p) => p.label);
}

export function clearProfile() {
  profile = { ...EMPTY, patterns: {}, history: [] };
  save();
}
