# TO-57 C.1 and C.2: trace in place, K pads, scorer.spec corpus and the sentence line's D2 set on head, beside d6b97e6,
# which is TO-56 IV&V's "head" (b7d97f6, whose src and dist equal d6b97e6) files in verification/TO-56-ivv/.
import json, os, glob, collections
D = '/home/claude/qalam/program-file/reports/TO-57-data/C/'
V = '/home/claude/qalam/program-file/verification/TO-56-ivv/'
def rows(p):
    if not os.path.exists(p): return []
    out = []
    for l in open(p):
        try: out.append(json.loads(l))
        except Exception: pass
    return out
def loads(R):
    v = sorted(r.get('l1') or (r.get('at') or {}).get('l1') for r in R if (r.get('l1') or (r.get('at') or {}).get('l1')) is not None)
    return f'load {v[0]} to {v[-1]}' if v else ''
print('== trace in place (right inks: 3 seeds a word)')
for sz in ['1368', '390', '912']:
    HR = rows(D + f'trace/head-{sz}.jsonl'); H = {r['w']: r for r in HR if 'w' in r}; B = {r['w']: r for r in rows(V + f'trace/head-{sz}.jsonl') if 'w' in r}
    if not H: print(sz, 'not run'); continue
    hr = [(w, x) for w, r in H.items() for x in r['rows'] if x['kind'] == 'right']
    br = {(w, x.get('seed', i)): x for w, r in B.items() for i, x in enumerate([y for y in r['rows'] if y['kind'] == 'right'])}
    ref = [(w, x['s'], x.get('hint', '')[:40]) for w, x in hr if not x['acc']]
    bref = sum(1 for x in br.values() if not x['acc'])
    print(f'  {sz}: {len(H)} words, {len(hr)} traced, refused on head {len(ref)} {ref[:10]}; d6b97e6 refused {bref} of {len(br)}; {loads(HR)}')
print('== K pads (TO-54, every accepted text; right, drop-last, cut-last at 0.7, 1, 1.3)')
for sz in ['1368', '390', '912']:
    for name, p in [('head', D + f'kpads/head-{sz}.jsonl'), ('d6b97e6', V + f'kpads/head-{sz}.jsonl')]:
        R = rows(p); its = [r for r in R if 'item' in r]
        if not its: print(f'  {sz} {name}: not run'); continue
        c = collections.Counter(); rr = []
        for it in its:
            for x in it['rows']:
                c[(x['kind'], 'n')] += 1; c[(x['kind'], 'fin')] += x['fin']
                if x['kind'] == 'right' and not x['fin']: rr.append((it['item'], x['text'], x['k'], x['s']))
        print(f'  {sz} {name}: ' + ', '.join(f'{k} {c[(k, "fin")]} of {c[(k, "n")]} accepted' for k in ['right', 'drop-last', 'cut-last']) + f'; right refused {rr}; {loads(R)}')
print('== scorer.spec corpus with IV&V ink (11 correct cases and 6 mistakes, 3 seeds)')
for name, p in [('head', D + 'corpus/head.jsonl'), ('d6b97e6', V + 'corpus/head.jsonl')]:
    R = [r for r in rows(p) if 'name' in r]
    if not R: print(f'  {name}: not run'); continue
    g = [r for r in R if r['good']]; b = [r for r in R if not r['good']]
    print(f'  {name}: correct {sum(1 for r in g if r["score"] >= 85 and r.get("dots") and not r.get("confusedWith"))} of {len(g)} at 85 or more (min {min(r["score"] for r in g)}); mistakes under 60 {sum(1 for r in b if r["score"] < 60)} of {len(b)}')
print('== D2 (ak1-c8 to c12, chain, Normal; pairs right / judged, at rest right / rested)')
for f in sorted(glob.glob(D + 'd2/A-*.jsonl')):
    base = V + 'd2/' + os.path.basename(f)
    for name, p in [('head', f), ('d6b97e6', base)]:
        R = [r for r in rows(p) if r.get('kind') == 'item']
        pairs = [s for r in R for s in r['steps'] if s['type'] == 'pair']; rest = [s for r in R for s in r['steps'] if s['type'] == 'rest']
        miss = [(s['word'], s['next'], s['res']) for s in pairs if s['res'] != 'right'] + [(s['word'], 'REST', s['res']) for s in rest if s['res'] != 'right']
        end = any(r.get('kind') == 'end' for r in rows(p))
        print(f'  {os.path.basename(f)} {name}: items {len(R)}, pairs {sum(s["res"] == "right" for s in pairs)}/{len(pairs)}, rest {sum(s["res"] == "right" for s in rest)}/{len(rest)}, complete {end}; not right {miss}; {loads(rows(p))}')
