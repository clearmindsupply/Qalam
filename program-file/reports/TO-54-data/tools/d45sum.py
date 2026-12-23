import json,sys,statistics as st
for f in sys.argv[1:]:
    d4=[];d5=[]
    for l in open(f):
        e=json.loads(l)
        if e.get('kind')=='run': pause=e['pause']
        if e.get('kind')!='item': continue
        for s in e['steps']:
            if s['type']=='D4-wrong-rest': d4.append((e['k'],s))
            if s['type']=='D5-first': d5.append((e['k'],s))
    name=f.split('/')[-1]
    if d4:
        v=[s['upToMiss'] for k,s in d4 if s['upToMiss'] is not None]
        print(name,'D4 n',len(d4),'missed',len(v),'accepted',sum(1 for k,s in d4 if s['accepted']),'neither',sum(1 for k,s in d4 if not s['accepted'] and s['upToMiss'] is None), 'pen-up to miss median',st.median(v) if v else None,'min',min(v) if v else None,'max',max(v) if v else None)
        for k,s in d4:
            if s['accepted'] or s['upToMiss'] is None: print('   ',k,s['target'],'wrote',s['wrote'],'accepted' if s['accepted'] else 'no mark')
    if d5:
        v=[s['upToSet'] for k,s in d5 if s['upToSet'] is not None]
        print(name,pause,'D5 n',len(d5),'set',len(v),'missed',sum(1 for k,s in d5 if s['miss']),'none',sum(1 for k,s in d5 if s['upToSet'] is None and not s['miss']),'pen-up to check median',st.median(v) if v else None,'min',min(v) if v else None,'max',max(v) if v else None)
        long=[(k,s['word'],s['upToSet']) for k,s in d5 if s['upToSet'] and s['upToSet']>{'Short':900,'Normal':1400,'Long':2200}[pause]]
        if long: print('    longer waits:',long)
