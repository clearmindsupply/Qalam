import json,glob,statistics as st
D='/home/claude/qalam/program-file/reports/TO-51-data/'
def load(pat):
    out=[]
    for f in sorted(glob.glob(D+pat)):
        for l in open(f): out.append((f.split('/')[-1],json.loads(l)))
    return out
res={}
for size in ('1368','390'):
    # D3
    pads=[e for f,e in load(f'M-{size}-D3*.jsonl') if e['kind']=='pad']
    if size=='1368':
        # drop the second, contaminated D3b run (after its second 'run' line)
        pads=[]; 
        for f in sorted(glob.glob(D+f'M-{size}-D3*.jsonl')):
            runs=0
            for l in open(f):
                e=json.loads(l)
                if e['kind']=='run': runs+=1
                if e['kind']=='pad' and runs==1: pads.append(e)
    g=[p['checkToGradeMs'] for p in pads if p['checkToGradeMs'] is not None]
    first=[p for p in pads if p['first']]; later=[p for p in pads if not p['first']]
    late=lambda L:sum(1 for p in L if p['gate'] and p['gate']['outcome']=='late')
    res[size+' D3']=dict(n=len(pads),median=st.median(g),min=min(g),max=max(g),first_n=len(first),first_late=late(first),later_n=len(later),later_late=late(later),wrong=sum(1 for p in pads if 'Try again' in (p['fb'] or '')), firstOpenMs=[p['sinceOpenMs'] for p in first])
    # D5 by pause
    for pause in ('Short','Normal','Long'):
        v=[];ext=0;n=0;miss=0
        for f,e in load(f'M-{size}-*.jsonl'):
            if e.get('kind')=='run': cur=e.get('pause')
            if e.get('kind')=='item' and cur==pause:
                for s in e['steps']:
                    if s['type']=='D5-first':
                        n+=1
                        if s['upToSet'] is not None: v.append(s['upToSet'])
                        elif s['miss']: miss+=1
        if v:
            base={'Short':700,'Normal':1200,'Long':2000}[pause]
            res[f'{size} D5 {pause}']=dict(n=n,checked=len(v),median=st.median(v),min=min(v),max=max(v),longer=sum(1 for x in v if x>base*1.3),longerMedian=st.median([x for x in v if x>base*1.3]) if any(x>base*1.3 for x in v) else None,missed=miss)
    # D4
    d4=[s for f,e in load(f'M-{size}-D4*.jsonl') if e.get('kind')=='item' for s in e['steps'] if s['type']=='D4-wrong-rest']
    v=[s['upToMiss'] for s in d4 if s['upToMiss'] is not None]
    res[size+' D4']=dict(n=len(d4),missed=len(v),accepted=sum(1 for s in d4 if s['accepted']),median=st.median(v),min=min(v),max=max(v),at1206=sum(1 for x in v if x<1500),at2100=sum(1 for x in v if x>=1500))
print(json.dumps(res,indent=1,ensure_ascii=False))
json.dump(res,open(D+'M-summary-D3-D4-D5.json','w'),indent=1,ensure_ascii=False)
