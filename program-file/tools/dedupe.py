import re
order=['src/course/vocab.ts']+[f'src/course/vocab-{x}.ts' for x in ['ak1a','ak1b','ak2a','ak2b','ak3a','ak3b']]
pat=re.compile(r"^  (?:'([^']+)'|\"([^\"]+)\"|([^\s:'\"]+)):\s*(\{.*\}),?\s*$")
seen=set(); removed=0
for f in order:
    try: lines=open(f).read().split('\n')
    except FileNotFoundError: continue
    out=[]
    for ln in lines:
        m=pat.match(ln)
        if m:
            k=m.group(1) or m.group(2) or m.group(3)
            if k in seen: removed+=1; continue
            seen.add(k)
        out.append(ln)
    open(f,'w').write('\n'.join(out))
print('removed',removed)
