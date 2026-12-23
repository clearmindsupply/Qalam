#!/bin/bash
# mkdiag.sh <out>: build the worktree's current src with the decision trace (scratch only) into /tmp/to54/<out>/index.html
set -e
rm -rf /tmp/to54/diag/src && cp -r /home/claude/wt/TO-54/src /tmp/to54/diag/src
cd /tmp/to54/diag
python3 - <<'PY'
p='src/exercises/WritingExercise.tsx'
s=open(p).read()
old="""    const b = wordBoundary(pens, now, padLine(FL, script), policy, expectFor(ink, v.targets, FL, policy), hover.current);
"""
new="""    const exp0 = expectFor(ink, v.targets, FL, policy);
    const calls: unknown[] = [];
    const wrap = <A, R>(name: string, f: ((a: A) => R) | undefined) => f && ((a: A) => { const r = f(a); calls.push([name, a, r]); return r; });
    const exp2: WordExpectation = { ...exp0, score: wrap('score', exp0.score), passes: wrap('passes', exp0.passes), scoreEach: wrap('scoreEach', exp0.scoreEach), passEach: wrap('passEach', exp0.passEach), pieceFitEach: wrap('pieceFitEach', exp0.pieceFitEach) };
    const b = wordBoundary(pens, now, padLine(FL, script), policy, exp2, hover.current);
    const W = window as unknown as { __flowTrace?: unknown[] };
    // At a pen-up with two strokes or more: the last stroke as a next-word start, A = the strokes before it, each live target's score, precision and recall for A and A+S.
    let extra: unknown = null;
    if (!a && ink.length >= 2) {
      const A = ink.slice(0, -1), AS = ink;
      const sc = (st: Stroke[]) => v.targets.map((tg) => { const r = scoreTarget(st, tg)?.result; return r ? [Math.round(r.score), +r.precision.toFixed(3), +r.recall.toFixed(3), Math.round(shapeOf(r) * 10) / 10] : null; });
      extra = { widthEm: exp0.widthEm, centreEms: exp0.centreEms, A: sc(A), AS: sc(AS) };
    }
    (W.__flowTrace ??= []).push({ t: Math.round(now), k: v.k, targets: v.targets.map((x) => x.text), n: pens.length, active: !!a, boxes: pens.map((x) => [Math.round(x.box.x0), Math.round(x.box.x1), Math.round(x.box.y0), Math.round(x.box.y1), x.up === null ? 'down' : 'up']), em: FL.F, base: FL.baseline, b, calls, extra });
"""
assert old in s, 'anchor'
s=s.replace(old,new)
open(p,'w').write(s)
PY
python3 - <<'PY2'
p='src/exercises/WritingExercise.tsx'
s=open(p).read()
old="""    const s1 = answerWord(sentRef.current, best.ok);
    if (best.ok) flowRight(s1, best, strokes);"""
new="""    const s1 = answerWord(sentRef.current, best.ok);
    // TO-54 item F, shadow only: G1 as on a single word's pad, for a word judged at rest; logged, never acted on.
    if (best.ok && how === 'pause') {
      const live = sentenceView(candidates, wordsRef.current).targets.map((x) => x.text);
      const { right } = scoreKey(strokes, best.target);
      const FL0 = Lref.current;
      const at = (t: string) => inPadSlot(FL0, right, t, script);
      const t0 = performance.now();
      // G1's rules with the item's own lesson scope, as on a pad (scopeFor of the item's texts); never refused as a live word.
      const base = missDeps({ strokes, targets: live, exclude: [], layout: at, mode: ex.mode, passScore: pass, script });
      const run = padGateRaw(
        { strokes, accepted: live, target: best.target.text, score: best.result.score, precision: best.result.precision, recall: best.result.recall, scoreMs: 40, acceptedAt: t0, scope: scopeFor(texts, MODULES).lesson, budgetMs: 4000, twins: script.gateTwins },
        { model: base.model, has: base.has ?? (() => false), score: base.score, yieldNow: () => new Promise((r) => setTimeout(r, 0)), now: () => performance.now(), after: (fn, ms) => { const h = setTimeout(fn, ms); return () => clearTimeout(h); } },
      );
      const k0 = wordsRef.current.length;
      void run.result.then((g) => {
        const W = window as unknown as { __gateTrace?: unknown[] };
        (W.__gateTrace ??= []).push({ k: k0, target: best.target.text, live, score: best.result.score, outcome: g?.outcome, word: g?.word, late: g?.late, held: g?.held, best: g?.best?.text, bestScore: g?.best?.score, runnerUp: g?.runnerUp?.text, runnerUpScore: g?.runnerUp?.score, ms: Math.round(performance.now() - t0) });
      });
    }
    if (best.ok) flowRight(s1, best, strokes);"""
assert old in s, 'shadow anchor'
s=s.replace("import { recognizeMiss, type MissRun } from '../writing/recognizeRun';","import { missDeps, recognizeMiss, type MissRun } from '../writing/recognizeRun';\nimport { padGate as padGateRaw } from '../writing/padGate';")
s=s.replace(old,new)
open(p,'w').write(s)
PY2
timeout 300 npx vite build --logLevel error >/dev/null
mkdir -p /tmp/to54/$1 && cp dist/index.html /tmp/to54/$1/index.html
echo built /tmp/to54/$1
