@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Instale Node.js em https://nodejs.org/ e tente novamente. & pause & exit /b 1)
if not exist node_modules\.bin\electron.cmd call npm install --no-audit --no-fund
if errorlevel 1 (pause & exit /b 1)
call npm start
