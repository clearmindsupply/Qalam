import json,sys,glob,collections,statistics as st
D='/home/claude/qalam/program-file/verification/TO-54-r2-ivv/'
def items(pat):
    out=[]
    for f in sorted(glob.glob(D+pat)):
        for l in open(f):
            r=json.loads(l)
            if r.get('kind')=='item': out.append(r)
    return out
def loads(it): 
    v=[r['at']['l1'] for r in it]+[r['end']['l1'] for r in it if 'end' in r]
    return (min(v),max(v)) if v else None
med=lambda v: int(st.median(v)) if v else None
for sz in ('1368','390'):
    for b in ('head','base'):
        it=items(f'M1-{b}-{sz}-k*.jsonl')
        S=[s for r in it for s in r['steps'] if s['type']=='wrongnext']
        if S:
            acc=sum(s['accepted'] for s in S); miss=[s for s in S if s['res']=='miss']
            took=sum(1 for s in miss if s.get('tookNext')); cut=sum(1 for s in miss if s.get('cutShort') and not s.get('tookNext'))
            none=sum(1 for s in S if s['res'] in ('none','left'))
            bk=collections.Counter((r['k'],bool(s.get('tookNext'))) for r in it for s in r['steps'] if s['type']=='wrongnext' and s['res']=='miss')
            tk=[s['missAfterNextLastUp'] for s in miss if s.get('tookNext') and s.get('missAfterNextLastUp') is not None]
            ntk=[s['missAfterNextLastUp'] for s in miss if not s.get('tookNext') and s.get('missAfterNextLastUp') is not None]
            aft=collections.Counter(s.get('afterSkip') for s in miss)
            aftms=[s['afterSkipMs'] for s in miss if s.get('afterSkipMs')]
            print(f'M1 {sz} {b}: n={len(S)} accepted={acc} missed={len(miss)} tookNext={took} cutShort={cut} unjudged={none} | took by k {sorted((k,c) for (k,t),c in bk.items() if t)} of {sorted(collections.Counter(r["k"] for r in it for s in r["steps"] if s["type"]=="wrongnext" and s["res"]=="miss").items())} | miss after next word last pen-up: took-next med {med(tk)} range {min(tk) if tk else None}-{max(tk) if tk else None}; clean med {med(ntk)} max {max(ntk) if ntk else None} | after Skip word: {dict(aft)} set after {med(aftms)} ms | load {loads(it)}')
        it=items(f'M4-{b}-{sz}-k*.jsonl')
        S=[s for r in it for s in r['steps'] if s['type']=='wrongrest']
        if S:
            mk=[s for s in S if s['res']=='miss']; ac=[s for s in S if s['res']=='right']
            t=[s['upToJudged'] for s in mk if s.get('upToJudged')]
            print(f'M4 {sz} {b}: n={len(S)} marked={len(mk)} accepted={len(ac)} {[ (s["wrote"],s["target"]) for s in ac]} other={len(S)-len(mk)-len(ac)} median {med(t)} ms; at ~pause {sum(1 for x in t if x<1700)}, at ~1.75 pause {sum(1 for x in t if x>=1700)} | load {loads(it)}')
        for p,P in (('s',700),('n',1200),('l',2000)):
            it=items(f'M5{p}-{b}-{sz}.jsonl')
            S=[s for r in it for s in r['steps'] if s['type']=='firstrest']
            if not S: continue
            ok=[s for s in S if s['res']=='right' and s.get('upToJudged')]
            t=[s['upToJudged'] for s in ok]
            longw=[s for s in ok if s['upToJudged']>1.4*P]
            dotted=sum(1 for s in longw if s.get('longer')); notes=sum(1 for s in longw if any('Waiting a little longer' in (x.get('text') or '') for x in s.get('notes',[])))
            shortdotted=sum(1 for s in ok if s['upToJudged']<=1.4*P and s.get('longer'))
            lw=[s['upToJudged'] for s in longw]
            print(f'M5{p} {sz} {b}: n={len(S)} set={len(ok)} median {med(t)} ms; longer waits {len(longw)} (median {med(lw)}), dotted {dotted}, bar note {notes}; dotted on a plain wait {shortdotted}; other={len(S)-len(ok)} {[ (s["target"],s["res"]) for s in S if s not in ok][:6]} | load {loads(it)}')
