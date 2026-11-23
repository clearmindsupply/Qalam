@echo off
rem Opens Qalam in its own Edge window (no tabs or address bar). Pin this file or make a desktop shortcut to it.
set "APP=%~dp0dist\index.html"
if not exist "%APP%" (
  echo Could not find dist\index.html next to this file.
  pause
  exit /b 1
)
powershell -NoProfile -Command "$u = ([System.Uri](Resolve-Path -LiteralPath $env:APP).Path).AbsoluteUri; Start-Process msedge -ArgumentList ('--app=' + $u)"
if errorlevel 1 start "" "%APP%"
