# Why a wrong word took the next word: from a diagnostic run's trace, the boundary's view at the pen-up of the next
# word's first stroke. Usage: python3 d1why.py <tag> [<tag>...]   (reads <tag>.jsonl and <tag>-trace.jsonl)
import json, sys, collections
D = '/home/claude/qalam/program-file/reports/TO-54-data/'
why = collections.Counter()
for tag in sys.argv[1:]:
    items = {}
    for l in open(D + tag + '.jsonl'):
        o = json.loads(l)
        if o.get('kind') == 'item': items[o['n']] = o
    traces = {}
    try:
        for l in open(D + tag + '-trace.jsonl'):
            o = json.loads(l); traces[o['n']] = o['trace']
    except FileNotFoundError: pass
    for n, it in items.items():
        tr = traces.get(n, [])
        for s in it['steps']:
            if not s['type'].startswith('D1-wrong'): continue
            if s['split'] != 'took next word': continue
            # find the decision right after the next word's first stroke: the first non-active entry whose last box starts left of the wrong ink
            x0 = s['wrongInk'][0] + 1
            cand = None
            for t in tr:
                if t['active'] or t['n'] < 2: continue
                last = t['boxes'][-1]
                if last[1] < x0 - 2 and all(b[1] >= x0 - 2 for b in t['boxes'][:-1]):
                    cand = t; break
            if not cand:
                why['no trace'] += 1; print(tag, n, it['k'], s['target'], s['wrote'], s['next'], 'NO TRACE'); continue
            calls = cand['calls']; em = cand['em']
            sc = {c[1]: c[2] for c in calls if c[0] == 'score'}
            ps = {c[1]: c[2] for c in calls if c[0] == 'passes'}
            j = cand['n'] - 1
            last = cand['boxes'][-1]; w = last[1] - last[0]; h = last[3] - last[2]
            if j not in sc:
                r = 'not weighed (dot-sized: %s)' % (max(w, h) < 0.3 * em)
            else:
                g = sc[j + 1] - sc[j]
                if ps.get(j): r = 'A passes; gain %.1f' % g
                elif g >= 8: r = 'R-75 margin (gain %.1f)' % g
                elif g >= 1: r = 'open reach (gain %.1f)' % g
                else: r = 'own target / other (gain %.1f)' % g
            why[r.split(' (')[0].split(';')[0]] += 1
            ex = cand.get('extra')
            print(tag, n, it['k'], s['target'], 'wrote', s['wrote'], 'next', s['next'], '|', r, '| S %dx%d em %d' % (w, h, em), '| A', (ex or {}).get('A'), 'AS', (ex or {}).get('AS'), 'W', (ex or {}).get('widthEm'))
print(dict(why))
