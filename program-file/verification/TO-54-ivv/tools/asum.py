import json,sys,collections,re
# summarize chain/restchain runs: each word judged right, or missed (attributed by the slip's "Word N is")
files=sys.argv[1:]
pairs=collections.Counter(); rests=collections.Counter(); misses=[]; times=[]; within=0; loads=[]; byk=collections.Counter()
for f in files:
    for l in open(f):
        r=json.loads(l)
        if r.get('kind')!='item': continue
        loads.append(r['at']['l1'])
        for s in r['steps']:
            if s['type'] not in ('pair','rest'): continue
            slip=s.get('slip','') or ''
            m=re.search(r'Word (\d+) is (\S+)',slip)
            who=('word %s (%s)'%(m.group(1),m.group(2))) if m else ''
            (pairs if s['type']=='pair' else rests)[s['res']]+=1
            byk[(s['type'],r['k'],s['res'])]+=1
            if s['res']!='right':
                misses.append((f.split('/')[-1],r.get('n'),r['k'],s['type'],s['word'],s.get('next'),s['res'],who,' '.join(r['words'])[:60]))
            elif s['type']=='pair' and s.get('upToJudged') is not None:
                times.append(s['upToJudged'])
                if s.get('downToJudged') is not None and s['downToJudged']<=400: within+=1
times.sort()
print('pairs',dict(pairs),'rests',dict(rests))
print('by type,k,res',sorted(byk.items()))
if times: print('pair judged after next word first pen-up: median',times[len(times)//2],'max',times[-1],'n',len(times),'within 400 ms of its pen-down',within)
if loads: print('load',min(loads),max(loads))
for m in misses: print('  MISS',m)
