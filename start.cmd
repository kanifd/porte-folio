@echo off
setlocal
cd /d "%~dp0"
set "PORT=4390"
set "PY="
where py >nul 2>nul && set "PY=py -3"
if not defined PY (where python >nul 2>nul && set "PY=python")
if not defined PY (
  echo.
  echo   Python est introuvable sur ce poste.
  echo   Solutions : installer Python, utiliser "npx serve ." ou l'extension Live Server de VS Code.
  echo.
  pause
  exit /b 1
)
echo.
echo   Portfolio KNI-FD - serveur local
echo   Adresse : http://127.0.0.1:%PORT%/
echo   Laissez cette fenetre ouverte. Ctrl+C pour arreter le serveur.
echo.
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Milliseconds 1300; Start-Process 'http://127.0.0.1:%PORT%/'"
%PY% -m http.server %PORT% --bind 127.0.0.1
