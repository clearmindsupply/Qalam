# TO-57 B and C.3: when a miss names the last letter, head beside d6b97e6.
# d6b97e6 names the last letter on every miss from the last-letter check, so "named on d6b97e6" is "refused by the
# check". For drop-last inks it comes from TO-56 IV&V's sweep rows (b7d97f6 = d6b97e6's code, the same ink and seeds as
# lastink.mjs's pad(); `last` marks the hint); for short-middle inks from B/base-<size>.jsonl. lastInk (ink over the last
# letter's place, as a share of the letter; the letter is named under 0.3) is in head files run with lastLetterFit.
# Usage: python3 sumB.py [size ...]
import json, sys, os
B = '/home/claude/qalam/program-file/reports/TO-57-data/B/'
IV = '/home/claude/qalam/program-file/verification/TO-56-ivv/sweep/'
def load(p):
    rows = []
    if not os.path.exists(p): return rows
    for l in open(p):
        try: r = json.loads(l)
        except Exception: continue
        if 'w' in r:
            for x in r['rows']:
                x['w'] = r['w']; x['l1'] = r.get('l1'); rows.append(x)
    return rows
def q(v):
    v = sorted(v); n = len(v)
    if not n: return 'none'
    return 'n %d: min %.2f, p05 %.2f, p25 %.2f, median %.2f, p75 %.2f, p95 %.2f, max %.2f' % (n, v[0], v[n//20], v[n//4], v[n//2], v[-1-n//4], v[-1-n//20], v[-1])
def bins(v):
    edges = [(0, 0.0005), (0.0005, 0.3), (0.3, 0.7), (0.7, 1.0001)]
    return ', '.join('%s to %s: %d' % (a if a else 0, round(b, 2), sum(1 for t in v if a <= t < b)) for a, b in edges)
def overlay(sz):
    # The head files were run on interim builds of the final rule (1368 and 912: bae48e8's; 390: 90afb08's). The two
    # later changes (90afb08, 77df5d1) only remove ways a stroke counts, so only an unnamed miss can change; every such ink
    # that could (refused by the check with the shorter word fitting at 0.99 or more; at 390, every unnamed short-middle
    # miss) was scored again on the final build: recheck-v7.txt, recheck-v8-<size>.txt. Their names replace the file's.
    o = {}
    files = [(B + 'recheck-v7.txt', True), (B + f'recheck-v8-{sz}.txt', False)]
    for f, sectioned in files:
        if not os.path.exists(f): continue
        cur = None
        for l in open(f):
            l = l.strip()
            if l.startswith('=='): cur = l.split()[1].split('x')[0]; continue
            if not l.startswith('['): continue
            if sectioned and cur != sz: continue
            w, kind, at, cut, k, sc, named = json.loads(l)[:7]
            o[(w, kind, at, cut, k)] = named
    return o
for sz in (sys.argv[1:] or ['1368', '390', '912']):
    h = load(B + f'head-{sz}.jsonl'); b = load(B + f'base-{sz}.jsonl')
    ov = overlay(sz)
    for x in h:
        key = (x['w'], x['kind'], x.get('at'), x.get('cut'), x['k'])
        if key in ov: x['named'] = ov[key]; x['rechecked'] = 1
    print(f'   (rechecked on the final build: {sum(1 for x in h if x.get("rechecked"))} inks)')
    if not h: print(f'== {sz}: no head file'); continue
    loads = sorted(x['l1'] for x in h if x['l1'] is not None)
    print(f'== {sz}: {len({x["w"] for x in h})} words on head (load {loads[0]} to {loads[-1]}); base short-middle file: {len({x["w"] for x in b})} words')
    xs = [x for x in h if x['kind'] == 'right']
    if xs:
        v = [x['lastInk'] for x in xs if x.get('lastInk') is not None]
        print(f'  complete words: {len(xs)} inks, accepted {sum(x["acc"] for x in xs)}, named {sum(x["named"] for x in xs)}; lastInk (never used: the check refuses none) {q(v)}; {bins(v)}')
    iv = {}
    for r in load(IV + f'head-{sz}.jsonl'):
        if r['kind'] == 'drop-last': iv[(r['w'], r['k'])] = r
    xs = [x for x in h if x['kind'] == 'drop-last' and (x['w'], x['k']) in iv]
    nb = [x for x in xs if iv[(x['w'], x['k'])].get('last')]
    lost = [(x['w'], x['k']) for x in nb if not x['named']]
    extra = [(x['w'], x['k']) for x in xs if x['named'] and not iv[(x['w'], x['k'])].get('last')]
    print(f'  drop-last: {len(xs)} inks, accepted base {sum(iv[(x["w"], x["k"])]["fin"] for x in xs)} head {sum(x["acc"] for x in xs)}, same score {sum(1 for x in xs if x["s"] == iv[(x["w"], x["k"])]["s"])}; refused by the check (named on d6b97e6) {len(nb)}, still named on head {len(nb) - len(lost)}; lost {len(lost)} {lost[:8]}; named on head only {len(extra)}')
    v = [x['lastInk'] for x in nb if x.get('lastInk') is not None]
    if v: print(f'    lastInk over those {len(nb)}: {q(v)}; {bins(v)}')
    xs = [x for x in h if x['kind'] == 'short-mid']
    bi = {(x['w'], x.get('at'), x.get('cut'), x['k']): x for x in b if x['kind'] == 'short-mid'}
    pairs = [(bi.get((x['w'], x.get('at'), x.get('cut'), x['k'])), x) for x in xs]
    pairs = [(y, x) for y, x in pairs if y]
    words = {x['w'] for x in xs}
    print(f'  short-middle: {len(xs)} inks on {len(words)} words (a middle د, ذ, ر, ز or و cut by 0.35 or 0.6 of its width, three sizes of ink); with a base row {len(pairs)}')
    if pairs:
        fired = [(y, x) for y, x in pairs if y['named']]
        still = [(x['w'], x['letter'], x['cut'], x['k']) for y, x in fired if x['named']]
        print(f'    accepted base {sum(y["acc"] for y, x in pairs)} head {sum(x["acc"] for y, x in pairs)}; refused by the check, so named, on d6b97e6: {len(fired)}; named on head: {sum(x["named"] for y, x in pairs)} ({len(still)} of them) {still}')
        byc = {}
        for y, x in fired: byc.setdefault(x['cut'], [0, 0]); byc[x['cut']][0] += 1; byc[x['cut']][1] += x['named']
        print(f'    by cut (refused, named on head): {byc}')
        v = [x['lastInk'] for y, x in fired if x.get('lastInk') is not None]
        if v: print(f'    lastInk over the {len(fired)} refused: {q(v)}; {bins(v)}')
    else:
        print(f'    named on head: {sum(x["named"] for x in xs)} {[(x["w"], x["letter"], x["cut"], x["k"]) for x in xs if x["named"]][:12]}')
