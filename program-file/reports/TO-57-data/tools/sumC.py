# TO-57 C: the pad sweep on head (C/sweep-head-*.jsonl) beside d6b97e6, which is TO-56 IV&V's head-* sweep (b7d97f6, whose
# src and dist equal d6b97e6; re-run here on 40 words at 390, 231 of 231 rows identical, probe/det-base-390.jsonl).
# C.1 right inks refused; C.2 and C.3 dropped inks accepted; every ink head accepts and base refuses, by kind.
import json, os
D = '/home/claude/qalam/program-file/reports/TO-57-data/C/'
V = '/home/claude/qalam/program-file/verification/TO-56-ivv/sweep/'
def load(p):
    rows, complete, loads = {}, False, []
    if not os.path.exists(p): return rows, complete, loads
    for l in open(p):
        try: r = json.loads(l)
        except Exception: continue
        if r.get('kind') == 'complete': complete = True
        if 'w' in r: rows[r['w']] = r; loads.append(r.get('l1', 0))
    return rows, complete, loads
for sz in ['1368', '390', '912']:
    H, hc, hl = load(D + f'sweep-head-{sz}.jsonl'); B, bc, _ = load(V + f'head-{sz}.jsonl')
    Hf, hfc, _ = load(D + f'sweep-head-{sz}-fm.jsonl'); Bf, _, _ = load(V + f'head-{sz}-fm.jsonl')
    if sz == '1368': Bf = B  # TO-56 IV&V swept drop-first and drop-mid on every word at 1368 in its main file
    if not H: print(f'== {sz}: no head sweep yet'); continue
    hl = sorted(hl)
    print(f'== {sz}: head words {len(H)} complete {hc}; base words {len(B)}; load while sweeping {hl[0]} to {hl[-1]} (median {hl[len(hl)//2]})')
    for kind, HH, BB in [('right', H, B), ('drop-last', H, B), ('cut-last', H, B), ('drop-first', Hf, Bf), ('drop-mid', Hf, Bf)]:
        words = [w for w in HH if w in BB]
        hrows = {(w, x['k']): x for w in words for x in HH[w]['rows'] if x['kind'] == kind}
        brows = {(w, x['k']): x for w in words for x in BB[w]['rows'] if x['kind'] == kind}
        keys = [k for k in hrows if k in brows]
        if not keys: continue
        bacc = sum(brows[k]['fin'] for k in keys); hacc = sum(hrows[k]['fin'] for k in keys)
        bs = sum(brows[k]['acc'] for k in keys); hs = sum(hrows[k]['acc'] for k in keys)
        newacc = [(k[0], k[1], brows[k]['s'], brows[k].get('dots') or brows[k].get('hint', '')[:30], hrows[k]['s']) for k in keys if hrows[k]['fin'] and not brows[k]['fin']]
        newref = [(k[0], k[1], hrows[k]['s'], hrows[k].get('hint', '')[:40]) for k in keys if brows[k]['fin'] and not hrows[k]['fin']]
        if kind == 'right':
            print(f'  right: {len(keys)} inks; refused base {len(keys) - bacc}, head {len(keys) - hacc}; refused on head only {newref}; accepted on head only {len(newacc)}: {newacc}')
        else:
            print(f'  {kind}: {len(keys)} inks on {len(words)} words; accepted (scorer, pad) base {bs}, {bacc}; head {hs}, {hacc}; accepted on head, refused on base: {len(newacc)} {newacc[:12]}; refused on head only {len(newref)}')
