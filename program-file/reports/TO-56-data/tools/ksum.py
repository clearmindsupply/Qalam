#!/usr/bin/env python3
"""TO-56: summarise TO-54's ksweep.mjs files (item K part 2): complete inks accepted, and last-letter-dropped inks
accepted, split by whether the dropped letter belongs to another accepted answer or to the pad's own word."""
import json, sys
for path in sys.argv[1:]:
    rows = [json.loads(l) for l in open(path)]
    run = rows[0]; end = rows[-1]
    ink = [r for r in rows if r.get('kind') == 'ink']
    right = [r for r in ink if r['type'] == 'right']
    drop = [r for r in ink if r['type'] == 'dropped']
    own = [r for r in drop if r['from'] == r['texts'][0]]
    oth = [r for r in drop if r['from'] != r['texts'][0]]
    acc = lambda xs: sum(1 for r in xs if r.get('accepted'))
    print(f"{path}: complete accepted {acc(right)} of {len(right)}; dropped accepted {acc(drop)} of {len(drop)} "
          f"(another answer's {acc(oth)} of {len(oth)}, own word's {acc(own)} of {len(own)}); "
          f"G1 refused {sum(1 for r in ink if r.get('gate') == 'refused')}; load {run.get('u0', {}).get('load1')} to {end.get('u1', {}).get('load1')}")
    for r in drop:
        if r.get('accepted'):
            print('   accepted:', r['item'], r['ink'], 'from', r['from'], 'k', r['k'], 'as', r.get('as'), r.get('scores'))
