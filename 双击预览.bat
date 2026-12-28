@echo off
cd /d "%~dp0"
where npm.cmd >nul 2>&1 || (echo Please install Node.js 24 first. & pause & exit /b 1)
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci || (pause & exit /b 1)
)
call npm.cmd run dev -- --open
if errorlevel 1 pause
