import json, collections, sys
a = json.load(open('/tmp/ivv52r2-tools/keys-ivv52r2.json'))
b = json.load(open('/tmp/ivv52r2-tools/keys-ivv52r2-53.json'))
reordered = []; changed_keys = []; dup_a = []; dup_b = []; titled = collections.Counter(); modes_by_title = collections.defaultdict(set)
for k in a:
    ia, ib = a[k], b.get(k)
    wa = [x['key'] for x in ia if x['kind']=='write']
    for x in ia:
        if x['kind']=='write':
            titled[x.get('title') is not None]+=1
            if x.get('title') is not None: modes_by_title[x.get('title')].add(x.get('mode'))
    c = collections.Counter(wa)
    d = [kk for kk,n in c.items() if n>1]
    if d: dup_a.append((k, d))
    if ib is None: print('missing in 53', k); continue
    wb = [x['key'] for x in ib if x['kind']=='write']
    cb = collections.Counter(wb)
    db = [kk for kk,n in cb.items() if n>1]
    if db: dup_b.append((k, db))
    if [x['key'] for x in ia] != [x['key'] for x in ib]:
        if sorted(x['key'] for x in ia) == sorted(x['key'] for x in ib):
            reordered.append(k)
        else:
            changed_keys.append((k, set(x['key'] for x in ia) ^ set(x['key'] for x in ib)))
print('parts reordered with same key multiset:', len(reordered))
print('parts with changed keys:', len(changed_keys))
for k, s in changed_keys[:10]: print('  ', k, list(s)[:4])
print('write parts with duplicate write keys at ba1c095:', len(dup_a), dup_a[:5])
print('at TO-53:', len(dup_b), dup_b[:5])
print('write items with title / without:', titled)
print('titles and their modes:', {t: sorted(m) for t,m in modes_by_title.items()})
# same length reorder
same_len = [k for k in reordered if len(a[k])==len(b[k])]
print('reordered same length:', len(same_len))
print('reordered parts by part id:', collections.Counter(k.split('|')[1] for k in reordered))
print('first reordered example:', reordered[0]); 
k=reordered[0]
for x,y in zip(a[k], b[k]): print('   ', x['i'], x['kind'], x.get('mode'), x.get('text','')[:20] if x.get('text') else '', '|', y['kind'], y.get('mode'), y.get('text','')[:20] if y.get('text') else '')
json.dump(reordered, open('/tmp/ivv52r2-tools/reordered.json','w'))
