# TO-57 B: the last-letter naming rule's measure (lastInk: ink over the last letter's place, as a share of the letter)
# for complete words, drop-last inks and short-middle inks, and how many misses name the last letter, head beside base.
# A miss "from the check" is one where the ink fits the word without its last letter better (by 0.05 for a shorter word
# of one letter) and has its dots; head names the letter only then and only when lastInk < 0.3.
# Usage: python3 sumB.py [size ...]    reads B/head-<size>.jsonl, B/head-<size>-right.jsonl, B/base-<size>.jsonl
import json, sys, os
B = '/home/claude/qalam/program-file/reports/TO-57-data/B/'
def load(f):
    rows = []
    if not os.path.exists(B + f): return rows
    for l in open(B + f):
        r = json.loads(l)
        if 'w' in r:
            for x in r['rows']:
                x['w'] = r['w']; x['l1'] = r.get('l1'); rows.append(x)
    return rows
def q(v):
    v = sorted(v); n = len(v)
    if not n: return 'n 0'
    return 'n %d: min %.2f, p05 %.2f, p25 %.2f, median %.2f, p75 %.2f, p95 %.2f, max %.2f' % (n, v[0], v[n//20], v[n//4], v[n//2], v[-1-n//4], v[-1-n//20], v[-1])
def fired(x):
    n1 = len([c for c in x['w'] if not '\u064b' <= c <= '\u0652']) - 1
    return x.get('fit') is not None and x['fit'] > x['own'] + (0.05 if n1 == 1 else 0) and x['sdots'] == 1 and x['s'] < 60
def hist(v):
    bins = [0, 0.001, 0.1, 0.2, 0.3, 0.5, 0.7, 0.9, 1.0001]
    out = []
    for a, b in zip(bins, bins[1:]): out.append('%s-%s:%d' % (a, round(b, 2), sum(1 for t in v if a <= t < b)))
    return ' '.join(out)
for sz in (sys.argv[1:] or ['1368', '390', '912']):
    h = load(f'head-{sz}.jsonl') + load(f'head-{sz}-right.jsonl'); b = load(f'base-{sz}.jsonl')
    if not h: continue
    words = len({x['w'] for x in h}); loads = sorted(x['l1'] for x in h if x['l1'] is not None)
    print(f'== {sz}: {words} words on head, load {loads[0]} to {loads[-1]}')
    for kind in ['right', 'drop-last', 'short-mid']:
        xs = [x for x in h if x['kind'] == kind]
        if not xs: continue
        f = [x for x in xs if fired(x)]
        print(f'  {kind}: {len(xs)} inks, accepted {sum(x["acc"] for x in xs)}, refused by the last-letter check {len(f)}, named on head {sum(x["named"] for x in xs)}')
        v = [x['lastInk'] for x in xs if x.get('lastInk') is not None]
        print(f'    lastInk, all inks: {q(v)}')
        print(f'      bins {hist(v)}')
        v = [x['lastInk'] for x in f if x.get('lastInk') is not None]
        print(f'    lastInk, refused by the check: {q(v)}')
        print(f'      bins {hist(v)}')
        if kind == 'drop-last':
            nn = [x for x in f if not x['named']]
            print(f'    refused by the check and not named on head: {len(nn)} {[(x["w"], x["k"], x["lastInk"]) for x in nn][:10]}')
        if kind == 'short-mid':
            nm = [x for x in xs if x['named']]
            print(f'    named on head: {len(nm)} {[(x["w"], x["letter"], x["cut"], x["k"], x["lastInk"]) for x in nm][:12]}')
    if b:
        bi = {(x['w'], x['kind'], x.get('at'), x.get('cut'), x['k']): x for x in b}
        for kind in ['drop-last', 'short-mid']:
            hs = [x for x in h if x['kind'] == kind]
            pairs = [(bi.get((x['w'], x['kind'], x.get('at'), x.get('cut'), x['k'])), x) for x in hs]
            pairs = [(y, x) for y, x in pairs if y]
            if not pairs: continue
            lost = [(x['w'], x['k']) for y, x in pairs if y['named'] and not x['named']]
            print(f'  {kind} on both builds: {len(pairs)} inks; named on base {sum(y["named"] for y, x in pairs)}, on head {sum(x["named"] for y, x in pairs)}; named on base, not on head: {len(lost)} {lost[:10]}; accepted base {sum(y["acc"] for y, x in pairs)}, head {sum(x["acc"] for y, x in pairs)}')
