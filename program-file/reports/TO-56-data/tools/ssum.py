#!/usr/bin/env python3
"""TO-56: summarise sweep.mjs files. For each file: per ink kind, how many inks the pad accepts (scorer, then G1),
by width; right inks refused, listed; and for the last-letter check, the gap between the ink's shape score against the
word without its last letter and against the word (pre minus full, from precision and recall)."""
import json, sys, collections

def F(P, R):
    return 0 if P + R <= 0 else 2 * P * R / (P + R)

def load(path):
    rows = []
    meta = {}
    for l in open(path):
        r = json.loads(l)
        if r.get('kind') == 'run': meta = r
        if 'rows' in r:
            for x in r['rows']:
                x['w'] = r['w']; rows.append(x)
    return meta, rows

for path in sys.argv[1:]:
    meta, rows = load(path)
    words = len({r['w'] for r in rows})
    print(f"== {path}: {words} words, pad {meta.get('pad')}")
    by = collections.defaultdict(lambda: [0, 0, 0, 0])  # n, scorer acc, final acc, flagged by last letter
    for r in rows:
        b = by[(r['kind'], r['k'])]
        b[0] += 1; b[1] += r['acc']; b[2] += r['fin']; b[3] += 1 if r.get('last') else 0
    for kind in ['right', 'drop-last', 'cut-last', 'drop-first', 'drop-mid']:
        tot = [0, 0, 0, 0]
        parts = []
        for k in (0.7, 1, 1.3):
            b = by.get((kind, k))
            if not b: continue
            parts.append(f"{k}: {b[2]}/{b[0]}")
            tot = [a + c for a, c in zip(tot, b)]
        if tot[0]:
            print(f"  {kind:10s} accepted {tot[2]:5d} of {tot[0]:5d} (scorer {tot[1]}, last-letter misses {tot[3]})  [{', '.join(parts)}]")
    bad = [r for r in rows if r['kind'] == 'right' and not r['fin']]
    print(f"  right inks refused: {len(bad)}")
    for r in bad[:40]:
        print('   ', r['w'], r['k'], r['s'], r.get('last') or r.get('hint'), r.get('gate'), r.get('named'))
    gaps = collections.defaultdict(list)
    for r in rows:
        if 'pre' in r:
            p = r['pre']
            g = (F(p['P'], p['R']) - F(r['P'], r['R'])) if p.get('dots') is not False else None
            gaps[r['kind']].append((g, r['w'], r['k']))
    for kind, v in gaps.items():
        vals = sorted(x for x in v if x[0] is not None)
        if not vals: continue
        print(f"  gap pre-full, {kind}: n={len(v)} (pre dots fail {sum(1 for x in v if x[0] is None)}), min {vals[0][0]:.3f} {vals[0][1]}, max {vals[-1][0]:.3f} {vals[-1][1]}, >0: {sum(1 for x in vals if x[0] > 0)}")
        if kind == 'right':
            print('    closest right:', [(round(g, 3), w, k) for g, w, k in vals[-6:]])
        else:
            print('    closest wrong:', [(round(g, 3), w, k) for g, w, k in vals[:6]])
