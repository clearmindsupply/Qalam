import json, sys, collections
h = json.load(open('/root/ivv53-tools/course-head.json'))
b = json.load(open('/root/ivv53-tools/course-base.json'))
def canon(x): return json.dumps(x, ensure_ascii=False, sort_keys=True)
hp = {(p['lesson'], p['part']): p for p in h['parts']}
bp = {(p['lesson'], p['part']): p for p in b['parts']}
assert list(hp) == list(bp), 'part list/order differs'
print('part lists and labels identical:', all(hp[k]['label'] == bp[k]['label'] for k in hp))
reordered = []; changed = []; identical = 0
keys_same = True
for k in hp:
    hi = [canon(i) for i in hp[k]['items']]; bi = [canon(i) for i in bp[k]['items']]
    if hi == bi: identical += 1; continue
    if sorted(hi) == sorted(bi):
        reordered.append(k)
    else:
        changed.append(k)
    if sorted(i['key'] for i in hp[k]['items']) != sorted(i['key'] for i in bp[k]['items']): keys_same = False
print('identical parts', identical, 'reordered only', len(reordered), 'changed', len(changed))
print('review keys multiset same per part:', keys_same)
for k in changed: 
    print('CHANGED', k)
    hi = [canon(i) for i in hp[k]['items']]; bi = [canon(i) for i in bp[k]['items']]
    for x in sorted(set(hi) ^ set(bi))[:4]: print('  ', ('HEAD ' if x in hi else 'BASE ') + x[:400])
parts_by_kind = collections.Counter(k[1] for k in reordered)
print('reordered by part id:', dict(parts_by_kind))
print('reordered lessons:', ' '.join(k[0] for k in reordered))
# describe the move in each reordered part
for k in reordered:
    bi = [ (i['ex'].get('mode') or i['ex'].get('kind')) for i in bp[k]['items']]
    hi = [ (i['ex'].get('mode') or i['ex'].get('kind')) for i in hp[k]['items']]
    bpos = [i for i,m in enumerate(bi) if m=='trace']
    print(k[0], k[1], 'base', ''.join(m[0] for m in bi), '-> head', ''.join(m[0] for m in hi), 'trace was at', bpos)
# asWritten too
ha = {(p['lesson'], p['part']): [canon(e) for e in p['items']] for p in h['asWritten']}
ba = {(p['lesson'], p['part']): [canon(e) for e in p['items']] for p in b['asWritten']}
aw_changed = [k for k in ha if sorted(ha[k]) != sorted(ba[k])]
aw_reordered = [k for k in ha if ha[k] != ba[k] and sorted(ha[k]) == sorted(ba[k])]
print('asWritten: changed', len(aw_changed), 'reordered', len(aw_reordered), aw_changed[:5])
