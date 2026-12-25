# TO-57 A: label every small piece in fsprobe2 output by the font's large-size pieces (800 px: diag under 0.215 em is a
# dot, over is a mark such as a hamza or the inner mark of ك), then show each feature's range per class over sizes.
import json, sys, collections
d = json.load(open(sys.argv[1]))['rows']
fmin = int(sys.argv[2]) if len(sys.argv) > 2 else 30
by = collections.defaultdict(list)
for r in d: by[(r['t'], r['f'])].append(r)
texts = sorted({r['t'] for r in d})
ref = {t: [dict(x=r['x'], y=r['y'], cls='dot' if r['diag'] < 0.215 else 'mark') for r in by[(t, 800)]] for t in texts}
rows = []
for (t, f), rs in by.items():
    if f < fmin: continue
    for r in rs:
        # the reference pieces whose centres lie inside this piece's box (box from centre and size, generous by 0.03 em)
        inside = [p for p in ref[t] if abs(p['x'] - r['x']) <= r['w'] / 2 + 0.03 and abs(p['y'] - r['y']) <= r['h'] / 2 + 0.03]
        if not inside: cls = 'other'
        elif all(p['cls'] == 'dot' for p in inside): cls = 'dot%d' % len(inside)
        elif all(p['cls'] == 'mark' for p in inside) and len(inside) == 1: cls = 'mark'
        else: cls = 'mixed'
        r['cls'] = cls; rows.append(r)
feats = ['diag', 'w', 'h', 'aspect', 'fill', 'solid', 'rin', 'rinRel', 'area']
for cls in sorted({r['cls'] for r in rows}):
    rs = [r for r in rows if r['cls'] == cls]
    kinds = collections.Counter(r['kind'] for r in rs)
    print(cls, len(rs), dict(kinds))
    for ft in feats:
        v = sorted(r[ft] for r in rs)
        print('   %-7s min %.4f p1 %.4f med %.4f p99 %.4f max %.4f' % (ft, v[0], v[len(v)//100], v[len(v)//2], v[-1-len(v)//100], v[-1]))
json.dump(rows, open(sys.argv[1].replace('.json', '-labelled.json'), 'w'))
