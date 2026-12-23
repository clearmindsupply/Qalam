"""IV&V TO-28 r3: recompute the R-75 split table from split-<level>.json with IV&V's own code."""
import json
import sys

D = sys.argv[1]
MARGINS = [3, 8, 10]


def shape(r):
    p, q = r[1], r[2]
    return 100 * ((2 * p * q / (p + q)) ** 0.75) if p + q > 0 else 0.0


def capped(r):
    return r[0]


def diffs(recs, gap, f):
    out = []
    for r in recs:
        a = max(f(v) for v in r["a"].values())
        b = max(f(v) for v in r["as"][gap].values())
        out.append(b - a)
    return out


def share(ds, m, join):
    k = sum(1 for d in ds if (d >= m) == join)
    return 100 * k / len(ds), len(ds)


for lv in ("medium", "heavy"):
    R = json.load(open(f"{D}/split-{lv}.json"))
    groups = {
        "whole": [r for r in R if r["group"] == "whole"],
        "counted short": [r for r in R if r["group"] == "whole" and r["short"]],
        "sets": [r for r in R if r["group"] == "set"],
        "shorter alt": [r for r in R if r["group"] == "set" and r["shorter"]],
        "cut": [r for r in R if r["group"] == "cut"],
        "wrong": [r for r in R if r["group"] == "wrong"],
    }
    print(lv, {k: len(v) for k, v in groups.items()})
    for gap in ("0.3", "0.6", "1"):
        for m in MARGINS:
            cells = []
            for name, recs in groups.items():
                if not recs:
                    continue
                ds = diffs(recs, gap, shape)
                join = name == "cut"
                pc, n = share(ds, m, join)
                cells.append(f"{name} {'joins' if join else 'splits'} {pc:.1f}%")
            print(f"  shape gap {gap} margin {m}: " + "; ".join(cells))
    for gap in ("0.3", "0.6", "1"):
        cut = diffs(groups["cut"], gap, capped)
        wrong = diffs(groups["wrong"], gap, capped)
        print(f"  capped score gap {gap} margin 8: cut joins {share(cut, 8, True)[0]:.1f}%, wrong splits {share(wrong, 8, False)[0]:.1f}%; margin 3 cut joins {share(cut, 3, True)[0]:.1f}%")
    # Probe M rows from the sets group
    for r in groups["sets"]:
        if r["word"] == "ما":
            print("  ما set", r["targets"], [round(x, 1) for x in (max(shape(v) for v in r["as"][g].values()) - max(shape(v) for v in r["a"].values()) for g in ("0.3", "0.6", "1"))])
