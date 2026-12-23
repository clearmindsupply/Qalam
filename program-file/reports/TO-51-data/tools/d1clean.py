import json,sys
rows=[]
for f in sys.argv[1:]:
    for l in open(f):
        e=json.loads(l)
        if e.get('kind')!='item': continue
        merged=False
        for s in e['steps']:
            if s['type'].startswith('D1-wrong'):
                valid = (not merged) and (s['miss'] or s['accepted'])
                if valid: rows.append((f.split('/')[-1],e['n'],e['k'],s))
                if s.get('split')=='took next word': merged=True
            elif s.get('miss'): merged=True
from collections import defaultdict
by=defaultdict(lambda:[0,0,0,0])
for r in rows:
    k=r[2]; s=r[3]; by[k][0]+=1; by[k][1]+= s['accepted']; by[k][2]+= s['split']=='took next word'; by[k][3]+= s['split']=='cut short'
print('n',len(rows),'accepted',sum(r[3]['accepted'] for r in rows),'took next',sum(r[3]['split']=='took next word' for r in rows),'cut short',sum(r[3]['split']=='cut short' for r in rows))
for k,v in sorted(by.items()): print(' k',k,'n',v[0],'accepted',v[1],'took next',v[2],'cut short',v[3])
import statistics as st
clean=[r[3] for r in rows if r[3]['split']=='clean' and r[3]['nextUpToMiss'] is not None]
if clean: print('clean: next first pen-up to miss median',st.median([s['nextUpToMiss'] for s in clean]),'max',max(s['nextUpToMiss'] for s in clean),'next pen-down to miss median',st.median([s['nextDownToMiss'] for s in clean]),'range',min(s['nextDownToMiss'] for s in clean),max(s['nextDownToMiss'] for s in clean))
tk=[r[3] for r in rows if r[3]['split']=='took next word' and r[3]['nextDownToMiss'] is not None]
if tk: print('took next: next pen-down to miss median',st.median([s['nextDownToMiss'] for s in tk]),'range',min(s['nextDownToMiss'] for s in tk),max(s['nextDownToMiss'] for s in tk))
print('next word after Skip word:', {x:sum(1 for r in rows if r[3].get('nextAfterSkip')==x) for x in ('right','miss','unchecked','n/a')}, 'auto-checked after Skip word', sum(1 for r in rows if r[3].get('nextAutoChecked')), 'of', sum(1 for r in rows if 'nextAutoChecked' in r[3]))
for r in rows:
    s=r[3]
    if s['split']!='clean': print('  ',r[0],r[1],r[2],s['target'],'wrote',s['wrote'],'next',s['next'],s['split'],s['cue'],s['wrongInk'],s['nextInkRight'])
