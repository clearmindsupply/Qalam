"""IV&V TO-28 r3: IV&V's reduced re-run of split.spike (medium, first 18 sampled inks, first 8 set words)
against the seat's split-medium.json, row for row, then the reduced sample's own shares."""
import json
import sys

seat = json.load(open(sys.argv[1]))
mine = json.load(open(sys.argv[2]))
ink_rows = [r for r in mine if r["group"] != "set"]
set_rows = [r for r in mine if r["group"] == "set"]
seat_ink = [r for r in seat if r["group"] != "set"][: len(ink_rows)]
seat_set = [r for r in seat if r["group"] == "set"][: len(set_rows)]
same = sum(a == b for a, b in zip(ink_rows, seat_ink)) + sum(a == b for a, b in zip(set_rows, seat_set))
print(f"rows: IV&V {len(mine)} ({len(ink_rows)} ink rows, {len(set_rows)} set rows); identical to the seat's: {same}")


def shape(r):
    p, q = r[1], r[2]
    return 100 * ((2 * p * q / (p + q)) ** 0.75) if p + q > 0 else 0.0


def diff(r, g):
    return max(shape(v) for v in r["as"][g].values()) - max(shape(v) for v in r["a"].values())


for g in ("0.3", "0.6", "1"):
    out = []
    for grp, join in (("whole", False), ("set", False), ("cut", True), ("wrong", False)):
        rs = [r for r in mine if r["group"] == grp]
        k = sum((diff(r, g) >= 8) == join for r in rs)
        out.append(f"{grp} {'joins' if join else 'splits'} {k}/{len(rs)}")
    print(f"gap {g}, margin 8: " + "; ".join(out))
