import { expect, test, type Page } from '@playwright/test';
import { MODULES } from '../../src/course';
import type { WriteExercise } from '../../src/exercises/types';
import { splitWords } from '../../src/writing/sentence';
import { flowGeom, lineInk, open, type Pt } from './helpers';

/**
 * TO-42A item J (40C-02, 40C-03): every accepted answer of every sentence item whose answers start
 * with different words can be written word by word on the line. The course-wide check replays each
 * answer's ink, word by word, through the app's own flow line rules (boundary.ts, from the built app's
 * test hooks) and its own scorer, as WritingExercise does: at each pen-up the word boundary decides,
 * with the expectation, shape scores and pass tests over the targets still possible; then the word is
 * checked against those targets and set as the one picked (a pass first, then the higher score). An
 * answer is reachable when each of its words stays whole and is picked as itself on its first try, and
 * the next word's first stroke, written 0.39F to its left at once, starts the next word. The ink is the
 * font's skeleton at line size (R-72), bodies right to left, then dots; a traced word is written on its
 * ghost. flow.spec writes the 40C-02 and 40C-03 items themselves in the app, at both sizes.
 */

/** Answers cut short at the line's size by R-87 part 2, as on 5114e65 (see the test's note). */
const KNOWN = [
  'ak3:ak3-l4/listen item 5 "يمول المدارس والمستشفيات", word 2 المدارس: cut after stroke 4 of 9',
  'ak3:ak3-l4/listen item 5 "المدارس والمستشفيات", word 1 المدارس: cut after stroke 4 of 9',
];

interface Multi {
  lesson: string;
  part: string;
  at: number;
  ex: WriteExercise;
  answers: string[][];
}

/** Every sentence item whose accepted answers start with different words, by module. */
function multis(moduleId: string): Multi[] {
  const out: Multi[] = [];
  for (const l of MODULES.find((m) => m.id === moduleId)?.lessons ?? [])
    for (const [part, items] of Object.entries(l.parts))
      (items ?? []).forEach((ex, at) => {
        if (ex.kind !== 'write') return;
        const answers = [ex.text, ...(ex.answers ?? []).map((a) => a.text)].map(splitWords);
        if (answers.length > 1 && new Set(answers.map((a) => a[0])).size > 1 && answers.some((a) => a.length > 1))
          out.push({ lesson: l.id, part, at, ex, answers });
      });
  return out;
}

