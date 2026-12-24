@echo off
call "%~dp0local-env.cmd"
if not exist node_modules\tsx call npm.cmd ci
if not exist dist\index.html call npm.cmd run build
if not exist dist\index.html goto failed
node launch.mjs
if not errorlevel 1 exit /b 0
:failed
pause