#!/usr/bin/env python3
"""TO-56: summarise kpads.mjs files: on TO-54's 18 Copy pads that take another answer, complete inks accepted, and
inks with the last letter dropped (drop-last) or cut with the joining form kept (cut-last) accepted, split by whether
the letter belongs to the pad's own word or another answer; G1 refusals; and each dropped ink still accepted."""
import json, sys
for path in sys.argv[1:]:
    rows = [json.loads(l) for l in open(path)]
    ink = [r for r in rows if r.get('kind') == 'ink']
    run = rows[0]; end = rows[-1] if rows[-1].get('kind') == 'end' else {}
    def part(t):
        xs = [r for r in ink if r['type'] == t]
        own = [r for r in xs if r['from'] == r['texts'][0]]; oth = [r for r in xs if r['from'] != r['texts'][0]]
        a = lambda ys: sum(1 for r in ys if r.get('accepted'))
        return f"{t} {a(xs)} of {len(xs)} (own word's {a(own)} of {len(own)}, another answer's {a(oth)} of {len(oth)})"
    print(f"{path}: " + '; '.join(part(t) for t in ('right', 'drop-last', 'cut-last')) +
          f"; G1 refused {sum(1 for r in ink if r.get('gate') == 'refused')}; load {run.get('u0', {}).get('load1')} to {end.get('u1', {}).get('load1')}")
    seen = set()
    for r in ink:
        if r['type'] != 'right' and r.get('accepted'):
            key = (r['item'], r['ink'], r['as'])
            if key in seen: continue
            seen.add(key)
            print(f"   still accepted: {r['item']} {r['ink']} ({r['type']} of {r['from']}) as {r['as']} {r.get('scores')}")
    for r in ink:
        if r['type'] == 'right' and not r.get('accepted'):
            print(f"   RIGHT REFUSED: {r['item']} {r['ink']} k {r['k']} {r.get('scores')} {r.get('hint')}")
