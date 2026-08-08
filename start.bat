@echo off
REM Start backend (FastAPI) and frontend (Vite) in separate windows.
REM Double-click this file, or run: start.bat

setlocal
cd /d "%~dp0"

echo Starting YT Downloader...
echo.

REM Backend: activate venv and run uvicorn (own window, stays open)
start "YT Downloader - Backend" cmd /k "cd /d %~dp0backend && call venv\Scripts\activate && uvicorn main:app --reload"

REM Frontend: run vite dev server (own window, stays open)
start "YT Downloader - Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Both services are starting:
echo   Backend  -> http://localhost:8000  (docs: /docs)
echo   Frontend -> http://localhost:5173
echo.
echo Close the two opened windows to stop the services.
endlocal
