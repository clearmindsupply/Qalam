import json,glob,statistics as st
D='/home/claude/qalam/program-file/verification/TO-54-r2-ivv/'
med=lambda v: int(st.median(v)) if v else None
for sz in ('1368','390'):
    for b in ('base','head'):
        parts=[]
        for f in sorted(glob.glob(D+f'G-{b}-{sz}-*.jsonl')):
            for l in open(f):
                r=json.loads(l)
                if r.get('kind')=='part': parts.append(r)
        if not parts: continue
        first=[p['pads'][0] for p in parts if p['pads'] and 'gate' in p['pads'][0]]
        later=[x for p in parts for x in p['pads'][1:] if 'gate' in x]
        fb=sum(1 for x in first if x['beforeReady']); lb=sum(1 for x in later if x['beforeReady'])
        nog=sum(1 for x in first+later if not x.get('gate'))
        opens=[p['openMs'] for p in parts if p.get('openMs') is not None]
        padms=[p['pads'][0]['padMs'] for p in parts if p['pads'] and p['pads'][0].get('padMs') is not None]
        cg=[x['checkToGradeMs'] for x in first+later if x.get('checkToGradeMs')]
        right=sum(1 for x in first+later if x.get('right'))
        firstAt=[x['sinceOpenMs'] for x in first]
        ld=[p['at']['l1'] for p in parts]+[p['end']['l1'] for p in parts if 'end' in p]
        print(f'G {sz} {b}: parts {len(parts)}; first checks before ready {fb} of {len(first)}; later {lb} of {len(later)}; no gate entry {nog}; right {right} of {len(first)+len(later)}; check to grade median {med(cg)} ms; route to first Write it median {med(opens)} ({min(opens)} to {max(opens)}) ms; Write it to pad (first item) median {med(padms)} ms; first check at {med(firstAt)} ms after opening; load {min(ld)} to {max(ld)}')
