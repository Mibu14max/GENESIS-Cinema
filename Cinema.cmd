@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0"
set "GENESIS_PROMPT="
set /p "GENESIS_PROMPT=Describe a Kurukshetra shot or press Enter for demo: "
node cinema.cjs
pause
