#!/bin/bash
# Lane A (third form): head's sweeps at 390 and 912 (every kind, three widths), then base's: at 1368 the dropped kinds at
# three widths; at 390 and 912 the dropped kinds at width 1.0 only (on a pad the free fit takes out size, and base's
# figures at 1368 do not differ by width). Resumable.
D=/home/claude/qalam/program-file/reports/TO-56-data
T=/home/claude/qalam/program-file/reports/TO-56-data/tools
full() { [ "$(grep -c '"rows"' $D/$1 2>/dev/null)" = 1166 ]; }
full sweep-v2-390.jsonl || NOPRE=1 NOLLJ=1 $T/run-sweep.sh v2 390x844 v2
full sweep-v2-912.jsonl || NOPRE=1 NOLLJ=1 $T/run-sweep.sh v2 912x1368 v2
full sweep-base-1368.jsonl || NOPRE=1 KINDS=drop-last,cut-last,drop-first,drop-mid $T/run-sweep.sh base 1368x912 base
full sweep-base-390.jsonl || NOPRE=1 KINDS=drop-last,cut-last,drop-first,drop-mid KS=1 $T/run-sweep.sh base 390x844 base
full sweep-base-912.jsonl || NOPRE=1 KINDS=drop-last,cut-last,drop-first,drop-mid KS=1 $T/run-sweep.sh base 912x1368 base
echo laneA-done
