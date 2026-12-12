"""IV&V TO-28: split-half check of the naming-rule search, and the out-of-scope wrong namings."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from recompute import key, name, short3, whole  # noqa: E402  (reuses IV&V's own implementation)

D = Path(sys.argv[1])
halves = [json.loads((D / f"measure-medium-{s}.json").read_text()) for s in (0, 1)]
pools = {"whole": whole, "short3": short3}


def search(R):
    best = None
    for s in range(60, 100):
        for m in range(0, 41):
            prec, cov = 1.0, 1.0
            for pool in pools.values():
                a_named, a_right = name(R, pool, s, m, False)
                b_named, _ = name(R, pool, s, m, True)
                tot = a_named + b_named
                prec = min(prec, a_right / tot if tot else 1)
                cov = min(cov, a_named / len(R))
            if prec >= 0.95 and (best is None or cov > best[2] or (cov == best[2] and m > best[1])):
                best = (s, m, cov, prec)
    return best


def evaluate(R, s, m):
    res = {}
    for pn, pool in pools.items():
        a_named, a_right = name(R, pool, s, m, False)
        b_named, _ = name(R, pool, s, m, True)
        res[pn] = dict(cov=round(100 * a_named / len(R), 1), inprec=round(100 * a_right / a_named, 1) if a_named else None,
                       oov_named=b_named, comb=round(100 * a_right / (a_named + b_named), 1) if a_named + b_named else None)
    return res


for i in (0, 1):
    fit, test = halves[i], halves[1 - i]
    b = search(fit)
    print(f"fit on half {i}: rule score>={b[0]} margin>={b[1]} (fit cov {b[2]:.3f} prec {b[3]:.3f}); on the other half:",
          evaluate(test, b[0], b[1]))
    print(f"  95/10 on half {1-i}:", evaluate(test, 95, 10))

# Which out-of-scope inks are wrongly named at 95/10?
R = halves[0] + halves[1]
for pn, pool in pools.items():
    for r in R:
        cands = [t for t in pool(r, True) if t != r["word"] and t in r["scores"]]
        rk = sorted(cands, key=lambda t: key(r["scores"][t]), reverse=True)
        if not rk:
            continue
        b0 = r["scores"][rk[0]][0]
        mg = b0 - r["scores"][rk[1]][0] if len(rk) > 1 else 100
        if b0 >= 95 and mg >= 10:
            print(f"  oov wrong naming [{pn}]: ink of {r['word']} named {rk[0]} ({b0}, margin {mg}); right word scored {r['scores'][r['word']][0]}")
