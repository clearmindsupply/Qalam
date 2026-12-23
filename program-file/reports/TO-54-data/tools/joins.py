# Every join the next-word rule made for ink that passes no live target (score asked for j and j+1, no split at j), from
# diagnostic traces. Right words come from runs where every word written is right (D2, plan right/rightfirst); for D1 runs
# the join is labelled by whether the stroke lies past the wrong word's ink (the next word's) or not.
# Usage: python3 joins.py <tag>...
import json, sys
D = '/home/claude/qalam/program-file/reports/TO-54-data/'
rows = []
for tag in sys.argv[1:]:
    runplan = None; items = {}
    for l in open(D + tag + '.jsonl'):
        o = json.loads(l)
        if o.get('kind') == 'run': runplan = o['plan']
        if o.get('kind') == 'item': items[o['n']] = o
    for l in open(D + tag + '-trace.jsonl'):
        o = json.loads(l)
        it = items.get(o['n'])
        if not it: continue
        wrongInks = [s['wrongInk'] for s in it['steps'] if s['type'].startswith('D1-wrong') and s.get('wrongInk')]
        seen = set()
        for t in o['trace']:
            if t['active']: continue
            sc = {c[1]: c[2] for c in t['calls'] if c[0] == 'score'}
            ps = {c[1]: c[2] for c in t['calls'] if c[0] == 'passes'}
            b = t['b']
            for j in sorted(sc):
                if j + 1 not in sc or j not in ps: continue
                if b.get('kind') == 'finish' and b.get('reason') == 'next-word' and b.get('count') == j: continue  # split
                if ps[j]: continue  # ink that passes: R-75 margin and the last-piece rule
                key = (t['boxes'][j][0], t['boxes'][j][1], j)
                if key in seen: continue
                seen.add(key)
                s = t['boxes'][j]
                A = t['boxes'][:j]
                ax0 = min(x[0] for x in A); ax1 = max(x[1] for x in A)
                em = t['em']
                label = 'right'
                if runplan in ('wrong', 'wrongfirst'):
                    label = 'right'
                    for wi in wrongInks:
                        # the stroke is the next word's if it lies left of a wrong word's ink and A covers that ink
                        if s[1] < wi[0] + 1 - 2 and ax0 <= wi[0] + 3: label = 'WRONG+next'
                g = sc[j + 1] - sc[j]
                rows.append((label, tag, o['n'], it['k'], t['targets'][0], round(sc[j], 1), round(sc[j + 1], 1), round(g, 1), round((ax1 - ax0) / em, 2), round((s[1] - s[0]) / em, 2), round((ax1 - min(ax0, s[0])) / em, 2)))
rows.sort()
print('label tag n k target shapeA shapeAS gain widthA/em widthS/em widthAS/em')
for r in rows: print(*r)