/** The replay, in the page: one word's ink through the boundary at each pen-up, then the check and the pick. */
async function installReplay(page: Page) {
  await page.evaluate(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const q = (window as any).__qalam;
    type P = { x: number; y: number; p: number; t: number };
    type S = { id: number; kind: string; points: P[] };
    const box = (s: S) => {
      let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
      for (const p of s.points) {
        x0 = Math.min(x0, p.x);
        y0 = Math.min(y0, p.y);
        x1 = Math.max(x1, p.x);
        y1 = Math.max(y1, p.y);
      }
      return { x0, y0, x1, y1 };
    };
    const len = (s: S) => s.points.slice(1).reduce((a, p, i) => a + Math.hypot(p.x - s.points[i].x, p.y - s.points[i].y), 0);
    (window as unknown as { __replay: unknown }).__replay = (o: {
      targets: string[];
      paths: [number, number][][];
      padW: number;
      narrow: boolean;
      mode: string;
      slotRight: number;
    }) => {
      const L = q.flow.flowLine(o.padW, o.narrow, q.arabic);
      const line = q.flow.padLine(L, q.arabic);
      const pol = q.boundary.boundaryPolicy('normal');
      const strokes: S[] = o.paths.map((p, i) => ({
        id: i + 1,
        kind: 'pen',
        points: p.map(([x, y], j) => ({ x, y, p: 0.5, t: 1000 + i * 300 + j })),
      }));
      const ups = strokes.map((s, i) => 1000 + i * 300 + s.points.length + 5);
      const shapes = o.targets.map((t) => {
        const info = q.getRefInfo(t, q.flow.inPadSlot(L, L.firstRight, t, q.arabic), q.arabic);
        return {
          centreEm: q.flow.bodyCentreline(info, pol.dotEm * L.F) / L.F,
          dotCount: info.dotCount,
          mains: info.main.map((c: { box: unknown }) => c.box),
          fontSize: L.F,
        };
      });
      const cache = new Map<string, { score: number; precision: number; recall: number } | null>();
      // As WritingExercise.scoreTarget: trace compares in place at the ghost's slot, the others fit freely at the ink.
      const scored = (ss: S[], t: string) => {
        const k = `${t}|${ss.map((s) => s.id).join(',')}`;
        if (!cache.has(k)) {
          const right = o.mode === 'trace' ? o.slotRight : Math.max(...ss.map((s) => box(s).x1));
          const layout = q.flow.inPadSlot(L, right, t, q.arabic);
          cache.set(k, q.scoreWriting({ strokes: ss, text: t, layout, script: q.arabic, mode: o.mode, names: q.names, passScore: 60 }));
        }
        return cache.get(k)!;
      };
      const shape = (r: { precision: number; recall: number } | null) =>
        !r || r.precision + r.recall <= 0 ? 0 : 100 * Math.pow((2 * r.precision * r.recall) / (r.precision + r.recall), 0.75);
      const each = (ss: S[]) => o.targets.map((t) => shape(scored(ss, t)));
      const passEach = (ss: S[]) => o.targets.map((t) => (scored(ss, t)?.score ?? 0) >= 60);
      const expect = (ink: S[]) => ({
        ...q.boundary.expectationFor(
          shapes,
          pol,
          (c: number) => Math.max(0, ...each(ink.slice(0, c))),
          (c: number) => passEach(ink.slice(0, c)).some(Boolean),
        ),
        scoreEach: (c: number) => each(ink.slice(0, c)),
        passEach: (c: number) => passEach(ink.slice(0, c)),
        // As WritingExercise.pieceFitsFor (fix round 2, R-118): these strokes against each target's last
        // piece and the piece before it.
        pieceFitEach: (ks: number[]) =>
          o.targets.map((t: string) => {
            const f = q.arabic.finalPiece(t) as { piece: string; before: string } | null;
            const ss = ks.map((k) => ink[k]);
            return f && { piece: shape(scored(ss, f.piece)), before: shape(scored(ss, f.before)) };
          }),
      });
      const pens = (ink: S[]) =>
        ink.map((s, j) => ({
          down: s.points[0].t,
          up: ups[j],
          start: { x: s.points[0].x, y: s.points[0].y },
          box: box(s),
          length: len(s),
        }));
      let count = strokes.length;
      for (let i = 0; i < strokes.length; i++) {
        const ink = strokes.slice(0, i + 1);
        const b = q.boundary.wordBoundary(pens(ink), ups[i] + 1, line, pol, expect(ink), null);
        if (b.kind === 'finish') {
          count = b.count;
          break;
        }
      }
      const checked = strokes.slice(0, count);
      let pick: string | null = null,
        ok = false,
        best = -1;
      for (const t of o.targets) {
        const r = scored(checked, t);
        if (!r) continue;
        const pass = r.score >= 60;
        if (pick === null || Number(pass) > Number(ok) || (pass === ok && r.score > best)) [pick, ok, best] = [t, pass, r.score];
      }
      return { count, pick, ok, scores: o.targets.map((t) => `${t} ${scored(checked, t)?.score ?? '-'}`).join(', ') };
    };
  });
}

const boxOf = (paths: Pt[][]) => {
  const xs = paths.flat().map((p) => p[0]);
  return { x0: Math.min(...xs), x1: Math.max(...xs) };
};

