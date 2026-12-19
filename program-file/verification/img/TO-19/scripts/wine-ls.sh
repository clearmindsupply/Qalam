#!/bin/bash
# IV&V TO-19: RT-08 under Wine. A Local State with a case-folded duplicate; --no-launch.
set -u
export WINEDEBUG=-all WINEDLLOVERRIDES="winemenubuilder.exe=d;winebrowser.exe=d"
export WINEPREFIX=/tmp/ivv19/wine/ls-case
wineserver -k 2>/dev/null; wineserver -w 2>/dev/null
rm -rf "$WINEPREFIX"; cp -a /tmp/rt/wp1 "$WINEPREFIX"
U="$WINEPREFIX/drive_c/users/root"
mkdir -p "$WINEPREFIX/drive_c/Program Files (x86)/Microsoft/Edge/Application" "$U/Downloads" "$U/AppData/Local/Microsoft/Edge/User Data"
cp /tmp/rt/stub/msedge.exe "$WINEPREFIX/drive_c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
printf '%s' '{"profile":{"last_used":"Profile 2"},"PROFILE":{"LAST_USED":"Profile 7"}}' > "$U/AppData/Local/Microsoft/Edge/User Data/Local State"
cp /tmp/ivv19/clone/dist-windows/Qalam-Setup-x64.exe "$U/Downloads/"
timeout 120 wine "C:\\users\\root\\Downloads\\Qalam-Setup-x64.exe" --no-ui --no-launch
echo "exit=$?"; wineserver -w; sleep 1
strings -el "$U/Desktop/Qalam.lnk" | grep -i profile
