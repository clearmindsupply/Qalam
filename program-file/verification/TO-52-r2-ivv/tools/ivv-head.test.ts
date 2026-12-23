// IV&V TO-52 r2: what head (ba1c095) does with a 7bd95ff-style list of places, a record with no list, and a part whose total changes.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findLesson } from './course';
import { sentencesWritten, writtenIn } from './course/badges';
import { loadProgress, recordPart } from './course/progress';
import { itemKey } from './course/review';
import { emptyStats, wordCount } from './course/stats';
import { makeBackup, parseBackup, serializeBackup } from './core/backup';

const AT = '2026-12-01T10:00:00.000Z';
const L = findLesson('m1-l2')!.lesson;
const items = L.parts.written ?? [];
const writes = items.flatMap((e, i) => (e.kind === 'write' ? [i] : []));
const sentences = writes.filter((i) => items[i].kind === 'write' && wordCount((items[i] as { text: string }).text) >= 2);
const total = items.filter((e) => e.kind !== 'intro').length;
const out: Record<string, unknown> = { lesson: 'm1-l2|written', writes: writes.length, sentences: sentences.length, total };
const sw = () => sentencesWritten({ progress: loadProgress(), stats: emptyStats() });
const seed = (rec: Record<string, unknown>) => {
  localStorage.clear();
  localStorage.setItem('qalam.course.v1', JSON.stringify({ 'm1-l2': { written: { best: 0, total, at: AT, ...rec } } }));
};

describe('head on old and odd records', () => {
  it('runs every case', () => {
    // A 7bd95ff-style list of places, every writing item written.
    seed({ wrote: writes });
    out.places = { loaded: loadProgress()['m1-l2']?.written?.wrote, writtenIn: writtenIn(loadProgress(), L, 'written').size, sentencesWritten: sw() };
    recordPart('m1-l2', 'written', 0, total, new Date(AT), [itemKey(items[sentences[0]])]);
    out.placesThenReplayOne = { wrote: loadProgress()['m1-l2']?.written?.wrote, sentencesWritten: sw() };
    // No list: a record from before.
    seed({});
    out.none = { hasList: 'wrote' in (loadProgress()['m1-l2']?.written ?? {}), writtenIn: writtenIn(loadProgress(), L, 'written').size, sentencesWritten: sw() };
    recordPart('m1-l2', 'written', 0, total, new Date(AT), []);
    out.noneThenReplaySkipped = { hasList: 'wrote' in (loadProgress()['m1-l2']?.written ?? {}), sentencesWritten: sw() };
    // Backup: places load as nothing written; no list stays a record from before.
    seed({ wrote: writes });
    const b = JSON.parse(serializeBackup(makeBackup()));
    b.progress['m1-l2'].written.wrote = writes;
    const r1 = parseBackup(JSON.stringify(b));
    delete b.progress['m1-l2'].written.wrote;
    const r2 = parseBackup(JSON.stringify(b));
    out.backup = { places: r1.ok && r1.backup.progress['m1-l2']?.written?.wrote, none: r2.ok && 'wrote' in (r2.backup.progress['m1-l2']?.written ?? {}) };
    // A part whose total changes in a later build: keyed credit, then one replay at the new total.
    const keys = sentences.map((i) => itemKey(items[i]));
    seed({ wrote: keys });
    const before = sw();
    recordPart('m1-l2', 'written', 0, total + 1, new Date(AT), []);
    out.keyedTotalChange = { before, afterReplayNothingWritten: sw(), wrote: loadProgress()['m1-l2']?.written?.wrote };
    seed({});
    const before2 = sw();
    recordPart('m1-l2', 'written', 0, total + 1, new Date(AT), [keys[0]]);
    out.legacyTotalChange = { before: before2, afterReplayOneWritten: sw() };
    writeFileSync('/home/claude/qalam/program-file/verification/TO-52-r2-ivv/F3-head-records.json', JSON.stringify(out, null, 1));
    expect(out.places).toMatchObject({ loaded: [], writtenIn: 0, sentencesWritten: 0 });
    expect(out.none).toMatchObject({ hasList: false, writtenIn: writes.length, sentencesWritten: sentences.length });
  });
});
