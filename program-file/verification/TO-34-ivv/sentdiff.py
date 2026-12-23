import sys, re
old_path, new_paths = sys.argv[1], sys.argv[2:]
def norm(t):
    t = re.sub(r'\*\*|`', '', t)
    t = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', t)
    t = re.sub(r'^\s*(?:[-*]|\d+\.)\s+', '', t, flags=re.M)
    t = re.sub(r'^#+\s*', '', t, flags=re.M)
    return re.sub(r'\s+', ' ', t).strip()
def sents(text):
    out=[]
    fenced=False; buf=[]
    for line in text.splitlines():
        if line.startswith('```'):
            fenced = not fenced; continue
        if fenced:
            if line.strip(): out.append(('CODE', re.sub(r'\s+',' ',line.strip())))
            continue
        if line.startswith('#'):
            out.append(('H', norm(line))); continue
        if not line.strip(): continue
        n = norm(line)
        for s in re.split(r'(?<=[.!?:;])\s+(?=[A-Z"“(`%])', n):
            if s: out.append(('S', s))
    return out
old = open(old_path, encoding='utf-8').read()
new = ' '.join(norm(open(p, encoding='utf-8').read()) for p in new_paths)
newraw = '\n'.join(open(p, encoding='utf-8').read() for p in new_paths)
miss = 0; total=0
for kind, s in sents(old):
    total += 1
    hay = newraw if kind=='CODE' else new
    if s.rstrip('.:;') not in hay:
        miss += 1
        print(f'[{kind}] {s}')
print(f'--- {total} old units, {miss} not verbatim in new files')
