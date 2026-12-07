import { useSyncExternalStore } from 'react';
import { isDate, isInt, isObj, readStored } from '../core/stored';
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
  /** When each page was checked and how many issues it had. No page text is kept (red team RT-03). */
  history: { at: string; issues: number }[];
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

export const PROFILE_KEY = 'qalam.writingProfile.v1';
const EMPTY: WritingProfile = { sessions: 0, patterns: {}, history: [] };
const MAX_HISTORY = 30;
const MAX_PATTERNS = 500;
const STATUSES: PatternStatus[] = ['improved', 'still_present', 'not_tested'];
const ARABIC_LETTER = /^[\u0621-\u064A]$/;

/**
 * A pattern rebuilt from its key, or null. Labels go along with every free write check, so a
 * stored label is never trusted: it is made again from the category and letter in the key.
 */
function cleanPattern(key: string, v: unknown): Pattern | null {
  if (!isObj(v) || !isInt(v.count, 1, 1_000_000) || !isDate(v.last)) return null;
  const [category, letter, extra] = key.split(':');
  if (extra !== undefined || !Object.hasOwn(LABELS, category)) return null;
  const cat = category as AuditIssue['category'];
  if (letter !== undefined && (LANGUAGE.has(cat) || !ARABIC_LETTER.test(letter))) return null;
  const p: Pattern = { key, label: LABELS[cat](letter ?? null), letter: letter ?? null, count: v.count, last: v.last };
  if (STATUSES.includes(v.status as PatternStatus)) p.status = v.status as PatternStatus;
  return p;
}

/** A stored profile, checked field by field (RT-02). Unsound patterns and page text are dropped. */
export function cleanProfile(v: unknown): WritingProfile {
  if (!isObj(v)) return { ...EMPTY, patterns: {}, history: [] };
  const patterns: Record<string, Pattern> = {};
  if (isObj(v.patterns))
    for (const [key, p] of Object.entries(v.patterns).slice(0, MAX_PATTERNS)) {
      const ok = cleanPattern(key, p);
      if (ok) patterns[key] = ok;
    }
  const history = Array.isArray(v.history)
    ? v.history
        .slice(0, MAX_HISTORY)
        .filter((h): h is { at: string; issues: number } => isObj(h) && isDate(h.at) && isInt(h.issues, 0, 1000))
        .map(({ at, issues }) => ({ at, issues }))
    : [];
  return { sessions: isInt(v.sessions, 0, 1_000_000) ? v.sessions : 0, patterns, history };
}

/** Read the profile at startup, and save it back cleaned if it held anything else, such as page text from an earlier build. */
export function loadProfile(): WritingProfile {
  const stored = readStored(PROFILE_KEY);
  const clean = cleanProfile(stored);
  if (stored !== undefined && JSON.stringify(stored) !== JSON.stringify(clean))
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(clean));
    } catch {
      /* storage blocked */
    }
  return clean;
}

let profile = loadProfile();
const listeners = new Set<() => void>();

function save() {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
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
    history: [{ at: now, issues: r.issues.length }, ...profile.history].slice(0, MAX_HISTORY),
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
