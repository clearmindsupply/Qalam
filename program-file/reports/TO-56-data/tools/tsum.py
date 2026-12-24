#!/usr/bin/env python3
"""TO-56: summarise tracemode.mjs files: Trace inks accepted by kind, right inks refused, and on a build with the check
the highest gap of a whole trace (shorter fit minus the word's; the check fires above 0)."""
import json, sys, collections
for path in sys.argv[1:]:
    c = collections.Counter(); n = collections.Counter(); bad = []; gaps = []; runs = []
    for l in open(path):
        r = json.loads(l)
        if 'acc' not in r: runs.append(r); continue
        n[r['kind']] += 1; c[r['kind']] += r['acc']
        if r['kind'] == 'right' and not r['acc']: bad.append((r['w'], r['s']))
        for k in ('la', 'lj'):
            if k in r and r[k]['dots']: gaps.append((r[k]['gap'], r['w'], k))
    gaps.sort()
    l0 = runs[0].get('u0', {}).get('load1'); l1 = runs[-1].get('u1', {}).get('load1')
    print(f"{path}: " + ', '.join(f"{k} {c[k]} of {n[k]}" for k in ('right', 'drop-last', 'cut-last')) + f"; right refused {bad[:10]}; load {l0} to {l1}")
    if gaps: print('   highest whole-trace gaps:', [(g, w, k) for g, w, k in gaps[-3:]])
