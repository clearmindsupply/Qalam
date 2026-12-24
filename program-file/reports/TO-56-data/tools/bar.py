#!/usr/bin/env python3
"""TO-56: the bar from the course-word sweeps. For each size: right inks accepted by the pad on head (C.1); for each
dropped kind, inks accepted by the pad on head, and before: by the scorer on head's own rows (an ink that passed or
that only the last-letter check refused passed ecef2f7's scorer, which is the same up to that check) and by the pad on
base where base's sweep has the word (G1 included). ba785fd (a one-letter shorter word needs a margin of 0.05) is
applied to head's rows from their own numbers: a row the check refused with a one-letter shorter text and a gap of 0.05
or less counts as accepted (G1 is not re-run for it; such rows are listed)."""
import json, sys, re, collections
D = '/home/claude/qalam/program-file/reports/TO-56-data'
letters = lambda w: re.findall(r'.[\u064B-\u0652\u0670]*', w)
def rows(path):
    out = {}
    try:
        for l in open(path):
            r = json.loads(l)
            if 'rows' in r: out[r['w']] = r['rows']
    except FileNotFoundError: pass
    return out
for size in ('1368', '390', '912'):
    head = rows(f'{D}/sweep-v2-{size}.jsonl'); base = rows(f'{D}/sweep-base-{size}.jsonl')
    if not head: continue
    print(f"== {size}: head {len(head)} words, base {len(base)} words")
    flips = []
    for kind in ('right', 'drop-last', 'cut-last', 'drop-first', 'drop-mid'):
        n = acc = sc_before = 0
        for w, rs in head.items():
            for x in rs:
                if x['kind'] != kind: continue
                n += 1
                fin = x['fin']
                if x.get('last') and len(letters(w)) == 2 and 'll' in x and x['ll']['dots'] and x['ll']['fit'] - x['ll']['own'] <= 0.05:
                    fin = True; flips.append((w, kind, x['k']))
                acc += fin
                sc_before += 1 if (x['acc'] or x.get('last')) else 0
        bn = bacc = 0; hn = hacc = 0
        for w, rs in base.items():
            for x in rs:
                if x['kind'] != kind: continue
                bn += 1; bacc += x['fin']
                hx = [y for y in head.get(w, []) if y['kind'] == kind and y['k'] == x['k']]
                if hx: hn += 1; hacc += hx[0]['fin']
        line = f"  {kind:10s} head {acc} of {n}; before (scorer, from head's rows) {sc_before} of {n}"
        if bn: line += f"; base pad {bacc} of {bn} (head on the same inks {hacc} of {hn})"
        print(line)
    if flips: print('  ba785fd flips (head rows now accepted):', flips)
