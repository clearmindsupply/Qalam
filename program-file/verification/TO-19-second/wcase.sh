#!/bin/bash
# usage: wcase.sh <name> <setup bash snippet>
set -u
name=$1; setup=$2
export WINEDEBUG=-all WINEDLLOVERRIDES="winemenubuilder.exe=d;winebrowser.exe=d;mscoree=d;mshtml=d"
export WINEPREFIX=/tmp/ivv2/cases/$name
wineserver -k 2>/dev/null; wineserver -w 2>/dev/null
rm -rf "$WINEPREFIX"; mkdir -p /tmp/ivv2/cases; cp -a /tmp/ivv2/wp0 "$WINEPREFIX"
U="$WINEPREFIX/drive_c/users/root"
mkdir -p "$U/Downloads" "$U/Desktop"
rm -f /tmp/ivv2/edge-argv.txt
U="$U" WINEPREFIX="$WINEPREFIX" bash -c "$setup"
cp /tmp/ivv2/wb/dist-windows/Qalam-Setup-x64.exe "$U/Downloads/"
timeout 120 wine "C:\\users\\root\\Downloads\\Qalam-Setup-x64.exe" --no-ui
echo "exit=$?"
wineserver -w; sleep 1
echo "--- argv"; cat /tmp/ivv2/edge-argv.txt 2>/dev/null || echo "(no launch)"
for l in "$U/Desktop/Qalam.lnk" "$U/AppData/Roaming/Microsoft/Windows/Start Menu/Programs/Qalam.lnk"; do
  [ -f "$l" ] && { echo "--- lnk $(basename "$(dirname "$l")")"; strings -el "$l" | grep -iE "exe|profile" | head -4; }
done
