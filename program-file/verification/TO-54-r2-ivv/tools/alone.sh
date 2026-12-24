#!/bin/bash
# runs its arguments with lane B paused between slices (pause file), once no browser test or build is running
touch /tmp/ivv54r2.pause
while pgrep -f "playwright test|vitest|vite build|tsc --noEmit|eslint \.|prettier --check" >/dev/null; do sleep 5; done
echo "alone from $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
"$@"
rm -f /tmp/ivv54r2.pause
echo "alone end $(date -u +%T)"
