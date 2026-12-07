import json, sys, glob, os
d = sys.argv[1]
for w in (390, 360):
    for t in ('chrome-host', 'chrome-ci', 'hs-host', 'hs-ci'):
        f = f'{d}/diag-{w}-{t}.json'
        if not os.path.exists(f): continue
        a = json.load(open(f))
        ua = a['ua'].split('Chrome/')[1].split(' ')[0]
        print(f'{w} {t:12s} {ua:14s} sub-face: {a.get("faces .write-head .ex-sub")} | why-face: {a.get("faces .slip-row.is-why .slip-body")}')
        for st in ('W1', 'W2', 'S'):
            s = a[st]
            g = lambda k: s.get(k, '-').split(' font')[0]
            print(f'   {st}: visible {s["VISIBLE"]:>4} scroll {float(s["SCROLL"]):>5.0f} | sub {g(".write-head .ex-sub")} | answer {g(".answer")} | pad {g(".pad")} | body {g(".write-body")} | bar {g(".checkbar")} | why {g(".slip-row.is-why .slip-body")}')
