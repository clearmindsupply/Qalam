import re,sys,glob,json
order=['src/course/vocab.ts']+[f'src/course/vocab-{x}.ts' for x in ['ak1a','ak1b','ak2a','ak2b','ak3a','ak3b']]
pat=re.compile(r"^  (?:'([^']+)'|\"([^\"]+)\"|([^\s:'\"]+)):\s*(\{.*\}),?\s*$", re.M)
seen={}; dups=[]
for f in order:
    try: s=open(f).read()
    except FileNotFoundError: continue
    for m in pat.finditer(s):
        k=m.group(1) or m.group(2) or m.group(3); e=m.group(4)
        if k in seen: dups.append((k,seen[k][0],seen[k][1],f,e))
        else: seen[k]=(f,e)
for d in dups: print(f"{d[0]}\n  keep {d[1]}: {d[2]}\n  drop {d[3]}: {d[4]}")
print(len(dups),'duplicates')
