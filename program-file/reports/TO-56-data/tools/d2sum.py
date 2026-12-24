#!/usr/bin/env python3
"""TO-56: the sentence line's D2 set (TO-54's: right words written on, routes ak1-c8 to c12, three width offsets, IV&V's
probe2.mjs and ink). For each size: pairs judged right of all pairs, and words left to rest judged right, on head
(TO-56-data/d2/A-head-*) and on base (IV&V round 2's bar/A-head-* ran on 0d4c532's dist, which is ecef2f7's, 99fe905b;
for 912x1368 TO-56-data/d2/A-base-*). Every pair or rest not right is listed with its build."""
import json, glob, collections, sys
D = '/home/claude/qalam/program-file/reports/TO-56-data/d2'
IVV = '/home/claude/qalam/program-file/verification/TO-54-r2-ivv/bar'
def load(files):
    pairs = collections.Counter(); rests = collections.Counter(); bad = []; loads = []
    for f in files:
        for l in open(f):
            r = json.loads(l)
            if r.get('kind') == 'run': loads.append(r['at'].get('l1'))
            if r.get('kind') == 'end': loads.append(r['at'].get('l1'))
            if r.get('kind') != 'item': continue
            for st in r['steps']:
                if st['type'] == 'pair':
                    pairs[st['res'] == 'right'] += 1
                    if st['res'] != 'right': bad.append(('pair', r.get('route'), r['k'], st.get('word'), st.get('next'), st['res'], (st.get('slip') or '')[:120]))
                elif st['type'] == 'rest':
                    rests[st['res'] == 'right'] += 1
                    if st['res'] != 'right': bad.append(('rest', r.get('route'), r['k'], st.get('word'), None, st['res'], (st.get('slip') or '')[:120]))
    return pairs, rests, bad, loads
for size in ('1368', '390', '912'):
    for build, files in (('base', sorted(glob.glob(f'{IVV}/A-head-{size}-D2-k*.jsonl')) + sorted(glob.glob(f'{D}/A-base-{size}-D2-k*.jsonl'))),
                         ('head', sorted(glob.glob(f'{D}/A-head-{size}-D2-k*.jsonl')))):
        if not files: continue
        p, r, bad, loads = load(files)
        ls = [x for x in loads if x is not None]
        print(f"{size} {build}: pairs right {p[True]} of {p[True] + p[False]}, rests right {r[True]} of {r[True] + r[False]} ({len(files)} files, load {min(ls) if ls else '?'} to {max(ls) if ls else '?'})")
        for b in bad: print('   ', b)
