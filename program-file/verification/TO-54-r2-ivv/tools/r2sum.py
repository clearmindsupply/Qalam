# IV&V TO-54 r2 summaries: python3 -I r2sum.py <F1|F2|C1|C2|bar|M1|G> 
import json,sys,glob,collections,re,statistics as st,os
D='/home/claude/qalam/program-file/verification/TO-54-r2-ivv/'
R1='/home/claude/qalam/program-file/verification/TO-54-ivv/'
def recs(f):
    return [json.loads(l) for l in open(f) if l.strip()]
def items(f): return [r for r in recs(f) if r.get('kind')=='item']
def ld(it):
    v=[r['at']['l1'] for r in it]+[r['end']['l1'] for r in it if 'end' in r]
    return f'{min(v):.1f}-{max(v):.1f}' if v else '-'
med=lambda v: int(st.median(v)) if v else None
what=sys.argv[1]
if what=='F1':
    for f in sorted(glob.glob(D+'F1/*.jsonl')):
        it=items(f); ended=any(r.get('kind')=='end' for r in recs(f))
        s='; '.join(f"{x['type']} {x['word']}{('>'+x['next']) if x.get('next') else ''} {x['res']}"+(f" [{x.get('slip','')[:70]}]" if x['res']!='right' else '') for r in it for x in r['steps'])
        print(os.path.basename(f), 'end' if ended else 'OPEN', '| n',[r['n'] for r in it],'k',[r['k'] for r in it],'| load',ld(it),'|',s)
elif what in ('F2','C2'):
    for f in sorted(glob.glob(D+what+'/*.jsonl')):
        it=items(f); ended=any(r.get('kind')=='end' for r in recs(f))
        print(os.path.basename(f),'end' if ended else 'OPEN','load',ld(it))
        for r in it:
            for x in r['steps']:
                if x['type']!='wrongnext': continue
                p=x.get('post',{})
                pens=x.get('pens',[])
                # largest gap in event time between an up and the next down, and wrong word's last up to next word's first down
                gaps=[pens[i+1][2]-pens[i][2] for i in range(len(pens)-1) if pens[i][0]=='u' and pens[i+1][0]=='d']
                print(f"   n{r['n']} k{r['k']} {x['target']}<-{x['wrong']} next {x['next']}: {x['res']} cut={x.get('cutShort')} took={x.get('tookNext')} mAWU={x.get('missAfterWrongUp')} mANextDown={x.get('missAfterNextDown')} triesAtMiss={p.get('triesAtMiss')} tries={p.get('tries')} retrySpent={p.get('retrySpent')} skip={x.get('skipped')} afterSkip={x.get('afterSkip')} maxGap={max(gaps) if gaps else None} slip={(p.get('slip') or '')[:90]!r}")
elif what=='C1':
    for f in sorted(glob.glob(D+'C1/*.jsonl')):
        it=items(f); ended=any(r.get('kind')=='end' for r in recs(f))
        c=collections.Counter()
        rows=[]
        for r in it:
            for x in r['steps']:
                if x.get('noroom'): c['noroom']+=1; continue
                held = x.get('wroteNext') and x.get('type')!='wrongskip' and x.get('cue') and x['cue']['l'] > x['wrongInk']['l'] - 5
                x['held']=bool(held) or bool(x.get('cutShort'))
                key=('held' if x['held'] else 'merged/none', x.get('res'),'cut' if x.get('cutShort') else '', x.get('afterSkip'))
                c[key]+=1
                rows.append(f"   n{r['n']} k{r['k']} held={x['held']} cue={x.get('cue')} wrongInk={x.get('wrongInk')} {x['target']}<-{x['wrong']} wroteNext {x.get('wroteNext')}({x.get('nextStrokes')}): {x.get('res')} cut={x.get('cutShort')} skip={x.get('skipped')} afterSkip={x.get('afterSkip')} in {x.get('afterSkipCheckedMs')} {x.get('afterSkipSlip','')[:80]!r}")
        print(os.path.basename(f),'end' if ended else 'OPEN','load',ld(it),dict(c))
        if '-v' in sys.argv: print('\n'.join(rows))
elif what=='bar':
    pat=sys.argv[2] if len(sys.argv)>2 else 'bar/*.jsonl'
    tot=collections.Counter()
    for f in sorted(glob.glob(D+pat)):
        it=items(f); ended=any(r.get('kind')=='end' for r in recs(f))
        pairs=collections.Counter(); rests=collections.Counter(); misses=[]
        for r in it:
            for x in r['steps']:
                if x['type'] not in ('pair','rest'): continue
                (pairs if x['type']=='pair' else rests)[x['res']]+=1
                if x['res']!='right':
                    m=re.search(r'Word (\d+) is (\S+)',x.get('slip','') or '')
                    misses.append((r['n'],r['k'],x['type'],x['word'],x.get('next'),x['res'],m.group(2) if m else '',(x.get('slip') or '')[:90],r['route']))
        tot['pairs']+=sum(pairs.values()); tot['pairsright']+=pairs['right']; tot['rests']+=sum(rests.values()); tot['restsright']+=rests['right']
        print(os.path.basename(f),'end' if ended else 'OPEN','items',len(it),'pairs',dict(pairs),'rests',dict(rests),'load',ld(it))
        for m in misses: print('   MISS',m)
    print('TOTAL',dict(tot))
elif what=='M1':
    def m1(files,label):
        it=[r for f in files for r in items(f)]
        S=[(r,s) for r in it for s in r['steps'] if s['type']=='wrongnext']
        if not S: return
        miss=[(r,s) for r,s in S if s['res']=='miss']
        took=[(r,s) for r,s in miss if s.get('tookNext')]; cut=[(r,s) for r,s in miss if s.get('cutShort') and not s.get('tookNext')]
        acc=sum(1 for r,s in S if s['accepted']); none=sum(1 for r,s in S if s['res'] in ('none','left'))
        aft=collections.Counter(s.get('afterSkip') for r,s in miss)
        byk=collections.Counter(r['k'] for r,s in took)
        print(f"{label}: n={len(S)} missed={len(miss)} took={len(took)} cutShort={len(cut)} accepted={acc} unjudged={none} took by k {dict(sorted(byk.items()))} afterSkip {dict(aft)} load {ld(it)}")
        for r,s in took: print(f"     took: n{r['n']} k{r['k']} {s['target']}<-{s['wrong']} next {s['next']}")
        for r,s in miss:
            if s.get('afterSkip') in ('miss',None) or s.get('post',{}).get('retrySpent'): print(f"     afterSkip {s.get('afterSkip')}: n{r['n']} k{r['k']} {s['target']}<-{s['wrong']} next {s['next']} retrySpent={s.get('post',{}).get('retrySpent')} skipped={s.get('skipped')}")
    for sz in ('1368','390'):
        m1(sorted(glob.glob(R1+f'M1-base-{sz}-k*.jsonl')),f'{sz} 580cb56 (r1)')
        m1(sorted(glob.glob(R1+f'M1-head-{sz}-k*.jsonl')),f'{sz} 87c496b (r1)')
        m1(sorted(glob.glob(D+f'M1/M1-head-{sz}-k*.jsonl')),f'{sz} 0d4c532 (r2)')
