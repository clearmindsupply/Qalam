import json,sys,glob,collections,re
# the cold run's D2 pairs per size, and how my runs judged the first word of each such pair
cold={}
for sz,f in (('390','M-390-D2a.jsonl'),('1368','M-1368-D2a.jsonl')):
    s=set()
    for l in open('/home/claude/qalam/program-file/reports/TO-51-data/'+f):
        r=json.loads(l)
        if r.get('kind')=='item':
            for st in r['steps']:
                if st['type'].startswith('D2'): s.add((st['word'],st['next']))
    cold[sz]=s
build=sys.argv[1]
for sz in ('390','1368'):
    res=collections.defaultdict(list)
    for f in sorted(glob.glob(f'/home/claude/qalam/program-file/verification/TO-54-r2-ivv/bar/A-{build}-{sz}-D2-k*.jsonl')):
        for l in open(f):
            r=json.loads(l)
            if r.get('kind')!='item': continue
            for st in r['steps']:
                if st['type']=='pair' and (st['word'],st['next']) in cold[sz]:
                    res[(st['word'],st['next'])].append((r['k'],st['res']))
    n=sum(len(v) for v in res.values()); ok=sum(1 for v in res.values() for k,x in v if x=='right')
    ks=collections.Counter((k,x) for v in res.values() for k,x in v)
    print(build,sz,'cold D2 pairs',len(cold[sz]),'seen',len(res),'samples',n,'right',ok, dict(ks))
    missing=cold[sz]-set(res); 
    if missing: print('  not reached:',sorted(missing))
    for p,v in res.items():
        if any(x!='right' for k,x in v): print('  MISS',p,v)
