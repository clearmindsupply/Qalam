# bar.py: fix round 1's bar. Right words (chain plan: pairs written on and the last word at rest) on 1e357a1 ("fr1")
# against 580cb56 ("base") and 87c496b ("old"), IV&V's ink. Base outcomes come from fr1/base-*.jsonl re-runs and
# IV&V's A-base-*-D2-*.jsonl (same tool, ink, seeds).
import json, glob, collections, os
FR = '/home/claude/qalam/program-file/reports/TO-54-data/fr1/'
IV = '/home/claude/qalam/program-file/verification/TO-54-ivv/'
def items(paths):
    out = []
    for f in paths:
        for l in open(f):
            r = json.loads(l)
            if r.get('kind') == 'item': r['_f'] = os.path.basename(f); out.append(r)
    return out
def steps(it):
    for r in it:
        for s in r['steps']:
            if s['type'] in ('pair', 'rest'): yield r, s
def outcome(paths):
    m = {}
    for r, s in steps(items(paths)): m[(r['key'], s['word'])] = s['res']
    return m
def loads(it):
    v = [r['at']['l1'] for r in it] + [r['end']['l1'] for r in it if 'end' in r]
    return f'{min(v)} to {max(v)}' if v else '-'
base = {}
for p in [IV + 'A-base-*-D2-k*.jsonl', FR + 'base-*.jsonl', FR + 'base/*.jsonl']:
    base.update(outcome(sorted(glob.glob(p))))
old = outcome(sorted(glob.glob(IV + 'A-head-*.jsonl')))
for grp, pat in [('D2', 'A-fr1-{sz}-D2-k*.jsonl'), ('own', 'A-fr1-{sz}-own-k*.jsonl'), ('own, IV&V items exactly', 'A-fr1-{sz}-ownx-k*.jsonl'), ('short-next 1.3', 'SW-fr1-{sz}-k13.jsonl')]:
    for sz in ('1368', '390'):
        it = items(sorted(glob.glob(FR + pat.format(sz=sz))))
        if not it: continue
        S = list(steps(it))
        pairs = [x for x in S if x[1]['type'] == 'pair']; rests = [x for x in S if x[1]['type'] == 'rest']
        bad = [(r, s) for r, s in S if s['res'] != 'right']
        print(f'{grp} {sz}: items {len(it)}; pairs right {sum(s["res"]=="right" for _, s in pairs)} of {len(pairs)}; words at rest right {sum(s["res"]=="right" for _, s in rests)} of {len(rests)}; load {loads(it)}')
        for r, s in bad:
            k = (r['key'], s['word'])
            print(f'   NOT RIGHT {s["type"]} {s["word"]}{" > " + s.get("next","") if s["type"]=="pair" else ""} k={r["k"]} n={r["n"]} {r["route"]} res={s["res"]} | base={base.get(k, "?")} old={old.get(k, "?")} | {(s.get("slip") or "")[:150]}')
