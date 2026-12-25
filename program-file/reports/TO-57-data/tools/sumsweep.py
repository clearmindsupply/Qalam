# IV&V TO-56 sweep summary: C.1 (right inks refused), C.2 and C.3 (dropped inks accepted), head beside base.
import json, sys, collections, glob, os
V = '/home/claude/qalam/program-file/verification/TO-56-ivv/sweep/'
def load(f):
    p = V + f
    if not os.path.exists(p): return {}, None
    rows, run, complete = {}, None, False
    for l in open(p):
        try: r = json.loads(l)
        except Exception: continue
        if r.get('kind') == 'run': run = r
        if r.get('kind') == 'complete': complete = True
        if 'w' in r: rows[r['w']] = r
    return rows, (run, complete)
out = []
for sz in ['1368', '390', '912']:
    H, hr = load(f'head-{sz}.jsonl'); B, br = load(f'base-{sz}.jsonl')
    Hfm, _ = load(f'head-{sz}-fm.jsonl'); Bfm, _ = load(f'base-{sz}-fm.jsonl')
    if sz == '1368': Hfm, Bfm = H, B
    print(f'== {sz}: head words {len(H)} complete {hr and hr[1]}, base words {len(B)} complete {br and br[1]}')
    # C.1
    right = [(w, x) for w, r in H.items() for x in r['rows'] if x['kind'] == 'right']
    ref = [(w, x['k'], x['s'], x.get('g'), x.get('named'), x.get('hint') or x.get('last')) for w, x in right if not x['fin']]
    print(f'  C.1 right inks: {len(right)} checked, refused on head {len(ref)}: {ref}')
    low = [(w, r['rep']) for w, r in H.items() if r.get('rep') and r['rep']['minCov'] < 0.95]
    if low: print('  inks with a body part under 95% covered:', low)
    # C.2 / C.3
    for kind, HH, BB in [('drop-last', H, B), ('cut-last', H, B), ('drop-first', Hfm, Bfm), ('drop-mid', Hfm, Bfm)]:
        words = [w for w in HH if w in BB]
        hrows = {(w, x['k']): x for w in words for x in HH[w]['rows'] if x['kind'] == kind}
        brows = {(w, x['k']): x for w in words for x in BB[w]['rows'] if x['kind'] == kind}
        keys = [k for k in hrows if k in brows]
        if not keys: continue
        bs = sum(brows[k]['acc'] for k in keys); bp = sum(brows[k]['fin'] for k in keys)
        hs = sum(hrows[k]['acc'] for k in keys); hp = sum(hrows[k]['fin'] for k in keys)
        worse = [k for k in keys if hrows[k]['fin'] and not brows[k]['fin']]
        bywidth = {kk: (sum(brows[k]['fin'] for k in keys if k[1] == kk), sum(hrows[k]['fin'] for k in keys if k[1] == kk)) for kk in (0.7, 1, 1.3)}
        print(f'  {kind}: {len(keys)} inks on {len(words)} words; base scorer {bs} pad {bp}; head scorer {hs} pad {hp}; head accepts base refuses {len(worse)} {worse[:5]}; by width (base pad, head pad) {bywidth}')
        if kind == 'drop-last':
            acc = [brows[k] for k in keys if brows[k]['acc']]
            if acc:
                P = sorted(x['P'] for x in acc); R = sorted(x['R'] for x in acc); S = sorted(x['s'] for x in acc)
                print(f'    base drop-last accepted: P median {P[len(P)//2]}, R median {R[len(R)//2]} (min {R[0]}), score median {S[len(S)//2]} (min {S[0]})')
            left = [(k, hrows[k]['s'], hrows[k].get('g')) for k in keys if hrows[k]['fin']]
            if left: print('    drop-last still accepted on head:', left)
