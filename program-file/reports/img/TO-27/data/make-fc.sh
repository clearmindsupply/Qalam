#!/bin/sh
# CI font emulation for TO-27. This host's /etc/fonts/conf.d/56-prefer-inter.conf maps system-ui,
# Segoe UI and sans-serif to Inter; a stock Ubuntu runner has no such file, so they resolve to
# DejaVu Sans. Each config below is the host's fontconfig without that file, plus (for the matrix)
# the same aliases pointing at another face. Use with FONTCONFIG_FILE=<dir>/fonts.conf.
mk() { # $1 dir, $2 family or empty for the plain CI emulation
  d=$1; mkdir -p $d/conf.d
  for f in /etc/fonts/conf.d/*.conf; do b=$(basename $f); [ "$b" = 56-prefer-inter.conf ] || ln -sf $f $d/conf.d/$b; done
  [ -n "$2" ] && sed "s#<family>Inter</family>#<family>$2</family>#g" /etc/fonts/conf.d/56-prefer-inter.conf > $d/conf.d/56-prefer-x.conf
  sed "s#<include ignore_missing=\"yes\">conf.d</include>#<include ignore_missing=\"yes\">$d/conf.d</include>#; s#<cachedir>/var/cache/fontconfig</cachedir>#<cachedir>$d/cache</cachedir>#" /etc/fonts/fonts.conf > $d/fonts.conf
}
mk /tmp/to27-fc ""
mk /tmp/to27-fc-liberation "Liberation Sans"; mk /tmp/to27-fc-freesans "FreeSans"; mk /tmp/to27-fc-fira "Fira Sans"
mk /tmp/to27-fc-carlito "Carlito"; mk /tmp/to27-fc-mono "DejaVu Sans Mono"
