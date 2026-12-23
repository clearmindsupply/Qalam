"""IV&V TO-28: compare IV&V's re-run (medium shard 1 of 2) with the seat's raw records and the memo."""
import json
import statistics
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from recompute import false_accepts, lesson_scope, name, quant, short3, top1, wilson, whole  # noqa: E402

SEAT = Path(sys.argv[1])
MINE = Path(sys.argv[2])

seat = {(r["word"], r["lesson"]): r for r in json.loads((SEAT / "measure-medium-0.json").read_text())}
mine = json.loads((MINE / "measure-medium-0.json").read_text())
print("inks: seat", len(seat), "IV&V", len(mine))

diff_scores = diff_other = 0
for r in mine:
    s = seat[(r["word"], r["lesson"])]
    a = {k: v[:4] for k, v in r["scores"].items()}
    b = {k: v[:4] for k, v in s["scores"].items()}
    if a != b:
        diff_scores += 1
    for k in ("lessonOrder", "moduleTop", "courseTop", "random", "inkDots", "points", "strokes", "drawFs", "shape"):
        if r[k] != s[k]:
            diff_other += 1
            print("differs:", r["word"], k)
            break
print("inks whose scorer rows (score, precision, recall, dotsOk) differ from the seat's:", diff_scores)
print("inks whose ink or prefilter fields differ:", diff_other)

ns = json.loads((SEAT / "next-medium-0.json").read_text())
nm = json.loads((MINE / "next-medium-0.json").read_text())
same_next = all({k: v[:4] for k, v in a["scores"].items()} == {k: v[:4] for k, v in b["scores"].items()} for a, b in zip(ns, nm))
print("next-set records identical (excluding ms):", same_next, len(ns), len(nm))

ms = json.loads((SEAT / "models.json").read_text())
mm = json.loads((MINE / "models.json").read_text())
print("word models identical:", ms["models"] == mm["models"], "gaps identical:", ms["gaps"] == mm["gaps"],
      "skeletonFs identical:", ms["skeletonFs"] == mm["skeletonFs"])

# Aggregates of the 72-ink re-run, to set against the memo's 144-ink medium numbers.
n = len(mine)
t1, m = top1(mine, lesson_scope)
pairs, passing, inks_any = false_accepts(mine, lesson_scope)
a = name(mine, short3, 95, 10, False)
b = name(mine, short3, 95, 10, True)
aw = name(mine, whole, 95, 10, False)
print(f"re-run lesson top-1 {t1}/{n} = {100*t1/n:.1f}% wilson {tuple(round(x) for x in wilson(t1, n))} (memo 100%)")
print(f"re-run lesson margin p5 {quant(m, .05):.1f} p25 {quant(m, .25):.1f} median {quant(m, .5):.1f} (memo 4 / 11 / 26)")
print(f"re-run lesson false-accept pairs {passing}/{pairs} = {100*passing/pairs:.2f}% (memo 3.2%); inks with any {100*inks_any/n:.1f}% (memo 56.3%)")
print(f"re-run 95/10 shortlist 3: coverage {100*a[0]/n:.1f}% (memo 88.2%), right {a[1]}/{a[0]}, oov named {b[0]}/{n} = {100*b[0]/n:.1f}% (memo 2.1%)")
print(f"re-run 95/10 whole lesson: coverage {100*aw[0]/n:.1f}% (memo 76.4%)")

# Timing on this host now: one word against its whole lesson, from the per-call ms the harness records.
walls = []
for r in mine:
    walls.append(sum(r["scores"][t][4] for t in r["lessonOrder"] if t in r["scores"]))
per = [v[4] for r in mine for v in r["scores"].values()]
print(f"re-run per scorer call median {statistics.median(per):.1f} ms; sum over a whole lesson median {statistics.median(walls):.0f} ms, min {min(walls):.0f} ms (kill line 250 ms)")
