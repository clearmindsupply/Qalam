#!/bin/bash
# IV&V TO-19: run the TO-19 x64 installer under Wine with registry App Paths set up. --no-launch, so the stub is never run.
set -u
name=$1; hklm=$2; hkcu=$3
export WINEDEBUG=-all WINEDLLOVERRIDES="winemenubuilder.exe=d;winebrowser.exe=d"
export WINEPREFIX=/tmp/ivv19/wine/$name
wineserver -k 2>/dev/null; wineserver -w 2>/dev/null
rm -rf "$WINEPREFIX"; cp -a /tmp/rt/wp1 "$WINEPREFIX"
U="$WINEPREFIX/drive_c/users/root"
mkdir -p "$WINEPREFIX/drive_c/Program Files (x86)/Microsoft/Edge/Application" "$U/Downloads"
cp /tmp/rt/stub/msedge.exe "$WINEPREFIX/drive_c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
cp /tmp/rt/stub/msedge.exe "$U/Downloads/not-edge.exe"
K='Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe'
[ -n "$hklm" ] && wine reg add "HKLM\\$K" /ve /d "$hklm" /f >/dev/null 2>&1
[ -n "$hkcu" ] && wine reg add "HKCU\\$K" /ve /d "$hkcu" /f >/dev/null 2>&1
wineserver -w
cp /tmp/ivv19/clone/dist-windows/Qalam-Setup-x64.exe "$U/Downloads/"
timeout 120 wine "C:\\users\\root\\Downloads\\Qalam-Setup-x64.exe" --no-ui --no-launch
echo "exit=$?"
wineserver -w; sleep 1
for l in "$U/Desktop/Qalam.lnk" "$WINEPREFIX/drive_c/users/root/AppData/Roaming/Microsoft/Windows/Start Menu/Programs/Qalam.lnk"; do
  [ -f "$l" ] && { echo "--- lnk $(basename "$(dirname "$l")")"; strings -el "$l" | grep -i "exe\|profile" | head -4; } || echo "--- no $l"
done
