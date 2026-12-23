# Measures 1, 2, 4 and 5 for a set of measure files, by TO-51's rules (d1clean, d2sum, d45sum, msum), with the load.
# Usage: python3 isum.py <dir> <size> <prefix> (prefix 'M' for TO-51-data, 'I' for TO-54 head runs, 'base'/'diag' for base)
import json, glob, statistics as st, sys, os
D, size, pre = sys.argv[1], sys.argv[2], sys.argv[3]
def files(pat): return sorted(glob.glob(os.path.join(D, pat)))
def rows(fs):
    for f in fs:
        for l in open(f):
            yield f, json.loads(l)
def loads(fs):
    v = []
    for f, e in rows(fs):
        if e.get('kind') == 'run': v.append(e['u0']['load1'])
        if e.get('kind') == 'end' and 'u1' in e: v.append(e['u1']['load1'])
    return (min(v), max(v)) if v else None
out = {}
# measure 1: wrong word then the next at once (1368: D1a, D1b, D1x; 390: D1b, D1c), d1clean's rule
d1 = files(f'{pre}-{size}-D1[abx].jsonl') if size == '1368' else files(f'{pre}-{size}-D1[bc].jsonl')
r1 = []
for f, e in rows(d1):
    if e.get('kind') != 'item': continue
    merged = False
    for s in e['steps']:
        if s['type'].startswith('D1-wrong'):
            if (not merged) and (s['miss'] or s['accepted']): r1.append((e['k'], s))
            if s.get('split') == 'took next word': merged = True
        elif s.get('miss'): merged = True
if r1:
    tk = [s for k, s in r1 if s['split'] == 'took next word']
    clean = [s for k, s in r1 if s['split'] == 'clean' and s['nextUpToMiss'] is not None]
    out['1'] = dict(files=[os.path.basename(f) for f in d1], load=loads(d1), n=len(r1), accepted=sum(s['accepted'] for k, s in r1), took_next=len(tk), cut_short=sum(s['split'] == 'cut short' for k, s in r1),
                    by_k={str(kk): [sum(1 for k, s in r1 if k == kk), sum(1 for k, s in r1 if k == kk and s['split'] == 'took next word')] for kk in (0.7, 1, 1.3)},
                    clean_nextDownToMiss_median=st.median([s['nextDownToMiss'] for s in clean]) if clean else None,
                    took_nextDownToMiss=[st.median([s['nextDownToMiss'] for s in tk]), min(s['nextDownToMiss'] for s in tk), max(s['nextDownToMiss'] for s in tk)] if tk and all(s['nextDownToMiss'] is not None for s in tk) else None,
                    after_skip={x: sum(1 for k, s in r1 if s.get('nextAfterSkip') == x) for x in ('right', 'miss', 'unchecked')},
                    auto_checked_after_skip=[sum(1 for k, s in r1 if s.get('nextAutoChecked')), sum(1 for k, s in r1 if 'nextAutoChecked' in s)])
# measure 2: right word then the next at once (D2a), d2sum's rule
d2 = files(f'{pre}-{size}-D2*.jsonl')
r2 = []
for f, e in rows(d2):
    if e.get('kind') != 'item': continue
    bad = False
    for s in e['steps']:
        if s['type'] == 'D2-right-then-next' and not bad: r2.append((e['k'], s))
        if s.get('miss') or s.get('judged') == 'miss' or s['type'] == 'resync': bad = True
if r2:
    ok = [s for k, s in r2 if s['judged'] == 'right']
    a = [s['nextDownToJudged'] for s in ok]; b = [s['nextFirstUpToJudged'] for s in ok if s['nextFirstUpToJudged'] is not None]
    out['2'] = dict(files=[os.path.basename(f) for f in d2], load=loads(d2), n=len(r2), right=len(ok), wrong=[(k, s['word'], s['next']) for k, s in r2 if s['judged'] != 'right'],
                    pen_down_to_judged=[st.median(a), min(a), max(a)] if a else None, within400_of_pen_down=sum(1 for x in a if x <= 400), first_up_to_judged=[st.median(b), max(b)] if b else None)
# measure 4: wrong word left to rest (D4a)
d4f = files(f'{pre}-{size}-D4*.jsonl')
d4 = [(e['k'], s) for f, e in rows(d4f) if e.get('kind') == 'item' for s in e['steps'] if s['type'] == 'D4-wrong-rest']
if d4:
    v = [s['upToMiss'] for k, s in d4 if s['upToMiss'] is not None]
    out['4'] = dict(files=[os.path.basename(f) for f in d4f], load=loads(d4f), n=len(d4), marked=len(v), accepted=[(k, s['wrote']) for k, s in d4 if s['accepted']], median=st.median(v) if v else None, at_pause=sum(1 for x in v if x < 1500), longer=sum(1 for x in v if x >= 1500))
# measure 5: first word, pen-up to set, by pause, over every run of the size (D5-first steps)
cur = None
by = {}
fs5 = files(f'{pre}-{size}-*.jsonl')
fs5 = [f for f in fs5 if not f.endswith('-trace.jsonl') and not f.endswith('-gate.jsonl')]
for f, e in rows(fs5):
    if e.get('kind') == 'run': cur = e.get('pause')
    if e.get('kind') == 'item' and cur:
        for s in e['steps']:
            if s['type'] == 'D5-first': by.setdefault(cur, []).append(s)
for p, ss in by.items():
    v = [s['upToSet'] for s in ss if s['upToSet'] is not None]
    base = {'Short': 700, 'Normal': 1200, 'Long': 2000}[p]
    if v: out['5 ' + p] = dict(n=len(ss), set=len(v), missed=sum(1 for s in ss if s['miss']), median=st.median(v), min=min(v), max=max(v), longer=sum(1 for x in v if x > base * 1.3))
print(json.dumps(out, ensure_ascii=False, indent=1))
