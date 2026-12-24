#!/usr/bin/env python3
"""TO-56: the last-letter check's numbers from sweep.mjs files on a build with the check (ll: the word without its last
letter; llj: the same with the letter before in its joining form). gap = fit - own (the shorter text's F minus the
word's, ink off the grid counted as off the letter); the check fires when gap > margin and the shorter text's dots
match. Prints, per ink kind, the closest cases to the line, and what each rule variant would do to right inks and to
dropped-last-letter inks that the scorer passes on shape."""
import json, sys, collections

def rows(path):
    for l in open(path):
        r = json.loads(l)
        for x in r.get('rows') or []:
            x['w'] = r['w']; yield x

allr = [x for p in sys.argv[1:] for x in rows(p)]
def g(x, key):
    v = x.get(key)
    if not v: return None
    return (v['fit'] - v['own']) if v['dots'] else None

for kind in ['right', 'drop-last', 'cut-last', 'drop-first', 'drop-mid']:
    xs = [x for x in allr if x['kind'] == kind and ('ll' in x)]
    if not xs: continue
    a = sorted((g(x, 'll'), x['w'], x['k']) for x in xs if g(x, 'll') is not None)
    j = sorted((g(x, 'llj'), x['w'], x['k']) for x in xs if g(x, 'llj') is not None)
    print(f"{kind}: {len(xs)} inks the check weighed; alone gap n={len(a)}, joined gap n={len(j)}")
    if kind == 'right':
        print('  highest alone:', [(round(v, 4), w, k) for v, w, k in a[-8:]])
        print('  highest joined:', [(round(v, 4), w, k) for v, w, k in j[-8:]])
    else:
        print('  lowest alone:', [(round(v, 4), w, k) for v, w, k in a[:8]])
        print('  lowest joined:', [(round(v, 4), w, k) for v, w, k in j[:8]])
print()
for m in [0, 0.005, 0.01, 0.02]:
    for use_j in [False, True]:
        def fires(x):
            ga = g(x, 'll'); gj = g(x, 'llj') if use_j else None
            return (ga is not None and ga > m) or (gj is not None and gj > m)
        out = []
        for kind in ['right', 'drop-last', 'cut-last', 'drop-first', 'drop-mid']:
            xs = [x for x in allr if x['kind'] == kind and 'll' in x]
            out.append(f"{kind} {sum(1 for x in xs if fires(x))}/{len(xs)}")
        print(f"margin {m} joined {use_j}: fires on " + ', '.join(out))
