#!/bin/bash
# mktrace.sh <commit> <name>: a scratch build of <commit> with a decision trace (window.__ivt), never committed
c=$1; name=$2; d=/tmp/ivv54t-$name; rm -rf $d; mkdir -p $d
git -C /home/claude/wt/TO-54 archive $c | tar -x -C $d; ln -s /home/claude/wt/FLOW/node_modules $d/node_modules
python3 - $d/src/exercises/WritingExercise.tsx <<'PY'
import sys,re
p=sys.argv[1]; s=open(p).read()
# trace every boundary decision in evaluate
m=re.search(r"\n(\s*)if \(b\.kind === 'finish'( \|\| cut !== null)?\) \{\n", s)
assert m, 'anchor'
ind=m.group(1); hascut=bool(m.group(2))
log=ind+"(((window as unknown as { __ivt?: unknown[] }).__ivt ??= [])).push({ t: Math.round(now), ev: 'eval', n: pens.length, active: !!a, b, cut: "+("cut" if hascut else "null")+", boxes: pens.map((x) => [Math.round(x.box.x0), Math.round(x.box.x1), Math.round(x.box.y0), Math.round(x.box.y1), x.up === null ? 'down' : 'up']) });\n"
s=s[:m.start()+1]+log+s[m.start()+1:]
old="    const best = bestFor(strokes);\n    if (!best) return;\n    clearAuto();"
assert old in s, 'flowCheck'
s=s.replace(old,"    const best = bestFor(strokes);\n    (((window as unknown as { __ivt?: unknown[] }).__ivt ??= [])).push({ t: Math.round(performance.now()), ev: 'check', how, n: strokes.length, target: best?.target.text, score: best ? Math.round(best.result.score) : null, ok: best?.ok });\n    if (!best) return;\n    clearAuto();")
open(p,'w').write(s)
PY
(cd $d && timeout 300 npx vite build --logLevel error >/dev/null 2>&1) && cp $d/dist/index.html /tmp/ivv54apps/trace-$name.html && echo built $name
