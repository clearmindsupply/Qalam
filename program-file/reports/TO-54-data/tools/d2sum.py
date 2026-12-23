import json,sys,statistics as st
rows=[]; d5=[]; d4=[]; rr=[]
for f in sys.argv[1:]:
    for l in open(f):
        e=json.loads(l)
        if e.get('kind')!='item': continue
        bad=False
        for s in e['steps']:
            if s['type']=='D2-right-then-next' and not bad: rows.append((e['k'],s))
            if s['type']=='D5-first': d5.append((e['k'],s))
            if s['type'] in ('right-rest',) and not bad: rr.append((e['k'],s))
            if s.get('miss') or s.get('judged')=='miss' or s['type']=='resync': bad=True
n=len(rows)
print('D2 n',n,'judged right',sum(1 for k,s in rows if s['judged']=='right'),'miss',sum(1 for k,s in rows if s['judged']=='miss'),'none',sum(1 for k,s in rows if s['judged']=='none'))
ok=[s for k,s in rows if s['judged']=='right']
if ok:
    a=[s['nextDownToJudged'] for s in ok]; b=[s['nextFirstUpToJudged'] for s in ok if s['nextFirstUpToJudged'] is not None]; c=[s['nextStrokeMs'] for s in ok if s['nextStrokeMs']]
    print(' next pen-down to judged: median',st.median(a),'min',min(a),'max',max(a),'<=400:',sum(1 for x in a if x<=400),'of',len(a))
    print(' next first pen-up to judged: median',st.median(b),'max',max(b))
    print(' first stroke of next word ms: median',st.median(c),'min',min(c),'max',max(c))
    nr=[s for s in ok if s.get('nextAtRest')]; print(' next word then checked at rest:',{x:sum(1 for s in nr if s['nextAtRest']==x) for x in ('right','miss','unchecked')})
for k in (0.7,1,1.3):
    sub=[s for kk,s in rows if kk==k]; print(' k',k,'n',len(sub),'right',sum(1 for s in sub if s['judged']=='right'))
bad=[(k,s) for k,s in rows if s['judged']!='right']
for k,s in bad: print('  not right:',k,s['word'],s['next'],s['judged'],s['nextDownToJudged'])
