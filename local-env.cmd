@echo off
cd /d "%~dp0"
set "TEMP=%CD%\.temp"
set "TMP=%TEMP%"
set "NPM_CONFIG_CACHE=%CD%\.npm-cache"
set "PLAYWRIGHT_BROWSERS_PATH=%CD%\.browsers"
set "HOME=%CD%\.home"

set "LOCALAPPDATA=%CD%\.local"
set "APPDATA=%CD%\.appdata"
if not exist "%TEMP%" mkdir "%TEMP%"
