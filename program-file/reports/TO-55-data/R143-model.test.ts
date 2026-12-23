// TO-55 B (R-143 against TO-53's real reorder, in the merged tree f938324). Scratch, not committed.
// OLD: ba1c095's part orders (before the reorder). TO53: 26a42a0's. HERE: this merged tree, live.
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, partsOf, partSet } from './course';
import { sentencesWritten, writtenIn } from './course/badges';
import { loadProgress, recordPart } from './course/progress';
import { itemKey } from './course/review';
import { emptyStats, wordCount } from './course/stats';

type Item = { i: number; kind: string; mode?: string; text?: string; key: string };
const OLD: Record<string, Item[]> = JSON.parse(readFileSync('/tmp/to55-r143/old.json', 'utf8'));
const TO53: Record<string, Item[]> = JSON.parse(readFileSync('/tmp/to55-r143/to53.json', 'utf8'));
const HERE: Record<string, Item[]> = {};
for (const l of ALL_LESSONS)
  for (const p of partsOf(l))
    HERE[`${l.id}|${p.id}`] = ((l.parts as Record<string, any[]>)[p.id] ?? []).map((e, i) => ({ i, kind: e.kind, mode: e.mode, text: e.text, key: itemKey(e) }));
const isSentence = (x: Item | undefined) => x?.kind === 'write' && wordCount(x.text ?? '') >= 2;

describe('TO-55 R-143 re-check on the merged tree', () => {
  it('merged course equals TO-53 course; keys per part equal the old ones; lists the reordered parts', () => {
    expect(Object.keys(HERE).sort()).toEqual(Object.keys(TO53).sort());
    const diffTo53 = Object.keys(HERE).filter((k) => JSON.stringify(HERE[k].map((x) => x.key)) !== JSON.stringify(TO53[k].map((x) => x.key)));
    const reordered = Object.keys(HERE).filter((k) => JSON.stringify(HERE[k].map((x) => x.key)) !== JSON.stringify(OLD[k]?.map((x) => x.key)));
    const keysChanged = Object.keys(HERE).filter((k) => JSON.stringify(HERE[k].map((x) => x.key).sort()) !== JSON.stringify((OLD[k] ?? []).map((x) => x.key).sort()));
    writeFileSync('/home/claude/qalam/program-file/reports/TO-55-data/R143-course.json', JSON.stringify({ parts: Object.keys(HERE).length, diffFromTO53: diffTo53, reorderedVsBa1c095: reordered, keysChangedVsBa1c095: keysChanged }, null, 1));
    expect(diffTo53).toEqual([]);
    expect(keysChanged).toEqual([]);
  });

  it('credit follows the items: records saved in the old order (by key) and in the merged order (App mapping)', () => {
    const reordered = Object.keys(HERE).filter((k) => JSON.stringify(HERE[k].map((x) => x.key)) !== JSON.stringify(OLD[k].map((x) => x.key)) && k.endsWith('|written'));
    const out = { parts: reordered.length, cases: 0, creditFollows: 0, creditWrong: [] as string[], countRight: 0, countWrong: [] as string[] };
    for (const pk of reordered) {
      const [lid, part] = pk.split('|');
      const lesson = ALL_LESSONS.find((l) => l.id === lid)!;
      for (const order of ['old', 'merged'] as const) {
        const src = order === 'old' ? OLD[pk] : HERE[pk];
        const writes = src.filter((x) => x.kind === 'write').map((x) => x.i);
        const trace = src.filter((x) => x.mode === 'trace').map((x) => x.i);
        const sets: [string, number[]][] = [...writes.map((p): [string, number[]] => [`one@${p}`, [p]]), ['trace only', trace], ['all but trace', writes.filter((p) => !trace.includes(p))]];
        for (const [name, places] of sets) {
          out.cases++;
          localStorage.clear();
          // merged: as App.tsx maps the Runner's places through partSet(...).exercises
          const exercises = partSet(lesson, part as 'written').exercises;
          const stored = order === 'old' ? places.map((p) => src[p].key) : places.map((i) => itemKey(exercises[i]));
          recordPart(lid, part as 'written', 0, src.length, new Date('2026-12-23T10:00:00Z'), stored);
          const progress = loadProgress();
          const credited = [...writtenIn(progress, lesson, part)].map((i) => HERE[pk][i].key).sort();
          const truth = places.map((p) => src[p].key).sort();
          const label = `${pk} ${order} ${name}`;
          if (JSON.stringify(credited) === JSON.stringify(truth)) out.creditFollows++;
          else out.creditWrong.push(`${label}: wrote ${truth.join(' + ')}; credited ${credited.join(' + ')}`);
          const n = sentencesWritten({ progress, stats: emptyStats() });
          const want = places.filter((p) => isSentence(src[p])).length;
          if (n === want) out.countRight++;
          else out.countWrong.push(`${label}: Sentences written ${n}, wrote ${want}`);
        }
      }
    }
    writeFileSync('/home/claude/qalam/program-file/reports/TO-55-data/R143-credit-model.json', JSON.stringify(out, null, 1));
    expect(out.parts).toBe(38);
    expect(out.creditWrong).toEqual([]);
    expect(out.countWrong).toEqual([]);
  });
});
