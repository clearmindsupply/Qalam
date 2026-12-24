#!/bin/bash
# IV&V TO-54 round 2: apps and the tools' working folder; safe to re-run after a host restart
G="git -C /home/claude/wt/TO-54"
mkdir -p /tmp/ivv54r2apps
for p in head:0d4c532 base:580cb56 old:87c496b; do n=${p%%:*}; c=${p##*:}; [ -s /tmp/ivv54r2apps/$n.html ] || $G show $c:dist/index.html > /tmp/ivv54r2apps/$n.html; done
sha256sum /tmp/ivv54r2apps/*.html | cut -c1-16
T=/home/claude/ivv54r2tools; mkdir -p $T; [ -e $T/node_modules ] || ln -s /home/claude/wt/FLOW/node_modules $T/node_modules
cp /home/claude/qalam/program-file/verification/TO-54-r2-ivv/tools/*.{mjs,py,sh} $T/ 2>/dev/null; echo ok
