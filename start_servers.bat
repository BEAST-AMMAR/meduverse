@echo off
echo Cleaning up old processes...
taskkill /F /IM node.exe /T >nul 2>&1
taskkill /F /IM python.exe /T >nul 2>&1

echo Starting MeduVerse Servers...
start cmd /k "title MeduVerse Backend && cd /d "%~dp0backend" && .\venv\Scripts\python -m uvicorn app.main:app --reload --port 8000"
start cmd /k "title MeduVerse Frontend && cd /d "%~dp0frontend" && npm run dev"

echo Servers launched! You can close this window.
timeout /t 3 >nul
exit
