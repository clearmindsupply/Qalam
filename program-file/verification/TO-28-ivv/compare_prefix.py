"""IV&V TO-28 r2: IV&V's re-run of prefix.spike (medium) against the seat's prefix-medium.json."""
import json
import sys

seat = json.load(open(sys.argv[1]))
mine = json.load(open(sys.argv[2]))
print("rows: seat", len(seat), "IV&V", len(mine))
diff = [(a["word"], b["word"]) for a, b in zip(seat, mine) if a != b]
print("rows that differ:", len(diff), diff[:5])
n = len(mine)
own = sum(r["self"] >= 60 for r in mine)
short = sum(r["prefixShort"] for r in mine)
leak = [r["word"] for r in mine if r["self"] >= 60 and not r["prefixShort"]]
whole = [r["word"] for r in mine if not r["prefixShort"]]
ws = sum(r["wholeShort"] for r in mine)
print(f"own pass {own}/{n}; cut counted short {short}/{n}; pass and whole {len(leak)} {leak}; cut counted whole {len(whole)} {whole}; whole word short {ws}/{n}")
