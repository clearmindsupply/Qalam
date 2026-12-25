# Diff respond-before.tsv and respond-after.tsv: per item, the forms added (written and pool) and any removed.
import sys, csv
def load(p):
    rows = {}
    with open(p) as f:
        r = csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE)
        for x in r:
            k = (x['lesson'], x['part'], x['at'])
            acc = [x['model']] + [a for a in x['answers_written'].split(' | ') if a] + [a for a in x['answers_pool'].split(' | ') if a]
            rows[k] = (x, acc)
    return rows
b, a = load(sys.argv[1]), load(sys.argv[2])
out = []
tot = 0
for k in b:
    xb, accb = b[k]; xa, acca = a[k]
    if xb['model'] != xa['model'] or xb['prompt'] != xa['prompt'] or xb['audio'] != xa['audio']: out.append(f'!! CHANGED MODEL/PROMPT/AUDIO {k}')
    removed = [t for t in accb if t not in acca]
    added = [t for t in acca if t not in accb]
    if removed: out.append(f'!! REMOVED {k}: {removed}')
    if added:
        tot += len(added)
        out.append(f"{' '.join(k)} | {xa['prompt']} | +{len(added)}")
        for t in added: out.append(f'    + {t}')
out.append(f'TOTAL added {tot} in {sum(1 for l in out if " | +" in l)} items')
print('\n'.join(out))
