// IV&V TO-52 r2, F-3: records written by one build's order, read by a build with TO-53's reordered Write parts.
// MODE=keys: ba1c095 code (records hold review keys, as App.tsx maps the Runner's places).
// MODE=places: 7bd95ff code (records hold places, as 7bd95ff's App stored run.wrote).
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from './course';
import { sentencesWritten, writtenIn } from './course/badges';
import { loadProgress, recordPart } from './course/progress';
import { emptyStats, wordCount } from './course/stats';

type Item = { i: number; kind: string; mode?: string; text?: string; key: string };
const MODE = process.env.IVV_MODE as 'keys' | 'places';
const OLD: Record<string, Item[]> = JSON.parse(readFileSync('/tmp/ivv52r2-tools/keys-ivv52r2.json', 'utf8'));
const NEW: Record<string, Item[]> = JSON.parse(readFileSync('/tmp/ivv52r2-tools/keys-ivv52r2-53.json', 'utf8'));
const REORDERED: string[] = JSON.parse(readFileSync('/tmp/ivv52r2-tools/reordered.json', 'utf8'));
const isSentence = (x: Item | undefined) => x?.kind === 'write' && wordCount(x.text ?? '') >= 2;

describe(`F-3 reorder model (${MODE})`, () => {
  it('credit after the reorder, for every single written item and for "trace only" and "all but the trace" records', () => {
    const out = { mode: MODE, parts: REORDERED.length, cases: 0, creditFollows: 0, creditWrong: [] as string[], countRight: 0, countWrong: [] as string[] };
    for (const pk of REORDERED) {
      const [lid, part] = pk.split('|');
      const lesson = ALL_LESSONS.find((l) => l.id === lid)!;
      // The merged tree carries TO-53's order: check that the lesson in this tree is TO-53's, not the old one.
      const here = (lesson.parts as Record<string, { kind: string; text?: string }[]>)[part];
      expect(here.map((e) => e.text ?? '')).toEqual(NEW[pk].map((e) => e.text ?? ''));
      const old = OLD[pk];
      const writes = old.filter((x) => x.kind === 'write').map((x) => x.i);
      const trace = old.filter((x) => x.mode === 'trace').map((x) => x.i);
      const sets: [string, number[]][] = [
        ...writes.map((p): [string, number[]] => [`one@${p}`, [p]]),
        ['trace only', trace],
        ['all but trace', writes.filter((p) => !trace.includes(p))],
      ];
      for (const [name, places] of sets) {
        out.cases++;
        localStorage.clear();
        const stored = MODE === 'keys' ? places.map((p) => old[p].key) : places;
        // Written through the real write path, read through the real load path (cleaning included).
        (recordPart as (...a: unknown[]) => void)(lid, part, 0, old.length, new Date('2026-12-20T10:00:00Z'), stored);
        const progress = loadProgress();
        const credited = [...writtenIn(progress, lesson, part)].map((i) => NEW[pk][i].key).sort();
        const truth = places.map((p) => old[p].key).sort();
        const label = `${pk} ${name}`;
        if (JSON.stringify(credited) === JSON.stringify(truth)) out.creditFollows++;
        else out.creditWrong.push(`${label}: wrote ${truth.map((k) => k.slice(0, 40)).join(' + ')}; credited ${credited.map((k) => k.slice(0, 40)).join(' + ')}`);
        const n = sentencesWritten({ progress, stats: emptyStats() });
        const want = places.filter((p) => isSentence(old[p])).length;
        if (n === want) out.countRight++;
        else out.countWrong.push(`${label}: Sentences written ${n}, wrote ${want}`);
      }
    }
    writeFileSync(`/home/claude/qalam/program-file/verification/TO-52-r2-ivv/F3-reorder-${MODE}.json`, JSON.stringify(out, null, 1));
    if (MODE === 'keys') {
      expect(out.creditWrong).toEqual([]);
      expect(out.countWrong).toEqual([]);
    } else {
      expect(out.creditWrong.length).toBeGreaterThan(0);
    }
  });
});
