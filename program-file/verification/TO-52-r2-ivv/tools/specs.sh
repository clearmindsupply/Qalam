#!/bin/bash
# IV&V TO-52 r2 browser runs, --workers=1, each under 10 minutes, each result on disk as it ends; done ones skipped.
O=/home/claude/qalam/program-file/verification/TO-52-r2-ivv/specs
mkdir -p $O
run() { # label dir env spec [extra args]
  local label=$1 dir=$2 envs=$3 spec=$4; shift 4
  local f=$O/$label.txt
  if [ -s $f ] && grep -qE "^EXIT " $f; then echo "skip $label"; return; fi
  { echo "# $label: $dir $spec $* start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
    cd $dir
    env $envs CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/$spec --workers=1 --reporter=line "$@" > $f.log 2>&1
    rc=$?
    grep -vE "^\s*$" $f.log | tail -80
    echo "end $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
    echo "EXIT $rc"; } > $f.tmp 2>&1
  mv $f.tmp $f; rm -f $f.log
}
H=/tmp/ivv52r2; B=/tmp/ivv52r2-base
case "$1" in
scen)
  run scen-F7-head $H IVV_TREE=head ivv-r2.spec.ts -g "F-7"
  run scen-F7-base $B IVV_TREE=base ivv-r2.spec.ts -g "F-7"
  run scen-F4F3-head $H IVV_TREE=head ivv-r2.spec.ts -g "F-4|F-3"
  run pin-F7-on-7bd95ff $B X=1 today-head.spec.ts -g "every item skipped is not done|a new learner gets Today"
  ;;
replay)
  run scen-F7R-head $H IVV_TREE=head ivv-r2.spec.ts -g "F-7R"
  ;;
official)
  run today-1of2 $H X=1 today.spec.ts --shard=1/2
  run today-2of2 $H X=1 today.spec.ts --shard=2/2
  run xp-1of2 $H X=1 xp.spec.ts --shard=1/2
  run xp-2of2 $H X=1 xp.spec.ts --shard=2/2
  run gamify-1of2 $H X=1 gamify.spec.ts --shard=1/2
  run gamify-2of2 $H X=1 gamify.spec.ts --shard=2/2
  run celebrate-1of2 $H X=1 celebrate.spec.ts --shard=1/2
  run celebrate-2of2 $H X=1 celebrate.spec.ts --shard=2/2
  run storage-1of1 $H X=1 storage.spec.ts
  run course-1of2 $H X=1 course.spec.ts --shard=1/2
  run course-2of2 $H X=1 course.spec.ts --shard=2/2
  run words-1of4 $H X=1 words.spec.ts --shard=1/4
  run words-2of4 $H X=1 words.spec.ts --shard=2/4
  run words-3of4 $H X=1 words.spec.ts --shard=3/4
  run words-4of4 $H X=1 words.spec.ts --shard=4/4
  echo "OFFICIAL DONE $(date -u +%T)" > $O/OFFICIAL-DONE.txt
  ;;
esac
