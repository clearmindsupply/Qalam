import re, sys
css = open(sys.argv[1]).read()
# strip comments
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
# keyframes: name -> first frame body
kf = {}
for m in re.finditer(r'@keyframes\s+([\w-]+)\s*\{', css):
    name = m.group(1); i = m.end(); depth = 1; j = i
    while depth:
        if css[j] == '{': depth += 1
        elif css[j] == '}': depth -= 1
        j += 1
    body = css[i:j-1]
    fm = re.search(r'(?:^|\})\s*(from|0%)[^{]*\{([^}]*)\}', body)
    kf[name] = fm.group(2).strip().replace('\n', ' ') if fm else '(no from frame)'
# animation declarations with selectors
rows = []
for m in re.finditer(r'([^{}]+)\{([^{}]*)\}', css):
    sel = ' '.join(m.group(1).split())
    for d in re.finditer(r'animation\s*:\s*([^;]+);', m.group(2)):
        for part in re.split(r',(?![^(]*\))', d.group(1)):
            p = ' '.join(part.split())
            times = re.findall(r'(?<![\w-])(?:calc\([^)]*\)|[\d.]+m?s)', p)
            fill = 'both' if ' both' in ' ' + p else 'backwards' if 'backwards' in p else 'forwards' if 'forwards' in p else 'none'
            name = next((t for t in p.split() if t in kf), None)
            if len(times) >= 2 and name:
                rows.append((sel[-70:], name, times[1], fill, kf[name][:110]))
for r in rows:
    if r[3] in ('both', 'backwards'):
        print(' | '.join(r))
