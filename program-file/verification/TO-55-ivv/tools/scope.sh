#!/bin/bash
# For every path changed anywhere, compare the changed lines of each order (base..parent)
# with the changed lines of the merge over the other parent. Prints only differences.
cd /home/claude/wt/TO-55
B=df97194; P52=8cc5dd4; P53=26a42a0; M=f938324
lines() { git diff -U0 "$1" "$2" -- "$3" | grep '^[-+]' | grep -v '^\(---\|+++\) ' | sort; }
files=$( (git diff --name-only $B $P52; git diff --name-only $B $P53; git diff --name-only $P52 $M; git diff --name-only $P53 $M) | grep -v '^program-file/' | grep -v '^dist/' | sort -u)
for f in $files; do
  a=$(diff <(lines $B $P53 "$f") <(lines $P52 $M "$f"))
  b=$(diff <(lines $B $P52 "$f") <(lines $P53 $M "$f"))
  if [ -n "$a$b" ]; then echo "##### $f"; [ -n "$a" ] && { echo "-- TO-53 change vs merge-over-TO-52 (< only in TO-53, > only in merge):"; echo "$a"; }; [ -n "$b" ] && { echo "-- TO-52 change vs merge-over-TO-53:"; echo "$b"; }; fi
done
echo "files checked: $(echo "$files" | wc -l)"
