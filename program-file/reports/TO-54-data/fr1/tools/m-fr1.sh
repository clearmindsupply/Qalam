#!/bin/bash
# m.sh <build base|head> <WxH> <pause> <plan> <tag> <ks> <kmap or -> <routes...>: one measure run, skipped if its file is on disk
B=$1; WH=$2; P=$3; PL=$4; TAG=$5; KS=$6; KM=$7; shift 7
OUTD=/home/claude/qalam/program-file/reports/TO-54-data/fr1; export OUT=$OUTD
if [ -s $OUTD/$TAG.jsonl ] && grep -q '"kind":"end"' $OUTD/$TAG.jsonl; then echo "skip $TAG (on disk)"; exit 0; fi
rm -f $OUTD/$TAG.jsonl; rm -rf /tmp/to54/prof/$TAG
/tmp/to54/sync.sh
cd /tmp/to54/run
if [ "$KM" != "-" ]; then export KMAP=/tmp/to54/run/$KM; fi
QALAM_APP=/tmp/to54/$B/index.html timeout 560 node measure.mjs $WH /tmp/to54/prof/$TAG $P $PL $TAG $KS "$@"