for (const m of MODULES)
  test(`TO-42A J: in ${m.id}, every accepted answer of every item whose answers start with different words is taken word by word`, async ({
    page,
  }) => {
    test.setTimeout(900_000);
    const list = multis(m.id);
    test.skip(!list.length, `no such item in ${m.id}`);
    await page.setViewportSize({ width: 1368, height: 912 });
    await open(page, 'course/m1-l5/written');
    for (let i = 0; i < 3; i++) await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
    const g = await flowGeom(page);
    await installReplay(page);
    const inks = new Map<string, Pt[][]>();
    const inkOf = async (w: string) => {
      if (!inks.has(w)) {
        const k = await lineInk(page, w, g.F, g.firstRight, g.baseline, 1);
        inks.set(w, [...k.bodies, ...k.dots]);
      }
      return inks.get(w)!;
    };
    const failures: string[] = [];
    let answers = 0,
      words = 0;
    for (const it of list)
      for (const ans of it.answers) {
        answers++;
        for (let k = 0; k < ans.length; k++) {
          const live = it.answers.filter((c) => ans.slice(0, k).every((w, i) => c[i] === w));
          const targets = [...new Set(live.map((c) => c[k]).filter(Boolean))];
          let paths = await inkOf(ans[k]);
          if (it.ex.mode === 'trace') {
            // Traced on the ghost: the ink centred on the print's ink at the slot.
            const tb = await page.evaluate(
              ([w, F]) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const q = (window as any).__qalam;
                return q.textBox(w, q.arabic, F) as { width: number; left: number; right: number };
              },
              [ans[k], g.F] as [string, number],
            );
            const mid = g.firstRight - tb.width / 2 + (tb.right - tb.left) / 2;
            const b = boxOf(paths);
            paths = paths.map((p) => p.map(([x, y]): Pt => [x + mid - (b.x0 + b.x1) / 2, y]));
          }
          const replay = (p: Pt[][]) =>
            page.evaluate(
              (o) =>
                (window as unknown as { __replay(o: unknown): { count: number; pick: string; ok: boolean; scores: string } }).__replay(o),
              { targets, paths: p, padW: g.pad.width, narrow: false, mode: it.ex.mode, slotRight: g.firstRight },
            );
          words++;
          const r = await replay(paths);
          const at = `${it.lesson}/${it.part} item ${it.at + 1} "${ans.join(' ')}", word ${k + 1} ${ans[k]}`;
          if (r.count !== paths.length || r.pick !== ans[k] || !r.ok) {
            failures.push(
              `${at}: ${r.count < paths.length ? `cut after stroke ${r.count} of ${paths.length}, ` : ''}set as ${r.pick} (${r.scores})`,
            );
            break;
          }
          if (k + 1 < ans.length) {
            // The next word started at once, 0.39F to the left: its first stroke ends this word.
            const next = await inkOf(ans[k + 1]);
            const first = next.find((p) => {
              const ys = p.map((q) => q[1]);
              const b = boxOf([p]);
              return Math.max(b.x1 - b.x0, Math.max(...ys) - Math.min(...ys)) >= 0.3 * g.F;
            })!;
            const dx = boxOf(paths).x0 - 0.39 * g.F - g.firstRight;
            const n = await replay([...paths, first.map(([x, y]): Pt => [x + dx, y])]);
            if (n.count !== paths.length) {
              failures.push(
                `${at}: the next word's first stroke ${n.count > paths.length ? 'joined it' : `cut it after stroke ${n.count}`}`,
              );
              break;
            }
          }
        }
      }
    test.info().annotations.push({ type: 'checked', description: `${list.length} items, ${answers} answers, ${words} words in ${m.id}` });
    // Known since TO-42A fix round 2 (R-118: ink that passes a live word keeps R-75's margin): المدارس's
    // first 4 strokes pass as المدارس (62), and its next stroke, the alif after د, raises the score by
    // less than R-75's 8, so the word ends there, as on 5114e65. R-87 part 2, with F-3's 1.3x cases
    // (R-117: TO-42D). Any other failure, or these no longer failing, fails the test.
    const known = KNOWN.filter((k) => k.startsWith(`${m.id}:`)).map((k) => k.slice(m.id.length + 1));
    expect(
      failures.map((f) => f.replace(/, set as .*$/, '')),
      `${list.length} items, ${answers} answers`,
    ).toEqual(known);
  });
