@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0"
echo GENESIS Cinema  /  Kurukshetra
echo 1 Dawn    2 Twilight    3 Ember    4 Local AI prompt
choice /c 1234 /n /m "Choose a shot [1-4]: "
if errorlevel 255 exit /b 1
if errorlevel 4 goto prompt
if errorlevel 3 (set "PRESET=ember") else if errorlevel 2 (set "PRESET=twilight") else (set "PRESET=dawn")
choice /c PV /n /m "P Preview frame    V Full video: "
if errorlevel 255 exit /b 1
if errorlevel 2 (node cinema.cjs --preset %PRESET%) else (node cinema.cjs --preview --preset %PRESET%)
goto done
:prompt
set "GENESIS_PROMPT="
set /p "GENESIS_PROMPT=Describe the sky, flags, wind and camera direction: "
if not defined GENESIS_PROMPT exit /b 1
node cinema.cjs
:done
pause
