#!/bin/bash
# TO-56 item A: a scratch build of ecef2f7 (BASE) with a trace of the free fit added in scorer.ts. The trace changes no
# score: when window.__traceScorer is set, each fitFree call pushes to window.__scoreTrace the ink-to-model scale
# found (s0 from the box diagonals, then the best k, dx, dy), the ink's box on the model, and the evaluation of the same
# ink at k = 1, dx = dy = 0 (no search) and at the scale that matches box heights instead of diagonals. Never committed.
# Output: /tmp/to56/diag/index.html
set -e
B=/tmp/to56/diag-src
rm -rf $B && mkdir -p $B
cd /home/claude/wt/TO-56 && git archive ecef2f7 | tar -x -C $B
ln -sfn /home/claude/wt/TO-56/node_modules $B/node_modules
python3 - "$B/src/writing/scorer.ts" <<'EOF'
import sys
p = sys.argv[1]
s = open(p).read()
old = """  for (const dx2 of [dx - 0.025, dx + 0.025]) for (const dy2 of [dy - 0.025, dy, dy + 0.025]) tryOne(k, dx2, dy2);
  return best.v!;"""
new = """  for (const dx2 of [dx - 0.025, dx + 0.025]) for (const dy2 of [dy - 0.025, dy, dy + 0.025]) tryOne(k, dx2, dy2);
  const W = window as unknown as { __traceScorer?: boolean; __scoreTrace?: unknown[] };
  if (W.__traceScorer) {
    const at = (s: number) => {
      const T: Sim = { s, tx: bcx(ref.box) - bcx(inkBox) * s, ty: bcy(ref.box) - bcy(inkBox) * s };
      return evaluate(rg, inkGrid(strokes, compose(G, T)));
    };
    const b = best.v!;
    const sH = bh(ref.box) / Math.max(bh(inkBox), 1);
    (W.__scoreTrace ??= []).push({
      text: ref.text,
      s0,
      k: b.k,
      dx: b.dx,
      dy: b.dy,
      s: b.T.s,
      inkW: bw(inkBox) * b.T.s,
      inkH: bh(inkBox) * b.T.s,
      refW: bw(ref.box),
      refH: bh(ref.box),
      best: { P: b.ev.P, R: b.ev.R, F: b.ev.F },
      noSearch: (({ P, R, F }) => ({ P, R, F }))(at(s0)),
      byHeight: (({ P, R, F }) => ({ P, R, F }))(at(sH)),
      missed: b.ev.missed.length,
      skel: rg.skel.length,
      missedX: b.ev.missed.map((i) => i % N),
      skelX: rg.skel.map((i) => i % N),
      G,
    });
  }
  return best.v!;"""
assert old in s
s = s.replace(old, new)
open(p, 'w').write(s)
EOF
cd $B && npx vite build >/dev/null 2>&1
mkdir -p /tmp/to56/diag && cp $B/dist/index.html /tmp/to56/diag/index.html
sha256sum /tmp/to56/diag/index.html
