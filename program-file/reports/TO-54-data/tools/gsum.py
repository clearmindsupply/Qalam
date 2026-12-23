# Item G: first checks of a part graded before the gate was ready ("late", late models), Check to grade, and the
# opening times, per build and size. Usage: python3 gsum.py <dir>
import json, glob, os, statistics as st, sys
D = sys.argv[1]
for b in ('base', 'head'):
    for size in ('1368', '390'):
        fs = sorted(glob.glob(os.path.join(D, f'G-{b}-{size}-*.jsonl')))
        if not fs: continue
        pads = []; loads = []
        for f in fs:
            for l in open(f):
                e = json.loads(l)
                if e.get('kind') == 'pad': pads.append(e)
                if e.get('kind') == 'run': loads.append(e['u0']['load1'])
                if e.get('kind') == 'end': loads.append(e['u1']['load1'])
        first = [p for p in pads if p['first']]; later = [p for p in pads if not p['first']]
        late = lambda L: sum(1 for p in L if p['gate'] and p['gate']['outcome'] == 'late' and p['gate']['late'] == 'models')
        anylate = lambda L: sum(1 for p in L if p['gate'] and p['gate']['outcome'] == 'late')
        g = [p['checkToGradeMs'] for p in pads if p['checkToGradeMs'] is not None]
        om = [p['openMs'] for p in first if p.get('openMs') is not None]
        pm = [p['padMs'] for p in pads if p.get('padMs') is not None]
        pm1 = [p['padMs'] for p in first if p.get('padMs') is not None]
        print(f'{b} {size}: load {min(loads)}-{max(loads)}; pads {len(pads)}; first checks late for models {late(first)} of {len(first)} (late for any reason {anylate(first)}); later {late(later)} of {len(later)} ({anylate(later)}); Check to grade median {st.median(g):.0f} ms ({min(g)}-{max(g)}); route to Write it {st.median(om):.0f} ms median ({min(om)}-{max(om)}); Write it to pad {st.median(pm1):.0f} ms median on first items, {st.median(pm):.0f} on all; wrong {sum(1 for p in pads if "Try again" in (p["fb"] or ""))}')
