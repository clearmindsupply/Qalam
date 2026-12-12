"""IV&V TO-28: independent recomputation of headline statistics from the seat's raw records.

Reads measure-*.json, next-*.json, timing.json from a directory given on the command line.
Implements ranking, top-1, false accepts and the naming rule from the memo's text, not by
importing the seat's analyze.ts.
"""
import json
import math
import statistics
import sys
from pathlib import Path

D = Path(sys.argv[1]) if len(sys.argv) > 1 else None
LEVELS = ["light", "medium", "heavy"]
PASS = 60


def load(level):
    recs = []
    for s in (0, 1):
        p = D / f"measure-{level}-{s}.json"
        if p.exists():
            recs += json.loads(p.read_text())
    return recs


def f1(row):
    p, r = row[1], row[2]
    return 2 * p * r / (p + r) if p + r > 0 else 0.0


def key(row):
    return row[0] + f1(row) / 100


def wilson(k, n):
    z = 1.96
    p = k / n
    den = 1 + z * z / n
    c = (p + z * z / (2 * n)) / den
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return 100 * (c - h), 100 * (c + h)


def quant(xs, q):
    s = sorted(xs)
    i = (len(s) - 1) * q
    lo, hi = math.floor(i), math.ceil(i)
    return s[lo] + (s[hi] - s[lo]) * (i - lo)


def lesson_scope(r):
    return r["lessonOrder"]  # every lesson word, prefilter order


def top1(recs, scope_of, require_self=False):
    ok = 0
    margins = []
    for r in recs:
        sc = scope_of(r)
        selfrow = r["scores"][r["word"]]
        wrong = [r["scores"][t] for t in sc if t != r["word"] and t in r["scores"]]
        beat = sum(1 for w in wrong if key(w) >= key(selfrow))
        if (not require_self or r["word"] in sc) and beat == 0:
            ok += 1
        best_wrong = max(wrong, key=key) if wrong else None
        margins.append(selfrow[0] - best_wrong[0] if best_wrong else 100)
    return ok, margins


def false_accepts(recs, scope_of):
    pairs = passing = inks_any = 0
    for r in recs:
        any_ = False
        for t in scope_of(r):
            if t == r["word"] or t not in r["scores"]:
                continue
            pairs += 1
            if r["scores"][t][0] >= PASS:
                passing += 1
                any_ = True
        inks_any += any_
    return pairs, passing, inks_any


def name(recs, pool, min_score, min_margin, drop):
    named = right = 0
    for r in recs:
        cands = [t for t in pool(r, drop) if (not drop or t != r["word"]) and t in r["scores"]]
        if not cands:
            continue
        ranked = sorted(cands, key=lambda t: key(r["scores"][t]), reverse=True)
        best = ranked[0]
        margin = r["scores"][best][0] - r["scores"][ranked[1]][0] if len(ranked) > 1 else 100
        if r["scores"][best][0] >= min_score and margin >= min_margin:
            named += 1
            right += best == r["word"]
    return named, right


def short3(r, drop):
    return [t for t in r["lessonOrder"] if not drop or t != r["word"]][:3]


def whole(r, drop):
    return r["lessonOrder"]


def course12(r, drop):
    return [t for t in r["courseTop"] + r["random"] if not drop or t != r["word"]][:12]


def main():
    out = {}
    for lv in LEVELS:
        R = load(lv)
        if not R:
            continue
        n = len(R)
        selfpass = sum(1 for r in R if r["scores"][r["word"]][0] >= PASS)
        t1, m = top1(R, lesson_scope)
        ct1, _ = top1(R, lambda r: r["courseTop"][:12], True)
        pairs, passing, inks_any = false_accepts(R, lesson_scope)
        rec_short = name(R, short3, 95, 10, False), name(R, short3, 95, 10, True)
        rec_whole = name(R, whole, 95, 10, False), name(R, whole, 95, 10, True)
        out[lv] = dict(
            n=n,
            selfpass=f"{100*selfpass/n:.1f}%",
            lesson_top1=f"{t1}/{n} = {100*t1/n:.1f}% wilson {tuple(round(x) for x in wilson(t1, n))}",
            lesson_margin_p5_p25_p50=(round(quant(m, .05), 2), round(quant(m, .25), 2), round(quant(m, .5), 2)),
            course_top1_short12=f"{100*ct1/n:.1f}%",
            lesson_false_accept_pairs=f"{passing}/{pairs} = {100*passing/pairs:.1f}%; inks with any: {100*inks_any/n:.1f}%",
            rule95_10_short3=f"in-scope named {rec_short[0][0]} right {rec_short[0][1]}; out-of-scope named {rec_short[1][0]}",
            rule95_10_whole=f"in-scope named {rec_whole[0][0]} right {rec_whole[0][1]}; out-of-scope named {rec_whole[1][0]}",
        )

    nx = {}
    for lv in LEVELS:
        recs = []
        for s in (0, 1):
            p = D / f"next-{lv}-{s}.json"
            if p.exists():
                recs += json.loads(p.read_text())
        if not recs:
            continue
        pairs = passing = wins = 0
        for r in recs:
            me = r["scores"][r["word"]]
            for y in r["set"]:
                if y == r["word"]:
                    continue
                pairs += 1
                if r["scores"][y][0] >= PASS:
                    passing += 1
                    wins += key(r["scores"][y]) > key(me)
        nx[lv] = f"words {len(recs)} pairs {pairs} passing {passing} ({100*passing/pairs:.1f}%) wrong-outranks {wins}"

    tp = D / "timing.json"
    if tp.exists():
        t = json.loads(tp.read_text())
        walls = [r["lessonWallMs"] for r in t["rows"]]
        per = [x for r in t["rows"] for x in r["perCompMs"]]
        sh3 = [r["shortWallMs"]["3"] for r in t["rows"]]
        out["timing"] = dict(
            lesson_word_median=round(statistics.median(walls)),
            lesson_word_p90=round(quant(walls, .9)),
            per_call_median=round(statistics.median(per), 1),
            short3_median=round(statistics.median(sh3)),
            short3_max=round(max(sh3)),
            n_words=len(walls),
            load=t["load"],
        )

    print(json.dumps({"inks": out, "next": nx}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
