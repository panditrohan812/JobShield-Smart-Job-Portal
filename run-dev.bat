@echo off
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js / npm was not found on your system PATH. Please install Node.js and add it to PATH.
  pause
  exit /b 1
)
echo Starting JobShield frontend development server...
npm run dev
pause
